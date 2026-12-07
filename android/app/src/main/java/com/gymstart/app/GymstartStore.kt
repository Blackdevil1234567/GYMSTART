package com.gymstart.app

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

class GymstartLocalStore(context: Context) {
    private val prefs = context.getSharedPreferences("gymstart_local_v1", Context.MODE_PRIVATE)

    fun loadProfile(): UserProfile {
        val raw = prefs.getString("profile", null) ?: return UserProfile()
        return try {
            val obj = JSONObject(raw)
            UserProfile(
                name = obj.optString("name", "Alex Morgan"),
                age = obj.optInt("age", 27),
                heightCm = obj.optInt("heightCm", 172),
                weightKg = obj.optDouble("weightKg", 68.0),
                goal = obj.optString("goal", "Build strength"),
                daysPerWeek = obj.optInt("daysPerWeek", 3),
                experience = obj.optString("experience", "Just getting started"),
                equipment = obj.optString("equipment", "Full gym"),
                onboardingComplete = obj.optBoolean("onboardingComplete", false)
            )
        } catch (_: Exception) {
            UserProfile()
        }
    }

    fun saveProfile(profile: UserProfile) {
        val obj = JSONObject().apply {
            put("name", profile.name)
            put("age", profile.age)
            put("heightCm", profile.heightCm)
            put("weightKg", profile.weightKg)
            put("goal", profile.goal)
            put("daysPerWeek", profile.daysPerWeek)
            put("experience", profile.experience)
            put("equipment", profile.equipment)
            put("onboardingComplete", profile.onboardingComplete)
        }
        prefs.edit().putString("profile", obj.toString()).apply()
    }

    fun loadSessions(): List<WorkoutSessionRecord> {
        val raw = prefs.getString("sessions", null) ?: return emptyList()
        return try {
            val arr = JSONArray(raw)
            List(arr.length()) { idx ->
                val obj = arr.getJSONObject(idx)
                val exArr = obj.optJSONArray("exercises") ?: JSONArray()
                val exercises = List(exArr.length()) { exIdx ->
                    val exObj = exArr.getJSONObject(exIdx)
                    val setArr = exObj.optJSONArray("sets") ?: JSONArray()
                    val sets = List(setArr.length()) { sIdx ->
                        val sObj = setArr.getJSONObject(sIdx)
                        SetLog(
                            setNumber = sObj.optInt("setNumber", sIdx + 1),
                            weightKg = sObj.optDouble("weightKg", 0.0),
                            reps = sObj.optInt("reps", 0),
                            completed = sObj.optBoolean("completed", false)
                        )
                    }
                    LoggedExerciseRecord(
                        exerciseId = exObj.optString("exerciseId"),
                        name = exObj.optString("name"),
                        muscle = exObj.optString("muscle"),
                        targetReps = exObj.optString("targetReps"),
                        restSeconds = exObj.optInt("restSeconds", 90),
                        sets = sets
                    )
                }
                WorkoutSessionRecord(
                    id = obj.optString("id"),
                    date = obj.optString("date"),
                    planName = obj.optString("planName"),
                    minutes = obj.optInt("minutes", 45),
                    totalVolumeKg = obj.optInt("totalVolumeKg", 0),
                    exercises = exercises,
                    notes = obj.optString("notes", "")
                )
            }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun saveSessions(sessions: List<WorkoutSessionRecord>) {
        val arr = JSONArray()
        for (s in sessions) {
            val exArr = JSONArray()
            for (ex in s.exercises) {
                val setArr = JSONArray()
                for (set in ex.sets) {
                    setArr.put(
                        JSONObject().apply {
                            put("setNumber", set.setNumber)
                            put("weightKg", set.weightKg)
                            put("reps", set.reps)
                            put("completed", set.completed)
                        }
                    )
                }
                exArr.put(
                    JSONObject().apply {
                        put("exerciseId", ex.exerciseId)
                        put("name", ex.name)
                        put("muscle", ex.muscle)
                        put("targetReps", ex.targetReps)
                        put("restSeconds", ex.restSeconds)
                        put("sets", setArr)
                    }
                )
            }
            arr.put(
                JSONObject().apply {
                    put("id", s.id)
                    put("date", s.date)
                    put("planName", s.planName)
                    put("minutes", s.minutes)
                    put("totalVolumeKg", s.totalVolumeKg)
                    put("exercises", exArr)
                    put("notes", s.notes)
                }
            )
        }
        prefs.edit().putString("sessions", arr.toString()).apply()
    }

    fun clearAll() {
        prefs.edit().clear().apply()
    }
}
