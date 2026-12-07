import { useState } from 'react'
import { ArrowRight, CircleHelp, HeartPulse, Plus, Trash2 } from 'lucide-react'
import { ExerciseDefinition, PlanDay, WorkoutPlan } from '../types'

interface Props {
  plans: WorkoutPlan[]
  activePlanId: string
  allExercises: ExerciseDefinition[]
  onSelectPlan: (planId: string) => void
  onSavePlan: (plan: WorkoutPlan) => void
  onStartDay: (plan: WorkoutPlan, day: PlanDay) => void
  onTip: (text: string) => void
}

export function PlanView({
  plans,
  activePlanId,
  allExercises,
  onSelectPlan,
  onSavePlan,
  onStartDay,
  onTip,
}: Props) {
  const activePlan = plans.find(p => p.id === activePlanId) ?? plans[0]
  const [selectedDayId, setSelectedDayId] = useState(activePlan.days[0]?.id ?? '')
  const [creatingCustom, setCreatingCustom] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customDays, setCustomDays] = useState(3)
  const [addExerciseId, setAddExerciseId] = useState('')

  const currentDay =
    activePlan.days.find(d => d.id === selectedDayId) ?? activePlan.days[0]

  function handleCreateCustomPlan() {
    const trimmed = customName.trim()
    if (!trimmed) return
    const newPlan: WorkoutPlan = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      splitType: 'Custom',
      daysPerWeek: customDays,
      description: 'Custom workout plan created by you.',
      isCustom: true,
      days: [
        {
          id: `custom-day-${Date.now()}`,
          label: 'Custom Day 1',
          focus: 'Your chosen movements',
          exercises: [
            { exerciseId: 'goblet-squat', sets: 3, repRange: '8–10', restSeconds: 90 },
            { exerciseId: 'db-bench-press', sets: 3, repRange: '8–12', restSeconds: 90 },
          ],
        },
      ],
    }
    onSavePlan(newPlan)
    onSelectPlan(newPlan.id)
    setSelectedDayId(newPlan.days[0].id)
    setCustomName('')
    setCreatingCustom(false)
  }

  function addExerciseToCurrentDay() {
    if (!addExerciseId || !currentDay) return
    const def = allExercises.find(e => e.id === addExerciseId)
    if (!def) return
    const updatedPlan: WorkoutPlan = {
      ...activePlan,
      days: activePlan.days.map(d =>
        d.id === currentDay.id
          ? {
              ...d,
              exercises: [
                ...d.exercises,
                {
                  exerciseId: def.id,
                  sets: def.defaultSets,
                  repRange: def.defaultReps,
                  restSeconds: def.restSeconds,
                },
              ],
            }
          : d,
      ),
    }
    onSavePlan(updatedPlan)
    setAddExerciseId('')
  }

  function removeExerciseFromDay(idx: number) {
    if (!currentDay) return
    const updatedPlan: WorkoutPlan = {
      ...activePlan,
      days: activePlan.days.map(d =>
        d.id === currentDay.id
          ? { ...d, exercises: d.exercises.filter((_, i) => i !== idx) }
          : d,
      ),
    }
    onSavePlan(updatedPlan)
  }

  return (
    <section className="secondary-page">
      <p className="eyebrow">WORKOUT PLANNING & SPLITS</p>
      <h1>A plan you can grow into.</h1>
      <p className="welcome-sub">
        Switch splits, customize exercises, or build your own routine.
      </p>

      <div className="split-tabs">
        {plans.map(plan => (
          <button
            key={plan.id}
            className={`split-chip${plan.id === activePlan.id ? ' active' : ''}`}
            onClick={() => {
              onSelectPlan(plan.id)
              setSelectedDayId(plan.days[0]?.id ?? '')
            }}
          >
            <strong>{plan.name}</strong>
            <span>{plan.splitType} · {plan.daysPerWeek}d/wk</span>
          </button>
        ))}
        <button
          className="split-chip add-split"
          onClick={() => setCreatingCustom(v => !v)}
        >
          <strong><Plus size={14} /> Custom plan</strong>
          <span>Build your own</span>
        </button>
      </div>

      {creatingCustom && (
        <div className="panel custom-plan-box">
          <h3>Create a custom workout plan</h3>
          <div className="form-pair">
            <label>
              Plan name
              <input
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                placeholder="e.g. Morning 30-Min Routine"
              />
            </label>
            <label>
              Days per week
              <select value={customDays} onChange={e => setCustomDays(Number(e.target.value))}>
                {[2, 3, 4, 5, 6].map(n => (
                  <option key={n} value={n}>{n} days / week</option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-actions">
            <button className="button-subtle" onClick={() => setCreatingCustom(false)}>Cancel</button>
            <button className="button-primary" onClick={handleCreateCustomPlan}>Create plan</button>
          </div>
        </div>
      )}

      <div className="plan-summary">
        <div>
          <span className="stat-label">{activePlan.splitType.toUpperCase()}</span>
          <h2>{activePlan.name} · {activePlan.daysPerWeek} days / week</h2>
          <p>{activePlan.description}</p>
        </div>
        {currentDay && (
          <button className="button-primary" onClick={() => onStartDay(activePlan, currentDay)}>
            <span>Start {currentDay.label}</span>
            <ArrowRight size={17} />
          </button>
        )}
      </div>

      {activePlan.days.length > 1 && (
        <div className="day-selector-row">
          {activePlan.days.map(day => (
            <button
              key={day.id}
              className={`day-tab${currentDay?.id === day.id ? ' active' : ''}`}
              onClick={() => setSelectedDayId(day.id)}
            >
              {day.label}
            </button>
          ))}
        </div>
      )}

      {currentDay && (
        <div className="panel plan-panel">
          <div className="panel-heading">
            <div>
              <h3>{currentDay.label}</h3>
              <p>{currentDay.focus}</p>
            </div>
            <span className="plan-badge">{currentDay.exercises.length} exercises</span>
          </div>

          {currentDay.exercises.map((item, i) => {
            const def = allExercises.find(e => e.id === item.exerciseId)
            if (!def) return null
            return (
              <div className="exercise-row plan-exercise" key={`${item.exerciseId}-${i}`}>
                <span className="exercise-number">0{i + 1}</span>
                <div className="exercise-copy">
                  <strong>{def.name}</strong>
                  <span>{def.primaryMuscle} · Rest {item.restSeconds}s</span>
                </div>
                <span className="exercise-sets">{item.sets} × {item.repRange}</span>
                <button
                  className="info-button"
                  title="Beginner weight & technique tip"
                  onClick={() => onTip(`${def.name}: ${def.beginnerWeightGuidance}`)}
                >
                  <CircleHelp size={16} />
                </button>
                <button
                  className="info-button"
                  title="Remove from day"
                  onClick={() => removeExerciseFromDay(i)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            )
          })}

          <div className="session-add-row plan-add-row">
            <select value={addExerciseId} onChange={e => setAddExerciseId(e.target.value)}>
              <option value="">Add exercise to {currentDay.label}...</option>
              {allExercises.map(ex => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} ({ex.equipment})
                </option>
              ))}
            </select>
            <button className="button-subtle" disabled={!addExerciseId} onClick={addExerciseToCurrentDay}>
              <Plus size={14} /> Add
            </button>
          </div>

          <div className="recovery-note">
            <HeartPulse size={17} />
            <span>
              <strong>Recovery matters.</strong> Leave a rest day between sessions. A little muscle soreness is common; sharp or unusual pain is a reason to stop.
            </span>
          </div>
        </div>
      )}
    </section>
  )
}
