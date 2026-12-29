# Retro Siege — Roadmap

The version names describe proposed scope. The product owner can reprioritize after playtesting. Every milestone retains mobile Safari and GitHub Pages compatibility.

| Version | Milestone | Planned deliverables | Release gate |
|---|---|---|---|
| 0.1 | Arcade Foundations — prototype live; product owner playtest positive | Responsive coastal battlefield; timed construction; place and rotate wall sections; cannons; touch targeting; naval raids; destructible defenses; score and waves; game over/restart; deployment | One complete touch-controlled session, clean build, verified Pages URL, QA review |
| 0.2 | Land Invasion — hosted prototype shipped and positively playtested | **Essential scope:** meaningful fleet variety and distinct infantry roles; anti-infantry archer towers; improved wall shape/rotation, placement preview, undo and constraints; touch UX and regression tests | Distinct land and sea threats, practical counterplay, safe responsive construction, independent QA and verified Pages deployment |
| **0.3** | Art of Defense — hosted prototype shipped | **Scope:** manual target lock; eight original wall footprints; fortified walls, gates, mortars, spike traps; preview incoming waves; Easy/Normal/Hard; battle reports and improved visual/mobile feedback | Player-directed combat, defensive tradeoffs, useful intel/report, fair difficulty, responsive touch, independent QA and verified Pages deployment |
| 0.4 | Conquest Campaign | Several original coastal maps, islands, enemy factions, bosses, campaign progression; deepen economy and defensive variety if desired | Complete first campaign chapter and save/reload |
| 0.5 | Living Fortress | Barracks, workshop, docks, recruitment, resource production, persistent fortress improvements | Building economy remains intuitive on phone |
| 0.6 | Naval Warfare | Player defensive fleet, ship movement/orders, boarding and counterattacks | Navy complements rather than replaces fortress defense |
| 0.7 | Commanders | Named original commanders, abilities, experience and skill trees, enemy tactics, briefings | Abilities are understandable and balanced |
| 0.8 | Arcade Experience | Survival, sandbox, achievements, local records and replay highlights; shared leaderboards explored | Modes and records have clear rules; privacy and fairness documented |
| 0.9 | Polish & Presentation | Enhanced graphics, weather, day/night, cinematics, original audio, accessibility, tutorial and refined touch controls | Performance, accessibility, installability and UX review |
| 1.0 | Full Release | Complete campaign, balance, save reliability, accessibility, production deployment and independent QA sign-off | All critical acceptance criteria pass |

Online hosting comes first. Progressive Web App installability is desirable but must be tested on iOS before being advertised. Offline play and real-time online multiplayer are separate technical initiatives; evaluate their scope and backend/security needs before committing them to a version.

## Current sprint — v0.3 Art of Defense (full scope)

**Goal:** Expand the original arcade defense into a more strategic, player-directed game while preserving the short friendly mobile-first experience. The product owner confirmed the complete v0.3 scope.

