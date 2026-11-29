# Koffee Track ☕

A personal, offline-first coffee journal for Android, inspired by the simplicity of modern coffee apps. The interface is in English.

## Install on your phone

1. Open [the downloads folder](downloads/) and download `KoffeeTrack.apk`.
2. Open the downloaded APK on your Android phone and allow installation from your browser or file manager if Android asks.
3. For future updates, install the new APK **over the existing app**. Do not uninstall it first.

The APK uses the same application ID and a consistent private signing key so compatible upgrades preserve local data. Before changing phones, uninstalling, clearing app data, or trying a major update, use **Backup and restore → Export backup**. Backups contain your journal and coffee photos; keep them somewhere private. Restore replaces the current journal. Uninstalling the app removes local data.

## What is included

- Coffee cards and editable bag details, photo, tasting tags, rating, and per-bag stock and roast date.
- Multiple recipes per coffee, built-in and saved templates, editable doses, water, temperature, grinder and pour schedule.
- A brewing timer with cumulative water targets, a timeline, pause/resume and optional sound.
- Post-brew tasting chart, notes and a per-coffee journal. Optionally deduct the dose from the recorded stock.
- Export and restore the full journal as JSON. No account or internet connection is required.
- Guide and profile are placeholders for a future update.

Pour durations are **intervals**, in seconds, and water values in the editor are the grams **added at each pour**. The timer displays the cumulative scale target. The last interval includes drawdown and ends with a prompt to remove the brewer.

## Build and updates

The app is a small native Android WebView shell with local HTML/CSS/JavaScript. Its app-owned IndexedDB holds the local data; the fixed app origin and application ID must stay unchanged across upgrades. `app/build.gradle` defines versionCode and versionName: increase both for each update. Preserve the private signing key outside this public repository.

The `Build Android APK` workflow builds an **unsigned** APK and provides `apksigner.jar` as an Actions artifact. For a distributable update, retrieve the private signing key, align and sign the APK using Android SDK build tools, verify its signature, then place the signed APK in `downloads/`. Never commit the signing key or its password.

Minimum Android version: Android 8.0 (API 26). App target: API 34. Actual device behavior can vary by device and Android version.
