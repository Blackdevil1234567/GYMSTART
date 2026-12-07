import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Dumbbell, ShieldCheck, Sparkles } from 'lucide-react'
import { Profile } from '../types'

interface Props {
  initialProfile: Profile
  onComplete: (profile: Profile) => void
  onSkip: () => void
}

export function OnboardingModal({ initialProfile, onComplete, onSkip }: Props) {
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<Profile>(initialProfile)

  const steps = ['Welcome', 'Your basics', 'Goal & level', 'Schedule & gear']

  function finish() {
    onComplete({
      ...draft,
      name: draft.name.trim() || 'Alex Morgan',
      onboardingComplete: true,
    })
  }

  return (
    <div className="modal-backdrop">
      <section className="profile-modal onboarding-modal" aria-label="Guided onboarding">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">STEP {step + 1} OF {steps.length} · {steps[step].toUpperCase()}</span>
            <h2>
              {step === 0 && 'Welcome to GYMSTART'}
              {step === 1 && 'Tell us your starting point'}
              {step === 2 && 'What brings you in?'}
              {step === 3 && 'Your weekly rhythm'}
            </h2>
          </div>
          <button className="button-subtle" onClick={onSkip}>Skip</button>
        </div>

        <div className="onboarding-progress" aria-hidden="true">
          {steps.map((label, idx) => (
            <span key={label} className={idx <= step ? 'active' : ''} />
          ))}
        </div>

        {step === 0 && (
          <div className="onboarding-body">
            <div className="onboarding-hero">
              <div className="brand-mark"><Dumbbell size={20} strokeWidth={2.4} /></div>
              <div>
                <strong>Start Strong. Train Smart. Grow Better.</strong>
                <p>No accounts, no cloud tracking, no pressure. Everything you log stays right on this device.</p>
              </div>
            </div>
            <ul className="onboarding-list">
              <li><Sparkles size={15} /><span>Beginner-friendly plans you can adjust anytime</span></li>
              <li><ShieldCheck size={15} /><span>Safe machine guides, weight guidance, and form cues</span></li>
              <li><Check size={15} /><span>Conservative progress suggestions based only on your logged sets</span></li>
            </ul>
          </div>
        )}

        {step === 1 && (
          <div className="profile-form">
            <label>
              First name or nickname
              <input
                value={draft.name}
                onChange={e => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. Alex"
              />
            </label>
            <div className="form-pair">
              <label>
                Age
                <input
                  type="number"
                  min={16}
                  max={100}
                  value={draft.age}
                  onChange={e => setDraft({ ...draft, age: Math.max(16, Number(e.target.value) || 16) })}
                />
              </label>
              <label>
                Height (cm)
                <input
                  type="number"
                  min={100}
                  max={240}
                  value={draft.height}
                  onChange={e => setDraft({ ...draft, height: Math.max(100, Number(e.target.value) || 100) })}
                />
              </label>
            </div>
            <label>
              Current weight (kg)
              <input
                type="number"
                min={30}
                max={250}
                value={draft.weight}
                onChange={e => setDraft({ ...draft, weight: Math.max(30, Number(e.target.value) || 30) })}
              />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="profile-form">
            <label>
              Primary goal
              <select value={draft.goal} onChange={e => setDraft({ ...draft, goal: e.target.value })}>
                {['Build strength', 'Build muscle', 'Fat loss', 'Body recomposition', 'General fitness'].map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </label>
            <label>
              Experience level
              <select value={draft.experience} onChange={e => setDraft({ ...draft, experience: e.target.value })}>
                {['Just getting started', 'Some experience', 'Regular training'].map(exp => (
                  <option key={exp} value={exp}>{exp}</option>
                ))}
              </select>
            </label>
            <div className="recovery-note">
              <ShieldCheck size={16} />
              <span>Starting light is always smart. You can change your goal or split whenever you like.</span>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="profile-form">
            <div className="form-pair">
              <label>
                Training days / week
                <select value={draft.days} onChange={e => setDraft({ ...draft, days: Number(e.target.value) })}>
                  {[2, 3, 4, 5, 6].map(d => (
                    <option key={d} value={d}>{d} days / week</option>
                  ))}
                </select>
              </label>
              <label>
                Session duration
                <select
                  value={draft.sessionMinutes}
                  onChange={e => setDraft({ ...draft, sessionMinutes: Number(e.target.value) })}
                >
                  {[25, 35, 45, 60, 75].map(m => (
                    <option key={m} value={m}>{m} minutes</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-pair">
              <label>
                Equipment access
                <select value={draft.equipment} onChange={e => setDraft({ ...draft, equipment: e.target.value })}>
                  {['Full gym', 'Dumbbells', 'Bodyweight only', 'Home gym'].map(eq => (
                    <option key={eq} value={eq}>{eq}</option>
                  ))}
                </select>
              </label>
              <label>
                Dietary preference
                <select
                  value={draft.dietPreference}
                  onChange={e => setDraft({ ...draft, dietPreference: e.target.value })}
                >
                  {['Vegetarian', 'Eggetarian', 'Non-Veg', 'Vegan'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Exercise limitations or injuries (optional)
              <input
                value={draft.limitations}
                onChange={e => setDraft({ ...draft, limitations: e.target.value })}
                placeholder="e.g. sensitive knees, lower back stiffness (optional)"
              />
            </label>
          </div>
        )}

        <div className="form-actions onboarding-actions">
          {step > 0 ? (
            <button className="button-subtle" onClick={() => setStep(s => s - 1)}>
              <ArrowLeft size={14} /> Back
            </button>
          ) : (
            <span />
          )}
          {step < steps.length - 1 ? (
            <button className="button-primary" onClick={() => setStep(s => s + 1)}>
              Continue <ArrowRight size={15} />
            </button>
          ) : (
            <button className="button-primary" onClick={finish}>
              <Check size={15} /> Start my plan
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
