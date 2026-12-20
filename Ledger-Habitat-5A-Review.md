# Ledger Habitat · Phase 5A review

**Decision**  Ready for local review. The existing Ledger service, domain and repositories received no changes. This build uses the Mehta snapshot and an independent browser workspace.

## Product boundary

| Area | Available in this build | Deliberate boundary |
| --- | --- | --- |
| House | Two-storey courtyard residence, eight spaces, walkable gate, operable doors and drawer, stair and floor transitions, sections, exploded and isolated views, presentation, saved cameras and a split comparison | The architectural template is illustrative. Uploaded plans do not generate a building. |
| Environment | Low-poly tree canopy and mangoes, lane and neighbouring buildings in Walk, veranda, planted entrance, timber screens, brass hardware, stone joints, textile details, four light presets, hour control, optional synthesized garden sound and movement cues | Lighting is illustrative. Sound starts by explicit action. The renderer rests when the camera and simulation settle. |
| Finish selections | Three samples each for stair timber, courtyard paving, tapware and upholstery. Agreed choices feed the schedule. | Exploration is temporary. A sample alone creates no fee or approval. |
| Drawings | Eight sample sheets, PDF and raster image originals, version history, page navigation, zoom, pan, side-by-side comparisons, room links and anchored notes with resolve and reopen | Each issue keeps its own marks. Older seed issues may have only a reference photograph. Some specialist PDFs may need an external reader. |
| Reviews | Drawing, scope, layout, finish and option decisions, questions, replies, return, withdrawal, resubmission, evidence, local links and named responses | The household role filters visible evidence. No sign-in, remote invitations, authenticated signature or cross-device sync. |
| Record | Notes, site photos, meeting and WhatsApp entries, dated corrections, history filters and linked views | WhatsApp is a manual source label. Nothing is sent or imported from a messaging service. |
| Reports | Approval receipt, project record, drawing register, material schedule, open reviews, handover PDF and ZIP | PDFs are rendered as image pages. Text selection and tagged PDF accessibility are outstanding. |
| Workspace | Create, edit, archive, switch, configurable template or drawing-only project, older preview response migration, separate views, backup and import as copies | Local storage depends on origin and browser. Undo covers the last eligible edit, such as a note or saved view. Responses remain in history. |

Navigation stays at **House, Drawings, Reviews and Record**. Projects are accessed through the logo. Spaces, finishes, sharing and presentation are contextual. Accounting, payment tracking, standalone meeting management, furniture moving, administration and unrelated dashboards stay out of the build.

## Decision checks

- **Study and puja** — The additional ₹1,85,000 and approximately three weeks require a named confirmation. A question keeps the proposal open. A return leaves the study and agreed fees intact. A resubmission links to the earlier request.
- **Technical reference** — A-101 Rev B stays approved after a design change. A-101 and ID-05 each need a newer approved issue. A draft alone does not displace the approved plan. The drawing approval for A-301 Rev A is independent.
- **Evidence** — Approval freezes the shared issue IDs, labels, marks captured when requested, selected option, fee, timing and any attached view or file reference. Later corrections remain separate. Issuing a new version withdraws open requests that cite the former issue.
- **Handover** — The ZIP includes summary PDFs, named receipts, matched approved uploads and eligible evidence. Seed illustrations have no uploaded construction original. Drafts and exploratory renders are excluded. A full backup contains private material and should be kept separately.

## Three internal passes

1. **Studio workflow and rendering.** Exercised the drawing desk, original and proposed room views and lighting. Found a race when pin placement reloaded a PDF. The placement control now retains the rendered page. Revised camera framing, removed obstructing walls in upstairs room views and cleared the canopy from kitchen and dining close-ups.
2. **Homeowner and decision integrity.** Replayed a question, studio reply, named approval, revised sheet, pin, matched receipt, handover, workspace restore and finish approval. Moved the initial split divider to the centre of the visible room. Separated dated corrections from the original receipt and prevented stale camera previews from overriding new decisions.
3. **Regression and critique.** Walked to the entrance and opened the door, verified compact layouts and reran the workflow suite. Fixed overlaps at 360 and 960 pixels wide. Rechecked those breakpoints. Repeated model disposal and checked the standalone rebuild and archive.

## Six gates

| Gate | Evidence | Result |
| --- | --- | --- |
| 1. Feature reduction | Automated assertion for the four destinations and manual checks of project, room and role controls | Passed for local review |
| 2. Data integrity | Browser sequence passed 13 checks. Node exercised duplicate and outdated answers, a simulated competing write, resubmission, selected options, more than ten reviews, migration, project separation and storage-full rollback. | Passed tested cases |
| 3. Architecture | All eight arrival positions checked against floors and collision volumes. Tested all 18 rises in both directions, court and stair voids, a blocked front door and passage after opening. | Passed tested paths |
| 4. Visual quality | Inspected a 20-view set across the modes, rooms, lighting and proposal, plus desktop, tablet and mobile screens. Checked the identical camera for both layouts. | Passed sampled views |
| 5. Interaction and access | Verified keyboard movement and Home, an interactive entry, mobile review-to-drawing navigation, labeled controls, percentage pin entry, reduced-motion simulation and the software renderer. | Partial device coverage. Physical touch, screen readers and Safari remain unverified. |
| 6. Performance and packaging | 110,588 generated triangles across 166 batches before visibility filtering. Three rebuilds of the scene reported 591 geometry disposals. The simulation left no queued animation frame after settling. | Standalone packaging passed. Hardware frame rate remains unverified. |

## Performance and next step

The Node software test used a 1024 × 768 mock viewport. One final run took 226 ms for the first dollhouse render and 161 ms for exterior. Ten reduced-resolution orbit samples ranged from 9 to 32 ms. The short sample measures renderer work without browser presentation. Full-quality settling, shadow updates, split views and walk mode can take substantially longer. The test harness changed during profiling, so these numbers cannot establish a controlled speedup. There is no verified sustained 60 fps result.

The next engineering pass should profile actual WebGL devices and touch input, then test representative large multi-page project files. Phase 5B would introduce authenticated roles, server-validated decisions, protected file storage and synchronized review links in an isolated environment. No backend migration, deployment or domain switch is included here.

