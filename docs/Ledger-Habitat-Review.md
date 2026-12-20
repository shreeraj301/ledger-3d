# Ledger · Habitat
## Phase 3 standalone review · 20 December 2026

Open index.html in a recent desktop browser with hardware acceleration. The HTML includes the 3D engine, parametric buildings, material textures, project photographs and fonts. No installation or network connection is needed.

## A five-minute walkthrough

1. Drag the house to orbit. Shift-drag or right-drag pans. Scroll to zoom. On touch, drag with one finger, then pinch or pan with two. Home restores the camera.
2. Select Staircase, try a finish, isolate the flight and open A-301. Use Diagram and Photo, then return with Locate in 3D. A-101 and ID-04 also include a draggable revision comparison.
3. Pick Study and switch between Study and Puja room. Check the change and switch to Meera's view to try approval or a change request. The additional ₹1,85,000 fee is a draft and stays outside the current ₹1,80,000 due.
4. Open the view selector. Try the roofed exterior, exploded floors, section slider and interior. In the interior, drag to look around and use WASD or the walking controls to move. Select a different space from the room list after returning to the house.
5. Change the light to golden hour or evening. The moon in the header independently controls interface colours. Open the question mark to choose render quality or measure a short orbit on your device.
6. The menu contains the decision record, fees, rewind, handover and meeting tools. Use Preview access to switch roles. Use Reset preview or reload to restart the example.

## Three review rounds

**Visual and spatial.** Inspected the principal camera modes and desktop, tablet and phone framing. Reduced overexposure. Changed the cutaway to reveal interior objects, fixed stair obstruction in the proposed study and adjusted plan framing.

**Interaction.** The desktop and phone journeys exercise the drawing register, marks, private notes, revisions, role switching, confirmation and cancellation, request changes, filters, meetings, financial export, record export, search, project drafts and project switching. Corrected a loop when leaving a meeting after opening the 3D scene. Retested both journeys.

**Browser and performance.** Tested with Chromium and the network disabled. Checked drag, right-drag, wheel, pinch, room selection, first-person movement, section control, presentation, reduced motion and the non-WebGL fallback. Checked layout across eight viewport sizes spanning 320–1920 CSS pixels. The software-rendering results and limitations are in the performance note.

## Boundaries of this review

- The Mehta residence is the full workflow example. The Iyer, Shah and Fernandes models are architectural studies using a common construction system, with variations in the envelope, room layout, finishes and planting. They do not contain separate approval histories.
- These are live procedural Three.js models based on project descriptions. Dimensions, room layouts, finishes, alternative designs, sunlight and diagrams are illustrative. They are unsuitable for construction or measured lighting analysis. The interior camera has basic movement bounds, not full collision simulation.
- The house is rendered in real time. Small location maps and photographs on record pages are reference images. Material previews and the puja-room comparison do not modify the original drawings. Rewind shows recorded milestones and photographs, not reconstructed BIM states.
- This offline frontend previews the roles and actions. It has no live authentication, permission enforcement, signed links, payments, uploads, server storage or external communication. Refreshing clears session edits. The record, CSV and print actions work locally. Original project archives are not included.
- The package does not replace the deployed React application. Production work still includes wiring these screens to Ledger's actual routes, authentication, permissions, data layer and exports, importing verified architecture where available, running the production suite and validating performance on real devices. No changes were made to GitHub or the live site.

## Source kit

The repository includes the standalone file, its working source, fonts, photographs, licences and review scripts. To rebuild, run `python build.py` from inside `src` with Python 3. No package manager is needed for the build.

The optional checks use Python Playwright and Chromium. Install Playwright and its Chromium build or set CHROME_PATH to a compatible executable. Run journey.py for the end-to-end walkthrough, gestures.py for touch, responsive.py for layout, camera.py for interaction and perfcheck.py for an orbit sample. The test harness uses software graphics to reproduce the review environment. The HTML itself uses the browser's available WebGL renderer.

Project data and photographs come from the owner's Ledger project. Three.js r152 is distributed under the MIT licence in `src/LICENSE`. The Manrope and DM Sans font folders include their SIL Open Font Licences.
