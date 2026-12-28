# Issue-ready Backlog

Priority: **P0** = first-release blocker; **P1** = important next improvement; **P2** = later enhancement. These are proposed GitHub issues, not live issue records. The chief of staff must add links and evidence after the repository exists. If a capability is already present in the initial prototype, convert its issue to an independent validation task or close it with proof.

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

## v0.2 — Land Invasion

| Priority | Issue title | Owner | Acceptance criteria |
|---|---|---|---|
| P0 | Introduce one landing-craft class | Enemy AI | Clear spawn, movement, landing prompt and destruction; deterministic state transition from afloat to landed |
| P0 | Add landed infantry threats | Enemy AI + Gameplay | Troops target valid defense/keep, respect boundaries and pause, take damage, cannot act after defeat |
| P0 | Add defensive anti-infantry option | Construction + Gameplay | At least one tower/weapon counters troops; understandable range and resource tradeoff; placement validated |
| P0 | Extend touch targeting for mixed threats | Gameplay + Graphics | Tap or select ships and troops reliably at iPhone size; visual target state avoids ambiguous feedback |
| P0 | Independent land/sea regression pass | Independent QA | Existing construction and naval gameplay remains intact; landing attacks, defense and restart verified |
| P1 | Original ship and infantry visuals | Graphics | Friendly/enemy and landed/afloat states readable; original assets only; damage visible |
| P1 | Balance mixed naval and land waves | Campaign | Difficulty ramps without unavoidable first-wave loss; varied enemy combination requires defensive choices |
| P1 | Add anti-invasion tutorials and cues | Gameplay + Audio | In-context instructions teach landing threat and counter; critical cues are visible without sound |
| P2 | Evaluate game-engine migration | Platform + Gameplay | Compare proven Canvas prototype against Phaser/TypeScript/Vite for maintainability, mobile performance, testability and migration cost; propose decision rather than automatically rewrite |

## Issue template

- **Milestone / priority / owner:**
- **Purpose:**
- **Dependencies and files:**
- **Acceptance criteria:**
- **Verification procedure and evidence:**
- **Definition of done:** implementation integrated, evidence attached, status reconciled; QA disposition reported for release gates.

## GitHub work items created during bootstrap

| Issue | Priority |
|---|---|
| [#1 — iPhone Safari touch acceptance](https://github.com/kgrozis/retro-siege/issues/1) | P0 |
| [#2 — iPad Safari touch acceptance](https://github.com/kgrozis/retro-siege/issues/2) | P0 |
| [#3 — First-session tutorial and touch feedback](https://github.com/kgrozis/retro-siege/issues/3) | P1 |
| [#4 — PWA lifecycle and offline verification](https://github.com/kgrozis/retro-siege/issues/4) | P1 |
| [#5 — Defensive towers and enemy variety](https://github.com/kgrozis/retro-siege/issues/5) | v0.2 |
| [#6 — GitHub Pages production deployment (completed)](https://github.com/kgrozis/retro-siege/issues/6) | P0 |
| [#7 — Landing craft and infantry invasion](https://github.com/kgrozis/retro-siege/issues/7) | v0.2 — first rudimentary implementation is present; expand and validate |
| [#8 — Wave difficulty and resource balance](https://github.com/kgrozis/retro-siege/issues/8) | P1 |
