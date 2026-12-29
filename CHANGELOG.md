# Changelog

This file records released changes. Unreleased work remains under development until the release checklist has been satisfied.

## v0.2.0 — Land Invasion (hosted prototype)

**Released to [GitHub Pages](https://kgrozis.github.io/retro-siege/); CI, deployment and live desktop smoke passed. Physical iOS and installed PWA acceptance remain pending.**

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
