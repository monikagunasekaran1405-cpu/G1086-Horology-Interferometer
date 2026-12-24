# POCKETWATCH — The Lost Time Mechanism

POCKETWATCH is a browser-based, steampunk puzzle-platform adventure. Explore the interior of a mechanical pocketwatch, tune wave splitters to cancel destructive ripples, manage rising water, and dodge animated mainspring coils. The game is built with HTML, CSS, Canvas, and plain JavaScript; it needs no build step or third-party packages.

## Screenshots

Screenshots are not included yet. Add the title screen and one gameplay image per chamber under `assets/screenshots/` before publishing the README.

## Objective

Solve each chamber's wave-interference and clockwork mechanisms, collect its brass gears, and reach the exit. Keep an eye on the HUD: water rises in the later chambers, lower controls cannot be used while submerged, and mainspring coils damage the explorer on contact. Coil warning flashes give time to find a safe route or hop over them.

## Chambers

1. **The First Escape** — Learn to move, hop, operate controls, and align two splitters to cancel the chamber's waves.
2. **The Rising Water Chamber** — Solve connected, narrow-channel wave puzzles and activate the tuners and surge drain while water rises every ten seconds. Reach lower levers while they are dry, collect the gears, and avoid moving coils.
3. **The Master Clock Challenge** — Work through five interconnected wave nodes and cancel the destructive ripples in order: **C–D, A–B, D–E, B–C**. Find the hidden tide release, set three dry lower levers in sequence within 75 seconds, recover the gears, and activate the master clock.

## Controls

| Action | Controls |
| --- | --- |
| Move | **W A S D**; arrow keys also move in Chambers 2 and 3 |
| Hop | **Space** |
| Interact with a nearby lever or switch | **E** |
| Select a wave splitter | **Tab** |
| Slide a splitter | **← / →** in Chamber 1; **Shift + ← / →** in Chamber 2 |
| Reverse splitter direction | **Q** |
| Change splitter phase | **E** when not interacting with a nearby control |
| Move a splitter directly | Drag it with the mouse |
| Pause or resume | **Escape** or the in-game Pause button |

Push metal crates onto pressure plates to operate mechanisms. Collect brass gears, watch for the coils' movement warnings, and use the pause menu to restart a chamber or return to the title screen. Sound settings include mute and master volume; audio begins after player interaction.

## Run locally

1. Clone or download this repository.
2. Open `index.html` in a modern browser, or serve the project folder with VS Code Live Server or another static HTTP server.
3. Select a chamber on the title screen and choose **Start adventure**.

The game uses a 1000 × 600 Canvas and adapts to smaller screens. Music and sound effects are synthesized with the Web Audio API, so there are no audio files or external assets to fetch.

## GitHub Pages

The game is a static site and can be served directly from the repository root:

1. In the GitHub repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select the `main` branch and `/ (root)`, then save.
4. Wait for the Pages deployment to finish. The expected project URL is `https://monikagunasekaran1405-cpu.github.io/G1086-Horology-Interferometer/`.

The HTML references `styles.css` and `js/*.js` using relative paths, so the page works from the project subpath used by GitHub Pages.

## Project files

- `index.html` — Canvas, title and instructions screens, HUD, settings, and game overlays.
- `styles.css` — Responsive steampunk interface, overlays, and animations.
- `js/config.js` — DOM bindings, constants, player defaults, and wave physics model.
- `js/levels.js` — Data definitions and wave layouts for all three chambers.
- `js/state.js` — Shared runtime state and chamber/math helpers.
- `js/audio.js` — Procedural Web Audio synthesizer for music and sound effects.
- `js/effects.js` — Particles, shockwave rings, screen shake, and transitions.
- `js/physics.js` — Collisions, moving platforms, coils, water rising/draining, and damage.
- `js/wave-puzzle.js` — Wave interference math, cancellation checks, and splitter controls.
- `js/interactions.js` — Doors, levers, switches, and pressure plates.
- `js/render-environment.js` — Walls, pipes, platforms, gears, and rising water visuals.
- `js/render-wave.js` — Wave channels, nodes, splitters, interference overlays, and tutorial cues.
- `js/render-entities.js` — Explorer, coils, gears, mechanical props, and underwater effects.
- `js/render-screens.js` — Canvas HUD, title, victory, master clock, and level-complete screens.
- `js/engine.js` — Chamber loader, player update loop, UI transitions, and input bindings.
- `assets/` — Static decorative art and gameplay screenshots.
