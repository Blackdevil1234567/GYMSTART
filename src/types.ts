export type MuscleGroup = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core'

export type EquipmentType =
  | 'Full gym'
  | 'Dumbbells'
  | 'Bodyweight only'
  | 'Home gym'
  | 'Machine'
  | 'Cable'

export type SplitType = 'Full Body' | 'Upper / Lower' | 'Push / Pull / Legs' | 'Custom'

export type View =
  | 'overview'
  | 'plan'
  | 'library'
  | 'academy'
  | 'muscles'
  | 'progress'
  | 'nutrition'

export interface Profile {
  name: string
  age: number
  height: number
  weight: number
  goal: string
  days: number
  sessionMinutes: number
  experience: string
  equipment: string
  dietPreference: string
  limitations: string
  onboardingComplete: boolean
  remindersEnabled: boolean
  reminderDays: string[]
  reminderTime: string
}

export interface ExerciseDefinition {
  id: string
  name: string
  primaryMuscle: string
  secondaryMuscles: string
  muscleGroup: MuscleGroup
  equipment: EquipmentType
  difficulty: 'Beginner' | 'Intermediate'
  defaultSets: number
  defaultReps: string
  restSeconds: number
  beginnerWeightGuidance: string
  techniqueSteps: string[]
  cues: string[]
  mistakesToAvoid: string[]
  safetyNote?: string
  pose: 'squat' | 'press' | 'row' | 'hinge' | 'core' | 'pulldown' | 'curl' | 'shoulder'
}

export interface MachineGuide {
  id: string
  qrId: string
  title: string
  subtitle: string
  category: 'UPPER BODY' | 'LOWER BODY' | 'CORE & CARDIO'
  tone: 'mint' | 'lavender' | 'peach'
  mark: string
  muscleFocus: string
  description: string
  beginnerStartingLoad: string
  breathingTechnique: string
  relatedExercises: string[]
  setupSteps: { title: string; detail: string }[]
  commonMistake: string
  safetyNote: string
}

export interface PlanExercise {
  exerciseId: string
  sets: number
  repRange: string
  restSeconds: number
  notes?: string
}

export interface PlanDay {
  id: string
  label: string
  focus: string
  exercises: PlanExercise[]
}

export interface WorkoutPlan {
  id: string
  name: string
  splitType: SplitType
  daysPerWeek: number
  description: string
  isCustom?: boolean
  days: PlanDay[]
}

export interface LoggedSet {
  setNumber: number
  weightKg: number
  reps: number
  completed: boolean
}

export interface LoggedExercise {
  exerciseId: string
  name: string
  muscle: string
  targetReps: string
  restSeconds: number
  sets: LoggedSet[]
  notes: string
}

export interface ActiveSessionDraft {
  id: string
  startedAt: string
  planId: string
  planName: string
  dayId: string
  dayLabel: string
  exercises: LoggedExercise[]
  notes: string
}

export interface WorkoutSession {
  id: string
  date: string
  startedAt: string
  finishedAt: string
  name: string
  dayLabel: string
  minutes: number
  exercises: number
  loggedExercises: LoggedExercise[]
  totalVolumeKg: number
  notes: string
}

export interface BodyMeasurement {
  id: string
  date: string
  weightKg: number
  waistCm?: number
  chestCm?: number
  armCm?: number
  notes?: string
}

export interface ProgressPhoto {
  id: string
  date: string
  label: string
  dataUrl: string
}

export interface NutritionDayLog {
  date: string
  calories: number
  proteinG: number
  waterMl: number
  meals: string[]
}

export interface Store {
  version: number
  theme: 'light' | 'dark'
  profile: Profile
  plans: WorkoutPlan[]
  activePlanId: string
  activeSession: ActiveSessionDraft | null
  sessions: WorkoutSession[]
  measurements: BodyMeasurement[]
  photos: ProgressPhoto[]
  customExercises: ExerciseDefinition[]
  nutritionLogs: NutritionDayLog[]
}
