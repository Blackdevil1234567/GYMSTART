import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowRight, ArrowUpRight, Award,
  CalendarDays, Check, ChevronLeft, ChevronRight, CircleHelp,
  Clock3, Dumbbell, Flame, Gauge, HeartPulse, Home, Menu,
  Moon, MoreHorizontal, QrCode, Search, Settings2, ShieldCheck, Sparkles, Sun, Target,
  TrendingUp, Utensils, Waves, X,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis,
} from 'recharts'
import { ActiveSessionView } from './components/ActiveSessionView'
import { ExerciseDiagram } from './components/ExerciseDiagram'
import { MuscleGuideView } from './components/MuscleGuideView'
import { NutritionSafetyView } from './components/NutritionSafetyView'
import { OnboardingModal } from './components/OnboardingModal'
import { PlanView } from './components/PlanView'
import { ProgressView } from './components/ProgressView'
import { QrMachineModal } from './components/QrMachineModal'
import { StartingWeightCalculator } from './components/StartingWeightCalculator'
import { EXERCISE_LIBRARY, MACHINE_GUIDES } from './data/exercises'
import {
  ActiveSessionDraft,
  BodyMeasurement,
  ExerciseDefinition,
  MachineGuide,
  PlanDay,
  Profile,
  ProgressPhoto,
  Store,
  View,
  WorkoutPlan,
  WorkoutSession,
} from './types'
import { computePersonalRecords, computeSessionVolume } from './utils/analytics'
import { clearAllLocalData, exportStoreJson, readStore, writeStore } from './utils/storage'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10)
const displayDate = (date: Date) =>
  date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

function NavItem({
  icon: Icon,
  label,
  active,
  onClick,
  badge,
}: {
  icon: typeof Home
  label: string
  active: boolean
  onClick: () => void
  badge?: string
}) {
  return (
    <button className={`nav-item${active ? ' active' : ''}`} onClick={onClick}>
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
      {badge && <span className="nav-badge">{badge}</span>}
    </button>
  )
}

