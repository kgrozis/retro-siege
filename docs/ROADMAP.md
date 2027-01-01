# Retro Siege — Roadmap

The product owner approved the milestone sequence, now updated for Pirate Waters and post-1.0 expansions. Future content counts and release gates are planning targets, not shipped functionality or calendar commitments; reprioritize after playtesting. Every milestone retains mobile Safari and GitHub Pages compatibility.

| Version | Milestone | Planned deliverables | Release gate |
|---|---|---|---|
| 0.1 | Arcade Foundations — prototype live; product owner playtest positive | Responsive coastal battlefield; timed construction; place and rotate wall sections; cannons; touch targeting; naval raids; destructible defenses; score and waves; game over/restart; deployment | One complete touch-controlled session, clean build, verified Pages URL, QA review |
| 0.2 | Land Invasion — hosted prototype shipped and positively playtested | **Essential scope:** meaningful fleet variety and distinct infantry roles; anti-infantry archer towers; improved wall shape/rotation, placement preview, undo and constraints; touch UX and regression tests | Distinct land and sea threats, practical counterplay, safe responsive construction, independent QA and verified Pages deployment |
| 0.3 | Art of Defense — hosted prototype shipped | **Scope:** manual target lock; eight original wall footprints; fortified walls, gates, mortars, spike traps; preview incoming waves; Easy/Normal/Hard; battle reports and improved visual/mobile feedback | Player-directed combat, defensive tradeoffs, useful intel/report, fair difficulty, responsive touch, independent QA and verified Pages deployment |
| **0.4** | Total Siege — hosted prototype released | Simultaneous coordinated naval groups and multi-beach landings; sappers, heavy infantry, crossbowmen and enemy commanders; squad tactics, operable gates and fortified resistance; three original selectable maps, boss encounter, threat indicators, 16-bit visual overhaul, optional original effects and update recovery | Coordinated pressure with meaningful tactical counterplay; three playable maps and boss; responsive touch and predictable manual targeting; independent QA and verified Pages deployment |
| 0.5.0 | Conquest Campaign — hosted prototype released | 12 unique battlefields in four original kingdoms, campaign missions/objectives, stars, save/reload, bosses, shared campaign skill trees and weapon/capacity unlocks | Complete campaign progression, persistent skill points, balanced caps/rewards, accessible tree and clear objectives |
| **0.5.2** | Fire Control + Arsenal Mastery — local QA passed; CI/Pages pending | Combined v0.5.1/v0.5.2: range-limited cannon + heavy cannon, repeat-tap mortar, automatic ground-only archers, range/reload/crew skills and old-save migration | Manual artillery, meaningful range, independent tower role, fair progression and storage migration; independent QA, CI and Pages |
| 0.6 | Living Fortress | Barracks, resources, expanded Engineering/Logistics tech, moats, operable drawbridges, friendly sorties, enemy crossing specialists and fortress upgrades | Strategic economy and skill unlocks, legal routing/placement, bridge state and fair counterplay verified on touch |
| 0.7 | Naval Warfare | Friendly fleet, ship orders, naval missions and major original 32-bit-inspired graphics upgrade (terrain, defenses, fleets, infantry and effects) | Player orders, friendly/enemy clarity, balanced missions, visual readability/performance and land-sea interactions verified |
| 0.8 | Pirate Waters | Independent hostile-to-both pirate faction, opportunistic raids, faction-aware naval combat, optional events and dedicated missions | Clear faction ownership, no unearned rewards/softlocks, three-way balance and touch acceptance |
| 0.9 | Arcade Deluxe | Final visual polish, weather/day-night, cinematics, original audio, tutorial, touch/accessibility/offline testing | Performance, tutorial, accessible touch controls and real-device/offline checks pass |
| 1.0 | Definitive Release | Target 20+ maps, four kingdoms, stable complete Classic Arcade and Conquest Campaign, reliable saves and gameplay stability | Core modes, campaign, content, stability, accessibility and save/release gates pass |
| 1.1 | Legendary Commanders | Eight original commanders with distinct skill trees, abilities and rival generals | Commander abilities and XP/save migration balanced; explicit tactical loadouts |
| 1.2 | Challenge Modes | Survival, sandbox, daily challenge and records; proposed additional modes | Clear rules and bounded difficulty, fair challenges and local records |
| 1.3+ | Multiplayer feasibility | Explore online multiplayer via a separate backend; scope/modes/date not committed | Security/privacy/cost, synchronization/fair-play feasibility before implementation |

