package com.gymstart.app

data class UserProfile(
    val name: String = "Alex Morgan",
    val age: Int = 27,
    val heightCm: Int = 172,
    val weightKg: Double = 68.0,
    val goal: String = "Build strength",
    val daysPerWeek: Int = 3,
    val experience: String = "Just getting started",
    val equipment: String = "Full gym",
    val onboardingComplete: Boolean = false
)

data class SetLog(
    val setNumber: Int,
    val weightKg: Double,
    val reps: Int,
    val completed: Boolean
)

data class LoggedExerciseRecord(
    val exerciseId: String,
    val name: String,
    val muscle: String,
    val targetReps: String,
    val restSeconds: Int,
    val sets: List<SetLog>
)

data class WorkoutSessionRecord(
    val id: String,
    val date: String,
    val planName: String,
    val minutes: Int,
    val totalVolumeKg: Int,
    val exercises: List<LoggedExerciseRecord>,
    val notes: String = ""
)

data class ExerciseGuide(
    val id: String,
    val name: String,
    val muscle: String,
    val equipment: String,
    val sets: Int,
    val repRange: String,
    val restSeconds: Int,
    val weightGuidance: String,
    val cues: List<String>
)

data class MachineGuideItem(
    val qrId: String,
    val title: String,
    val category: String,
    val startingLoad: String,
    val steps: List<String>,
    val safetyNote: String
)

object GymstartCatalog {
    val exercises = listOf(
        ExerciseGuide(
            id = "goblet-squat",
            name = "Goblet squat",
            muscle = "Quads · Glutes",
            equipment = "Dumbbells",
            sets = 3,
            repRange = "8–10",
            restSeconds = 90,
            weightGuidance = "Start with 4–8 kg dumbbell; keep heels flat.",
            cues = listOf("Hold dumbbell at upper chest", "Knees track over toes", "Controlled 2s lower")
        ),
        ExerciseGuide(
            id = "db-bench-press",
            name = "Dumbbell bench press",
            muscle = "Chest · Triceps",
            equipment = "Dumbbells",
            sets = 3,
            repRange = "8–12",
            restSeconds = 90,
            weightGuidance = "Start with 4–7.5 kg per hand.",
            cues = listOf("Angle elbows ~45°", "Feet planted on floor", "Press smoothly")
        ),
        ExerciseGuide(
            id = "seated-cable-row",
            name = "Seated cable row",
            muscle = "Back · Biceps",
            equipment = "Cable",
            sets = 3,
            repRange = "10–12",
            restSeconds = 90,
            weightGuidance = "Start at 15–25 kg on the pin stack.",
            cues = listOf("Tall spine", "Pull elbows back toward ribs", "Pause 1 second")
        ),
        ExerciseGuide(
            id = "romanian-deadlift",
            name = "Romanian deadlift",
            muscle = "Hamstrings · Glutes",
            equipment = "Dumbbells",
            sets = 2,
            repRange = "8–10",
            restSeconds = 90,
            weightGuidance = "Start with 5–8 kg per hand.",
            cues = listOf("Soft knee bend", "Push hips straight back", "Keep spine neutral")
        ),
        ExerciseGuide(
            id = "dead-bug",
            name = "Dead bug",
            muscle = "Core",
            equipment = "Bodyweight only",
            sets = 2,
            repRange = "8 / side",
            restSeconds = 60,
            weightGuidance = "Bodyweight only; slow 3-second reach.",
            cues = listOf("Press lower back gently to mat", "Exhale as arm and leg extend")
        )
    )

    val machines = listOf(
        MachineGuideItem(
            qrId = "GS-MACH-01",
            title = "Chest press",
            category = "UPPER BODY",
            startingLoad = "5–15 kg",
            steps = listOf(
                "Adjust seat so handles align with mid-chest.",
                "Keep upper back flat and feet planted.",
                "Press smoothly without locking elbows."
            ),
            safetyNote = "Ask gym staff if shoulder range feels tight."
        ),
        MachineGuideItem(
            qrId = "GS-MACH-02",
            title = "Lat pulldown",
            category = "UPPER BODY",
            startingLoad = "15–25 kg",
            steps = listOf(
                "Lock thigh pad snugly over thighs.",
                "Grip just outside shoulder width.",
                "Pull bar to upper chest—never behind neck."
            ),
            safetyNote = "Control the bar back up without slamming plates."
        ),
        MachineGuideItem(
            qrId = "GS-MACH-03",
            title = "Leg press",
            category = "LOWER BODY",
            startingLoad = "Empty sled or 20–40 kg",
            steps = listOf(
                "Anchor hips and lower back into backrest.",
                "Place feet shoulder-width mid-plate.",
                "Lower to ~90° and stop short of knee lockout."
            ),
            safetyNote = "Confirm safety latches before loading weight."
        )
    )
}
