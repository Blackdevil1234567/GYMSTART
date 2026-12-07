import { WorkoutSession } from '../types'

export interface PersonalRecord {
  exerciseId: string
  name: string
  bestWeightKg: number
  bestReps: number
  bestSetVolumeKg: number
  estimated1RmKg: number
  date: string
}

export interface OverloadSuggestion {
  exerciseId: string
  name: string
  lastWeightKg: number
  lastRepsAvg: number
  suggestion: string
  reason: string
}

export function computePersonalRecords(sessions: WorkoutSession[]): PersonalRecord[] {
  const map = new Map<string, PersonalRecord>()

  for (const session of sessions) {
    for (const ex of session.loggedExercises ?? []) {
      for (const s of ex.sets) {
        if (!s.completed || s.reps <= 0) continue
        const setVol = s.weightKg * s.reps
        const est1Rm = s.weightKg > 0 ? Math.round(s.weightKg * (1 + s.reps / 30) * 10) / 10 : 0
        const existing = map.get(ex.exerciseId)
        if (
          !existing ||
          s.weightKg > existing.bestWeightKg ||
          (s.weightKg === existing.bestWeightKg && s.reps > existing.bestReps)
        ) {
          map.set(ex.exerciseId, {
            exerciseId: ex.exerciseId,
            name: ex.name,
            bestWeightKg: s.weightKg,
            bestReps: s.reps,
            bestSetVolumeKg: Math.round(setVol),
            estimated1RmKg: est1Rm,
            date: session.date,
          })
        }
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.bestWeightKg - a.bestWeightKg)
}

function parseTopRepTarget(repRange: string): number | null {
  const match = repRange.match(/(\d+)\s*[–-]\s*(\d+)/)
  if (match) return Number(match[2])
  const single = repRange.match(/(\d+)/)
  return single ? Number(single[1]) : null
}

/**
 * Conservative overload suggestions derived strictly from logged sessions.
 * Returns empty array if no logged exercises exist.
 */
export function computeOverloadSuggestions(sessions: WorkoutSession[]): OverloadSuggestion[] {
  const historyByEx = new Map<
    string,
    { name: string; targetReps: string; entries: { date: string; allCompleted: boolean; avgWeight: number; minReps: number; avgReps: number }[] }
  >()

  for (const session of sessions) {
    for (const ex of session.loggedExercises ?? []) {
      const completedSets = ex.sets.filter(s => s.completed && s.reps > 0)
      if (completedSets.length === 0) continue
      const allCompleted = ex.sets.length > 0 && completedSets.length === ex.sets.length
      const avgWeight = completedSets.reduce((sum, s) => sum + s.weightKg, 0) / completedSets.length
      const minReps = Math.min(...completedSets.map(s => s.reps))
      const avgReps = completedSets.reduce((sum, s) => sum + s.reps, 0) / completedSets.length

      const current = historyByEx.get(ex.exerciseId) ?? {
        name: ex.name,
        targetReps: ex.targetReps,
        entries: [],
      }
      current.entries.push({
        date: session.date,
        allCompleted,
        avgWeight: Math.round(avgWeight * 10) / 10,
        minReps,
        avgReps: Math.round(avgReps * 10) / 10,
      })
      historyByEx.set(ex.exerciseId, current)
    }
  }

  const suggestions: OverloadSuggestion[] = []

  for (const [exerciseId, data] of historyByEx.entries()) {
    const latest = data.entries[data.entries.length - 1]
    const topTarget = parseTopRepTarget(data.targetReps) ?? 10
    const prev = data.entries.length >= 2 ? data.entries[data.entries.length - 2] : null

    if (
      latest.allCompleted &&
      latest.minReps >= topTarget &&
      latest.avgWeight > 0 &&
      prev &&
      prev.allCompleted &&
      prev.minReps >= topTarget
    ) {
      const step = latest.avgWeight < 15 ? 1 : 2.5
      suggestions.push({
        exerciseId,
        name: data.name,
        lastWeightKg: latest.avgWeight,
        lastRepsAvg: latest.avgReps,
        suggestion: `Try +${step} kg (${latest.avgWeight + step} kg) next session`,
        reason: `You completed all sets at ≥${topTarget} reps in your last 2 logged sessions.`,
      })
    } else if (latest.allCompleted && latest.minReps >= topTarget && latest.avgWeight > 0) {
      suggestions.push({
        exerciseId,
        name: data.name,
        lastWeightKg: latest.avgWeight,
        lastRepsAvg: latest.avgReps,
        suggestion: `Repeat ${latest.avgWeight} kg once more`,
        reason: `You hit ${topTarget}+ reps once. Confirm control for one more session before adding weight.`,
      })
    } else {
      suggestions.push({
        exerciseId,
        name: data.name,
        lastWeightKg: latest.avgWeight,
        lastRepsAvg: latest.avgReps,
        suggestion: latest.avgWeight > 0 ? `Stay at ${latest.avgWeight} kg and aim for +1 rep` : 'Focus on smooth tempo & +1 rep',
        reason: 'Build steady rep consistency before increasing load.',
      })
    }
  }

  return suggestions
}

export function computeSessionVolume(session: WorkoutSession): number {
  if (session.totalVolumeKg > 0) return session.totalVolumeKg
  return Math.round(
    (session.loggedExercises ?? []).reduce(
      (sum, ex) =>
        sum + ex.sets.reduce((sSum, s) => (s.completed ? sSum + s.weightKg * s.reps : sSum), 0),
      0,
    ),
  )
}
