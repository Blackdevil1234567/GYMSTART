package com.gymstart.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Insights
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import java.time.LocalDate
import kotlin.math.pow

private val Forest = Color(0xFF243328)
private val Leaf = Color(0xFFA1D653)
private val Canvas = Color(0xFFF7F8F5)
private val TextInk = Color(0xFF282D25)
private val SoftInk = Color(0xFF92968D)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { GymstartApp() }
    }
}

@Composable
private fun GymstartApp() {
    val context = LocalContext.current
    val store = remember { GymstartLocalStore(context) }

    var profile by remember { mutableStateOf(store.loadProfile()) }
    var sessions by remember { mutableStateOf(store.loadSessions()) }
    var selectedTab by remember { mutableIntStateOf(0) }
    var activeExercises by remember { mutableStateOf<List<LoggedExerciseRecord>?>(null) }
    var restSecondsLeft by remember { mutableIntStateOf(0) }

    LaunchedEffect(restSecondsLeft) {
        if (restSecondsLeft > 0) {
            delay(1000)
            restSecondsLeft -= 1
        }
    }

    MaterialTheme {
        if (!profile.onboardingComplete) {
            OnboardingScreen(
                initial = profile,
                onComplete = { updated ->
                    profile = updated.copy(onboardingComplete = true)
                    store.saveProfile(profile)
                }
            )
            return@MaterialTheme
        }

        Scaffold(
            containerColor = Canvas,
            bottomBar = {
                NavigationBar(containerColor = Color.White) {
                    NavigationBarItem(selectedTab == 0, { selectedTab = 0 }, icon = { Icon(Icons.Default.Home, null) }, label = { Text("Home") })
                    NavigationBarItem(selectedTab == 1, { selectedTab = 1 }, icon = { Icon(Icons.Default.CalendarMonth, null) }, label = { Text("Plan") })
                    NavigationBarItem(selectedTab == 2, { selectedTab = 2 }, icon = { Icon(Icons.Default.FitnessCenter, null) }, label = { Text("Learn") })
                    NavigationBarItem(selectedTab == 3, { selectedTab = 3 }, icon = { Icon(Icons.Default.Insights, null) }, label = { Text("Progress") })
                }
            }
        ) { insets ->
            when (selectedTab) {
                0 -> HomeScreen(
                    modifier = Modifier.fillMaxSize().padding(insets).padding(horizontal = 20.dp),
                    profile = profile,
                    sessions = sessions,
                    onStartWorkout = {
                        if (activeExercises == null) {
                            activeExercises = GymstartCatalog.exercises.map { ex ->
                                LoggedExerciseRecord(
                                    exerciseId = ex.id,
                                    name = ex.name,
                                    muscle = ex.muscle,
                                    targetReps = ex.repRange,
                                    restSeconds = ex.restSeconds,
                                    sets = List(ex.sets) { idx -> SetLog(idx + 1, 0.0, 10, false) }
                                )
                            }
                        }
                        selectedTab = 1
                    }
                )
                1 -> PlanAndSessionScreen(
                    modifier = Modifier.fillMaxSize().padding(insets).padding(horizontal = 20.dp),
                    activeExercises = activeExercises,
                    restSecondsLeft = restSecondsLeft,
                    onStartSession = {
                        activeExercises = GymstartCatalog.exercises.map { ex ->
                            LoggedExerciseRecord(
                                exerciseId = ex.id,
                                name = ex.name,
                                muscle = ex.muscle,
                                targetReps = ex.repRange,
                                restSeconds = ex.restSeconds,
                                sets = List(ex.sets) { idx -> SetLog(idx + 1, 0.0, 10, false) }
                            )
                        }
                    },
                    onUpdateExercises = { updated -> activeExercises = updated },
                    onStartRest = { sec -> restSecondsLeft = sec },
                    onFinishSession = {
                        val logged = activeExercises ?: return@PlanAndSessionScreen
                        val volume = logged.sumOf { ex ->
                            ex.sets.filter { it.completed }.sumOf { (it.weightKg * it.reps).toInt() }
                        }
                        val record = WorkoutSessionRecord(
                            id = "session-${System.currentTimeMillis()}",
                            date = LocalDate.now().toString(),
                            planName = "Full Body A",
                            minutes = 40,
                            totalVolumeKg = volume,
                            exercises = logged
                        )
                        sessions = sessions + record
                        store.saveSessions(sessions)
                        activeExercises = null
                        restSecondsLeft = 0
                        selectedTab = 3
                    }
                )
                2 -> LearnScreen(modifier = Modifier.fillMaxSize().padding(insets).padding(horizontal = 20.dp))
                3 -> ProgressScreen(
                    modifier = Modifier.fillMaxSize().padding(insets).padding(horizontal = 20.dp),
                    profile = profile,
                    sessions = sessions,
                    onResetAll = {
                        store.clearAll()
                        profile = UserProfile()
                        sessions = emptyList()
                    }
                )
            }
        }
    }
}

