import { useState } from 'react'
import { Bell, Download, Droplets, HeartPulse, Plus, Search, ShieldCheck, Trash2, Utensils } from 'lucide-react'
import { INDIAN_FOODS, SYMPTOM_GUIDES } from '../data/nutritionAndSafety'
import { NutritionDayLog, Profile } from '../types'

interface Props {
  profile: Profile
  todayLog: NutritionDayLog
  onUpdateNutrition: (log: NutritionDayLog) => void
  onUpdateProfile: (p: Profile) => void
  onExportData: () => void
  onDeleteAllData: () => void
  onNotice: (msg: string) => void
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function NutritionSafetyView({
  profile,
  todayLog,
  onUpdateNutrition,
  onUpdateProfile,
  onExportData,
  onDeleteAllData,
  onNotice,
}: Props) {
  const [foodQuery, setFoodQuery] = useState('')
  const [dietFilter, setDietFilter] = useState<'All' | 'Vegetarian' | 'Eggetarian' | 'Non-Veg'>('All')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [mealName, setMealName] = useState('')
  const [mealCal, setMealCal] = useState('')
  const [mealProt, setMealProt] = useState('')

  const filteredFoods = INDIAN_FOODS.filter(f => {
    const matchesDiet = dietFilter === 'All' || f.diet === dietFilter
    const matchesQuery = `${f.name} ${f.category} ${f.note}`.toLowerCase().includes(foodQuery.toLowerCase())
    return matchesDiet && matchesQuery
  })

  const proteinRangeLow = Math.round(profile.weight * 1.0)
  const proteinRangeHigh = Math.round(profile.weight * 1.4)

  async function toggleReminders() {
    if (!profile.remindersEnabled) {
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission()
      }
      onUpdateProfile({ ...profile, remindersEnabled: true })
      onNotice('Workout reminders enabled locally.')
    } else {
      onUpdateProfile({ ...profile, remindersEnabled: false })
      onNotice('Workout reminders paused.')
    }
  }

  function sendTestNotification() {
    if (!('Notification' in window)) {
      onNotice('Browser notifications are not supported on this device.')
      return
    }
    if (Notification.permission === 'granted') {
      new Notification('GYMSTART reminder', {
        body: 'Time for a steady, beginner-friendly session when you feel ready.',
      })
    } else {
      Notification.requestPermission().then(perm => {
        if (perm === 'granted') {
          new Notification('GYMSTART reminder', {
            body: 'Notifications are now enabled for your training days.',
          })
        } else {
          onNotice('Notification permission was not granted in the browser.')
        }
      })
    }
  }

  function toggleReminderDay(day: string) {
    const exists = profile.reminderDays.includes(day)
    const nextDays = exists
      ? profile.reminderDays.filter(d => d !== day)
      : [...profile.reminderDays, day]
    onUpdateProfile({ ...profile, reminderDays: nextDays })
  }

