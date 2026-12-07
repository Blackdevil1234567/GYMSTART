# GYMSTART
https://github.com/Blackdevil1234567/GYMSTART/releases/download/v0.1.0/app-debug.apk
**Start Strong. Train Smart. Grow Better.**

GYMSTART is a beginner-friendly, local-first fitness companion consisting of a responsive React + TypeScript website and a native Jetpack Compose Android app.

## What is implemented

### Website (`src/`) — Verified production build (`npm run build`)

- **Guided onboarding & profile**: Multi-step onboarding modal, editable profile (name, age, height, weight, goal, experience, weekly days, equipment), BMI and resting calorie estimates with non-medical disclaimers.
- **Workout planning & active session tracking**: Configurable splits (`Beginner Full Body`, `Upper / Lower Split`, `Home & Dumbbells`, plus custom plan builder), exercise management per day, live set/rep/weight logging, built-in rest timer with auto-start, per-exercise & session notes, and local session history.
- **Exercise library & Machine Academy**: 16 beginner-friendly exercises with starting weight guidance, step-by-step technique, cues, mistakes to avoid, and original inline SVG posture diagrams. 12 offline Machine Academy guides with setup steps, starting loads, and safety notes.
- **Interactive muscle guide**: Clickable front/back SVG anatomy map linking each muscle group to its role, recovery window, beginner form tips, and matching exercises.
- **Offline QR machine support**: Generates real offline QR codes (`gymstart://machine/<id>`) with PNG download, plus safe QR/machine ID lookup (`GS-MACH-01` .. `GS-MACH-12`) and progressive camera scanning (`BarcodeDetector` where supported) that rejects arbitrary external URLs.
- **Progress & overload analytics**: Session volume chart, personal records (PRs), conservative overload suggestions derived strictly from logged sets, body measurements check-in, and optional device-only progress photos.
- **Indian food, safety, reminders & privacy**: Searchable Indian food nutrition reference, symptom & recovery safety guide, optional browser workout reminders, JSON backup export, and one-click local data deletion.

### Android (`android/`) — Source updated (APK build requires Android SDK)

- **Models & local persistence**: `GymstartModels.kt` and `GymstartStore.kt` persist profile and workout session records locally via `SharedPreferences` + JSON serialization.
- **Jetpack Compose UI**: `MainActivity.kt` implements onboarding, Home dashboard, Plan & live set logging with rest timer, Learn (Exercise & Machine guides), and Progress with history and local data reset.

## Website setup

Requirements: Node.js 20 or newer.

```powershell
npm install
npm run dev
```

For a verified production build:

```powershell
npm run build
npm run preview
```

## Android setup and APK build

Requirements: Android Studio (or Android SDK command-line tools), Android SDK Platform 35, and JDK 17.

1. Open the `android` folder in Android Studio and allow Gradle sync to download the matching Gradle distribution and build tools.
2. Choose **Build > Build APK(s)**, or run:

```powershell
cd android
./gradlew.bat assembleDebug
```

Debug APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.

## Known limitations

- **Android APK not built in this environment**: Java is available, but no Gradle, Android SDK (`sdkmanager`), `adb`, or Android Studio installation is present on this machine, so Android compilation and APK generation remain to be run in an Android SDK environment.
- **Browser QR camera scanning**: Uses the browser `BarcodeDetector` API where available; browsers without `BarcodeDetector` fall back to manual machine ID lookup (`GS-MACH-01` .. `GS-MACH-12`).
- **Camera-based form analysis**: Not included; movement education uses original in-app SVG diagrams.
- **Estimates & guidance**: BMI, resting calorie estimates, and Indian food averages are general educational guides, not medical advice.
