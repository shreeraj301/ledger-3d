# Ledger Habitat · Phase 5A

Open the standalone index.html in a recent desktop Chrome or Brave. A stable local HTTP origin gives the most predictable file storage. Everything needed to run is embedded. No installation or account is required.

## Review path

1. Select **Dollhouse → Exterior → Enter**. Move with WASD or the on-screen pad. Use E or the door prompt. Select the current space to inspect it. Escape returns to the house. Enable garden sound through Help or Saved viewpoints.
2. Select **Study → Split**. Drag the comparison line, orbit, then choose Puja. Follow A-101 Rev B back to the review. Choose Homeowner preview to ask a question, request changes or give a named local approval. Return to studio to answer questions or revise returned proposals.
3. Check **Record**. Approving the puja change adds ₹1,85,000 and keeps both affected sheets outstanding. Add a revised issue for one of them. Approve that specific issue to clear only that sheet. The staircase remains independent.
4. Explore the courtyard paving. A sample changes the model temporarily. Propose a finish, attach a view, and review it from the other role. Only approval changes the agreed finish.
5. Use **Drawings → Add sheet** for a PDF or image. Select a space and add a pin. On the keyboard, select Place pin, then Enter on the drawing surface. Edit the coordinates in percentages. Use Revisions & compare to inspect previous issues.
6. Open **Record → Reports** for PDFs and the handover ZIP. The project record contains the notes visible to the current role. The handover is a narrower selection. Use **Ledger → Save backup** for a full private copy, including drafts.
7. Try the project selector under the Ledger logo. Create a drawing-only workspace or a courtyard template. The edit form sets the project identity, facade and palette. Archive flags a project and switches away when another active one exists. Archived projects remain accessible in the selector.

## Local data

The prototype stores a small workspace snapshot in localStorage and keeps uploaded originals in IndexedDB. Views are separate from decisions. Importing a backup creates separate copies. Use your own trusted backups. Export before clearing storage, changing origins or moving files. A downloaded HTML does not contain later edits or uploads. A local review URL works only where that workspace already exists.

The homeowner switch is a preview of the shared interface. Anyone with the file and browser can switch back. The sample drawings are illustrative. Historical photographs are clearly separate from uploaded originals. Local approvals do not send an instruction, create a payment or establish identity.

## Rebuild and test

Run from the extracted directory with Python 3 and a recent Node.js. No package download is required.

```sh
python3 src/build.py
node src/review.test.cjs
python3 src/make_qa.py
python3 -m http.server 8080 --bind 127.0.0.1
```

Open the generated browser-test.html for the isolated workflow test and gallery-test.html for the 20-view contact sheet. Regenerate QA pages before rerunning them to get fresh storage keys. These two pages are test fixtures. Keep them out of the published build. The application entry point is index.html.

## Source guide

| Files | Responsibility |
| --- | --- |
| core.js, domain.d.ts, assets.js | State transitions, record definitions, storage, projects, cameras and backups |
| architecture.js, engine.js, raster.js, atmosphere.js | Geometry, walk simulation, camera, lighting, GPU and software paths, audio |
| habitat.js, app.js, workflows.js | House shell, navigation, review forms and responses |
| desk.js, art.js, plates.js | Drawing desk, revisions and illustrated plates |
| record.js, records.js, exports.js | Timeline, offline Mehta snapshot, PDF and ZIP writers |
| style.css, ui.css, finish.css | Responsive presentation |
| build.py | Deterministic bundling of source, fonts, images and local PDF reader |

The working baseline is ledger-3d at a2a0e6b. Mehta data in that baseline originated from the previously captured Ledger snapshot at cdae499. Three.js, PDF.js and the font families retain their licenses in the source archive. The bundled legacy Three.js distribution prints a deprecation warning. Keep its version paired with the renderer until a tested migration.

