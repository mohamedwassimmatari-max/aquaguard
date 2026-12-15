# AquaGuard — Interactive ROV Engineering Site & 6-Axis Pilot Simulator

A two-page static website for the **AquaGuard** underwater remotely operated vehicle (ROV) concept for aquaculture monitoring and fish-farm management.

- `index.html` — the engineering presentation: interactive 3D model, subsystems, sensors, blueprints and mission simulator.
- `dive.html` — the **Dive Station**: an underwater piloting simulator where you fly AquaGuard with the mouse and keyboard.

Both pages link to each other and are published together from one repository. No backend is needed.

> **Everything here is a browser simulation.** The ROV, its movement, the water, the camera views, the telemetry and the four water-quality sensor readings are generated in your browser. Nothing connects to, measures from or controls physical hardware, and the vehicle is a concept, not a validated or manufacturing-ready design.

## Main features

### Dive Station (`dive.html`)
- **Full 6-axis flight model.** One quaternion orientation; yaw, pitch and roll about the vehicle's own axes; thrust along the nose, so pitch + forward = diagonal dive or climb.
- **Mouse piloting, no click and no pointer lock:** horizontal = yaw, vertical = pitch (up = nose down), wheel = roll. **Left click +5 %, right click −5 %** throttle (0–100 %). The browser context menu is suppressed over the view.
- **Keyboard (AZERTY):** Z / S thrust along the nose, ← → ↑ ↓ independent translation along the world X / Y axes (heading unchanged), Q / D roll, R level, Space clear all commands and brake.
- **Piloting aids:** throttle gauge, artificial-horizon attitude indicator, world-axes gizmo, heading / depth / pitch / roll / speed readouts, level-following chase camera, picture-in-picture second camera.
- **Safety and limits:** pitch limit ±80 °, latching E-STOP, collisions with the seabed, surface, large boulders and world edge; controls release when the pointer leaves the view or the window loses focus.
- **Environment:** displaced seabed with animated caustic light, instanced rocks and swaying kelp, survey stakes, water that darkens with depth, a bright surface ceiling, marine snow that follows the vehicle, the fish-farm net pen with fish, and waypoint-assisted travel.
- **Preserved from the original project:** the existing rectangular Aluminium 5083 frame model (front camera, twin LEDs, six thrusters, four probe bodies, battery, control unit), all four sensor cards with their full educational guides, sample logging, net-survey tracker and the connected navigation.

### Engineering page (`index.html`)
- Interactive 3D model with orbit, zoom, component selection, exploded view and cutaways.
- Pilot console, sensor channels with field guides, blueprints, mission simulator and design-target panel.

## Technologies
HTML, CSS and JavaScript (ES modules) · [Three.js r162](https://threejs.org/) (WebGL) · OrbitControls (engineering page). Three.js is **bundled into `assets/js/*.bundle.js`** (readable sources are in `assets/src/`, Three.js in `assets/vendor/`), so the site works from a double-click and on GitHub Pages with no CDN and no build step. Only the Google Fonts stylesheet is loaded online; the pages fall back to system fonts if it is blocked.

## Project structure
```
aquaguard-rov/
├── index.html            Engineering page
├── dive.html             Dive Station simulator
├── CONTROLS.md           Full controls and sensor guide
├── README.md
├── START_HERE.txt        Short quick-start
├── .nojekyll
├── assets/
│   ├── aquaguard-mark.svg
│   ├── aquaguard-presentation-board.webp
│   ├── aquaguard-technical-blueprint.webp
│   ├── js/               index.bundle.js, dive.bundle.js  (what the pages load)
│   ├── src/              index.js, dive.js  (readable sources)
│   └── vendor/three/     Three.js + OrbitControls used to rebuild the bundles
└── tests/controls_test.py   optional headless control test (not needed to run the site)
```
All paths are relative, so the site works from `https://USERNAME.github.io/aquaguard-rov/`.

## Run locally
Both pages are bundled as classic scripts, so you can simply **double-click `index.html` or `dive.html`** to open them. If you prefer a local server:

```bash
cd aquaguard-rov
python -m http.server 8000
```
Open `http://localhost:8000/` (engineering) and `http://localhost:8000/dive.html` (simulator) in Chrome, Edge or Firefox. A GPU-accelerated browser is recommended.

## Publish on GitHub Pages
1. Create a GitHub repository named `aquaguard-rov`.
2. Upload the **contents** of this folder to the repository root (include the `assets` folder and `.nojekyll`).
3. Make sure `index.html` is in the repository root, not inside a sub-folder.
4. Open the repository **Settings**.
5. Go to **Pages**.
6. Under *Build and deployment*, choose **Deploy from a branch**.
7. Select the **main** branch and the **/ (root)** folder.
8. Click **Save** and wait a minute or two for deployment.

Your site will be at:
- Main page: `https://USERNAME.github.io/aquaguard-rov/`
- Underwater simulator: `https://USERNAME.github.io/aquaguard-rov/dive.html`

Replace `USERNAME` with your GitHub username. (Nothing has been published for you; this package only prepares the files.)

## Controls reference

| Input | Action |
|---|---|
| Mouse right / left of the centre ring | Yaw right / left |
| Mouse above / below the ring | Pitch nose **down** / **up** |
| Mouse wheel down / up | Roll right / left (about the nose axis) |
| Left click / right click | Throttle +5 / −5 points (0–100 %) |
| **Z** / **S** | Forward / reverse along the nose |
| **←** / **→** | World X translation (+X / −X); heading unchanged |
| **↑** / **↓** | World Y translation (up / down); heading unchanged |
| **Q** / **D** | Roll left / right |
| **R** (hold) | Level attitude |
| **Space** | Clear all commands and brake |

More detail, including the on-screen controls and the sensor guides, is in [CONTROLS.md](CONTROLS.md).

## Testing
`tests/controls_test.py` drives the simulator in a headless browser and checks: yaw left/right, pitch up/down, forward-plus-pitch diagonal travel (thrust direction compared against the nose direction), wheel roll about the nose axis, ±5 throttle with clamping, world-axis arrow translation (also while yawed and pitched), combined yaw + pitch + thrust, Space clearing, no stuck input when focus is lost, arrow keys not scrolling the page, seabed and pitch limits, E-STOP latching, waypoint guidance, the four sensor guides and a clean console. The page exposes a read-only snapshot, `window.AquaGuardSim.state()`, for this purpose.

## Important simulation note
The ROV model, sensors, camera views, depth, heading, battery, current, salinity and every telemetry value are browser simulations with synthetic demonstration values. The scene is stylised: speeds and distances are in "demo metres" and the environment is not to the vehicle's 60 × 40 × 30 cm scale. The design targets on the engineering page are targets only and need real engineering calculation and physical validation.
