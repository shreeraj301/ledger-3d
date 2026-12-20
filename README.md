# Ledger 3D · Habitat

Open `index.html` in a modern browser. This standalone Mehta residence preview embeds the house, drawings, example records, images, fonts and Three.js. It prefers WebGL 2 and includes a slower software renderer.

## Try the review

1. Select **Study** in the house or the Spaces menu. Switch between Study and Puja room without moving the camera.
2. Inspect the approved ground floor A-101 Rev B and the draft study wall ID-05. Open **Review change**.
3. Choose **Homeowner preview**. Ask a question, request changes or approve by name with explicit fee and time consent.
4. Check **Record** and the marker on the house. A question keeps the review pending. A return keeps the study and withdraws the proposed fee. Approval leaves the drawing revisions outstanding. The A-301 staircase review stays independent.
5. Use **Record → Reset local preview** to try a different response.

Responses and camera settings use local browser storage when available. No response, invoice or drawing is sent to a server. The model and sheets are illustrative. The original project snapshot comes from Ledger at `cdae499f563c768bee4209596d5db1379f35d082`. The puja request uses the two sheets in its affected list.

## Development

Edit the files under `src/` and regenerate the tracked `index.html` from the repository root with Python 3. Run the review checks with Node.js.

```sh
python3 src/build.py
node src/review.test.cjs
git diff --exit-code -- index.html
```

Run the final command after staging or committing the regenerated file. The build has no package dependencies.

- `architecture.js`, `engine.js` and `raster.js` implement the model, cameras and rendering.
- `art.js` and `plates.js` contain the illustrative drawing graphics.
- `records.js` contains the Mehta snapshot and sheet mapping.
- `habitat.js`, `app.js`, `style.css` and `ui.css` implement the four sections and interaction flows.

Earlier Phase 3 notes and browser scripts cover a previous interface. The Three.js licence is in `src/LICENSE`, with the font licences in the respective font directories.
