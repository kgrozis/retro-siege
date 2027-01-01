# Changelog

This file records released changes. Unreleased work remains under development until the release checklist has been satisfied.

## Unreleased — v0.5.2 Fire Control + Arsenal Mastery

**Combined v0.5.1/v0.5.2 refinement: local QA and build passed; CI/Pages pending, not released:**

- Range-limited standard cannons and unlockable heavy long-range variants, shared capacity and tactical preview; all cannons remain manually targeted.
- First tap selects cannon target; repeat tap on same live ship orders exactly one eligible ready mortar, no automatic artillery or queued attacks.
- Ground-only autonomous archer towers with range, reload and up to three independently cooling archer crews.
- Expanded campaign skill tree, v0.5.0 profile migration preserving valid existing unlocks/stars, unchanged point economy (36 maximum, 19 nodes costing 47 total, confirmed respec), and Classic Arcade unrestricted.
- Touch-first target/range/ready/cooldown/skill feedback, original heavy cannon and tower crew art, deterministic balance and input/cache regression.

## v0.5.0 Conquest Campaign (hosted prototype)

**Released:** [PR #39](https://github.com/kgrozis/retro-siege/pull/39), [CI](https://github.com/kgrozis/retro-siege/actions/runs/53015479890), [Pages](https://github.com/kgrozis/retro-siege/actions/runs/53015479951), [live game](https://kgrozis.github.io/retro-siege/play.html). 58/58 Node tests, static/scaled input, independent seeded campaign/geometry QA, production build and representative live desktop smoke passed. Actual iOS device acceptance remains unverified.

- Four fictional kingdoms and twelve original battlefields (three returning, nine new); finite missions with objectives, four named flagship encounters, up to three stars and unlocks.
- Separate Classic Arcade mode retains the v0.4 unrestricted construction and manually selected weapon targets.
- Four campaign branches (Gunnery, Siegeworks, Coastal Watch, Engineering); new/improved stars grant points; persistent unlocks and construction capacities, intentional purchases and confirmed respec.
- Touch-first War Table, mission/result navigation and local progression save/reload per difficulty; corruption and unavailable-storage handling. No active-battle resume or cloud/multi-tab synchronization.
- Campaign-only scaled starting gold; ordinary gate at 85 HP, reinforced gate at 115 HP, repair skill; independent campaign path/difficulty balance and Classic Arcade regression. Update/cache version contracts and safe activation at campaign victory verified in simulation.

## v0.4.0 — Total Siege (hosted prototype)

**Released to [GitHub Pages](https://kgrozis.github.io/retro-siege/play.html); [PR #23](https://github.com/kgrozis/retro-siege/pull/23), [CI](https://github.com/kgrozis/retro-siege/actions/runs/52771201989) and [deployment](https://github.com/kgrozis/retro-siege/actions/runs/52771201941) passed. 46/46 automated tests, independent deterministic model QA, production build and live desktop smoke passed. Physical iOS and installed-PWA acceptance remain open.**

- Simultaneous coordinated naval attack groups, multi-beach landings and specialist infantry/squads (sappers, heavy infantry, crossbowmen, commanders).
- Operable closed/open gates, fortified resistance, threat indicators and preserved manual target lock.
- Three original selectable coastal maps and recurring standalone Dreadwake flagship encounter at wave 6 and each sixth wave; full campaign moved to v0.5.
- Original 16-bit-inspired visual overhaul, mobile control/feedback and optional original procedural non-music sound effects.
- Automatic update detection, safe opt-in update activation and a generated fresh-entry `play.html` recovery path; physical iOS and installed-PWA behavior remain unverified.
- Preserve v0.3.2 module split, version-pinned imports, refined shoreline landing clearance and map/difficulty-specific local scores.

## v0.3.2 — Module split refactor (PR #22)

- Split `src/game.js` into `src/model.js` (pure simulation/state), `src/render.js` (pure procedural Canvas renderer), and `src/game.js` (browser input/HUD/RAF controller + re-exports).
- Bumped release and service-worker cache version to `0.3.2` (`retro-siege-v0.3.2`), precaching `model.js` and `render.js` alongside `game.js`.
- Enforced version-pinned, precached relative ES module imports inside `src/` via `scripts/verify.mjs`.

## v0.3.1 — Art of Defense refinements (merged in PR #21)

- Bumped release and service-worker cache version to `0.3.1` so returning players/PWAs pick up updated assets cleanly.
- Landing craft deploy troops clear of shoreline blocking structures (seaward-first so coastal walls hold their defensive line).
- Placement range rings shown for cannons and mortars in addition to archer towers; desktop mouse hover updates `#hint` preview text.
- `canPlace()` excludes `upgrade` to match `repair`; `rotation` derived from `turn`; optional keyboard shortcuts `5`–`8` select gate, fortify, mortar, and trap.
- Precomputed structure/blocking lists in bombard `navalTarget()`; removed fragile sticky `top:49px` offset in landscape phone side deck; fixed `0:30` → `0:36` initial timer placeholder.
- Added regression tests for shoreline landing clearance, `canPlace()`, `rotation` getter, hover preview, hotkeys `5`–`8`, and difficulty-specific `localStorage` high-score isolation; reconciled stale v0.3 status docs.

## v0.3.0 — Art of Defense (hosted prototype)

**Released to [GitHub Pages](https://kgrozis.github.io/retro-siege/); 28/28 Node tests, scaled touch, independent QA, CI, production deployment and live desktop smoke passed. Physical iOS and installed PWA acceptance remain open.**

- Explicit manual target lock for cannons and archer towers; no automatic acquisition or switching; reacquire each enemy deliberately.
- Eight original wall pieces, including straight three, square, T-junction, stagger and cross; 10g per occupied cell, explicit rotation, preview, placement and undo.
- Fortified wall upgrades, sturdy closed gate barricades (no door toggle), manually aimed splash mortars and single-use infantry spike traps.
- Upcoming fleet intelligence, Easy/Normal/Hard selection and difficulty-specific records, battle reports and original visuals.
- Updated touch hints and mobile controls, opening-wave fairness regression and release/cache checks.

## v0.2.0 — Land Invasion (hosted prototype)

**Released to [GitHub Pages](https://kgrozis.github.io/retro-siege/); CI, deployment and live desktop smoke passed. Physical iOS and installed PWA acceptance remain pending.** The product owner positively playtested v0.2; device details were not specified.

- Four original ship classes arrive progressively across waves 1–4: scouts, escorted fast landing craft, frigates targeting defenses, and heavy splash-damage bombard vessels. Landings deploy two melee raiders and a ranged archer.
- 40-gold archer towers automatically target nearby infantry, not ships.
- Three wall pieces: pair (20g), corner (30g), single (10g); explicit rotation, full footprint preview, invalid-placement reasons, and transactional undo/refund of construction and repairs.
- Compact mobile controls with visible prices and version; coherent versioned PWA shell and cache tests.
- Independent local simulations confirm meaningful amphibious counterplay while preserving accessible opening waves.

Audio, difficulty settings, battle reports and boss encounters are deferred.

## v0.1.0 — Arcade Foundations (hosted prototype)

- Established the original Retro Siege coastal-defense game design and milestone roadmap.
- Established mobile-first iOS Safari and GitHub Pages requirements.
- Defined a chief of staff and eight specialist roles, including independent QA.
- Added a touch-controlled coastal battlefield, timed construction and assault, rotating wall pairs, cannon placement and repairs, destructible defenses, enemy ships, early infantry incursions, escalating waves, score and local high score.
- Added pause/resume, restart and background interruption handling.
- Added responsive landscape-first HTML/CSS, PWA manifest and icons, versioned service-worker configuration, dependency-free build/test tools, and GitHub Pages workflows.
- Added static and simulation tests; CI and live Pages deployment verified. The product owner played the hosted game and reported that it was good. Device model and physical iOS acceptance remain unverified.