| Priority | Workstream | Owner | Acceptance outcome |
|---|---|---|---|
| P0 | Manual target lock ([#15](https://github.com/kgrozis/retro-siege/issues/15)) | Gameplay | An explicit enemy tap locks that enemy only; in-range eligible cannons/towers can shoot it, but weapons cannot acquire, switch or retarget another independently. Towers attack infantry only. Clear lock on destruction/phase change and require a new tap. |
| P0 | Original geometric wall pieces ([#13](https://github.com/kgrozis/retro-siege/issues/13)) | Construction + Gameplay | Eight pieces: retain single, pair and corner; introduce straight three, square, T-junction, stagger and cross. Rotation is explicit; cost is 10 gold per occupied cell; preview/placement/undo are atomic. |
| P0 | Defensive arsenal and upgrades ([#13](https://github.com/kgrozis/retro-siege/issues/13)) | Construction + Gameplay | Upgrade wall to fortified; place sturdy closed gate barricade, manually targeted splash mortar and single-use infantry spike trap. Validate terrain/occupancy, prices, feedback, repair and undo. |
| P0 | Wave intelligence, difficulty and reports ([#14](https://github.com/kgrozis/retro-siege/issues/14)) | Campaign + Gameplay | Preview exact next fleet mix; choose Easy/Normal/Hard before play, retain selection through restart and isolate scores by difficulty; summarize actual preceding wave/outcome. |
| P0 | Touch UI, visuals and version integration ([#12](https://github.com/kgrozis/retro-siege/issues/12)) | Platform + Graphics | Clear manual-target hints and lock indicator; current wall shape, price, orientation, footprint, defense tool prices, difficulty/preview/report and new combat effects are legible; controls usable without a keyboard and cache consistent for v0.3. |
| P0 | Opening-wave fairness and regression ([#12](https://github.com/kgrozis/retro-siege/issues/12)) | Gameplay + Independent QA | Intentional repeated taps provide a viable opening; doing nothing never fires friendly weapons. Verify mixed land/sea and tower targeting, placement constraints, pause/restart, regression and Pages before release. |

The full acceptance contract is in [GAME_DESIGN.md](GAME_DESIGN.md), [BACKLOG.md](BACKLOG.md), and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md). v0.3 is shipped as a hosted prototype on GitHub Pages; physical iOS acceptance remains open. Gates are sturdy closed barricades in this release, not independently operable doors; do not claim open/close behavior unless implemented and tested. Broader resources, audio, bosses and campaign expansion remain future work.

## v0.2 essentials (historical — shipped)

**Goal:** Ship a focused upgrade that makes invasions tactically richer without losing the short mobile arcade loop that the product owner enjoyed in the v0.1 playtest.

| Priority | Workstream | Owner | Issue / dependency | Acceptance outcome |
|---|---|---|---|---|
| P0 | Fleet variety | Enemy AI + Gameplay | [#5](https://github.com/kgrozis/retro-siege/issues/5) | Multiple original ship classes with visibly different tactical behavior, plus consistent damage and destruction |
| P0 | Infantry roles and landing | Enemy AI + Gameplay | [#7](https://github.com/kgrozis/retro-siege/issues/7); fleet contracts | Multiple landed infantry roles behave differently, threaten the fort and can be defeated |
| P0 | Archer tower | Construction + Gameplay | [#5](https://github.com/kgrozis/retro-siege/issues/5); infantry targeting | Buildable land defense with distinct anti-infantry role, range/cost tradeoff and readable feedback |
| P0 | Improved touch construction | Construction + Platform | [#10](https://github.com/kgrozis/retro-siege/issues/10) | Distinct wall configurations, explicit rotation, valid/invalid preview, undo/refund for current build actions and atomic rejection of invalid placements |
| P0 | Integration, UI and QA | Platform + Graphics + Independent QA | [#9](https://github.com/kgrozis/retro-siege/issues/9), all P0 items; [#1](https://github.com/kgrozis/retro-siege/issues/1), [#2](https://github.com/kgrozis/retro-siege/issues/2) remain physical-device gates | Confirm touch controls and mobile layout, existing gameplay, reproducible tests, release version/cache and live Pages |

The gameplay and platform specialists agreed the v0.2 contract in [GAME_DESIGN.md](GAME_DESIGN.md). Essential implementation shipped; automated, CI, deployment and live desktop smoke gates passed. Actual iOS acceptance remains pending.

**Deferred:** audio/music, difficulty settings and major balancing, end-of-battle reports, boss encounters, advanced economy, additional campaigns and cosmetics. Basic fairness/regression checks remain required; do not introduce new systems to satisfy them. These enhancements return to the backlog after the essentials ship.

## v0.1 backlog (historical)

Statuses are provisional assignments, not issue numbers. The chief of staff should migrate these into GitHub issues and add issue links.

| ID | Work item | Owner | Dependencies | Acceptance |
|---|---|---|---|---|
| RS-01 | Repository/bootstrap | Platform & DevOps | None | Reproducible local build, no secrets |
| RS-02 | Battlefield and visual system | Graphics | RS-01 | Original shore, sea, fort and targets readable at phone size |
| RS-03 | Phase machine and waves | Gameplay | RS-01 | Preparation → assault → regroup/end; deterministic state reset |
| RS-04 | Touch construction | Construction | RS-01, RS-02, RS-03 | Select, preview, rotate, place/reject walls and cannons without keyboard |
| RS-05 | Naval AI and damage | Enemy AI | RS-02, RS-03 | Ships enter, advance, attack; damage affects individual defenses |
| RS-06 | Artillery targeting and outcomes | Gameplay | RS-03, RS-05 | Tap a target; valid shots, clear feedback, score and victory/defeat |
| RS-07 | Mobile shell and input | Platform & DevOps | RS-01, RS-02 | Landscape/safe-area layout; no accidental scroll; pause/resume |
| RS-08 | Original graphics/feedback polish | Graphics + Audio | RS-02, RS-06 | Action effects distinct; sound, if present, starts by user gesture and can be muted |
| RS-09 | Wave balancing | Campaign & Progression | RS-03, RS-05, RS-06 | Increasing difficulty; a newcomer can learn the first wave |
| RS-10 | CI & Pages deployment | Platform & DevOps | RS-01 | Build/test workflow passes; static files served under repo path |
| RS-11 | Independent acceptance review | QA | RS-02–RS-10 | Checklist evidence, blockers and device-vs-emulation disclosure |

## Future themes

- Additional original biomes: rocky harbor, tropical archipelago, river delta, wintry strait.
- Defensive tradeoffs: limited construction materials, differing wall strengths, line-of-fire and repair choices.
- Player expression: multiple viable fortress layouts, strategic cannon choices and commander loadouts.
- Accessibility: scalable UI, contrast, reduced motion, captions for critical audio cues.
