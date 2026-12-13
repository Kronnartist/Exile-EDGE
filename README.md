# Exile EDGE

**See where to go next and which permanent bonuses you might have missed, without leaving Path of Exile 2.**

Exile EDGE follows your character across all six campaign acts using the English game log. Tap a waypoint to highlight a route, check a boss encounter, or pull up your build goals for the level you just reached.

Designed for the **Corsair XENEON EDGE** touchscreen at 2560 × 720. It also runs in a browser on a second monitor. Everything runs locally on your Windows PC. No account sign-in or cloud service is required.

[**Download for Windows**](https://github.com/Kronnartist/Exile-EDGE/releases/latest/download/Exile-EDGE-Windows.zip) · [Quick start](#quick-start) · [Screenshots](#screenshots) · [Release notes](https://github.com/Kronnartist/Exile-EDGE/releases) · [Report an issue](https://github.com/Kronnartist/Exile-EDGE/issues)

![Act I map showing a highlighted route to Ogham Manor](docs/map.jpg)

## What you can do

**Overview** keeps area instructions, the route, session stats, boss and reward totals, earlier checks and **Sync map** on one screen. Tap an earlier check to route to it. Scroll inside the checklist for longer lists. **Expand map** hides the side panels. Choose **Route** or **Guide** to return from **Original**.

For crossed-skull detection, save a World Map under **Artwork** for each act and check the waypoint positions. Sync at the same zoom with overlapping terrain. The scanner checks fresh captures against the saved terrain and skips ambiguous matches. A crossed skull near an unlocked waypoint in a single-boss zone plus a logged visit can mark the boss **Likely**. Rewards need their own evidence. A missing icon leaves progress unchanged.

| During your run | On the second screen |
| --- | --- |
| Find your next stop | **Plan** suggests the next area and up to three permanent rewards worth checking. |
| Backtrack for a bonus | Filter **Bonuses** by act and status. Tap **Take me there** to highlight the route. |
| Prepare for a boss | Preview mechanics and defenses. Recognized boss dialogue can open an encounter timer automatically. |
| Check your progress | **Totals** adds up confirmed rewards such as Spirit, resistances and weapon set points. |
| Follow your build | Import a checklist of gems, gear and passive goals. **Build** shows what’s due now and what’s coming up. |
| Track leveling | **Stats** shows time per level, levels per hour, recorded deaths and act splits. |

**How reliable is tracking?** The log records area changes, level-ups and some encounters and rewards. A boss speaking doesn’t prove a kill, and a kill doesn’t prove you collected the reward. Exile EDGE marks estimates as **Likely**. Review them under **Evidence**, confirm them manually or import compatible character data. Only confirmed bonuses count toward totals.

## Quick start

1. Install [Node.js 24 or newer](https://nodejs.org/) on Windows 11. No npm install is needed.
2. Extract the [Windows ZIP](https://github.com/Kronnartist/Exile-EDGE/releases/latest/download/Exile-EDGE-Windows.zip) to a writable folder. It includes the unsigned MapCapture helper.
3. Run **Start Campaign.cmd** and leave the minimized server running. Open [the all-in-one widget](http://127.0.0.1:8792/widget) if it doesn’t open automatically.
4. Enter a campaign area in PoE 2 and tap **Follow**. Tap **Dashboard** to switch to the Vaal or Atlas view.

### iCUE

Add an **iFrame** widget to an empty XENEON EDGE page, expand it to the full display and enter `http://127.0.0.1:8792/widget`. If iCUE asks for HTML, paste this snippet.

```html
<iframe src="http://127.0.0.1:8792/widget" style="width:100%;height:100%;border:0"></iframe>
```

One widget includes the map, character level, area instructions, boss and reward checks, profile switcher, theme controls and session stats. Use **Prev** and **Next** to preview stops and **Follow** to resume tracking. In a hideout, the map previews the last logged campaign stop. Tap **Expand map** for more space or **Overview** to restore the panels. The [standalone map](http://127.0.0.1:8792/map) still opens expanded.

You can also open [Vaal](http://127.0.0.1:8792/widget#vaal), [Atlas](http://127.0.0.1:8792/widget#atlas), [Build](http://127.0.0.1:8792/widget#build) or [Stats](http://127.0.0.1:8792/widget#stats) directly. If iFrame is unavailable, use a fullscreen browser.

<details>
<summary>Game log unavailable?</summary>

Close the server. In the extracted folder, open Command Prompt and run the following commands with the path to your own `Client.txt`.

```bat
set "POE2_LOG=C:\Games\Path of Exile 2\logs\Client.txt"
node server.cjs
```

Character identification may take until the next level-up. You can also select a matching history under **Evidence**.

</details>

<details>
<summary>Upgrading from 1.0.0?</summary>

Close the previous server, extract the new Windows ZIP into a fresh folder and copy over your saved `Artwork` folder. Run **Start Campaign.cmd** and refresh iCUE. Use the same browser profile to retain local checks. Review older unassigned checks under **Evidence** before copying them to a character.

</details>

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

## Using Exile EDGE

### Campaign map and encounters

- **Character** shows your class, level, current zone and estimated route coverage. Toggle fog and effects here. **Focus** zooms toward nearby waypoints. Drag to pan.
- **Quests** lists earlier stops to check. **Bonuses → Bosses** filters encounters by act and status. Confirm a highlighted objective to resume following your character, or tap **End route**.
- **Plan → Preview boss** opens the encounter screen without changing progress. Toggle **Auto encounter** to control automatic switching. The timer starts at a matching dialogue line and closes on departure, defeat confirmation, a matching defeat message or three minutes of silence. Dialogue can occur outside combat, and some bosses have only general advice.
- **Bonuses → Totals** separates flat and percentage effects. Estimates, unassigned imports and variable choice effects are excluded. Tap a stat to see its sources.

### Map artwork and privacy

The included maps are original campaign diagrams. Glowing paths suggest an order of areas. Randomized layouts inside each zone can vary.

Acts with saved artwork have three views. **Original** displays your image at its original proportions without added markers, fog or effects. **Route** adds the suggested path and destination. **Guide** displays the full set of interactive markers. On narrower images the controls move into the unused side margins. Select **Artwork** on an act to add your own map. Existing marks in a capture remain part of the image.

**Map Sync** processes game-window captures locally. A temporary capture may include chat or game UI. Pause it under **Capture** or start with `node server.cjs --paused`. Recognition depends on resolution and English OCR support.

<details>
<summary>Use your own World Map artwork and stitch overlapping views</summary>

1. Select an act and open **Artwork**. Choose an image or synced World Map, check the crop, align the waypoints and save.
2. Pan sideways in the game at the same zoom, leaving at least half of the original view visible. Sync again and tap **Stitch**.
3. Review the preview. Blue markers snap only near existing pins. You can undo up to 50 pin moves before saving.

**Auto** updates matching terrain in memory. If the act label is unreadable, the app checks the displayed act. Open **Artwork** to review the result and save explicitly to keep it.

</details>

Under **Evidence**, you can import character JSON containing `passives.quest_stats`. Browser and iCUE storage can be separate. Keep your local `Artwork` and `Builds` folders, character exports and game logs out of public bug reports.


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

## Build and test

The GitHub source archive requires a separate helper build. Install a recent Windows SDK and .NET Framework 4.8, then run `.\Build-Capture.ps1` in PowerShell. Run `node test.cjs` for progression and storage checks and `node verify.cjs` for both touchscreen layouts. The layout tests use Chrome in its standard Windows installation folder.

## Credits

Exile EDGE is an independent fan project unaffiliated with Grinding Gear Games or Corsair.

Campaign and encounter references include the [campaign guide](https://pathofexile.gg/campaign/), [defense guide](https://guides-factory.com/guides/poe2-defences-guide), [Act II bosses](https://www.poe-vault.com/poe2/guides/act-2-boss-guide), [Act IV bosses](https://www.poe-vault.com/poe2/guides/act-4-boss-guide), [Rudja](https://www.poe2wiki.net/wiki/Rudja%2C_the_Dread_Engineer) and [Balbala](https://poe2.stratlore.com/en/bosses/balbala-the-traitor/).
