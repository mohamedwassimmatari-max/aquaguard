# AquaGuard pilot controls and sensor guide

Everything below describes the **Dive Station** (`dive.html`). The ROV, water, camera, telemetry and sensor values are a browser simulation; nothing connects to real hardware.

## How the vehicle moves

The ROV has one 3-D orientation (a quaternion). Yaw, pitch and roll are applied about the **vehicle's own axes**, and **Z / S push along the nose**, so the thrust direction follows both pitch and yaw. Point the nose down and press **Z**: the ROV travels diagonally downward along its nose; it does not descend vertically with a level nose. The arrow keys are different: they push along the **fixed world X / Y axes** and never change heading.

Speed and turn rates are smoothed (a short response time) so the ROV feels like a vehicle in water: it accelerates and coasts to a stop rather than jumping.

## Mouse — attitude and throttle (no pointer lock, no button held)

Move the pointer inside the underwater view. Keep it inside the central ring for neutral. The distance from the ring sets the turn rate; the response is gentle near the ring and stronger toward the edge.

| Mouse | Result |
|---|---|
| Pointer **right** of the ring | **Yaw right** |
| Pointer **left** of the ring | **Yaw left** |
| Pointer **above** the ring | **Pitch nose DOWN** |
| Pointer **below** the ring | **Pitch nose UP** |
| **Wheel down** | **Roll right** about the nose axis |
| **Wheel up** | **Roll left** about the nose axis |
| **Left click** | **Throttle +5 percentage points** (e.g. 40 % → 45 %) |
| **Right click** | **Throttle −5 percentage points** (e.g. 40 % → 35 %) |

- Throttle is clamped to 0–100 %. It is shown on the gauge in the view, in the HUD, in telemetry, and on the slider, and the **SPEED LIMIT** (m/s at this throttle) updates immediately.
- Throttle sets the maximum translation speed for Z / S and the arrow keys. Turning rate does not depend on throttle.
- Right-click never opens the browser menu over the simulator. Clicking never rotates or moves the ROV.
- Leaving the view, switching tabs or losing window focus returns mouse steering to neutral, so nothing sticks.
- The first active mouse or key input arms the simulated propulsion automatically (except after E-STOP).

## Keyboard (AZERTY labels; also works on QWERTY by key label)

| Key | Function |
|---|---|
| **Z** | Forward — thrust along the ROV's nose (follows pitch and yaw) |
| **S** | Reverse — thrust opposite the nose |
| **←** | Translate along world **+X** (screen-left when facing the pen from the start) |
| **→** | Translate along world **−X** |
| **↑** | Translate along world **+Y** (up) |
| **↓** | Translate along world **−Y** (down) |
| **Q** | Roll left |
| **D** | Roll right |
| **R** (hold) | Level: smoothly remove pitch and roll, keep heading |
| **Space** | Clear every movement command and brake to a stop |
| **Esc** | Close an open sensor guide |

Keys are hold-to-move and combine with the mouse. Example: move the mouse up (nose down), hold Z, and the ROV dives diagonally; add mouse yaw to curve; add ← for an independent sideways push.

**Space** clears keyboard keys, latched on-screen buttons, wheel roll and mouse steering at once, cancels waypoint guidance and brakes. Throttle is kept. Mouse steering stays paused until you move the pointer again.

The pitch angle is limited to ±80° so the nose cannot flip over. Roll is unlimited and continuous. The ROV cannot pass through the seabed, the surface, large boulders or the edge of the world. The on-screen **world-axes** gizmo shows where +X (← key), +Y (↑ key) and +Z point from the active camera.

## Instruments in the view

- **Throttle gauge** (left): current throttle and the speed limit it gives.
- **Attitude indicator** (bottom-left): artificial horizon with pitch and roll; the lighter half is the surface side.
- **World axes** (bottom-right): +X / +Y / +Z as seen from the current camera.
- **HUD chips**: heading (000 = initial nose direction, increases turning right), depth, pitch (+ = nose up), roll (+ = right side down), speed, throttle, battery.