function App() {
  const [store, setStore] = useState<Store>(readStore)
  const [view, setView] = useState<View>('overview')
  const [profileOpen, setProfileOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [equipmentFilter, setEquipmentFilter] = useState<string>('All')
  const [selectedExercise, setSelectedExercise] = useState<ExerciseDefinition | null>(null)
  const [selectedMachine, setSelectedMachine] = useState<MachineGuide>(MACHINE_GUIDES[0])
  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [recoveryPending, setRecoveryPending] = useState<{ plan: WorkoutPlan; day: PlanDay } | null>(null)
  const [redFlags, setRedFlags] = useState<string[]>([])
  const [currentDay, setCurrentDay] = useState(new Date())
  const [draft, setDraft] = useState<Profile>(store.profile)
  const todayKey = daysAgo(0)

  const allExercises = useMemo(
    () => [...EXERCISE_LIBRARY, ...store.customExercises],
    [store.customExercises],
  )

  useEffect(() => {
    writeStore(store)
  }, [store])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const activePlan = useMemo(
    () => store.plans.find(p => p.id === store.activePlanId) ?? store.plans[0],
    [store.plans, store.activePlanId],
  )

  const sessionsThisWeek = store.sessions.filter(s => {
    const age = Math.floor((Date.now() - new Date(s.date).getTime()) / 86400000)
    return age >= 0 && age < 7
  }).length
  const weekGoal = Math.min(store.profile.days, 7)
  const plannedToday = store.sessions.some(s => s.date === todayKey)
  const bmi = store.profile.weight / Math.pow(store.profile.height / 100, 2)
  const calorieEstimate = Math.round(
    10 * store.profile.weight + 6.25 * store.profile.height - 5 * store.profile.age + 5,
  )
  const personalRecords = useMemo(() => computePersonalRecords(store.sessions), [store.sessions])

  const chartData = useMemo(() => {
    const logged = store.sessions.filter(s => {
      const age = Math.floor((Date.now() - new Date(s.date).getTime()) / 86400000)
      return age >= 0 && age < 7
    })
    if (logged.length === 0) return days.map(day => ({ day, volume: 0 }))
    return days.map((day, i) => {
      const session = logged[i]
      if (!session) return { day, volume: 0 }
      const vol = computeSessionVolume(session)
      return { day, volume: vol > 0 ? vol : session.minutes * 20 }
    })
  }, [store.sessions])

  const weekDates = useMemo(() => {
    const date = new Date(currentDay)
    const mondayOffset = (date.getDay() + 6) % 7
    date.setDate(date.getDate() - mondayOffset)
    return days.map((day, i) => {
      const d = new Date(date)
      d.setDate(date.getDate() + i)
      return { day, date: d, today: d.toDateString() === new Date().toDateString() }
    })
  }, [currentDay])

  const weekLabel = `${weekDates[0].date.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
  })} – ${weekDates[6].date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}`

  const filteredExercises = allExercises.filter(e => {
    const matchesEquip = equipmentFilter === 'All' || e.equipment === equipmentFilter
    const matchesQuery = `${e.name} ${e.primaryMuscle} ${e.equipment}`
      .toLowerCase()
      .includes(query.toLowerCase())
    return matchesEquip && matchesQuery
  })

  const filteredMachines = MACHINE_GUIDES.filter(m =>
    `${m.title} ${m.subtitle} ${m.muscleFocus} ${m.qrId}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  )

  function updateProfile() {
    setStore(s => ({ ...s, profile: draft }))
    setEditing(false)
    setProfileOpen(false)
    setNotice('Your fitness profile is saved.')
  }

  function requestStartWorkoutDay(plan: WorkoutPlan, day: PlanDay) {
    if (store.activeSession) {
      setView('plan')
      setNotice('Resumed your active workout session.')
      return
    }
    setRedFlags([])
    setRecoveryPending({ plan, day })
  }

  function startWorkoutDay(plan: WorkoutPlan, day: PlanDay) {
    if (store.activeSession) {
      setView('plan')
      setNotice('Resumed your active workout session.')
      return
    }
    const newSession: ActiveSessionDraft = {
      id: `session-${Date.now()}`,
      startedAt: new Date().toISOString(),
      planId: plan.id,
      planName: plan.name,
      dayId: day.id,
      dayLabel: day.label,
      exercises: day.exercises.map(item => {
        const def = allExercises.find(e => e.id === item.exerciseId)
        return {
          exerciseId: item.exerciseId,
          name: def?.name ?? item.exerciseId,
          muscle: def?.primaryMuscle ?? 'Full body',
          targetReps: item.repRange,
          restSeconds: item.restSeconds,
          sets: Array.from({ length: item.sets }, (_, i) => ({
            setNumber: i + 1,
            weightKg: 0,
            reps: 10,
            completed: false,
          })),
          notes: '',
        }
      }),
      notes: '',
    }
    setStore(s => ({ ...s, activeSession: newSession }))
    setView('plan')
    setNotice(`Started ${day.label}. Log your sets at your own pace.`)
  }

  function finishActiveSession() {
    const active = store.activeSession
    if (!active) return
    const finishedAt = new Date().toISOString()
    const minutes = Math.max(
      1,
      Math.round((Date.now() - new Date(active.startedAt).getTime()) / 60000),
    )
    const totalVolumeKg = Math.round(
      active.exercises.reduce(
        (sum, ex) =>
          sum + ex.sets.reduce((sSum, s) => (s.completed ? sSum + s.weightKg * s.reps : sSum), 0),
        0,
      ),
    )
    const completedSession: WorkoutSession = {
      id: active.id,
      date: todayKey,
      startedAt: active.startedAt,
      finishedAt,
      name: active.planName,
      dayLabel: active.dayLabel,
      minutes,
      exercises: active.exercises.length,
      loggedExercises: active.exercises,
      totalVolumeKg,
      notes: active.notes,
    }
    setStore(s => ({
      ...s,
      activeSession: null,
      sessions: [...s.sessions, completedSession],
    }))
    setView('progress')
    setNotice('Session saved to your local history!')
  }

  function handleSavePlan(updated: WorkoutPlan) {
    setStore(s => {
      const exists = s.plans.some(p => p.id === updated.id)
      return {
        ...s,
        plans: exists ? s.plans.map(p => (p.id === updated.id ? updated : p)) : [...s.plans, updated],
      }
    })
    setNotice('Workout plan updated.')
  }

  function handleExportData() {
    const json = exportStoreJson(store)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gymstart-backup-${todayKey}.json`
    a.click()
    URL.revokeObjectURL(url)
    setNotice('Exported your local GYMSTART backup.')
  }

  function handleDeleteAllData() {
    const fresh = clearAllLocalData()
    setStore(fresh)
    setDraft(fresh.profile)
    setView('overview')
    setNotice('All local data has been erased from this browser.')
  }

  const breadcrumbLabel =
    view === 'overview'
      ? 'Overview'
      : view === 'plan'
        ? store.activeSession
          ? 'Active session'
          : 'Workout plan'
        : view === 'library'
          ? 'Exercise library'
          : view === 'academy'
            ? 'Machine academy'
            : view === 'muscles'
              ? 'Muscle guide'
              : view === 'nutrition'
                ? 'Food & safety'
                : 'Progress'

  const starterPreview = activePlan.days[0]?.exercises.slice(0, 3) ?? []

  const nav = (
    <>
      <div className="sidebar-brand">
        <div className="brand-mark">
          <Dumbbell size={19} strokeWidth={2.4} />
        </div>
        <span>
          gym<span className="brand-light">start</span>
        </span>
        <button
          className="sidebar-collapse"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        >
          <X size={18} />
        </button>
      </div>
      <div className="side-label">YOUR SPACE</div>
      <nav className="primary-nav">
        <NavItem
          icon={Home}
          label="Overview"
          active={view === 'overview'}
          onClick={() => {
            setView('overview')
            setMobileOpen(false)
          }}
        />
        <NavItem
          icon={CalendarDays}
          label="Workout plan"
          active={view === 'plan'}
          badge={store.activeSession ? 'LIVE' : undefined}
          onClick={() => {
            setView('plan')
            setMobileOpen(false)
          }}
        />
        <NavItem
          icon={Dumbbell}
          label="Exercise library"
          active={view === 'library'}
          badge={String(allExercises.length)}
          onClick={() => {
            setView('library')
            setMobileOpen(false)
          }}
        />
        <NavItem
          icon={Activity}
          label="Progress"
          active={view === 'progress'}
          onClick={() => {
            setView('progress')
            setMobileOpen(false)
          }}
        />
      </nav>
      <div className="side-label learn-label">LEARN</div>
      <nav className="primary-nav">
        <NavItem
          icon={Gauge}
          label="Machine academy"
          active={view === 'academy'}
          onClick={() => {
            setView('academy')
            setMobileOpen(false)
          }}
          badge={String(MACHINE_GUIDES.length)}
        />
        <NavItem
          icon={Target}
          label="Muscle guide"
          active={view === 'muscles'}
          onClick={() => {
            setView('muscles')
            setMobileOpen(false)
          }}
        />
        <NavItem
          icon={Utensils}
          label="Food & safety"
          active={view === 'nutrition'}
          onClick={() => {
            setView('nutrition')
            setMobileOpen(false)
          }}
        />
      </nav>
      <div className="sidebar-spacer" />
      <button
        className="coach-card coach-button"
        onClick={() => {
          setView('academy')
          setQrModalOpen(true)
          setMobileOpen(false)
        }}
      >
        <div className="coach-icon">
          <QrCode size={17} />
        </div>
        <div>
          <strong>Scan a machine</strong>
          <p>Offline QR & setup guides.</p>
        </div>
        <ArrowRight size={15} className="coach-arrow" />
      </button>
      <button
        className="side-profile"
        onClick={() => {
          setDraft(store.profile)
          setProfileOpen(true)
        }}
      >
        <div className="avatar">
          {store.profile.name
            .split(' ')
            .map(s => s[0])
            .join('')
            .slice(0, 2)}
        </div>
        <div className="profile-copy">
          <strong>{store.profile.name}</strong>
          <span>{store.profile.experience}</span>
        </div>
        <MoreHorizontal size={20} className="muted" />
      </button>
    </>
  )

  return (
    <div className={`app-shell${store.theme === 'dark' ? ' theme-dark' : ''}`}>
      <aside className={`sidebar${mobileOpen ? ' sidebar-open' : ''}`}>{nav}</aside>
      {mobileOpen && (
        <button
          className="sidebar-shade"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div className="workspace">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            My training <ChevronRight size={14} /> <strong>{breadcrumbLabel}</strong>
          </div>
          <div className="top-actions">
            <span className="sync-state">
              <span className="online-dot" /> Saved on this device
            </span>
            <span className="top-divider" />
            <button
              className="icon-button"
              title="Toggle light/dark theme"
              aria-label="Toggle theme"
              onClick={() =>
                setStore(s => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
              }
            >
              {store.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="icon-button"
              title="Help"
              onClick={() =>
                setNotice('Tip: Start light, keep every rep controlled, and rest when you need to.')
              }
            >
              <CircleHelp size={19} />
            </button>
            <button
              className="top-avatar"
              onClick={() => {
                setDraft(store.profile)
                setProfileOpen(true)
              }}
            >
              {store.profile.name
                .split(' ')
                .map(s => s[0])
                .join('')
                .slice(0, 2)}
            </button>
          </div>
        </header>

        <main className="main-content">
          {view === 'overview' && (
            <>
              <div className="welcome-row">
                <div>
                  <p className="eyebrow">{displayDate(new Date()).toUpperCase()}</p>
                  <h1>
                    Good morning, {store.profile.name.split(' ')[0]}{' '}
                    <span className="wave">✳</span>
                  </h1>
                  <p className="welcome-sub">
                    Small steps add up. You’re doing better than you think.
                  </p>
                </div>
                <button
                  className="profile-edit"
                  onClick={() => {
                    setDraft(store.profile)
                    setProfileOpen(true)
                  }}
                >
                  <Settings2 size={16} /> Edit profile
                </button>
              </div>

              <section className="hero-card">
                <div className="hero-copy">
                  <div className="hero-pill">
                    <span /> {store.activeSession ? 'SESSION IN PROGRESS' : 'YOUR NEXT STEP'}
                  </div>
                  <h2>
                    {store.activeSession ? (
                      <>
                        Resume your session,
                        <br />
                        at your own pace.
                      </>
                    ) : (
                      <>
                        Your first week,
                        <br />
                        at your own pace.
                      </>
                    )}
                  </h2>
                  <p>
                    {activePlan.name} ({activePlan.splitType}) — a steady session to help you feel at home in the gym.
                  </p>
                  <div className="hero-cta-row">
                    <button
                      className="button-primary"
                      onClick={() =>
                        store.activeSession
                          ? setView('plan')
                          : requestStartWorkoutDay(activePlan, activePlan.days[0])
                      }
                    >
                      <span>
                        {store.activeSession
                          ? 'Return to active workout'
                          : plannedToday
                            ? 'Start another session'
                            : 'Start today’s workout'}
                      </span>
                      <ArrowRight size={17} />
                    </button>
                    <span className="session-time">
                      <Clock3 size={15} /> About 40–45 min
                    </span>
                  </div>
                </div>
                <div className="hero-art">
                  <div className="art-orbit orbit-one" />
                  <div className="art-orbit orbit-two" />
                  <div className="art-sun" />
                  <div className="art-figure">
                    <div className="figure-head" />
                    <div className="figure-body" />
                    <div className="figure-arm arm-left" />
                    <div className="figure-arm arm-right" />
                    <div className="figure-leg leg-left" />
                    <div className="figure-leg leg-right" />
                  </div>
                  <div className="art-spark spark-a">✳</div>
                  <div className="art-spark spark-b">✦</div>
                  <div className="art-caption">ONE REP AT A TIME</div>
                </div>
                <div className="hero-grain" />
              </section>

              <section className="stat-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span className="stat-icon icon-lime">
                      <CalendarDays size={17} />
                    </span>
                    <span className="stat-label">THIS WEEK</span>
                    <span className="stat-more">···</span>
                  </div>
                  <div className="stat-value">
                    {sessionsThisWeek}
                    <span className="stat-denom"> / {weekGoal}</span>
                  </div>
                  <div className="stat-foot">
                    <span className="foot-positive">
                      <ArrowUpRight size={13} /> On your way
                    </span>
                    <span className="muted">sessions</span>
                  </div>
                  <div className="mini-progress">
                    <span
                      style={{
                        width: `${Math.min(100, (sessionsThisWeek / Math.max(1, weekGoal)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span className="stat-icon icon-peach">
                      <Flame size={17} />
                    </span>
                    <span className="stat-label">TOTAL WORKOUTS</span>
                    <span className="stat-more">···</span>
                  </div>
                  <div className="stat-value">
                    {store.sessions.length}
                    <span className="stat-unit"> sessions</span>
                  </div>
                  <div className="stat-foot">
                    <span className="foot-positive">
                      <TrendingUp size={13} /> Showing up counts
                    </span>
                  </div>
                  <div className="stat-sparkline">
                    <span /><span /><span /><span /><span /><span /><span />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span className="stat-icon icon-lavender">
                      <HeartPulse size={17} />
                    </span>
                    <span className="stat-label">BODY WEIGHT</span>
                    <span className="stat-more">···</span>
                  </div>
                  <div className="stat-value">
                    {store.profile.weight}
                    <span className="stat-unit"> kg</span>
                  </div>
                  <div className="stat-foot">
                    <span className="muted">Your latest check-in</span>
                    <button className="text-link" onClick={() => setView('progress')}>
                      Update <ArrowRight size={12} />
                    </button>
                  </div>
                  <div className="weight-line">
                    <span /><span />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span className="stat-icon icon-blue">
                      <Award size={17} />
                    </span>
                    <span className="stat-label">PERSONAL RECORDS</span>
                    <span className="stat-more">···</span>
                  </div>
                  <div className="stat-value">
                    {personalRecords.length > 0 ? personalRecords.length : '—'}
                    <span className="stat-unit">
                      {personalRecords.length > 0 ? ' lifts' : ' not yet'}
                    </span>
                  </div>
                  <div className="stat-foot">
                    <span className="muted">
                      {personalRecords.length > 0
                        ? `Top: ${personalRecords[0].bestWeightKg} kg`
                        : 'They’ll show up as you train'}
                    </span>
                  </div>
                  <div className="record-dots">
                    <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
                  </div>
                </div>
              </section>

              <section className="middle-grid">
                <div className="panel weekly-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Your week</h3>
                      <p>A rhythm that works for you</p>
                    </div>
                    <div className="week-controls">
                      <button
                        className="week-arrow"
                        aria-label="Previous week"
                        onClick={() => setCurrentDay(d => new Date(d.getTime() - 7 * 86400000))}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span>{weekLabel}</span>
                      <button
                        className="week-arrow"
                        aria-label="Next week"
                        onClick={() => setCurrentDay(d => new Date(d.getTime() + 7 * 86400000))}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="week-days">
                    {weekDates.map(({ day, date, today }) => {
                      const done = store.sessions.some(
                        s => s.date === date.toISOString().slice(0, 10),
                      )
                      const isRest = day === 'Sun'
                      return (
                        <div className={`day-column${today ? ' day-today' : ''}`} key={day}>
                          <span className="day-label">{day}</span>
                          <button
                            className={`day-circle${done ? ' day-done' : ''}${
                              today ? ' day-current' : ''
                            }`}
                            onClick={() =>
                              done
                                ? setView('progress')
                                : setNotice(
                                    isRest
                                      ? 'Rest days are part of the plan. Recovery helps you grow.'
                                      : `${day} is a good day for a gentle session if you feel rested.`,
                                  )
                            }
                          >
                            {done ? <Check size={15} /> : <span>{date.getDate()}</span>}
                          </button>
                          <span className={`day-note${isRest ? ' rest-note' : ''}`}>
                            {done ? 'Done' : isRest ? 'Rest' : '—'}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                  <div className="week-bottom">
                    <span>
                      <span className="legend-dot done-dot" /> Completed
                    </span>
                    <span>
                      <span className="legend-dot today-dot" /> Today
                    </span>
                    <button onClick={() => setView('plan')}>
                      See my plan <ArrowRight size={13} />
                    </button>
                  </div>
                </div>

                <div className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Moving forward</h3>
                      <p>Your activity this week</p>
                    </div>
                    <button
                      className="more-button"
                      aria-label="Activity information"
                      onClick={() =>
                        setNotice('Every recorded session counts, whatever its length.')
                      }
                    >
                      ···
                    </button>
                  </div>
                  <div className="activity-summary">
                    <strong>{sessionsThisWeek}</strong>
                    <span>sessions logged</span>
                    <div className="activity-trend">
                      <ArrowUpRight size={14} /> Keep it steady
                    </div>
                  </div>
                  <div className="activity-chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartData}
                        margin={{ top: 8, right: 1, left: 1, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#9ad44b" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#9ad44b" stopOpacity={0.015} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} stroke="#eeefe9" strokeDasharray="3 4" />
                        <XAxis
                          dataKey="day"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#a4a69e', fontSize: 10, fontFamily: 'Inter, sans-serif' }}
                          tickMargin={8}
                        />
                        <Area
                          type="monotone"
                          dataKey="volume"
                          stroke="#8fc747"
                          strokeWidth={2.5}
                          fill="url(#activityFill)"
                          dot={{ r: 3.5, fill: '#fff', stroke: '#8fc747', strokeWidth: 2 }}
                          activeDot={{ r: 5, fill: '#8fc747', stroke: '#fff', strokeWidth: 2 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="chart-caption">
                    <span>
                      <span className="chart-key" /> Volume & effort
                    </span>
                    <span>WEEKLY VIEW</span>
                  </div>
                </div>
              </section>

              <section className="bottom-grid">
                <div className="panel today-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>A good place to start</h3>
                      <p>
                        {activePlan.name} · {store.profile.days} days / week
                      </p>
                    </div>
                    <span className="plan-badge">
                      <Sparkles size={12} /> YOUR PLAN
                    </span>
                  </div>
                  <div className="exercise-list">
                    {starterPreview.map((item, i) => {
                      const def = allExercises.find(e => e.id === item.exerciseId)
                      if (!def) return null
                      return (
                        <div className="exercise-row" key={item.exerciseId}>
                          <span className="exercise-number">0{i + 1}</span>
                          <div className="exercise-copy">
                            <strong>{def.name}</strong>
                            <span>{def.primaryMuscle}</span>
                          </div>
                          <span className="exercise-sets">
                            {item.sets} × {item.repRange}
                          </span>
                          <ChevronRight size={15} className="exercise-chevron" />
                        </div>
                      )
                    })}
                  </div>
                  <button className="panel-link" onClick={() => setView('plan')}>
                    See the whole session <ArrowRight size={14} />
                  </button>
                </div>

                <div className="insight-card">
                  <div className="insight-head">
                    <div className="insight-spark">
                      <Sparkles size={16} />
                    </div>
                    <span>YOUR LITTLE WIN</span>
                    <MoreHorizontal size={19} />
                  </div>
                  <p className="insight-quote">
                    “You showed up.
                    <br />
                    <em>That’s where progress begins.</em>”
                  </p>
                  <p className="insight-explain">
                    Every session is a promise you keep to yourself. Keep building, one workout at a time.
                  </p>
                  <div className="insight-footer">
                    <div className="insight-avatars">
                      <span>{store.profile.name.slice(0, 1)}</span>
                      <span>✳</span>
                      <span>↗</span>
                    </div>
                    <span>You’re building a habit</span>
                    <ArrowRight size={14} />
                  </div>
                  <div className="insight-decoration">✳</div>
                </div>
              </section>
              <footer className="footer-note">
                <ShieldCheck size={14} /> Fitness estimates are guides, not medical advice. Move at a pace that feels right for you.
              </footer>
            </>
          )}

          {view === 'plan' &&
            (store.activeSession ? (
              <ActiveSessionView
                session={store.activeSession}
                allExercises={allExercises}
                onChange={updated => setStore(s => ({ ...s, activeSession: updated }))}
                onFinish={finishActiveSession}
                onCancel={() => {
                  setStore(s => ({ ...s, activeSession: null }))
                  setNotice('Active session discarded.')
                }}
              />
            ) : (
              <PlanView
                plans={store.plans}
                activePlanId={store.activePlanId}
                allExercises={allExercises}
                onSelectPlan={planId => setStore(s => ({ ...s, activePlanId: planId }))}
                onSavePlan={handleSavePlan}
                onStartDay={requestStartWorkoutDay}
                onTip={msg => setNotice(msg)}
              />
            ))}

          {view === 'library' && (
            <section className="secondary-page">
              <p className="eyebrow">LEARN ONE MOVE AT A TIME</p>
              <h1>Exercise library</h1>
              <p className="welcome-sub">
                Clear, beginner-friendly movement guides with starting weight tips and original posture diagrams.
              </p>
              <div className="library-search">
                <Search size={18} />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search exercises, muscles, or equipment"
                />
                <span>{filteredExercises.length} MOVES</span>
              </div>
              <div className="day-selector-row">
                {['All', 'Dumbbells', 'Machine', 'Cable', 'Bodyweight only', 'Home gym'].map(eq => (
                  <button
                    key={eq}
                    className={`day-tab${equipmentFilter === eq ? ' active' : ''}`}
                    onClick={() => setEquipmentFilter(eq)}
                  >
                    {eq}
                  </button>
                ))}
              </div>
              <div className="library-grid">
                {filteredExercises.map(ex => (
                  <button
                    className="library-card"
                    key={ex.id}
                    onClick={() => setSelectedExercise(ex)}
                  >
                    <ExerciseDiagram pose={ex.pose} size={62} />
                    <div className="library-card-copy">
                      <span>
                        {ex.difficulty.toUpperCase()} · {ex.equipment.toUpperCase()}
                      </span>
                      <strong>{ex.name}</strong>
                      <small>
                        {ex.primaryMuscle} · {ex.defaultSets} × {ex.defaultReps}
                      </small>
                    </div>
                    <ArrowRight size={16} />
                  </button>
                ))}
              </div>
            </section>
          )}

          {view === 'academy' && (
            <section className="secondary-page">
              <div className="academy-header-row">
                <div>
                  <p className="eyebrow">WALK IN WITH CONFIDENCE</p>
                  <h1>The machine academy</h1>
                  <p className="welcome-sub">
                    Friendly, step-by-step introductions to {MACHINE_GUIDES.length} common gym machines—available offline anytime.
                  </p>
                </div>
                <button className="button-primary" onClick={() => setQrModalOpen(true)}>
                  <QrCode size={16} /> QR scan & IDs
                </button>
              </div>
              <div className="library-search">
                <Search size={18} />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search machines or IDs (e.g. Chest press, GS-MACH-01)"
                />
                <span>{filteredMachines.length} MACHINES</span>
              </div>
              <div className="academy-grid">
                {filteredMachines.map((m, idx) => (
                  <button
                    className={`academy-card ${m.tone}${
                      selectedMachine.id === m.id ? ' academy-selected' : ''
                    }`}
                    key={m.id}
                    onClick={() => setSelectedMachine(m)}
                  >
                    <div className="machine-art">
                      <div className="machine-figure">
                        <span>{m.mark}</span>
                      </div>
                      <span className="machine-tag">{m.category}</span>
                      <span className="machine-number">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="machine-copy">
                      <div>
                        <strong>{m.title}</strong>
                        <span>{m.subtitle}</span>
                      </div>
                      <ArrowRight size={17} />
                    </div>
                  </button>
                ))}
              </div>

              <div className="panel machine-detail">
                <div className="machine-detail-head">
                  <div>
                    <div className="detail-kicker">
                      <Gauge size={16} /> {selectedMachine.qrId} · {selectedMachine.muscleFocus.toUpperCase()}
                    </div>
                    <h2>{selectedMachine.title}</h2>
                  </div>
                  <button className="button-subtle" onClick={() => setQrModalOpen(true)}>
                    <QrCode size={14} /> Show QR code
                  </button>
                </div>
                <p>{selectedMachine.description}</p>
                <p className="starting-load-pill">
                  <strong>Beginner starting load:</strong> {selectedMachine.beginnerStartingLoad}
                </p>
                <p className="starting-load-pill">
                  <strong>Breathing:</strong> {selectedMachine.breathingTechnique}
                </p>
                <div className="machine-steps">
                  {selectedMachine.setupSteps.map((step, i) => (
                    <div key={step.title}>
                      <span>0{i + 1}</span>
                      <strong>{step.title}</strong>
                      <small>{step.detail}</small>
                    </div>
                  ))}
                </div>
                <div className="recovery-note">
                  <ShieldCheck size={17} />
                  <span>
                    <strong>Common mistake:</strong> {selectedMachine.commonMistake}{' '}
                    <strong>Safety:</strong> {selectedMachine.safetyNote}{' '}
                    <strong>Related:</strong> {selectedMachine.relatedExercises.join(', ')}.
                  </span>
                </div>
              </div>
              <StartingWeightCalculator />
            </section>
          )}

          {view === 'muscles' && (
            <MuscleGuideView
              exercises={allExercises}
              onSelectExercise={ex => setSelectedExercise(ex)}
            />
          )}

          {view === 'progress' && (
            <ProgressView
              profile={store.profile}
              sessions={store.sessions}
              measurements={store.measurements}
              photos={store.photos}
              onAddMeasurement={(m: BodyMeasurement) => {
                setStore(s => ({
                  ...s,
                  profile: { ...s.profile, weight: m.weightKg },
                  measurements: [...s.measurements, m],
                }))
                setNotice('Body measurement saved locally.')
              }}
              onAddPhoto={(p: ProgressPhoto) => {
                setStore(s => ({ ...s, photos: [...s.photos, p] }))
                setNotice('Progress photo saved on this device.')
              }}
              onDeletePhoto={id => {
                setStore(s => ({ ...s, photos: s.photos.filter(p => p.id !== id) }))
                setNotice('Photo removed.')
              }}
            />
          )}

          {view === 'nutrition' && (
            <NutritionSafetyView
              profile={store.profile}
              todayLog={
                store.nutritionLogs.find(l => l.date === todayKey) ?? {
                  date: todayKey,
                  calories: 0,
                  proteinG: 0,
                  waterMl: 0,
                  meals: [],
                }
              }
              onUpdateNutrition={log =>
                setStore(s => ({
                  ...s,
                  nutritionLogs: [
                    ...s.nutritionLogs.filter(l => l.date !== log.date),
                    log,
                  ],
                }))
              }
              onUpdateProfile={p => setStore(s => ({ ...s, profile: p }))}
              onExportData={handleExportData}
              onDeleteAllData={handleDeleteAllData}
              onNotice={setNotice}
            />
          )}
        </main>
      </div>

      {!store.profile.onboardingComplete && (
        <OnboardingModal
          initialProfile={store.profile}
          onComplete={p => {
            setStore(s => ({ ...s, profile: p }))
            setDraft(p)
            setNotice('Welcome! Your beginner workspace is ready.')
          }}
          onSkip={() => {
            setStore(s => ({
              ...s,
              profile: { ...s.profile, onboardingComplete: true },
            }))
          }}
        />
      )}

      {selectedExercise && (
        <div className="modal-backdrop" onClick={() => setSelectedExercise(null)}>
          <section className="profile-modal exercise-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">
                  {selectedExercise.equipment.toUpperCase()} · {selectedExercise.primaryMuscle.toUpperCase()}
                </span>
                <h2>{selectedExercise.name}</h2>
              </div>
              <button
                className="icon-button"
                aria-label="Close"
                onClick={() => setSelectedExercise(null)}
              >
                <X size={19} />
              </button>
            </div>
            <div className="exercise-modal-top">
              <ExerciseDiagram pose={selectedExercise.pose} size={110} />
              <div>
                <strong>Beginner weight guidance</strong>
                <p>{selectedExercise.beginnerWeightGuidance}</p>
                <span className="plan-badge">
                  {selectedExercise.defaultSets} × {selectedExercise.defaultReps} · Rest {selectedExercise.restSeconds}s
                </span>
              </div>
            </div>
            <div className="exercise-modal-section">
              <h3>Step-by-step technique</h3>
              <ol>
                {selectedExercise.techniqueSteps.map(step => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <div className="form-pair">
              <div className="exercise-modal-section">
                <h3>Helpful cues</h3>
                <ul>
                  {selectedExercise.cues.map(c => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div className="exercise-modal-section">
                <h3>Mistakes to avoid</h3>
                <ul>
                  {selectedExercise.mistakesToAvoid.map(m => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      )}

      {recoveryPending && (
        <div className="modal-backdrop" onClick={() => setRecoveryPending(null)}>
          <section className="profile-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">PRE-WORKOUT SAFETY CHECK-IN</span>
                <h2>How does your body feel today?</h2>
              </div>
              <button className="icon-button" aria-label="Close" onClick={() => setRecoveryPending(null)}>
                <X size={19} />
              </button>
            </div>
            <p className="empty-copy">
              Quickly check if you are experiencing any concerning symptoms before starting{' '}
              <strong>{recoveryPending.day.label}</strong>:
            </p>
            <div className="recovery-checklist">
              {[
                'Severe or unusual muscle pain',
                'Significant swelling or unusual weakness',
                'Dark urine or reduced urination',
                'Chest pain, dizziness, or breathing difficulty',
              ].map(flag => {
                const checked = redFlags.includes(flag)
                return (
                  <label key={flag} className="recovery-check-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setRedFlags(prev =>
                          checked ? prev.filter(f => f !== flag) : [...prev, flag],
                        )
                      }
                    />
                    <span>{flag}</span>
                  </label>
                )
              })}
            </div>
            {redFlags.length > 0 ? (
              <div className="recovery-note recovery-alert">
                <HeartPulse size={17} />
                <span>
                  <strong>Please pause training today.</strong> These symptoms can require medical evaluation. Do not push through—rest and seek qualified medical care.
                </span>
              </div>
            ) : (
              <div className="form-actions" style={{ marginTop: 14 }}>
                <button className="button-subtle" onClick={() => setRecoveryPending(null)}>
                  Take a rest day
                </button>
                <button
                  className="button-primary"
                  onClick={() => {
                    const pending = recoveryPending
                    setRecoveryPending(null)
                    startWorkoutDay(pending.plan, pending.day)
                  }}
                >
                  <Check size={15} /> I feel ready—start session
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {qrModalOpen && (
        <QrMachineModal
          machine={selectedMachine}
          onSelectMachine={m => {
            setSelectedMachine(m)
            setView('academy')
            setNotice(`Opened offline guide for ${m.title} (${m.qrId}).`)
          }}
          onClose={() => setQrModalOpen(false)}
        />
      )}

      {profileOpen && (
        <div className="modal-backdrop" onClick={() => setProfileOpen(false)}>
          <section className="profile-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">YOUR STARTING POINT</span>
                <h2>Your fitness profile</h2>
              </div>
              <button
                className="icon-button"
                aria-label="Close"
                onClick={() => setProfileOpen(false)}
              >
                <X size={19} />
              </button>
            </div>
            {editing ? (
              <div className="profile-form">
                <label>
                  Your name
                  <input
                    value={draft.name}
                    onChange={e => setDraft({ ...draft, name: e.target.value })}
                  />
                </label>
                <div className="form-pair">
                  <label>
                    Age
                    <input
                      type="number"
                      min="16"
                      max="100"
                      value={draft.age}
                      onChange={e => setDraft({ ...draft, age: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    Height (cm)
                    <input
                      type="number"
                      min="100"
                      max="240"
                      value={draft.height}
                      onChange={e => setDraft({ ...draft, height: Number(e.target.value) })}
                    />
                  </label>
                </div>
                <div className="form-pair">
                  <label>
                    Weight (kg)
                    <input
                      type="number"
                      min="30"
                      max="250"
                      value={draft.weight}
                      onChange={e => setDraft({ ...draft, weight: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    Training days / week
                    <select
                      value={draft.days}
                      onChange={e => setDraft({ ...draft, days: Number(e.target.value) })}
                    >
                      {[2, 3, 4, 5, 6].map(n => (
                        <option value={n} key={n}>
                          {n} days
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  Your goal
                  <select
                    value={draft.goal}
                    onChange={e => setDraft({ ...draft, goal: e.target.value })}
                  >
                    {[
                      'Build strength',
                      'Build muscle',
                      'Fat loss',
                      'Body recomposition',
                      'General fitness',
                    ].map(g => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Experience
                  <select
                    value={draft.experience}
                    onChange={e => setDraft({ ...draft, experience: e.target.value })}
                  >
                    {['Just getting started', 'Some experience', 'Regular training'].map(g => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Equipment
                  <select
                    value={draft.equipment}
                    onChange={e => setDraft({ ...draft, equipment: e.target.value })}
                  >
                    {['Full gym', 'Dumbbells', 'Bodyweight only', 'Home gym'].map(g => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </label>
                <div className="form-actions">
                  <button className="button-subtle" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                  <button className="button-primary" onClick={updateProfile}>
                    <Check size={16} /> Save profile
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="profile-summary">
                  <div className="avatar avatar-large">
                    {store.profile.name
                      .split(' ')
                      .map(s => s[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <strong>{store.profile.name}</strong>
                    <span>
                      {store.profile.experience} · {store.profile.goal}
                    </span>
                  </div>
                </div>
                <div className="profile-facts">
                  <div>
                    <span>AGE</span>
                    <strong>{store.profile.age} years</strong>
                  </div>
                  <div>
                    <span>HEIGHT</span>
                    <strong>{store.profile.height} cm</strong>
                  </div>
                  <div>
                    <span>WEIGHT</span>
                    <strong>{store.profile.weight} kg</strong>
                  </div>
                  <div>
                    <span>TRAINING</span>
                    <strong>{store.profile.days} days / week</strong>
                  </div>
                  <div>
                    <span>EQUIPMENT</span>
                    <strong>{store.profile.equipment}</strong>
                  </div>
                </div>
                <div className="profile-estimates">
                  <div>
                    <span>BMI estimate</span>
                    <strong>{bmi.toFixed(1)}</strong>
                  </div>
                  <p>
                    BMI is a rough screening tool and doesn’t account for muscle, body composition, or individual health. This isn’t a diagnosis.
                  </p>
                  <div className="estimate-divider" />
                  <div>
                    <span>Resting calorie estimate</span>
                    <strong>~{calorieEstimate} kcal / day</strong>
                  </div>
                  <p>
                    A formula-based estimate only. Your actual needs can vary based on activity and individual factors.
                  </p>
                </div>
                <button
                  className="button-primary modal-edit"
                  onClick={() => {
                    setDraft(store.profile)
                    setEditing(true)
                  }}
                >
                  <Settings2 size={16} /> Edit my details
                </button>
              </>
            )}
          </section>
        </div>
      )}

      {notice && (
        <div className="toast">
          <span className="toast-mark">
            <Check size={14} />
          </span>
          {notice}
          <button onClick={() => setNotice('')} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}
      <button
        className="mobile-help"
        aria-label="Help"
        onClick={() =>
          setNotice('Start light, keep every rep controlled, and rest when you need to.')
        }
      >
        <Waves size={19} />
      </button>
    </div>
  )
}

export default App
