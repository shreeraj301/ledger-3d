# Ledger 3D · Habitat

An interactive architectural review prototype for architects and homeowners. The Mehta residence demonstrates room selection, drawing revisions, design changes, approvals and project records. Three additional homes are illustrative model studies.

## Preview

Open `index.html` directly in a WebGL-capable browser or serve the repository root with `python3 -m http.server 8000`. All runtime assets are embedded. The prototype uses sample data and keeps edits in the current session.

Drag to orbit, Shift-drag to pan and scroll to zoom. Choose a space to see its drawings and finishes. The question mark opens camera controls, graphics settings and an orbit performance test.

## Development

Edit the files under `src/`. Rebuild the tracked `index.html` from the repository root with Python 3.

```sh
(cd src && python3 build.py)
```

Commit the source changes and regenerated HTML together. The static entry point needs no runtime server or package installation.

- `architecture.js` generates the buildings and furnishings.
- `engine.js` manages Three.js rendering, lighting, cameras and picking.
- `habitat.js`, `app.js` and `records.js` implement the interface and project workflows.
- `style.css` and `ui.css` define layouts and themes.

See the [review guide](docs/Ledger-Habitat-Review.md) for tests, sample-data limits and integration work. The [performance note](docs/Ledger-Habitat-Performance.md) describes the software-rendered benchmarks.

The licence in `src/LICENSE` applies to Three.js. Font licences are included in their respective directories.