@Composable
private fun OnboardingScreen(initial: UserProfile, onComplete: (UserProfile) -> Unit) {
    var name by remember { mutableStateOf(initial.name) }
    var ageText by remember { mutableStateOf(initial.age.toString()) }
    var weightText by remember { mutableStateOf(initial.weightKg.toInt().toString()) }

    Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text("WELCOME TO GYMSTART", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SoftInk)
        Text("Set up your starting point", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextInk, modifier = Modifier.padding(top = 6.dp))
        Text("Stored only on this device. No account required.", fontSize = 12.sp, color = SoftInk, modifier = Modifier.padding(top = 4.dp, bottom = 16.dp))

        OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Your name") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(10.dp))
        OutlinedTextField(value = ageText, onValueChange = { ageText = it }, label = { Text("Age") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(10.dp))
        OutlinedTextField(value = weightText, onValueChange = { weightText = it }, label = { Text("Weight (kg)") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(18.dp))

        Button(
            onClick = {
                onComplete(
                    initial.copy(
                        name = name.ifBlank { "Alex Morgan" },
                        age = ageText.toIntOrNull() ?: 27,
                        weightKg = weightText.toDoubleOrNull() ?: 68.0
                    )
                )
            },
            modifier = Modifier.fillMaxWidth(),
            colors = ButtonDefaults.buttonColors(containerColor = Leaf, contentColor = Forest)
        ) {
            Text("Start my plan", fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun HomeScreen(
    modifier: Modifier,
    profile: UserProfile,
    sessions: List<WorkoutSessionRecord>,
    onStartWorkout: () -> Unit
) {
    LazyColumn(modifier = modifier, verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Row(Modifier.fillMaxWidth().padding(top = 15.dp), verticalAlignment = Alignment.CenterVertically) {
                Surface(color = Leaf, shape = RoundedCornerShape(9.dp)) {
                    Icon(Icons.Default.FitnessCenter, null, modifier = Modifier.padding(7.dp), tint = Forest)
                }
                Text("gym", modifier = Modifier.padding(start = 9.dp), fontSize = 19.sp, fontWeight = FontWeight.ExtraBold, color = Forest)
                Text("start", fontSize = 19.sp, color = Color(0xFF788077))
                Spacer(Modifier.weight(1f))
                Text("Saved on device", fontSize = 11.sp, color = SoftInk)
            }
        }
        item {
            Column(Modifier.padding(top = 8.dp)) {
                Text("YOUR TRAINING SPACE", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = SoftInk)
                Text("Good morning, ${profile.name.split(" ").first()} ✳", fontSize = 25.sp, fontWeight = FontWeight.Bold, color = TextInk)
                Text("Small steps add up. You’re doing better than you think.", fontSize = 12.sp, color = SoftInk)
            }
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = Forest), shape = RoundedCornerShape(14.dp)) {
                Column(Modifier.fillMaxWidth().padding(19.dp)) {
                    Text("✳  YOUR NEXT STEP", color = Color(0xFFC5D6B1), fontSize = 9.sp, fontWeight = FontWeight.Bold)
                    Text("Your first week,\nat your own pace.", modifier = Modifier.padding(top = 8.dp), color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.SemiBold)
                    Button(
                        onClick = onStartWorkout,
                        modifier = Modifier.padding(top = 14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Leaf, contentColor = Forest),
                        shape = RoundedCornerShape(7.dp)
                    ) {
                        Text("Start today’s workout", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                StatCard("TOTAL WORKOUTS", "${sessions.size}", "recorded locally", Modifier.weight(1f))
                StatCard("BODY WEIGHT", "${profile.weightKg.toInt()} kg", "${profile.daysPerWeek} days / wk", Modifier.weight(1f))
            }
        }
        item {
            Text(
                "BMI and calorie estimates are rough guides, not medical advice. Start light and move with control.",
                fontSize = 10.sp,
                color = SoftInk,
                modifier = Modifier.padding(bottom = 12.dp)
            )
        }
    }
}

@Composable
private fun PlanAndSessionScreen(
    modifier: Modifier,
    activeExercises: List<LoggedExerciseRecord>?,
    restSecondsLeft: Int,
    onStartSession: () -> Unit,
    onUpdateExercises: (List<LoggedExerciseRecord>) -> Unit,
    onStartRest: (Int) -> Unit,
    onFinishSession: () -> Unit
) {
    LazyColumn(modifier = modifier, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Spacer(Modifier.height(10.dp))
            Text(if (activeExercises != null) "ACTIVE SESSION" else "WORKOUT PLAN", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = SoftInk)
            Text(if (activeExercises != null) "Full Body A · Live" else "Beginner Full Body", fontSize = 23.sp, fontWeight = FontWeight.Bold, color = TextInk)
        }

        if (activeExercises == null) {
            item {
                Button(
                    onClick = onStartSession,
                    colors = ButtonDefaults.buttonColors(containerColor = Leaf, contentColor = Forest),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Start Full Body A", fontWeight = FontWeight.Bold)
                }
            }
            items(GymstartCatalog.exercises) { ex ->
                Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(10.dp)) {
                    Column(Modifier.fillMaxWidth().padding(14.dp)) {
                        Text(ex.name, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = TextInk)
                        Text("${ex.muscle} · ${ex.sets} × ${ex.repRange} · Rest ${ex.restSeconds}s", fontSize = 11.sp, color = SoftInk)
                    }
                }
            }
        } else {
            item {
                Card(colors = CardDefaults.cardColors(containerColor = Color(0xFFF0F5E8)), shape = RoundedCornerShape(10.dp)) {
                    Row(Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(if (restSecondsLeft > 0) "Rest timer: ${restSecondsLeft}s" else "Rest timer ready", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Forest)
                        Button(onClick = onFinishSession, colors = ButtonDefaults.buttonColors(containerColor = Leaf, contentColor = Forest)) {
                            Icon(Icons.Default.Check, null)
                            Text("Finish", modifier = Modifier.padding(start = 4.dp))
                        }
                    }
                }
            }
            items(activeExercises.size) { exIndex ->
                val ex = activeExercises[exIndex]
                Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(10.dp)) {
                    Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(ex.name, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = TextInk)
                        Text("${ex.muscle} · Target ${ex.targetReps}", fontSize = 11.sp, color = SoftInk)
                        ex.sets.forEachIndexed { setIdx, set ->
                            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("Set ${set.setNumber}", fontSize = 12.sp)
                                OutlinedButton(onClick = {
                                    val next = activeExercises.toMutableList()
                                    val updatedSets = ex.sets.toMutableList()
                                    updatedSets[setIdx] = set.copy(weightKg = set.weightKg + 2.5)
                                    next[exIndex] = ex.copy(sets = updatedSets)
                                    onUpdateExercises(next)
                                }) { Text("${set.weightKg} kg (+2.5)") }
                                Checkbox(
                                    checked = set.completed,
                                    onCheckedChange = { checked ->
                                        val next = activeExercises.toMutableList()
                                        val updatedSets = ex.sets.toMutableList()
                                        updatedSets[setIdx] = set.copy(completed = checked)
                                        next[exIndex] = ex.copy(sets = updatedSets)
                                        onUpdateExercises(next)
                                        if (checked) onStartRest(ex.restSeconds)
                                    }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun LearnScreen(modifier: Modifier) {
    LazyColumn(modifier = modifier, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Spacer(Modifier.height(10.dp))
            Text("LEARN & MACHINE ACADEMY", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = SoftInk)
            Text("Exercises & offline machine guides", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextInk)
        }
        items(GymstartCatalog.machines) { m ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(10.dp)) {
                Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("${m.qrId} · ${m.category}", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF617B3F))
                    Text(m.title, fontSize = 15.sp, fontWeight = FontWeight.Bold, color = TextInk)
                    Text("Starting load: ${m.startingLoad}", fontSize = 11.sp, color = SoftInk)
                    m.steps.forEachIndexed { idx, step ->
                        Text("${idx + 1}. $step", fontSize = 11.sp, color = TextInk)
                    }
                    Text("Safety: ${m.safetyNote}", fontSize = 10.sp, color = SoftInk)
                }
            }
        }
        items(GymstartCatalog.exercises) { ex ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(10.dp)) {
                Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("${ex.equipment} · ${ex.muscle}", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = SoftInk)
                    Text(ex.name, fontSize = 15.sp, fontWeight = FontWeight.Bold, color = TextInk)
                    Text(ex.weightGuidance, fontSize = 11.sp, color = TextInk)
                }
            }
        }
    }
}

@Composable
private fun ProgressScreen(
    modifier: Modifier,
    profile: UserProfile,
    sessions: List<WorkoutSessionRecord>,
    onResetAll: () -> Unit
) {
    val bmi = profile.weightKg / (profile.heightCm / 100.0).pow(2)
    LazyColumn(modifier = modifier, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Spacer(Modifier.height(10.dp))
            Text("YOUR PROGRESS", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = SoftInk)
            Text("History & estimates", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextInk)
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                StatCard("SESSIONS", "${sessions.size}", "all time", Modifier.weight(1f))
                StatCard("BMI ESTIMATE", String.format("%.1f", bmi), "rough guide only", Modifier.weight(1f))
            }
        }
        if (sessions.isEmpty()) {
            item {
                Text("No sessions logged yet. Complete a workout in Plan to see history here.", fontSize = 12.sp, color = SoftInk)
            }
        } else {
            items(sessions.reversed()) { s ->
                Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(10.dp)) {
                    Row(Modifier.fillMaxWidth().padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column {
                            Text(s.planName, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = TextInk)
                            Text("${s.date} · ${s.minutes} min", fontSize = 11.sp, color = SoftInk)
                        }
                        Text("${s.totalVolumeKg} kg", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Forest)
                    }
                }
            }
        }
        item {
            OutlinedButton(onClick = onResetAll, modifier = Modifier.fillMaxWidth()) {
                Text("Delete all local Android data")
            }
            Spacer(Modifier.height(12.dp))
        }
    }
}

@Composable
private fun StatCard(label: String, value: String, detail: String, modifier: Modifier = Modifier) {
    Card(modifier = modifier, colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(10.dp)) {
        Column(Modifier.fillMaxWidth().padding(12.dp)) {
            Text(label, fontSize = 9.sp, fontWeight = FontWeight.Bold, color = SoftInk)
            Text(value, modifier = Modifier.padding(top = 6.dp), fontSize = 21.sp, fontWeight = FontWeight.Bold, color = TextInk)
            Text(detail, modifier = Modifier.padding(top = 2.dp), fontSize = 10.sp, color = SoftInk)
        }
    }
}
