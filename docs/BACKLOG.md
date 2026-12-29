# Issue-ready Backlog

Priority: **P0** = first-release blocker; **P1** = important next improvement; **P2** = later enhancement. Linked issues are tracked in GitHub; unlinked items are candidate tasks. The chief of staff records evidence and reconciles statuses after integration. If a capability is already present in the initial prototype, convert its issue to an independent validation task or close it with proof.

## v0.1 — Ship a playable mobile foundation

| Priority | Issue title | Owner | Acceptance criteria |
|---|---|---|---|
| P0 | Establish GitHub remote and Pages | Platform & DevOps | Public repository exists; connect repository and push game source; GitHub Actions Pages enabled; verified HTTPS URL recorded; no sensitive files |
| P0 | Verify full touch-controlled game loop | Independent QA | Complete start, construction, assault, next wave, defeat and restart on candidate; record build, commands and outcomes; no keyboard requirement |
| P0 | Verify placement and combat rules | Gameplay + Construction | Valid placement, rotation, invalid terrain/collision/budget, target selection, attack, damage and destruction covered by repeatable tests or procedures |
| P0 | Test real iPhone and iPad Safari | Independent QA + Platform | Small and large phone/tablet landscape, rotation, touch controls, safe areas, no accidental scrolling, pause/resume; model/iOS versions recorded; emulation clearly separate |
| P0 | Integrate production verification | Platform & DevOps | npm test and npm run build reproducible, Actions executes checks, deployment uses repo subpath, assets resolve and hosted flow runs |
| P1 | Refine building feedback | Construction + Graphics | Preview valid and invalid placement; explicit rotate action; explain budget and constraints; tap and optional drag both usable |
| P1 | Balance introductory waves | Campaign + AI | Beginner can learn first wave; escalation is perceptible; loss and repair rules understandable |
| P1 | Add game-state regression tests | Gameplay + QA | Phase boundaries, timer and damage logic, invalid actions and restart tested without reliance on timing flakiness |
| P1 | Validate PWA behavior | Platform & QA | Home screen icon launches; versioned cache updates correctly; offline behavior and limitations documented; iOS physical evidence |
| P2 | Original audio feedback | Audio & Cinematics | Original effects for build, shot and hit; mute and user-gesture audio; no critical sound-only cues |

## v0.2 — Land Invasion: shipped essential sprint