Online hosting comes first. Progressive Web App installability is desirable but must be tested on iOS before being advertised. Offline play and real-time online multiplayer are separate technical initiatives; evaluate their scope and backend/security needs before committing them to a version.

## Skill progression and fortress defense release sequence (planned)

| Release | Priority | Owner | Issue / acceptance |
|---|---|---|---|
| v0.5 | P0 | Campaign + Gameplay | [#25 — star-earned points, purchase rules and persistent tree](https://github.com/kgrozis/retro-siege/issues/25); no repeat-star farming, safe save/reload and confirmed between-mission respec. |
| v0.5 | P0 | Construction + Gameplay | [#24 — arsenal and capacity unlocks](https://github.com/kgrozis/retro-siege/issues/24); enforce per-type active placements in Campaign only, exact undo and destruction freeing slots; always manual aim. |
| v0.5 | P0 | Platform + Graphics | [#26 — touch skill tree and capacity feedback](https://github.com/kgrozis/retro-siege/issues/26); readable dependencies/point cost and available/locked/purchased states. |
| v0.5 | P0 | Independent QA | [#28 — campaign economy and balance](https://github.com/kgrozis/retro-siege/issues/28); viable multiple paths, classic regression and reliable save/reload. |
| v0.6 | P1 | Construction + Gameplay | [#27 — Engineering/Logistics research expansion](https://github.com/kgrozis/retro-siege/issues/27); integrate resources and barracks without a duplicate skill system. |
| v0.6 | P0 | Construction + Gameplay | [#30 — buildable moat tiles](https://github.com/kgrozis/retro-siege/issues/30); locked behind Engineering, legal shapes, passability and connectivity. |
| v0.6 | P0 | Gameplay + Platform | [#31 — drawbridges and allied sorties](https://github.com/kgrozis/retro-siege/issues/31); player-controlled raised/lowered crossing, explicit friendly orders and enemy access when lowered. |
| v0.6 | P0 | Enemy AI + Independent QA | [#32 — enemy crossing specialists](https://github.com/kgrozis/retro-siege/issues/32); telegraphed temporary bridge crossings, light amphibious scouts and fair moat-aware AI. |
| v1.1 | P1 | Campaign + Gameplay | [#29 — commander skill trees](https://github.com/kgrozis/retro-siege/issues/29); separate XP and perks using the existing data-driven progression contract. |

V0.5 builds the foundations because campaign stars and saved unlocked defenses are already planned. Moats/drawbridges wait for v0.6 because friendly troop routing, resources and the new terrain/crossing contract belong together. V0.7 fleet systems may reuse the tree architecture; naval-specific perks are a later design decision. These additions are planned, not implemented in v0.4.

## v0.5.2 Fire Control + Arsenal Mastery — current combined sprint

**Goal:** Finish the v0.5 milestone with meaningful range and differentiated fire control, broaden arsenals without invalidating earned campaign progress. No redesign of the four kingdoms or Arcade/Campaign structure. New rules supersede historical v0.3–v0.5.0 weapon rules.

| Priority | Issue / workstream | Acceptance outcome |
|---|---|---|
| P0 | [#40 — Range-limited manual cannon fire](https://github.com/kgrozis/retro-siege/issues/40) | Each standard cannon respects its own range and explicit hostile lock (sea/land); selection retained out of range, no auto acquisition or in-flight switch. |
| P0 | [#41 — Distinct repeat tap for one mortar](https://github.com/kgrozis/retro-siege/issues/41) | First ship tap lock only; subsequent distinct tap one ready eligible mortar, no queue, no ground/automatic fire. |
| P0 | [#42 — Automatic infantry-only archer towers](https://github.com/kgrozis/retro-siege/issues/42) | Autonomous archer towers alone fire at in-range hostile infantry; independent targeting and cooldown; never ships. |
| P0 | [#43 — Fire-control UX and balance](https://github.com/kgrozis/retro-siege/issues/43) | Touch guidance/range/readiness, battle balance and regression, all 12 maps/difficulties, no accidental artillery. |
| P0 | [#44 — Heavy cannon / Gunnery range](https://github.com/kgrozis/retro-siege/issues/44) | Heavy cannon with distinct cost/reload/reach and shared total cannon capacity; standard range perk. |
| P0 | [#45 — Coastal Watch range, reload and crews](https://github.com/kgrozis/retro-siege/issues/45) | Archer range, reload and multi-crew perks; independent spread, bounded counts, one tower slot. |
| P0 | [#46 — Skill expansion, migration and economy QA](https://github.com/kgrozis/retro-siege/issues/46) | Preserve old best stars, owned nodes/records, confirmed progression/migration, fair costs/point opportunities and multiple viable play paths. |

## v0.8 Pirate Waters — planned

[#47 — Independent pirate faction/hostility](https://github.com/kgrozis/retro-siege/issues/47) introduces an independent hostile-to-both faction after v0.7 friendly fleets and major graphics. [#48 — Pirate raids and campaign balance](https://github.com/kgrozis/retro-siege/issues/48) covers distinct pirate cues and raids, optional seeded events or mission scenario, faction-separated rewards/ownership, withdrawal, fair survival and no boss theft or deadlock. No multiplayer backend required. Keep manual cannons, distinct repeat-tap mortar and autonomous land-only archers; eligibility must follow future factions. Early required boss/tutorial missions exclude random interference at first.

## v0.5.0 Conquest Campaign — shipped

**Goal:** A complete selectable progression campaign with 12 original battlefields across four kingdoms, finite objectives and bosses, star-based local progression and strategic skill choices; preserve v0.4 Classic Arcade and manual aim. Numerical balance targets remain subject to playtest.

| Priority | Workstream | Owner | Acceptance outcome |
|---|---|---|---|
| P0 | [#36 — Kingdoms and battlefields](https://github.com/kgrozis/retro-siege/issues/36) | Campaign + Gameplay + Graphics | Four original kingdoms × three distinct legal playable maps, stable IDs and meaningful terrain/landing paths. |
| P0 | [#37 — Missions, bosses, stars](https://github.com/kgrozis/retro-siege/issues/37) | Gameplay + Campaign | Finite explicit objectives, kingdom boss encounters, correct victory/failure, monotonic star records, unlock sequence; manual target lock. |
| P0 | [#38 — Campaign selection/save](https://github.com/kgrozis/retro-siege/issues/38) | Platform + Campaign | Separate Arcade/Campaign, touch mission map and clear locked states, replay/progression, validated local persistence and reload/storage recovery. |
| P0 | [#25 — Skill points](https://github.com/kgrozis/retro-siege/issues/25), [#24 — arsenal unlock/caps](https://github.com/kgrozis/retro-siege/issues/24) | Gameplay + Construction | No repeat-star farming, prerequisites, affordability, confirmed between-mission respec, exact cap/placement/undo/repair; classic unaffected. |
| P0 | [#26 — Touch progression UX](https://github.com/kgrozis/retro-siege/issues/26) | Platform | Readable points, four branches, prices, effects and status; confirm choices, visible builder caps/locks and mission result. |
| P0 | [#28 — Independent QA](https://github.com/kgrozis/retro-siege/issues/28) | Independent QA | Seeded alternative skill build routes and all maps/difficulties, reachable first boss, no softlock, point/cap/replay/save, manual targeting, original art, scaled input/cache, build, CI and verified Pages. |

Moats, friendly troops and drawbridges are v0.6; major graphic overhaul v0.7; commander-specific trees v1.1. v0.5.0 release verified [PR #39](https://github.com/kgrozis/retro-siege/pull/39), [CI](https://github.com/kgrozis/retro-siege/actions/runs/53015479890), [Pages](https://github.com/kgrozis/retro-siege/actions/runs/53015479951), and live desktop smoke; actual iOS remains pending.

## v0.7 Major graphics upgrade (planned)

Advance the original 16-bit-inspired v0.4 look to a richer 32-bit-inspired pixel-art presentation alongside Naval Warfare. Keep the logical battlefield/grid, top-down view, touch targeting and manual combat controls. Major art and motion improvements arrive in v0.7 rather than waiting for v0.9; the later Arcade Deluxe milestone remains final visual polish, weather, day/night, cinematics and audio.

| Priority | Workstream | Owner / acceptance |
|---|---|---|
| P0 | [#34 — Original battlefield and fortress art](https://github.com/kgrozis/retro-siege/issues/34) | Graphics + Platform: coherent detailed map tiles, coastal water, buildings, moats/drawbridges, damage stages; legal terrain and all maps preserved. |
| P0 | [#35 — Fleet, infantry and battle animations](https://github.com/kgrozis/retro-siege/issues/35) | Graphics + Gameplay: distinctive friendly/hostile roles, turn/wake/sink, walk/attack, visual telegraphs and bounded effects; rendering reflects rather than changes simulation. |
| P0 | [#33 — Mobile performance and readability acceptance](https://github.com/kgrozis/retro-siege/issues/33) | Platform + Independent QA: measured frame/asset budget, landscape/touch and contrast, reduced effects option, cache/build/CI and live Pages validation; real devices separately verified. |

Dependencies: v0.5 campaign map content, v0.6 friendly troops/fortress/moats and v0.7 fleet orders. No engine migration or exact FPS guarantee; prototype and profile before committing art complexity. No current game changes in this planning update.

## v0.4 Total Siege (shipped)

**Goal:** Build upon the manual-target arcade loop with a much denser invading force, meaningful original enemy roles and coordinated squad pressure, while keeping the game readable and viable on a touch screen. The owner-approved scope includes the three selectable maps and standalone boss encounter below; a full progression campaign moves to v0.5.

| Priority | Workstream | Owner | Acceptance outcome |
|---|---|---|---|
| P0 | Coordinated fleet groups and multi-beach invasions ([#19](https://github.com/kgrozis/retro-siege/issues/19)) | Gameplay + Enemy AI | Several ships arrive together across different lanes, and landings pressure distinct valid beaches. Intel predicts actual scheduled groups and composition; attack waves remain readable and manageable through deliberate targeting. |
| P0 | Specialist infantry and commander squad tactics ([#19](https://github.com/kgrozis/retro-siege/issues/19)) | Gameplay + Enemy AI | Sappers have readable abstract wind-up/area wall threat; heavy infantry armor, ranged crossbowmen and commander buffs differentiate roles. Squads follow coordinated goals and enemies don't act after defeat or outside combat. |
| P0 | Operable gates and fortified resistance ([#20](https://github.com/kgrozis/retro-siege/issues/20)) | Construction + Gameplay | Closed/open gate changes collision behavior and retains transactional current-phase undo; fortified walls meaningfully resist appropriate specialist damage. No ambiguity between map placement occupancy and enemy passability. |
| P0 | Three original maps and a boss encounter ([#20](https://github.com/kgrozis/retro-siege/issues/20)) | Campaign + Gameplay + Graphics | Harbor Watch, Cinder Cape and Moonbreak Inlet selectable; distinct geographic coast/terrain and landing lanes; correct build/landing geometry; an original flagship boss with understandable threat, health and counterplay. |
| P0 | Visual overhaul, threat feedback and mobile controls ([#18](https://github.com/kgrozis/retro-siege/issues/18)) | Art & Graphics + Platform | Original 16-bit-inspired terrain, sprites, effects and actionable threat indicators; clear explicit aim, gates/map selection and scoped controls with small-screen readability. Original procedural non-music sound effects optional, user-muted and gesture-gated. |
| P0 | Automatic update and release recovery ([#17](https://github.com/kgrozis/retro-siege/issues/17)) | Platform + Independent QA | Detect new hosted release; recover stale cached game into coherent new shell at safe point, no mid-battle reload or partial asset mix; offline/failed update falls back to playable last version. Verify static paths, tests and Pages. |
| P0 | Independent replay/balance and acceptance ([#17](https://github.com/kgrozis/retro-siege/issues/17)) | Independent QA | Multiple deterministic map/mode runs demonstrate simultaneous enemies and viable deliberate retarget; verify previous phase/undo/aim/reports, new units, boss, geometry, scaled input, update/cache and live release. Physical iOS coverage tracked separately. |

See [GAME_DESIGN.md](GAME_DESIGN.md), [BACKLOG.md](BACKLOG.md), and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) for implementation contract and gates. v0.4 is released on [GitHub Pages](https://kgrozis.github.io/retro-siege/play.html); [PR #23](https://github.com/kgrozis/retro-siege/pull/23), [CI](https://github.com/kgrozis/retro-siege/actions/runs/52771201989), [Pages](https://github.com/kgrozis/retro-siege/actions/runs/52771201941) and live desktop smoke are verified. Actual iOS acceptance remains open. v0.5.0 Conquest Campaign subsequently shipped; this historical release did not include full campaign, allied troops or extensive economy.

## v0.3 Art of Defense (historical — shipped)

**Goal:** Expand the original arcade defense into a more strategic, player-directed game while preserving the short friendly mobile-first experience. The product owner confirmed the complete v0.3 scope.

| Priority | Workstream | Owner | Acceptance outcome |
|---|---|---|---|
| P0 | Manual target lock ([#15](https://github.com/kgrozis/retro-siege/issues/15)) | Gameplay | An explicit enemy tap locks that enemy only; in-range eligible cannons/towers can shoot it, but weapons cannot acquire, switch or retarget another independently. Towers attack infantry only. Clear lock on destruction/phase change and require a new tap. |
| P0 | Original geometric wall pieces ([#13](https://github.com/kgrozis/retro-siege/issues/13)) | Construction + Gameplay | Eight pieces: retain single, pair and corner; introduce straight three, square, T-junction, stagger and cross. Rotation is explicit; cost is 10 gold per occupied cell; preview/placement/undo are atomic. |
| P0 | Defensive arsenal and upgrades ([#13](https://github.com/kgrozis/retro-siege/issues/13)) | Construction + Gameplay | Upgrade wall to fortified; place sturdy closed gate barricade, manually targeted splash mortar and single-use infantry spike trap. Validate terrain/occupancy, prices, feedback, repair and undo. |
| P0 | Wave intelligence, difficulty and reports ([#14](https://github.com/kgrozis/retro-siege/issues/14)) | Campaign + Gameplay | Preview exact next fleet mix; choose Easy/Normal/Hard before play, retain selection through restart and isolate scores by difficulty; summarize actual preceding wave/outcome. |
| P0 | Touch UI, visuals and version integration ([#12](https://github.com/kgrozis/retro-siege/issues/12)) | Platform + Graphics | Clear manual-target hints and lock indicator; current wall shape, price, orientation, footprint, defense tool prices, difficulty/preview/report and new combat effects are legible; controls usable without a keyboard and cache consistent for v0.3. |
| P0 | Opening-wave fairness and regression ([#12](https://github.com/kgrozis/retro-siege/issues/12)) | Gameplay + Independent QA | Intentional repeated taps provide a viable opening; doing nothing never fires friendly weapons. Verify mixed land/sea and tower targeting, placement constraints, pause/restart, regression and Pages before release. |

The full acceptance contract is in [GAME_DESIGN.md](GAME_DESIGN.md), [BACKLOG.md](BACKLOG.md), and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md). Full v0.3 scope was integrated and published through [PR #16](https://github.com/kgrozis/retro-siege/pull/16); gates in that historical version are closed barricades. Broader resources, audio, bosses and campaign expansion were deferred from v0.3.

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
