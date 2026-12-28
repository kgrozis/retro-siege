# Architecture — Mobile-first web game

## Client

The game is delivered as a dependency-free static HTML/CSS/JavaScript application rendered using HTML Canvas. The initial prototype uses native web APIs because third-party package registry access was unavailable during bootstrap. Phaser 3, TypeScript and Vite remain optional future migration choices, not current dependencies or release requirements. The source of truth is the current package manifest; Node.js powers the local preview, verification and static build scripts, with no npm install needed.

### Boundaries

- **Simulation/state:** phase timer, wave generation, construction occupancy, damage, score, victory/defeat and restart. Keep logic independently testable when possible.
- **Rendering:** fit a logical battlefield into available pixels without stretching; distinguish world coordinates from CSS/screen coordinates.
- **Input:** pointer events unified across touch/mouse, transformed to world coordinates, respecting cancellation and UI controls.
- **Presentation/UI:** phase timer, controls, feedback, pause, accessibility and responsive safe-area layout.
- **Persistence:** versioned, local save format when introduced; validate schema and recover gracefully from storage restrictions.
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
