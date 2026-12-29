# Retro Siege — Roadmap

The version names describe proposed scope. The product owner can reprioritize after playtesting. Every milestone retains mobile Safari and GitHub Pages compatibility.

| Version | Milestone | Planned deliverables | Release gate |
|---|---|---|---|
| 0.1 | Arcade Foundations — prototype live; product owner playtest positive | Responsive coastal battlefield; timed construction; place and rotate wall sections; cannons; touch targeting; naval raids; destructible defenses; score and waves; game over/restart; deployment | One complete touch-controlled session, clean build, verified Pages URL, QA review |
| **0.2** | Land Invasion — current milestone | **Essential scope:** meaningful fleet variety and distinct infantry roles; anti-infantry archer towers; improved wall shape/rotation, placement preview, undo and constraints; touch UX and regression tests | Distinct land and sea threats, practical counterplay, safe responsive construction, independent QA and verified Pages deployment |
| 0.3 | Art of Defense | Gold and resources, repairs, gates, wall upgrades, specialized weapons, traps; deeper economy and difficulty/balance options considered | Upgrades change meaningful decisions; no economy deadlocks |
| 0.4 | Conquest Campaign | Several original coastal maps, islands, enemy factions, difficulty tiers, bosses, campaign progression | Complete first campaign chapter and save/reload |
| 0.5 | Living Fortress | Barracks, workshop, docks, recruitment, resource production, persistent fortress improvements | Building economy remains intuitive on phone |
| 0.6 | Naval Warfare | Player defensive fleet, ship movement/orders, boarding and counterattacks | Navy complements rather than replaces fortress defense |
| 0.7 | Commanders | Named original commanders, abilities, experience and skill trees, enemy tactics, briefings | Abilities are understandable and balanced |
| 0.8 | Arcade Experience | Survival, sandbox, achievements, local records and replay highlights; shared leaderboards explored | Modes and records have clear rules; privacy and fairness documented |
| 0.9 | Polish & Presentation | Enhanced graphics, weather, day/night, cinematics, original audio, accessibility, tutorial and refined touch controls | Performance, accessibility, installability and UX review |
| 1.0 | Full Release | Complete campaign, balance, save reliability, accessibility, production deployment and independent QA sign-off | All critical acceptance criteria pass |

Online hosting comes first. Progressive Web App installability is desirable but must be tested on iOS before being advertised. Offline play and real-time online multiplayer are separate technical initiatives; evaluate their scope and backend/security needs before committing them to a version.

## Current sprint — v0.2 essentials

**Goal:** Ship a focused upgrade that makes invasions tactically richer without losing the short mobile arcade loop that the product owner enjoyed in the v0.1 playtest.

| Priority | Workstream | Owner | Issue / dependency | Acceptance outcome |
|---|---|---|---|---|
| P0 | Fleet variety | Enemy AI + Gameplay | [#5](https://github.com/kgrozis/retro-siege/issues/5) | Multiple original ship classes with visibly different tactical behavior, plus consistent damage and destruction |
| P0 | Infantry roles and landing | Enemy AI + Gameplay | [#7](https://github.com/kgrozis/retro-siege/issues/7); fleet contracts | Multiple landed infantry roles behave differently, threaten the fort and can be defeated |
| P0 | Archer tower | Construction + Gameplay | [#5](https://github.com/kgrozis/retro-siege/issues/5); infantry targeting | Buildable land defense with distinct anti-infantry role, range/cost tradeoff and readable feedback |
| P0 | Improved touch construction | Construction + Platform | [#10](https://github.com/kgrozis/retro-siege/issues/10) | Distinct wall configurations, explicit rotation, valid/invalid preview, undo/refund for current build actions and atomic rejection of invalid placements |
| P0 | Integration, UI and QA | Platform + Graphics + Independent QA | [#9](https://github.com/kgrozis/retro-siege/issues/9), all P0 items; [#1](https://github.com/kgrozis/retro-siege/issues/1), [#2](https://github.com/kgrozis/retro-siege/issues/2) remain physical-device gates | Confirm touch controls and mobile layout, existing gameplay, reproducible tests, release version/cache and live Pages |

The gameplay and platform specialists agreed the v0.2 contract in [GAME_DESIGN.md](GAME_DESIGN.md). Implementation and acceptance remain in progress.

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
