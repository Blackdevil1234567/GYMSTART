import { DEFAULT_PLANS } from '../data/exercises'
import { Store } from '../types'

const STORAGE_KEY_V2 = 'gymstart-v2'
const STORAGE_KEY_V1 = 'gymstart-v1'

export const DEFAULT_STORE: Store = {
  version: 2,
  theme: 'light',
  profile: {
    name: 'Alex Morgan',
    age: 27,
    height: 172,
    weight: 68,
    goal: 'Build strength',
    days: 3,
    sessionMinutes: 45,
    experience: 'Just getting started',
    equipment: 'Full gym',
    dietPreference: 'Vegetarian',
    limitations: '',
    onboardingComplete: false,
    remindersEnabled: false,
    reminderDays: ['Mon', 'Wed', 'Fri'],
    reminderTime: '07:30',
  },
  plans: DEFAULT_PLANS,
  activePlanId: DEFAULT_PLANS[0].id,
  activeSession: null,
  sessions: [],
  measurements: [],
  photos: [],
  customExercises: [],
  nutritionLogs: [],
}

export function readStore(): Store {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2)
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<Store>
      return {
        ...DEFAULT_STORE,
        ...parsed,
        profile: { ...DEFAULT_STORE.profile, ...(parsed.profile ?? {}) },
        plans: parsed.plans && parsed.plans.length > 0 ? parsed.plans : DEFAULT_PLANS,
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        measurements: Array.isArray(parsed.measurements) ? parsed.measurements : [],
        photos: Array.isArray(parsed.photos) ? parsed.photos : [],
        customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
        nutritionLogs: Array.isArray(parsed.nutritionLogs) ? parsed.nutritionLogs : [],
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
      }
    }

    const rawV1 = localStorage.getItem(STORAGE_KEY_V1)
    if (rawV1) {
      const v1 = JSON.parse(rawV1) as {
        profile?: Partial<Store['profile']>
        sessions?: { date: string; name: string; minutes: number; exercises: number }[]
      }
      const migratedSessions = (v1.sessions ?? []).map((s, idx) => ({
        id: `migrated-${idx}-${s.date}`,
        date: s.date,
        startedAt: `${s.date}T08:00:00.000Z`,
        finishedAt: `${s.date}T08:45:00.000Z`,
        name: s.name || 'Full Body A',
        dayLabel: s.name || 'Full Body A',
        minutes: s.minutes || 45,
        exercises: s.exercises || 5,
        loggedExercises: [],
        totalVolumeKg: 0,
        notes: 'Migrated from GYMSTART v1',
      }))
      return {
        ...DEFAULT_STORE,
        profile: {
          ...DEFAULT_STORE.profile,
          ...(v1.profile ?? {}),
          onboardingComplete: true,
        },
        sessions: migratedSessions,
      }
    }
  } catch {
    // Fallback to clean defaults if storage is corrupted
  }
  return DEFAULT_STORE
}

export function writeStore(store: Store): void {
  try {
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(store))
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportStoreJson(store: Store): string {
  return JSON.stringify(store, null, 2)
}

export function clearAllLocalData(): Store {
  try {
    localStorage.removeItem(STORAGE_KEY_V2)
    localStorage.removeItem(STORAGE_KEY_V1)
  } catch {
    // Ignore
  }
  return {
    ...DEFAULT_STORE,
    profile: { ...DEFAULT_STORE.profile, onboardingComplete: false },
  }
}
