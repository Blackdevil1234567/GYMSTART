import { useState } from 'react'
import { Calculator, ShieldCheck } from 'lucide-react'

export function StartingWeightCalculator() {
  const [movement, setMovement] = useState<'upper-push' | 'upper-pull' | 'lower-body' | 'isolation'>('upper-push')
  const [equipment, setEquipment] = useState<'machine' | 'dumbbells' | 'cable'>('machine')
  const [experience, setExperience] = useState<'beginner' | 'some'>('beginner')
  const [increment, setIncrement] = useState(2.5)
  const [testReps, setTestReps] = useState(10)
  const [effort, setEffort] = useState<'easy' | 'moderate' | 'hard'>('moderate')

  const baseWeight =
    movement === 'lower-body'
      ? equipment === 'machine'
        ? 20
        : 8
      : movement === 'isolation'
        ? equipment === 'dumbbells'
          ? 3
          : 5
        : equipment === 'machine'
          ? 10
          : 5

  const expFactor = experience === 'some' ? 1.25 : 1
  const effortAdj = effort === 'easy' && testReps >= 12 ? increment : effort === 'hard' ? -increment : 0
  const rawEstimate = Math.max(increment, baseWeight * expFactor + effortAdj)
  const recommended = Math.round(rawEstimate / increment) * increment

  return (
    <div className="panel machine-detail">
      <div className="detail-kicker">
        <Calculator size={15} /> BEGINNER STARTING WEIGHT CALCULATOR
      </div>
      <h2>Find a calm starting load</h2>
      <p>
        Use a conservative test-set approach: pick the lightest practical resistance, perform controlled reps, and stop with 2–3 reps in reserve.
      </p>

      <div className="measurement-form">
        <label>
          Exercise type
          <select value={movement} onChange={e => setMovement(e.target.value as typeof movement)}>
            <option value="upper-push">Upper-body push (Chest / Shoulders)</option>
            <option value="upper-pull">Upper-body pull (Back / Row)</option>
            <option value="lower-body">Lower-body (Squat / Leg press)</option>
            <option value="isolation">Arm / shoulder isolation</option>
          </select>
        </label>
        <label>
          Equipment
          <select value={equipment} onChange={e => setEquipment(e.target.value as typeof equipment)}>
            <option value="machine">Pin-loaded machine</option>
            <option value="dumbbells">Dumbbells (per hand)</option>
            <option value="cable">Cable stack</option>
          </select>
        </label>
        <label>
          Experience
          <select value={experience} onChange={e => setExperience(e.target.value as typeof experience)}>
            <option value="beginner">Just getting started</option>
            <option value="some">Some experience</option>
          </select>
        </label>
        <label>
          Machine increment (kg)
          <select value={increment} onChange={e => setIncrement(Number(e.target.value))}>
            <option value={1}>1 kg</option>
            <option value={2.5}>2.5 kg</option>
            <option value={5}>5 kg</option>
          </select>
        </label>
        <label>
          Test-set reps completed
          <input
            type="number"
            min={1}
            max={25}
            value={testReps}
            onChange={e => setTestReps(Math.max(1, Number(e.target.value) || 1))}
          />
        </label>
        <label>
          Perceived difficulty
          <select value={effort} onChange={e => setEffort(e.target.value as typeof effort)}>
            <option value="easy">Easy (4+ reps left)</option>
            <option value="moderate">Steady (2–3 reps left)</option>
            <option value="hard">Hard / form slipping</option>
          </select>
        </label>
      </div>

      <p className="starting-load-pill">
        <strong>Suggested starting test weight:</strong> ~{recommended} kg{' '}
        {equipment === 'dumbbells' ? 'per hand' : 'on the stack'}
      </p>

      <div className="recovery-note">
        <ShieldCheck size={16} />
        <span>
          Weights vary widely between machines and gyms. Never treat an estimate as medically verified or train to failure on every set.
        </span>
      </div>
    </div>
  )
}