Essential implementation and hosted deployment completed in [PR #11](https://github.com/kgrozis/retro-siege/pull/11). Physical iOS acceptance and detailed mobile layout/PWA lifecycle verification remain open. See the [release checklist](RELEASE_CHECKLIST.md).

| Priority | Issue / title | Owner | Acceptance criteria |
|---|---|---|---|
| P0 | [#5 — Defensive towers and enemy variety](https://github.com/kgrozis/retro-siege/issues/5): fleet variety | Enemy AI + Gameplay + Graphics | Distinct ship classes differ in stats and behavior, readable original silhouettes and clear selection; landing ships preserve amphibious role; defeated ships cannot attack |
| P0 | [#7 — Landing craft and infantry invasion](https://github.com/kgrozis/retro-siege/issues/7): expand infantry roles | Enemy AI + Gameplay + Graphics | Landed units have distinct tactical roles and visible cues; craft land predictably; units threaten correct defenses/fort, respect phase and pause, and stop acting when defeated |
| P0 | [#5 — Defensive towers and enemy variety](https://github.com/kgrozis/retro-siege/issues/5): anti-infantry archer tower | Construction + Gameplay | Place a tower on valid ground; price and targeting role visible; effective against land units, balanced by range or other tradeoff; attacks respect pause/cooldown; unavailable in combat |
| P0 | [#10 — Touch construction and undo](https://github.com/kgrozis/retro-siege/issues/10) | Construction + Platform | Select wall shape/orientation without keyboard; preview valid/invalid complete footprint; reject sea, fort, overlap, insufficient gold and off-grid without mutation; undo the latest eligible construction action during current build and refund accurately; rotation and undo disabled where invalid |
| P0 | [#9 — v0.2 release integration and QA](https://github.com/kgrozis/retro-siege/issues/9) | Independent QA + Platform | Touch-select/build/rotate/undo; target varied fleets and infantry; see archer tower engage; verify existing pause/resume, wave transitions, defeat/restart and narrow landscape; run automated tests/build, review version/cache and verify live Pages |
| P0 | [#1 — iPhone Safari touch acceptance](https://github.com/kgrozis/retro-siege/issues/1), [#2 — iPad Safari touch acceptance](https://github.com/kgrozis/retro-siege/issues/2) | Independent QA | Product owner reports v0.1 was played and good, but device and iOS version were not supplied. Capture device/model, orientation, touch controls and actual iOS behavior on v0.2. Do not infer iPhone/iPad evidence from an unspecified playtest. |

### Deferred after v0.2 essentials

| Priority | Issue / enhancement | Owner | Future acceptance criteria |
|---|---|---|---|
| P1 | [#8 — Wave difficulty and resource balance](https://github.com/kgrozis/retro-siege/issues/8) | Campaign + AI | Difficulty/balance settings and deeper tuning offer appropriate challenge without unavoidable early loss |
| P1 | [#3 — First-session tutorial and touch feedback](https://github.com/kgrozis/retro-siege/issues/3) | Gameplay + Graphics | Expanded in-context tutorial (essential new control/role cues remain part of current sprint) |
| P1 | [#4 — PWA lifecycle and offline verification](https://github.com/kgrozis/retro-siege/issues/4) | Platform + QA | Validate home-screen mode, update lifecycle and offline behavior on physical iOS |
| P2 | Audio feedback and soundtrack | Audio & Cinematics | Original audio, mute and user-gesture initialization; no critical sound-only cues |
| P2 | Battle reports and statistics | Campaign + Gameplay | Summarize threats defeated and damage; give player actionable insights |
| P2 | Boss encounters | Enemy AI + Campaign | Distinct original encounter with readable counterplay |
| P2 | Evaluate game-engine migration | Platform + Gameplay | Compare proven Canvas prototype against Phaser/TypeScript/Vite; decide based on performance, testability and migration cost |

## Issue template

- **Milestone / priority / owner:**
- **Purpose:**
- **Dependencies and files:**
- **Acceptance criteria:**
- **Verification procedure and evidence:**
- **Definition of done:** implementation integrated, evidence attached, status reconciled; QA disposition reported for release gates.

## GitHub work items

| Issue | Priority |
|---|---|
| [#1 — iPhone Safari touch acceptance](https://github.com/kgrozis/retro-siege/issues/1) | P0 |
| [#2 — iPad Safari touch acceptance](https://github.com/kgrozis/retro-siege/issues/2) | P0 |
| [#3 — First-session tutorial and touch feedback](https://github.com/kgrozis/retro-siege/issues/3) | P1 |
| [#4 — PWA lifecycle and offline verification](https://github.com/kgrozis/retro-siege/issues/4) | P1 |
| [#5 — Defensive towers and enemy variety](https://github.com/kgrozis/retro-siege/issues/5) | v0.2 — shipped |
| [#6 — GitHub Pages production deployment (completed)](https://github.com/kgrozis/retro-siege/issues/6) | P0 |
| [#7 — Landing craft and infantry invasion](https://github.com/kgrozis/retro-siege/issues/7) | v0.2 — shipped |
| [#8 — Wave difficulty and resource balance](https://github.com/kgrozis/retro-siege/issues/8) | P1 |
| [#9 — v0.2 release integration and QA](https://github.com/kgrozis/retro-siege/issues/9) | P0 — hosted release verified |
| [#10 — Touch construction and undo](https://github.com/kgrozis/retro-siege/issues/10) | P0 — shipped |
