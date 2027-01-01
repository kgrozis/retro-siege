# Architecture — Mobile-first web game

## Client

The game is delivered as a dependency-free static HTML/CSS/JavaScript application rendered using HTML Canvas. The initial prototype uses native web APIs because third-party package registry access was unavailable during bootstrap. Phaser 3, TypeScript and Vite remain optional future migration choices, not current dependencies or release requirements. The source of truth is the current package manifest; Node.js powers the local preview, verification and static build scripts, with no npm install needed.

### Boundaries

- **Simulation/state (`src/model.js`):** phase timer, wave generation, construction occupancy, damage, score, victory/defeat and restart. Pure ES module with zero DOM/Canvas references.
- **Rendering (`src/render.js`):** procedural Canvas drawing; reads simulation state from `model.js` without mutating it. Renderer holds presentation-only animation/effect state and optional gesture-gated original sound effects.
- **Input & controller (`src/game.js`):** pointer/keyboard events unified across touch/mouse, transformed to world coordinates, HUD sync, and RAF loop; re-exports the public `model.js` and `render.js` API.
- **Viewport & PWA (`src/platform.js`, `sw.js`):** fits the logical battlefield into available pixels without stretching and manages version-pinned service-worker caching and safe explicit activation of detected updates. v0.4 build generates an identical `play.html` recovery shell, network-first with coherent-version validation and pinned offline fallback; root/index remains pinned to the active release. All relative module imports inside `src/` carry `?v=<release>` and are precached in `sw.js` (enforced by `scripts/verify.mjs`).
- **Presentation/UI (`index.html`, `styles.css`):** phase timer, controls, feedback, pause, accessibility and responsive safe-area layout.
- **Campaign progression (v0.5 shipped):** `src/campaign.js` pure data/rules for original kingdoms/missions/maps, skill tree, monotonic star records, unlock snapshots and validated profile serialization. `src/model.js` consumes the selected mission and immutable unlock snapshot; finite outcomes/objectives and cap checks stay in the simulation.
- **Persistence:** versioned local campaign profile per difficulty; validate sequential mission records, skill IDs/prerequisites and earned/spent balances on reload. Browser controller owns localStorage, catches unavailable/corrupt saves and keeps Classic Arcade records distinct. No cloud/multi-tab synchronization or live-battle persistence (one active campaign tab per difficulty); interrupted attempts cannot generate mission credit. v0.5.0 CI/Pages and desktop smoke passed; actual mobile device acceptance pending. v0.5.2 migration will preserve old valid profiles and use the updated pure progression schema.
- **Deployment:** static build output under the repository path; no server required to play the initial release.

## iOS Safari requirements

- Responsive viewport with safe areas and a landscape-friendly layout; provide a portrait rotate suggestion if needed rather than falsely claiming orientation can be forced by a normal tab.
- Pointer/touch interactions must work with device pixel ratio and resize events. Prevent default gestures only where needed, never use hover for essential actions.
- Reasonable touch targets, readable text, no essential control hidden by the home indicator or notch.
- Pause/suspend strategy for visibility changes and focus loss; avoid giant physics/timer jumps on return.
- Audio, when added, must be initialized/resumed by a user gesture and provide mute.
- Service worker/PWA enhancements must use a versioned cache and safe updates to prevent stale releases. Do not advertise offline capability before verifying it in the intended mode.
- Desktop testing or browser device emulation is not equivalent to testing an actual iPhone or iPad.

## CI and GitHub Pages

- CI runs the Node.js verification script and static build. Extend it with rule and browser tests as they are introduced; do not mistake static checks for full acceptance coverage.
- Publish a static build using a GitHub Actions Pages workflow configured in repository Settings → Pages → Build and deployment → GitHub Actions.
- Configure relative asset URLs or correct repository base path; verify assets load at the deployed Pages URL.
- Repository creation, Pages configuration, workflow execution, and public accessibility are separate milestones. Private-repository Pages eligibility depends on the GitHub account/plan; confirm before changing visibility.
- Static hosting gives players browser access; online multiplayer would need additional infrastructure and a separate security, cost and privacy review.
