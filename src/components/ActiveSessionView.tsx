import { useEffect, useState } from 'react'
import { Check, Clock3, Plus, RotateCcw, Timer, Trash2, X } from 'lucide-react'
import { ActiveSessionDraft, ExerciseDefinition, LoggedExercise } from '../types'

interface Props {
  session: ActiveSessionDraft
  allExercises: ExerciseDefinition[]
  onChange: (updated: ActiveSessionDraft) => void
  onFinish: () => void
  onCancel: () => void
}

export function ActiveSessionView({
  session,
  allExercises,
  onChange,
  onFinish,
  onCancel,
}: Props) {
  const [elapsedSec, setElapsedSec] = useState(() =>
    Math.max(0, Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000)),
  )
  const [restRemaining, setRestRemaining] = useState(0)
  const [restActive, setRestActive] = useState(false)
  const [autoRest, setAutoRest] = useState(true)
  const [addExerciseId, setAddExerciseId] = useState('')

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000)))
    }, 1000)
    return () => window.clearInterval(id)
  }, [session.startedAt])

  useEffect(() => {
    if (!restActive || restRemaining <= 0) {
      if (restRemaining <= 0 && restActive) setRestActive(false)
      return
    }
    const id = window.setInterval(() => {
      setRestRemaining(prev => {
        if (prev <= 1) {
          setRestActive(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [restActive, restRemaining])

  function formatDuration(sec: number) {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  function startRest(seconds: number) {
    setRestRemaining(seconds)
    setRestActive(true)
  }

  function updateExercise(idx: number, updater: (ex: LoggedExercise) => LoggedExercise) {
    const next = session.exercises.map((ex, i) => (i === idx ? updater(ex) : ex))
    onChange({ ...session, exercises: next })
  }

  function toggleSet(exIdx: number, setIdx: number, restSeconds: number) {
    const target = session.exercises[exIdx].sets[setIdx]
    const becomingCompleted = !target.completed
    updateExercise(exIdx, ex => ({
      ...ex,
      sets: ex.sets.map((s, i) => (i === setIdx ? { ...s, completed: becomingCompleted } : s)),
    }))
    if (becomingCompleted && autoRest) {
      startRest(restSeconds)
    }
  }

  function addSet(exIdx: number) {
    updateExercise(exIdx, ex => {
      const last = ex.sets[ex.sets.length - 1]
      return {
        ...ex,
        sets: [
          ...ex.sets,
          {
            setNumber: ex.sets.length + 1,
            weightKg: last ? last.weightKg : 0,
            reps: last ? last.reps : 10,
            completed: false,
          },
        ],
      }
    })
  }

  function removeSet(exIdx: number, setIdx: number) {
    updateExercise(exIdx, ex => ({
      ...ex,
      sets: ex.sets
        .filter((_, i) => i !== setIdx)
        .map((s, i) => ({ ...s, setNumber: i + 1 })),
    }))
  }

  function addExerciseToSession() {
    const def = allExercises.find(e => e.id === addExerciseId)
    if (!def) return
    const nextEx: LoggedExercise = {
      exerciseId: def.id,
      name: def.name,
      muscle: def.primaryMuscle,
      targetReps: def.defaultReps,
      restSeconds: def.restSeconds,
      sets: Array.from({ length: def.defaultSets }, (_, i) => ({
        setNumber: i + 1,
        weightKg: 0,
        reps: 10,
        completed: false,
      })),
      notes: '',
    }
    onChange({ ...session, exercises: [...session.exercises, nextEx] })
    setAddExerciseId('')
  }

  const completedSetsCount = session.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter(s => s.completed).length,
    0,
  )
  const totalSetsCount = session.exercises.reduce((sum, ex) => sum + ex.sets.length, 0)
  const liveVolume = Math.round(
    session.exercises.reduce(
      (sum, ex) =>
        sum + ex.sets.reduce((sSum, s) => (s.completed ? sSum + s.weightKg * s.reps : sSum), 0),
      0,
    ),
  )

  return (
    <section className="secondary-page">
      <p className="eyebrow">ACTIVE WORKOUT SESSION</p>
      <h1>{session.dayLabel}</h1>
      <p className="welcome-sub">
        {session.planName} · Take your time and log what you actually lift.
      </p>

      <div className="session-banner session-live-bar">
        <span className="session-live-dot" />
        <div>
          <strong>
            <Clock3 size={14} /> {formatDuration(elapsedSec)} elapsed · {completedSetsCount}/{totalSetsCount} sets · {liveVolume} kg volume
          </strong>
          <span>Rest timer auto-starts when you check off a set ({autoRest ? 'On' : 'Off'}).</span>
        </div>
        <div className="session-bar-actions">
          <button className="button-subtle" onClick={() => setAutoRest(v => !v)}>
            Auto-rest: {autoRest ? 'On' : 'Off'}
          </button>
          <button className="button-subtle" onClick={onCancel}>
            <X size={14} /> Discard
          </button>
          <button className="button-primary" onClick={onFinish}>
            <Check size={15} /> Finish session
          </button>
        </div>
      </div>

      <div className="panel rest-timer-panel">
        <div className="rest-timer-copy">
          <Timer size={18} />
          <div>
            <strong>Rest timer</strong>
            <span>{restActive ? `${formatDuration(restRemaining)} remaining` : 'Ready between sets'}</span>
          </div>
        </div>
        <div className="rest-timer-controls">
          <button className="button-subtle" onClick={() => startRest(60)}>60s</button>
          <button className="button-subtle" onClick={() => startRest(90)}>90s</button>
          <button className="button-subtle" onClick={() => startRest(120)}>120s</button>
          {restActive && (
            <>
              <button className="button-subtle" onClick={() => setRestRemaining(r => r + 15)}>+15s</button>
              <button className="button-subtle" onClick={() => { setRestActive(false); setRestRemaining(0) }}>
                <RotateCcw size={13} /> Skip
              </button>
            </>
          )}
        </div>
      </div>

      <div className="session-exercise-list">
        {session.exercises.map((ex, exIdx) => (
          <div className="panel session-ex-card" key={`${ex.exerciseId}-${exIdx}`}>
            <div className="panel-heading">
              <div>
                <h3>{ex.name}</h3>
                <p>{ex.muscle} · Target {ex.targetReps} · Rest {ex.restSeconds}s</p>
              </div>
              <div className="session-ex-actions">
                <button className="button-subtle" onClick={() => startRest(ex.restSeconds)}>
                  <Timer size={13} /> Rest {ex.restSeconds}s
                </button>
                <button
                  className="icon-button"
                  title="Remove exercise"
                  onClick={() =>
                    onChange({
                      ...session,
                      exercises: session.exercises.filter((_, i) => i !== exIdx),
                    })
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="set-table">
              <div className="set-row set-head">
                <span>SET</span>
                <span>WEIGHT (KG)</span>
                <span>REPS</span>
                <span>DONE</span>
                <span />
              </div>
              {ex.sets.map((s, setIdx) => (
                <div className={`set-row${s.completed ? ' set-done' : ''}`} key={s.setNumber}>
                  <span className="set-num">{s.setNumber}</span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={s.weightKg}
                    aria-label={`Set ${s.setNumber} weight in kg`}
                    onChange={e => {
                      const val = Math.max(0, Number(e.target.value) || 0)
                      updateExercise(exIdx, item => ({
                        ...item,
                        sets: item.sets.map((row, i) => (i === setIdx ? { ...row, weightKg: val } : row)),
                      }))
                    }}
                  />
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={s.reps}
                    aria-label={`Set ${s.setNumber} reps`}
                    onChange={e => {
                      const val = Math.max(0, Number(e.target.value) || 0)
                      updateExercise(exIdx, item => ({
                        ...item,
                        sets: item.sets.map((row, i) => (i === setIdx ? { ...row, reps: val } : row)),
                      }))
                    }}
                  />
                  <button
                    className={`set-check${s.completed ? ' checked' : ''}`}
                    onClick={() => toggleSet(exIdx, setIdx, ex.restSeconds)}
                    aria-label={`Mark set ${s.setNumber} complete`}
                  >
                    <Check size={14} />
                  </button>
                  <button
                    className="icon-button"
                    aria-label="Remove set"
                    onClick={() => removeSet(exIdx, setIdx)}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>

            <div className="session-ex-footer">
              <button className="text-link" onClick={() => addSet(exIdx)}>
                <Plus size={13} /> Add set
              </button>
              <input
                className="inline-note-input"
                value={ex.notes}
                onChange={e =>
                  updateExercise(exIdx, item => ({ ...item, notes: e.target.value }))
                }
                placeholder="Exercise note (seat height, grip, how it felt...)"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="panel session-add-panel">
        <div className="session-add-row">
          <select value={addExerciseId} onChange={e => setAddExerciseId(e.target.value)}>
            <option value="">Add another exercise to this session...</option>
            {allExercises.map(ex => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({ex.primaryMuscle})
              </option>
            ))}
          </select>
          <button className="button-subtle" disabled={!addExerciseId} onClick={addExerciseToSession}>
            <Plus size={14} /> Add exercise
          </button>
        </div>
        <label className="session-notes-label">
          Session notes
          <textarea
            rows={2}
            value={session.notes}
            onChange={e => onChange({ ...session, notes: e.target.value })}
            placeholder="Energy level, sleep, or anything you want to remember next time..."
          />
        </label>
      </div>
    </section>
  )
}