  return (
    <section className="secondary-page">
      <p className="eyebrow">FUEL, RECOVERY & PRIVACY</p>
      <h1>Food, safety & your data</h1>
      <p className="welcome-sub">
        Everyday Indian nutrition references, symptom safety guidance, optional reminders, and full control over your local data.
      </p>

      <div className="panel nutrition-guide-banner">
        <div className="panel-heading">
          <div>
            <h3>Today’s nutrition & hydration tracker</h3>
            <p>
              For {profile.weight} kg bodyweight, a gentle beginner protein range is roughly{' '}
              <strong>{proteinRangeLow}–{proteinRangeHigh} g/day</strong>.
            </p>
          </div>
          <Utensils size={18} className="muted" />
        </div>
        <div className="nutrition-stats-row">
          <div className="nutrition-pill"><span>CALORIES</span><strong>{todayLog.calories} kcal</strong></div>
          <div className="nutrition-pill"><span>PROTEIN</span><strong>{todayLog.proteinG} g</strong></div>
          <div className="nutrition-pill">
            <span>WATER</span>
            <strong>{(todayLog.waterMl / 1000).toFixed(2)} L</strong>
          </div>
          <button
            className="button-subtle"
            onClick={() => onUpdateNutrition({ ...todayLog, waterMl: todayLog.waterMl + 250 })}
          >
            <Droplets size={14} /> +250 ml water
          </button>
        </div>
        <div className="session-add-row">
          <input
            value={mealName}
            onChange={e => setMealName(e.target.value)}
            placeholder="Meal (e.g. Dal + 2 rotis)"
          />
          <input
            type="number"
            min={0}
            value={mealCal}
            onChange={e => setMealCal(e.target.value)}
            placeholder="kcal"
            style={{ maxWidth: 90 }}
          />
          <input
            type="number"
            min={0}
            value={mealProt}
            onChange={e => setMealProt(e.target.value)}
            placeholder="Protein (g)"
            style={{ maxWidth: 100 }}
          />
          <button
            className="button-primary"
            onClick={() => {
              if (!mealName.trim()) return
              onUpdateNutrition({
                ...todayLog,
                calories: todayLog.calories + (Number(mealCal) || 0),
                proteinG: todayLog.proteinG + (Number(mealProt) || 0),
                meals: [...todayLog.meals, `${mealName.trim()} (${Number(mealCal) || 0} kcal, ${Number(mealProt) || 0}g P)`],
              })
              setMealName('')
              setMealCal('')
              setMealProt('')
            }}
          >
            <Plus size={14} /> Log meal
          </button>
        </div>
        {todayLog.meals.length > 0 && (
          <div className="logged-meals-list">
            {todayLog.meals.map((m, i) => (
              <span key={`${m}-${i}`} className="plan-badge">{m}</span>
            ))}
          </div>
        )}
      </div>

      <div className="library-search">
        <Search size={18} />
        <input
          value={foodQuery}
          onChange={e => setFoodQuery(e.target.value)}
          placeholder="Search Indian foods (paneer, dal, soya, idli, roti, eggs...)"
        />
        <span>{filteredFoods.length} ITEMS</span>
      </div>

      <div className="day-selector-row">
        {(['All', 'Vegetarian', 'Eggetarian', 'Non-Veg'] as const).map(d => (
          <button
            key={d}
            className={`day-tab${dietFilter === d ? ' active' : ''}`}
            onClick={() => setDietFilter(d)}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="food-grid">
        {filteredFoods.map(food => (
          <div className="panel food-card" key={food.id}>
            <div className="food-card-top">
              <span className="plan-badge">{food.diet}</span>
              <span className="muted">{food.serving}</span>
            </div>
            <strong>{food.name}</strong>
            <div className="food-macros">
              <span>{food.calories} kcal</span>
              <span>P: {food.proteinG}g</span>
              <span>C: {food.carbsG}g</span>
              <span>F: {food.fatG}g</span>
            </div>
            <p>{food.note}</p>
            <button
              className="text-link"
              onClick={() =>
                onUpdateNutrition({
                  ...todayLog,
                  calories: todayLog.calories + food.calories,
                  proteinG: todayLog.proteinG + food.proteinG,
                  meals: [...todayLog.meals, `${food.name} (${food.calories} kcal, ${food.proteinG}g P)`],
                })
              }
            >
              <Plus size={12} /> Add to today’s log
            </button>
          </div>
        ))}
      </div>

      <div className="panel history-panel">
        <div className="panel-heading">
          <div>
            <h3>Symptom & recovery safety guide</h3>
            <p>How to tell normal beginner soreness from signals to stop</p>
          </div>
          <HeartPulse size={18} className="muted" />
        </div>
        <div className="symptom-list">
          {SYMPTOM_GUIDES.map(item => (
            <div className="symptom-card" key={item.id}>
              <div className="symptom-head">
                <strong>{item.symptom}</strong>
                <span className={`urgency-pill ${item.urgency === 'Stop & seek medical care' ? 'urgent' : item.urgency === 'Slow down & modify' ? 'caution' : 'ok'}`}>
                  {item.urgency}
                </span>
              </div>
              <p>{item.explanation}</p>
              <small><strong>What to do:</strong> {item.action}</small>
            </div>
          ))}
        </div>
      </div>

      <div className="progress-two-col">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Optional workout reminders</h3>
              <p>Gentle browser notifications on your chosen days</p>
            </div>
            <Bell size={17} className="muted" />
          </div>
          <div className="reminder-controls">
            <button className="button-primary" onClick={toggleReminders}>
              {profile.remindersEnabled ? 'Reminders: On' : 'Enable reminders'}
            </button>
            <button className="button-subtle" onClick={sendTestNotification}>
              Test notification
            </button>
          </div>
          <div className="reminder-days">
            {WEEK_DAYS.map(d => (
              <button
                key={d}
                className={`day-tab${profile.reminderDays.includes(d) ? ' active' : ''}`}
                onClick={() => toggleReminderDay(d)}
              >
                {d}
              </button>
            ))}
          </div>
          <label className="reminder-time-label">
            Preferred reminder time
            <input
              type="time"
              value={profile.reminderTime}
              onChange={e => onUpdateProfile({ ...profile, reminderTime: e.target.value })}
            />
          </label>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Privacy, export & deletion</h3>
              <p>Your data belongs solely to you</p>
            </div>
            <ShieldCheck size={17} className="muted" />
          </div>
          <p className="empty-copy">
            Everything in GYMSTART is stored locally in this browser. Export a backup anytime or erase all local records.
          </p>
          <div className="privacy-actions">
            <button className="button-subtle" onClick={onExportData}>
              <Download size={14} /> Export JSON backup
            </button>
            {!confirmDelete ? (
              <button className="button-subtle danger-btn" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={14} /> Delete all local data
              </button>
            ) : (
              <div className="confirm-delete-row">
                <span>Erase all profile, sessions & photos?</span>
                <button
                  className="button-subtle danger-btn"
                  onClick={() => {
                    onDeleteAllData()
                    setConfirmDelete(false)
                  }}
                >
                  Confirm delete
                </button>
                <button className="button-subtle" onClick={() => setConfirmDelete(false)}>Cancel</button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="recovery-note">
        <ShieldCheck size={17} />
        <span>
          Nutrition numbers are approximate household averages, not medical or dietetic prescriptions. Consult a qualified clinician for medical conditions.
        </span>
      </div>
    </section>
  )
}
