# Exile EDGE

An unofficial Path of Exile 2 campaign companion for Windows and the Corsair XENEON EDGE. Follow your character, tap a waypoint to preview a glowing route, and keep track of bosses and rewards across six acts.

[**Download the Windows ZIP**](https://github.com/Kronnartist/Exile-EDGE/releases/latest/download/Exile-EDGE-Windows.zip) · [Releases](https://github.com/Kronnartist/Exile-EDGE/releases) · [Report a problem](https://github.com/Kronnartist/Exile-EDGE/issues)

![Original Act I campaign chart with a sample route to Ogham Manor](docs/map.jpg)

## What's new in 1.1.0

Open **Build** to import a leveling checklist. **Stats** tracks level times, act splits and logged deaths. Use **Plan** for route suggestions and boss previews, **Bonuses → Totals** to review verified upgrades, and **Artwork** to align or stitch your own map captures.

[See all dashboard screenshots](#screenshots) · [Build guide instructions](#build-guide)

**Upgrading from 1.0.0** — Close the old server window first. Extract the Windows ZIP into a new folder and copy your saved Artwork folder into it if needed. Run **Start Campaign.cmd** and refresh the widget. Browser storage stays with its original browser profile. Older manual checks are available under **Evidence** for review.

## Get started

1. Install [Node.js](https://nodejs.org/) 24 or newer on a Windows 11 PC. Extract the **Windows ZIP** to a writable folder. It includes the unsigned MapCapture helper. The GitHub source archive requires a separate helper build.
2. Run **Start Campaign.cmd**. Leave the minimized server running. Open [the map](http://127.0.0.1:8792/map) in a browser, or use the widget below.
3. Start the game and enter a campaign area. Choose **Follow** for automatic tracking. Tap a zone for directions, boss checks and rewards. Use **Quests** to review earlier stops.
4. If the log is unavailable, close the server and set the path to your actual Client.txt before starting it again. For example, in Command Prompt in the extracted folder run

```bat
set "POE2_LOG=C:\Games\Path of Exile 2\logs\Client.txt"
node server.cjs
```

### iCUE

Add an iFrame widget to an empty XENEON EDGE page and size it to the full display. Use `http://127.0.0.1:8792/widget` or, if the field accepts HTML, paste

```html
<iframe src="http://127.0.0.1:8792/widget" style="width:100%;height:100%;border:0"></iframe>
```

If the widget is unavailable, use the browser in fullscreen. The layout targets 2560 × 720. Atlas and Vaal themes are available on the map and guide.

### Progress and artwork

- The English game log supplies location, encounters and some reward notifications. Identity may require a level-up. Review estimates under **Evidence**. Visits and encounters alone cannot verify a kill or reward. Game updates may change objectives.
- Switch profiles for different characters. Browser and iCUE storage can be separate. Import compatible character JSON with `passives.quest_stats` under **Evidence** if available.
- Map Sync watches for the game window and processes captures locally. Pause it in **Capture** or start with `node server.cjs --paused`. Detection depends on resolution and English OCR support. A temporary game-window capture can contain UI or chat.
- To use your own background, select an act and open **Artwork**. Choose an image or a synced World map, check the crop, align each waypoint and save. Explicitly saved images and waypoint positions go in the local Artwork folder. Keep private images out of bug reports.
- The included map is an original schematic. Routes are suggested campaign sequences, not exact navigation inside randomized zones. Game textures and personal saves are excluded.

## Build and test

Run `.\Build-Capture.ps1` in PowerShell with a recent Windows SDK and .NET Framework 4.8 installed. Run `node test.cjs` for progression tests and `node verify.cjs` for both touch layouts with Chrome installed in its standard location. There are no npm dependencies.

Campaign reference credit goes to [Path of Exile campaign guide](https://pathofexile.gg/campaign/). This independent fan project is unaffiliated with Grinding Gear Games and Corsair.

## Campaign tools

Open **Character** for the latest class, level, zone, act level range, estimated route coverage and checks still to verify. Session time is measured from the first area in the available log for the game process. Deaths only count recognized messages for the identified character. The log can be incomplete. New checks are stored per character and profile. Under **Evidence**, review older unassigned checks before copying them.

**Bonuses** groups reward stops and separates confirmed from likely progress. Select **Take me there** to preview a route. **Focus** follows nearby waypoints and supports drag to pan when zoomed. Toggle fog or effects from **Character**.

In **Artwork**, save a base World map, pan sideways in game at the same zoom and sync a second capture with at least half the original view visible. Tap **Stitch**. **Auto** opts into temporary updates for matching terrain. Review the preview and save explicitly to persist it. Blue markers only snap near existing pins. Adjust uncertain positions manually. No feature can guarantee an exact campaign state from incomplete game data.

Encounter references include [campaign defenses](https://guides-factory.com/guides/poe2-defences-guide) and [Act IV mechanics](https://www.poe-vault.com/poe2/guides/act-4-boss-guide). Where specific tactics are unavailable, the guide gives general preparation advice.


### Review a route

Tap **Bonuses** and switch to **Bosses** to review a specific act. Filter by unchecked, likely or confirmed status. Encountered means a boss appeared in the log. It does not establish a kill. Tap **Take me there** to keep a specific objective highlighted. Confirm that objective to resume following your character, or tap **End route** at any time.

The artwork editor supports undoing up to 50 recent pin moves before saving. If the act label is unreadable, automatic stitching only considers the displayed act with Auto enabled and requires matching terrain. Open **Artwork** to check the last match result.


### Plan a route and preview a boss

Tap **Plan** on the map to see the suggested next area and up to three permanent reward checks. The planner prioritizes your current zone, then visited locations and earlier guide stops. Guide order is approximate, especially on branching routes. A suggestion does not prove a reward was missed.

**Plan → Preview boss** shows an encounter without changing progress. Automatic encounters are enabled by default. Toggle **Auto encounter** in Plan to change that setting. A fresh matching dialogue entry in the current area starts the timer. The panel closes when you leave, confirm a defeat, receive a matching defeat message or go three minutes without a matching line. The timer estimates time since dialogue. Recorded deaths require a recognized character and matching log entries. A dialogue line can appear outside combat, and silent bosses may require manual preview. Some bosses show general preparation tips.

Under **Bonuses → Totals**, review confirmed effects across the campaign or choose an act first. Tap a stat to return to the relevant checklist. Flat life and percentage increases are separate. Counts exclude unassigned imports, estimated rewards and variable choice effects.

Additional encounter references include [Rudja](https://www.poe2wiki.net/wiki/Rudja%2C_the_Dread_Engineer), [Act II mechanics](https://www.poe-vault.com/poe2/guides/act-2-boss-guide) and [Balbala](https://poe2.stratlore.com/en/bosses/balbala-the-traitor/).

### Dashboard shortcuts

Tap **Dashboard** at the top left of the map and **Map** on the dashboard to return. The plain [widget](http://127.0.0.1:8792/widget) remembers the last page chosen with those controls in the current browser or iCUE profile. To force a starting view, use [Vaal](http://127.0.0.1:8792/widget#vaal), [Atlas](http://127.0.0.1:8792/widget#atlas), [dashboard with saved theme](http://127.0.0.1:8792/widget#dashboard) or [map](http://127.0.0.1:8792/map).

### Build guide

Open [Build](http://127.0.0.1:8792/widget#build) from the dashboard or map. The editable starter guide is a general checklist. Tap **Edit / Import** to paste your own plan or load a plain-text file. Use a title followed by one goal per line. For example

```text
My campaign guide
5 | Gem | Check my main skill supports
12 | Gear | Compare boots and rings
20 | Passive | Review unspent points
```

Use levels 1–100 and the categories Gem, Gear or Passive. Include up to 150 unique goals. This format is specific to Exile EDGE. Path of Building codes and website links are not parsed.

**Follow level** lists unchecked goals due at the current logged level. Tap a milestone to inspect that level, or tap a task to check it off. Export saves the editable text without completion history. Checkmarks are manual and independent of the campaign checklist.

Saving a guide updates the selected profile on the local server. Choose the same profile in the browser and iCUE. New checks are separate per detected character, with a guest list until identification. Changing or removing a goal clears its old checks. Local files in Builds and Artwork should stay private.

### Leveling pace

Open [Stats](http://127.0.0.1:8792/widget#stats), tap the level in the middle of the dashboard, or choose **Character → Stats** on the map. Tap any of the ten most recent bars to see how long that level took, the area at level-up and the deaths logged during that interval.

The rate divides consecutive completed levels by their combined elapsed time. The first recorded level, skipped levels and unfinished intervals do not contribute. Times include breaks and windows when the game is idle. The timer keeps running from the log timestamp until a new session starts. The app does not infer XP from levels.

Act splits measure first entry to the next act. An asterisk marks an observed start partway through the act. The diamond indicates an open split. Returning to an earlier act does not reset it. The available log window and character identification limit what can be reconstructed.

## Screenshots

These examples use simulated data. Select an image to open the larger view.

| Vaal dashboard | Atlas dashboard |
| --- | --- |
| [![Vaal theme](docs/Vaal.jpg)](docs/Vaal.jpg) | [![Atlas theme](docs/Atlas.jpg)](docs/Atlas.jpg) |
| **Build guide** | **Leveling statistics** |
| [![Build checklist](docs/Build.jpg)](docs/Build.jpg) | [![Stats chart](docs/Stats.jpg)](docs/Stats.jpg) |
| **Route planner** | **Boss encounter** |
| [![Campaign plan](docs/Plan.jpg)](docs/Plan.jpg) | [![Rudja preview](docs/Encounter.jpg)](docs/Encounter.jpg) |

### Confirmed campaign bonuses

![Permanent upgrade totals](docs/Totals.jpg)
