import { useMemo, useState } from 'react'
import { Award, Camera, Check, Clock3, Plus, ShieldCheck, Trash2, TrendingUp } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BodyMeasurement, Profile, ProgressPhoto, WorkoutSession } from '../types'
import { computeOverloadSuggestions, computePersonalRecords, computeSessionVolume } from '../utils/analytics'

interface Props {
  profile: Profile
  sessions: WorkoutSession[]
  measurements: BodyMeasurement[]
  photos: ProgressPhoto[]
  onAddMeasurement: (m: BodyMeasurement) => void
  onAddPhoto: (p: ProgressPhoto) => void
  onDeletePhoto: (id: string) => void
}

export function ProgressView({
  profile,
  sessions,
  measurements,
  photos,
  onAddMeasurement,
  onAddPhoto,
  onDeletePhoto,
}: Props) {
  const [weightKg, setWeightKg] = useState(profile.weight)
  const [waistCm, setWaistCm] = useState('')
  const [chestCm, setChestCm] = useState('')
  const [armCm, setArmCm] = useState('')
  const [photoLabel, setPhotoLabel] = useState('Week check-in')
  const [photoError, setPhotoError] = useState('')

  const sessionsThisWeek = sessions.filter(s => {
    const age = Math.floor((Date.now() - new Date(s.date).getTime()) / 86400000)
    return age >= 0 && age < 7
  }).length
  const weekGoal = Math.min(profile.days, 7)
  const bmi = profile.weight / Math.pow(profile.height / 100, 2)
  const calorieEstimate = Math.round(10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5)

  const records = useMemo(() => computePersonalRecords(sessions), [sessions])
  const overload = useMemo(() => computeOverloadSuggestions(sessions), [sessions])

  const volumeChartData = useMemo(
    () =>
      sessions.slice(-10).map(s => ({
        date: s.date.slice(5),
        volume: computeSessionVolume(s),
        minutes: s.minutes,
      })),
    [sessions],
  )

  function handleSaveMeasurement() {
    onAddMeasurement({
      id: `m-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      weightKg: Math.max(30, weightKg),
      waistCm: waistCm ? Number(waistCm) : undefined,
      chestCm: chestCm ? Number(chestCm) : undefined,
      armCm: armCm ? Number(armCm) : undefined,
    })
    setWaistCm('')
    setChestCm('')
    setArmCm('')
  }

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 450 * 1024) {
      setPhotoError('Please choose an image under 450 KB so it fits comfortably in local browser storage.')
      return
    }
    setPhotoError('')
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddPhoto({
          id: `photo-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          label: photoLabel.trim() || 'Check-in',
          dataUrl: reader.result,
        })
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <section className="secondary-page">
      <p className="eyebrow">YOUR WORK, YOUR STORY</p>
      <h1>Progress, at your pace.</h1>
      <p className="welcome-sub">
        Only sessions and measurements you record count here. Overload suggestions appear strictly from logged sets.
      </p>

      <div className="progress-cards">
        <div className="stat-card">
          <span className="stat-label">ALL-TIME WORKOUTS</span>
          <div className="stat-value">{sessions.length}</div>
          <div className="stat-foot">Every one is a win.</div>
        </div>
        <div className="stat-card">
          <span className="stat-label">THIS WEEK</span>
          <div className="stat-value">
            {sessionsThisWeek} <span className="stat-denom">/ {weekGoal}</span>
          </div>
          <div className="stat-foot">Your personal weekly intention</div>
        </div>
        <div className="stat-card">
          <span className="stat-label">BMI ESTIMATE</span>
          <div className="stat-value">{bmi.toFixed(1)}</div>
          <div className="stat-foot">A limited screening measure, not a diagnosis.</div>
        </div>
        <div className="stat-card">
          <span className="stat-label">CALORIE ESTIMATE</span>
          <div className="stat-value">
            {calorieEstimate}
            <span className="stat-unit"> kcal/day</span>
          </div>
          <div className="stat-foot">Rough resting estimate, not a target.</div>
        </div>
      </div>

      <div className="progress-two-col">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Session volume trend</h3>
              <p>Total kg lifted across your last {volumeChartData.length || 0} logged sessions</p>
            </div>
            <TrendingUp size={16} className="muted" />
          </div>
          {volumeChartData.length === 0 ? (
            <p className="empty-copy">Complete and log a workout session with weights to see your volume chart here.</p>
          ) : (
            <div className="progress-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={volumeChartData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="progFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9ad44b" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#9ad44b" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#eeefe9" strokeDasharray="3 4" />
                  <XAxis dataKey="date" tick={{ fill: '#9a9d94', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#9a9d94', fontSize: 10 }} axisLine={false} tickLine={false} width={38} />
                  <Tooltip />
                  <Area type="monotone" dataKey="volume" stroke="#8fc747" strokeWidth={2.5} fill="url(#progFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Conservative overload suggestions</h3>
              <p>Based strictly on your logged sets</p>
            </div>
          </div>
          {overload.length === 0 ? (
            <p className="empty-copy">
              No logged sets yet. Log your sets and reps in a session to unlock conservative progression notes.
            </p>
          ) : (
            <div className="overload-list">
              {overload.slice(0, 5).map(item => (
                <div className="overload-row" key={item.exerciseId}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.reason}</small>
                  </div>
                  <span className="plan-badge">{item.suggestion}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="progress-two-col">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Personal records (PRs)</h3>
              <p>Heaviest completed set per exercise</p>
            </div>
            <Award size={16} className="muted" />
          </div>
          {records.length === 0 ? (
            <p className="empty-copy">Records appear automatically as you complete weighted sets.</p>
          ) : (
            <div className="overload-list">
              {records.map(r => (
                <div className="overload-row" key={r.exerciseId}>
                  <div>
                    <strong>{r.name}</strong>
                    <small>Logged {r.date} · Est. 1RM ~{r.estimated1RmKg} kg</small>
                  </div>
                  <span className="plan-badge">{r.bestWeightKg} kg × {r.bestReps}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Body measurements</h3>
              <p>Optional local check-ins</p>
            </div>
          </div>
          <div className="measurement-form">
            <label>
              Weight (kg)
              <input type="number" step={0.1} value={weightKg} onChange={e => setWeightKg(Number(e.target.value) || 0)} />
            </label>
            <label>
              Waist (cm)
              <input type="number" step={0.5} value={waistCm} onChange={e => setWaistCm(e.target.value)} placeholder="Optional" />
            </label>
            <label>
              Chest (cm)
              <input type="number" step={0.5} value={chestCm} onChange={e => setChestCm(e.target.value)} placeholder="Optional" />
            </label>
            <label>
              Arm (cm)
              <input type="number" step={0.5} value={armCm} onChange={e => setArmCm(e.target.value)} placeholder="Optional" />
            </label>
          </div>
          <button className="button-subtle" onClick={handleSaveMeasurement}>
            <Plus size={14} /> Log check-in
          </button>
          {measurements.length > 0 && (
            <div className="measurement-list">
              {[...measurements].reverse().slice(0, 4).map(m => (
                <div className="history-row" key={m.id}>
                  <div>
                    <strong>{m.weightKg} kg</strong>
                    <span>
                      {m.date}
                      {m.waistCm ? ` · Waist ${m.waistCm} cm` : ''}
                      {m.chestCm ? ` · Chest ${m.chestCm} cm` : ''}
                      {m.armCm ? ` · Arm ${m.armCm} cm` : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="panel history-panel">
        <div className="panel-heading">
          <div>
            <h3>Private progress photos (device-only)</h3>
            <p>Stored strictly in this browser—never uploaded anywhere</p>
          </div>
          <Camera size={16} className="muted" />
        </div>
        <div className="session-add-row">
          <input
            value={photoLabel}
            onChange={e => setPhotoLabel(e.target.value)}
            placeholder="Label (e.g. Month 1)"
          />
          <label className="button-subtle photo-upload-btn">
            <Plus size={14} /> Add photo
            <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
          </label>
        </div>
        {photoError && <p className="qr-error">{photoError}</p>}
        {photos.length > 0 && (
          <div className="photo-grid">
            {photos.map(p => (
              <div className="photo-card" key={p.id}>
                <img src={p.dataUrl} alt={p.label} />
                <div className="photo-meta">
                  <div>
                    <strong>{p.label}</strong>
                    <span>{p.date}</span>
                  </div>
                  <button className="icon-button" aria-label="Delete photo" onClick={() => onDeletePhoto(p.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel history-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent sessions</h3>
            <p>Your locally saved workout history</p>
          </div>
        </div>
        {sessions.length === 0 ? (
          <p className="empty-copy">No sessions finished yet. Start your first workout from Overview or Workout plan.</p>
        ) : (
          [...sessions]
            .reverse()
            .slice(0, 10)
            .map(s => (
              <div className="history-row" key={s.id}>
                <div className="history-check"><Check size={15} /></div>
                <div>
                  <strong>{s.dayLabel || s.name}</strong>
                  <span>
                    {new Date(`${s.date}T12:00:00`).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {s.totalVolumeKg > 0 ? ` · ${s.totalVolumeKg} kg volume` : ''}
                    {s.notes ? ` · "${s.notes}"` : ''}
                  </span>
                </div>
                <div className="history-meta">
                  <Clock3 size={14} /> {s.minutes} min
                </div>
                <span className="history-count">{s.exercises} exercises</span>
              </div>
            ))
        )}
      </div>

      <div className="recovery-note">
        <ShieldCheck size={17} />
        <span>
          <strong>Your privacy matters.</strong> Progress data, measurements, and photos stay in this browser on this device. BMI and calorie figures are broad estimates, not medical diagnoses.
        </span>
      </div>
    </section>
  )
}
