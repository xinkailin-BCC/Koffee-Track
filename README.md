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
- Ten additional source-linked templates from Beean Coffee's community recipe listing: V60, Hario Switch, April Brewer and the UFO Dripper with Switch. The April two-pour profile follows April Coffee's official 12 g / 200 g demonstration. Recipe steps now include timed instructions for valve changes, swirling and waiting; a step with no water keeps the scale target unchanged.
- A brewing timer with cumulative water targets, a timeline, pause/resume and optional sound.
- Post-brew tasting chart, notes and a per-coffee journal. Optionally deduct the dose from the recorded stock.
- Export and restore the full journal as JSON. No account or internet connection is required.
- Profile: create, edit and delete method-grouped recipe templates, estimated daily caffeine from saved brews and manual entries, and a caffeine / coffee-bean cost calculator.
- Offline world map: coffee origins are detected from existing origin text, with an optional manual country override.
- Coffee origins guide: 48 origin profiles and 144 regional entries with an offline map, search, varieties, reported processes, local history and source links. The guide itself works offline; credited Yemen and Hawaii profile images are included; links to Coffee Info and the other photos open in the phone's browser and require internet access.

## Caffeine estimate

The caffeine calculator and profile total are rough estimates, not measurements or medical advice. A saved brew is assumed fully consumed unless the fraction is edited in the caffeine screen; old journal entries use the same assumption. Add other caffeine sources manually. For new brews and old entries without a custom rate, the defaults (mg caffeine in drink / g dry coffee) come from a single set of experimental brews in Angeloni et al. 2019, Table 4: V60 10.19, AeroPress 10.14, French press 6.89, cold brew 9.67, Moka 10.17 and specialty espresso 8.50. For methods not measured, the V60 figure is only a placeholder. Actual values vary widely with beans and brewing; rates and amounts can be adjusted per brew. Source: https://doi.org/10.1016/j.foodres.2018.10.022. The calculator and cost layout were inspired by https://coffee-infos.com/en/calculator; bean cost per cup = dose × bag price / bag weight, with 30 days per month.

The offline map uses public-domain Natural Earth 1:110m country geometry: https://www.naturalearthdata.com/about/terms-of-use/.

Pour durations are **intervals**, in seconds, and water values in the editor are the grams **added at each pour**. The timer displays the cumulative scale target. The last interval includes drawdown and ends with a prompt to remove the brewer.
Temperature changes within a recipe (for example, Kasuya's Devil Switch) are stated in the step instructions; the temperature field is the starting temperature. Sources can be opened from the template list and from a saved recipe's step view. Suggested grind settings and finish times are starting points and may need adjusting to the coffee and equipment.

## Build and updates

The app is a small native Android WebView shell with local HTML/CSS/JavaScript. Its app-owned IndexedDB holds the local data; the fixed app origin and application ID must stay unchanged across upgrades. `app/build.gradle` defines versionCode and versionName: increase both for each update. Preserve the private signing key outside this public repository.

The `Build Android APK` workflow builds an **unsigned** APK and provides `apksigner.jar` as an Actions artifact. For a distributable update, retrieve the private signing key, align and sign the APK using Android SDK build tools, verify its signature, then place the signed APK in `downloads/`. Never commit the signing key or its password.

Minimum Android version: Android 8.0 (API 26). App target: API 34. Actual device behavior can vary by device and Android version.

The Yemen guide includes a resized copy of [Canbel’s Arabic coffee-pot photograph](https://commons.wikimedia.org/wiki/File:A_dallah_a_traditional_Arabic_coffee_pot_with_cups_and_coffee_beans.jpg), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The Hawaii guide includes [Ekrem Canli’s Kona coffee photograph](https://commons.wikimedia.org/wiki/File:Kona_Coffee_fruits(2).jpg), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); it has been resized and is cropped for display.