## On-screen pilot controls
- Direction buttons are tap-to-toggle: tap once to latch, tap again to release. **STOP** performs the same action as Space.
- **ARM / DISARM** enables or disables simulated propulsion. **E-STOP** stops, disarms and latches: only the ARM button re-enables propulsion.
- Use the slider or the **−5 / +5** buttons for throttle if you have no mouse buttons.
- **LIGHTS** toggles the forward lamps; **SWITCH VIEW** exchanges the forward camera and the external chase camera (the chase camera follows the heading but stays level so you can see the vehicle's pitch and roll); **CAMERA** toggles the simulated camera overlay; **LEVEL** levels the attitude; **RESET POSITION** returns to the start.
- Waypoint buttons fly an assisted route; any manual input cancels it.
- Select one of the four sensor cards to open its value and field guide.

## Understanding the water-quality sensors
All values currently shown in the browser are synthetic demonstration values. They are not measurements from physical probes. The field guides are educational context; actual operating limits must be selected for the farmed species, life stage, water type and production system.

### pH
pH describes how acidic or alkaline water is. A value of 7 is neutral, below 7 is acidic, and above 7 is alkaline. The scale is logarithmic, so a one-unit change is a tenfold change in hydrogen-ion activity. To use a real pH probe, calibrate it with suitable certified buffer standards according to its manufacturer's instructions, rinse between samples, allow the reading to stabilise, and log time and depth. The example value 7.80 is mildly alkaline; it should not be labelled safe or unsafe without the farm's target range and context. Watch for rapid changes and daily variation.

### Temperature
Temperature is recorded in °C. It influences fish metabolism and oxygen availability. Compare readings with species- and life-stage-specific targets; consistent measurements at known depths and times make trends more useful than a single value.

### Dissolved oxygen (DO)
DO is the oxygen available in water, commonly displayed in mg/L. Low oxygen can stress cultured fish. DO changes over the day and may be lowest near dawn in ponds, so note the sampling time. Check probe condition and confirm unusual readings before operational changes.

### Turbidity
Turbidity describes cloudiness caused by suspended particles that scatter light; the display uses NTU. Sediment, plankton and organic particles can all contribute. A rise should be compared with the site's normal baseline and a visual inspection. High turbidity is not automatically evidence of pollution, and NTU is not the same as a Secchi-disk transparency measurement.

## Recommended measurement workflow
1. Select the sensor channel in the right-hand WATER QUALITY panel.
2. Read its live-demo value and unit, then read the **What it measures**, **How to use**, **How to read**, and **Operator check** sections.
3. For real hardware, verify calibration, clean probe surfaces as instructed by the manufacturer, and record the sample location, depth and time.
4. Compare repeated measurements with the farm's species-specific operating plan. Confirm unexpected readings with a calibrated reference instrument and notify the responsible farm operator.
5. Use **TAKE SAMPLE** to save a demonstration snapshot in the browser. It is not a laboratory result or physical sample record.

## Reference reading
- FAO, *Improving Pond Water Quality*: https://www.fao.org/fishery/docs/CDrom/FAO_Training/FAO_Training/General/x6709e/x6709e00.htm
- Virginia Cooperative Extension, *Overview of Good Aquaculture Practices*: https://www.pubs.ext.vt.edu/600/600-054/600-054.html

## One GitHub Pages website
Keep `index.html`, `dive.html`, and the `assets/` folder (which now contains the vendored Three.js files) together in the root of one repository. The Engineering page links to the Dive Station and the Dive Station links back to Engineering.

## Important simulator note
The ROV model, fish, underwater scene, camera views, movement, telemetry, battery, environmental indicators, sensor values and sample log are local browser simulations. The site does not connect to or control physical hardware. The technical drawings describe a conceptual project, not a validated or manufacturing-ready vehicle.
