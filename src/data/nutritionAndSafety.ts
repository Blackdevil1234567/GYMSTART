export interface IndianFoodItem {
  id: string
  name: string
  category: 'Protein' | 'Carb & Staple' | 'Healthy Fat' | 'Quick Meal'
  diet: 'Vegetarian' | 'Eggetarian' | 'Non-Veg'
  serving: string
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  note: string
}

export const INDIAN_FOODS: IndianFoodItem[] = [
  {
    id: 'paneer',
    name: 'Paneer (cottage cheese)',
    category: 'Protein',
    diet: 'Vegetarian',
    serving: '100 g',
    calories: 265,
    proteinG: 18,
    carbsG: 4,
    fatG: 20,
    note: 'Great vegetarian protein; pair with lightly spiced sabzi or grilled tikkas.',
  },
  {
    id: 'soya-chunks',
    name: 'Soya chunks (dry weight)',
    category: 'Protein',
    diet: 'Vegetarian',
    serving: '50 g dry',
    calories: 172,
    proteinG: 26,
    carbsG: 16,
    fatG: 0.5,
    note: 'Very protein-dense; boil, squeeze well, and cook into bhurji or pulao.',
  },
  {
    id: 'moong-dal',
    name: 'Cooked moong / masoor dal',
    category: 'Protein',
    diet: 'Vegetarian',
    serving: '1 bowl (150 g cooked)',
    calories: 145,
    proteinG: 9,
    carbsG: 22,
    fatG: 2,
    note: 'Combine dal with rice or roti for a complete amino acid profile.',
  },
  {
    id: 'rajma-chana',
    name: 'Boiled chana / rajma',
    category: 'Protein',
    diet: 'Vegetarian',
    serving: '1 cup (150 g cooked)',
    calories: 210,
    proteinG: 11,
    carbsG: 36,
    fatG: 2.5,
    note: 'High in fiber and slow-release energy; works well for lunch or chaat.',
  },
  {
    id: 'dahi',
    name: 'Plain curd / dahi',
    category: 'Protein',
    diet: 'Vegetarian',
    serving: '150 g bowl',
    calories: 98,
    proteinG: 5,
    carbsG: 7,
    fatG: 5,
    note: 'Supports gut health and adds easy protein; hung curd/Greek dahi doubles the protein.',
  },
  {
    id: 'eggs',
    name: 'Whole eggs (boiled / bhurji)',
    category: 'Protein',
    diet: 'Eggetarian',
    serving: '2 large eggs',
    calories: 145,
    proteinG: 12.5,
    carbsG: 1,
    fatG: 10,
    note: 'Affordable, versatile post-workout or breakfast protein.',
  },
  {
    id: 'chicken-breast',
    name: 'Grilled / tandoori chicken breast',
    category: 'Protein',
    diet: 'Non-Veg',
    serving: '100 g cooked',
    calories: 165,
    proteinG: 31,
    carbsG: 0,
    fatG: 3.6,
    note: 'Lean protein option; marinate with curd, turmeric, and ginger-garlic.',
  },
  {
    id: 'roti',
    name: 'Whole wheat roti / chapati',
    category: 'Carb & Staple',
    diet: 'Vegetarian',
    serving: '2 medium rotis',
    calories: 170,
    proteinG: 6,
    carbsG: 34,
    fatG: 1.5,
    note: 'Steady energy for workouts without heavy oil or ghee.',
  },
  {
    id: 'rice',
    name: 'Steamed rice',
    category: 'Carb & Staple',
    diet: 'Vegetarian',
    serving: '1 cup cooked (150 g)',
    calories: 195,
    proteinG: 4,
    carbsG: 42,
    fatG: 0.5,
    note: 'Easy to digest pre- or post-workout carbohydrate.',
  },
  {
    id: 'idli-sambar',
    name: 'Idli with sambar',
    category: 'Quick Meal',
    diet: 'Vegetarian',
    serving: '3 idlis + 1 bowl sambar',
    calories: 270,
    proteinG: 9,
    carbsG: 50,
    fatG: 3,
    note: 'Light, fermented South Indian meal that sits comfortably before training.',
  },
  {
    id: 'poha-peanuts',
    name: 'Vegetable poha with peanuts',
    category: 'Quick Meal',
    diet: 'Vegetarian',
    serving: '1 medium plate',
    calories: 260,
    proteinG: 7,
    carbsG: 42,
    fatG: 7,
    note: 'Quick breakfast carb source; add sprouts or a side of curd for extra protein.',
  },
  {
    id: 'almonds-peanuts',
    name: 'Roasted peanuts / almonds',
    category: 'Healthy Fat',
    diet: 'Vegetarian',
    serving: '1 small handful (25 g)',
    calories: 145,
    proteinG: 6,
    carbsG: 5,
    fatG: 12,
    note: 'Calorie-dense—great for healthy fats, keep portions to one small handful.',
  },
]

export interface SymptomGuide {
  id: string
  symptom: string
  urgency: 'Normal adaptation' | 'Slow down & modify' | 'Stop & seek medical care'
  explanation: string
  action: string
}

export const SYMPTOM_GUIDES: SymptomGuide[] = [
  {
    id: 'doms',
    symptom: 'Mild muscle soreness 24–48 hours after training',
    urgency: 'Normal adaptation',
    explanation: 'Delayed onset muscle soreness (DOMS) is common during your first few weeks of new movements.',
    action: 'Stay hydrated, take a light walk, sleep well, and give that muscle group 48 hours before training it hard again.',
  },
  {
    id: 'fatigue',
    symptom: 'Heavy legs or low energy during a session',
    urgency: 'Slow down & modify',
    explanation: 'Often caused by poor sleep, under-eating, dehydration, or too many sessions in a row.',
    action: 'Reduce weights by 15–20%, trim 1 set per exercise, or take an extra rest day.',
  },
  {
    id: 'joint-pinch',
    symptom: 'Sharp, pinching, or clicking pain inside a joint',
    urgency: 'Slow down & modify',
    explanation: 'Unlike broad muscle fatigue, sharp joint pain signals irritation from load, angle, or seat setup.',
    action: 'Stop that exercise immediately. Check machine seat alignment or switch to a pain-free movement.',
  },
  {
    id: 'red-flags',
    symptom: 'Chest pain, dizziness, faintness, or numbness/tingling',
    urgency: 'Stop & seek medical care',
    explanation: 'These are not normal training sensations and should never be pushed through.',
    action: 'Stop exercising immediately, sit or lie down safely, alert gym staff, and seek medical evaluation.',
  },
]
