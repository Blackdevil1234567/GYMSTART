import { useState } from 'react'
import { ArrowRight, ShieldCheck, Target } from 'lucide-react'
import { MUSCLE_GUIDE_DATA } from '../data/exercises'
import { ExerciseDefinition, MuscleGroup } from '../types'
import { ExerciseDiagram } from './ExerciseDiagram'

interface Props {
  exercises: ExerciseDefinition[]
  onSelectExercise: (ex: ExerciseDefinition) => void
}

const MUSCLE_GROUPS: MuscleGroup[] = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core']

export function MuscleGuideView({ exercises, onSelectExercise }: Props) {
  const [selected, setSelected] = useState<MuscleGroup>('chest')
  const [side, setSide] = useState<'front' | 'back'>('front')
  const [equipFilter, setEquipFilter] = useState<string>('All')

  const info = MUSCLE_GUIDE_DATA[selected]
  const matching = exercises.filter(
    e => e.muscleGroup === selected && (equipFilter === 'All' || e.equipment === equipFilter),
  )

  return (
    <section className="secondary-page">
      <p className="eyebrow">MUSCLE & FORM EDUCATION</p>
      <h1>Interactive muscle guide</h1>
      <p className="welcome-sub">
        Tap any muscle group to learn what it does, how to train it safely, and which beginner moves target it.
      </p>

      <div className="muscle-chips">
        {MUSCLE_GROUPS.map(mg => (
          <button
            key={mg}
            className={`split-chip${selected === mg ? ' active' : ''}`}
            onClick={() => {
              setSelected(mg)
              if (mg === 'back') setSide('back')
              else if (mg === 'chest' || mg === 'core') setSide('front')
            }}
          >
            <strong>{mg.charAt(0).toUpperCase() + mg.slice(1)}</strong>
          </button>
        ))}
      </div>

      <div className="muscle-layout">
        <div className="panel anatomy-panel">
          <div className="panel-heading">
            <div>
              <h3>Body map</h3>
              <p>Click a region to inspect</p>
            </div>
            <div className="day-selector-row">
              <button
                className={`day-tab${side === 'front' ? ' active' : ''}`}
                onClick={() => setSide('front')}
              >
                Front
              </button>
              <button
                className={`day-tab${side === 'back' ? ' active' : ''}`}
                onClick={() => setSide('back')}
              >
                Back
              </button>
            </div>
          </div>

          <div className="anatomy-svg-wrap">
            <svg viewBox="0 0 200 320" width="200" height="300" aria-label="Interactive muscle anatomy map">
              {/* Head & Neck */}
              <circle cx="100" cy="30" r="18" fill="#E3E8DC" />
              <rect x="92" y="48" width="16" height="12" rx="4" fill="#E3E8DC" />

              {/* Shoulders */}
              <ellipse
                cx="62"
                cy="74"
                rx="16"
                ry="12"
                className={`anatomy-zone${selected === 'shoulders' ? ' selected' : ''}`}
                onClick={() => setSelected('shoulders')}
              />
              <ellipse
                cx="138"
                cy="74"
                rx="16"
                ry="12"
                className={`anatomy-zone${selected === 'shoulders' ? ' selected' : ''}`}
                onClick={() => setSelected('shoulders')}
              />

              {side === 'front' ? (
                <>
                  {/* Chest */}
                  <path
                    d="M72 64 Q100 60 128 64 L124 98 Q100 104 76 98 Z"
                    className={`anatomy-zone${selected === 'chest' ? ' selected' : ''}`}
                    onClick={() => setSelected('chest')}
                  />
                  {/* Core */}
                  <rect
                    x="80"
                    y="104"
                    width="40"
                    height="58"
                    rx="10"
                    className={`anatomy-zone${selected === 'core' ? ' selected' : ''}`}
                    onClick={() => setSelected('core')}
                  />
                </>
              ) : (
                /* Back */
                <path
                  d="M70 64 L130 64 L120 148 L80 148 Z"
                  className={`anatomy-zone${selected === 'back' ? ' selected' : ''}`}
                  onClick={() => setSelected('back')}
                />
              )}

              {/* Arms */}
              <rect
                x="42"
                y="88"
                width="16"
                height="72"
                rx="8"
                className={`anatomy-zone${selected === 'arms' ? ' selected' : ''}`}
                onClick={() => setSelected('arms')}
              />
              <rect
                x="142"
                y="88"
                width="16"
                height="72"
                rx="8"
                className={`anatomy-zone${selected === 'arms' ? ' selected' : ''}`}
                onClick={() => setSelected('arms')}
              />

              {/* Legs */}
              <rect
                x="72"
                y="172"
                width="24"
                height="118"
                rx="11"
                className={`anatomy-zone${selected === 'legs' ? ' selected' : ''}`}
                onClick={() => setSelected('legs')}
              />
              <rect
                x="104"
                y="172"
                width="24"
                height="118"
                rx="11"
                className={`anatomy-zone${selected === 'legs' ? ' selected' : ''}`}
                onClick={() => setSelected('legs')}
              />
            </svg>
          </div>
        </div>

        <div className="panel muscle-detail-panel">
          <div className="detail-kicker">
            <Target size={15} /> MUSCLE FOCUS
          </div>
          <h2>{info.label}</h2>
          <p className="muscle-role">{info.role}</p>

          <div className="muscle-info-cards">
            <div>
              <span>BEGINNER FORM TIP</span>
              <p>{info.beginnerTip}</p>
            </div>
            <div>
              <span>RECOVERY WINDOW</span>
              <p>{info.recoveryHours}</p>
            </div>
          </div>

          <h3 className="muscle-subhead">Recommended exercises ({matching.length})</h3>
          <div className="day-selector-row">
            {['All', 'Dumbbells', 'Machine', 'Cable', 'Bodyweight only', 'Home gym'].map(eq => (
              <button
                key={eq}
                className={`day-tab${equipFilter === eq ? ' active' : ''}`}
                onClick={() => setEquipFilter(eq)}
              >
                {eq}
              </button>
            ))}
          </div>
          <div className="muscle-ex-list">
            {matching.map(ex => (
              <button
                key={ex.id}
                className="muscle-ex-card"
                onClick={() => onSelectExercise(ex)}
              >
                <ExerciseDiagram pose={ex.pose} size={64} />
                <div>
                  <strong>{ex.name}</strong>
                  <span>{ex.equipment} · {ex.defaultSets} × {ex.defaultReps}</span>
                </div>
                <ArrowRight size={15} />
              </button>
            ))}
          </div>

          <div className="recovery-note">
            <ShieldCheck size={16} />
            <span>
              Original SVG diagrams are built in-app for offline clarity. Camera-based form analysis is not enabled in this version.
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
