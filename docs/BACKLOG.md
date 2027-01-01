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

## v0.5.2 — Combined Fire Control + Arsenal Mastery: current sprint

| Priority | Issue | Owner | Acceptance |
|---|---|---|---|
| P0 | [#40 — Range-limited manual cannon fire](https://github.com/kgrozis/retro-siege/issues/40) | Gameplay + Construction | Meaningful cannon range (land/sea), explicit selection and no auto-switch or aim, range preview and boundary tests. |
| P0 | [#41 — Distinct repeat tap for one mortar](https://github.com/kgrozis/retro-siege/issues/41) | Gameplay + Platform | State-based repeat tap orders one ready in-range ship strike; distinct from drag/cancel/switch/blank, no automatic or queued salvo. |
| P0 | [#42 — Automatic infantry-only archer towers](https://github.com/kgrozis/retro-siege/issues/42) | Gameplay + Enemy AI | Independent auto land-only archer fire, range, cooldown, target loss, threat priority, never ship. |
| P0 | [#43 — Fire-control UX and balance](https://github.com/kgrozis/retro-siege/issues/43) | Independent QA + Platform | Full seeded campaign/Arcade balance, no automatic artillery, clear mobile HUD and release regression. |
| P0 | [#44 — Heavy cannon / Gunnery range](https://github.com/kgrozis/retro-siege/issues/44) | Construction + Gameplay + Campaign | Heavy cannon distinct tradeoffs and shared total cannon cap, standard range skill, arcade unrestricted; exact undo/repair/destroy. |
| P0 | [#45 — Coastal Watch range, reload and crews](https://github.com/kgrozis/retro-siege/issues/45) | Gameplay + Campaign + Graphics | Tower range/reload/crew perks with independent cooldown/target spread, one cap slot, valid ground role and original art. |
| P0 | [#46 — Skill expansion, migration and economy QA](https://github.com/kgrozis/retro-siege/issues/46) | Campaign + Platform + Independent QA | Old-save migration and new point economy retain earned stars/owned nodes, preserve prerequisites/respec, no forced respec, multiple viable routes and no farming. |

## v0.8 Pirate Waters — planned

| Priority | Issue | Owner | Acceptance |
|---|---|---|---|
| P0 | [#47 — Independent pirate faction/hostility](https://github.com/kgrozis/retro-siege/issues/47) | Gameplay + Enemy AI | Independent pirate faction attacks both sides; deterministic hostility, projectile/damage ownership and no forced friendly targeting. |
| P0 | [#48 — Pirate raids and campaign balance](https://github.com/kgrozis/retro-siege/issues/48) | Campaign + Graphics + Independent QA | Distinct original pirate markers, raid missions/events, no unearned rewards or boss theft, balance/readability acceptance. |

## v0.5.0 — Conquest Campaign: shipped full sprint

Campaign foundation issues supplement, not replace, the existing skill-tree issues #24–26 and #28. Historical independent verification and publication passed via PR #39; physical iOS gates remain open.

| Priority | Issue | Owner | Acceptance |
|---|---|---|---|
| P0 | [#36 — Four kingdoms / twelve battlefields](https://github.com/kgrozis/retro-siege/issues/36) | Campaign + Gameplay + Graphics | Four original kingdom identities, 3 distinct playable maps each; stable mission/map IDs, legal land, build, beach/squad geometry and original terrain presentation; independent map validation. |
| P0 | [#37 — Finite mission objectives, bosses, stars](https://github.com/kgrozis/retro-siege/issues/37) | Gameplay + Campaign | Explicit objectives, finite success/failure; kingdom-specific encounter and clear boss counterplay, monotonic best stars, unlock progression, correct no post-outcome rewards and repeatable missions. |
| P0 | [#38 — Campaign selection/save/resume](https://github.com/kgrozis/retro-siege/issues/38) | Platform + Campaign | Separate Arcade/Campaign, 12 visible mission entries grouped by kingdom, unlock/replay, intentionally launch/leave; complete local progression survives reload, safe storage errors and no reward for unfinished battle; touch and update recovery. |
| P0 | [#24 — Arsenal and escalating build limits](https://github.com/kgrozis/retro-siege/issues/24) | Construction + Gameplay | Starter tools, caps and prerequisites derived from skill nodes, cap accounting for live defenses, destruction and undo, locked tool feedback, Classic Arcade unrestricted. |
| P0 | [#25 — Persistent skill points/tree](https://github.com/kgrozis/retro-siege/issues/25) | Campaign + Gameplay | Best-star improvement grants points once, prerequisites/affordability/invalid ID checks, local save and confirmed between-mission respec. |
| P0 | [#26 — Touch-first skill tree](https://github.com/kgrozis/retro-siege/issues/26) | Platform | Four branches, states, exact costs/effects/requirements, points and purchase/respec confirmation; builder capacity/lock display and mission outcome. |
| P0 | [#28 — Independent balance and release QA](https://github.com/kgrozis/retro-siege/issues/28) | Independent QA | Multiple skill routes/difficulties/seeds, no softlocks, boss progression, all maps, persistence and previous Arcade regression; automated tests, static build, CI, live Pages/browser and separate physical iOS evidence. |

## v0.4 — Total Siege: shipped full sprint

P0 work items are dependencies of the hosted release gate. Healthy opening-wave balance, actual concurrent threats and manual targeting are critical, not optional embellishments.

| Priority | Issue-ready title | Owner | Acceptance criteria |
|---|---|---|---|
| P0 | [#19 — Coordinated fleet groups and multi-beach landing](https://github.com/kgrozis/retro-siege/issues/19) | Gameplay + Enemy AI | More than one enemy materially active simultaneously; grouped arrivals differ by lane/timing, assault beach choices are legal/distinct, intel matches actual schedule, enemy craft and troops respect map boundaries; explicit player targeting remains mandatory for directed weapons. |
| P0 | [#19 — Specialized infantry and squad AI](https://github.com/kgrozis/retro-siege/issues/19) | Gameplay + Enemy AI | Sapper abstract wall-attack telegraph before impact; heavy infantry/armor, long-range crossbow and commander aura/tactics have distinct effects; safe, bounded squad behavior and understandable threats; deaths counted once; no lost-state, pause, or dead-unit actions. |
| P0 | [#20 — Operable gates and fortified defense resistance](https://github.com/kgrozis/retro-siege/issues/20) | Construction + Gameplay | Closed gate blocks enemies/projectiles; open gate changes passability but still occupies placement; toggle phase/state guard, 0g current-build undo, repair and health preserved; specialist damage resistance differentiated and tested. |
| P0 | [#20 — Original map selection and boss](https://github.com/kgrozis/retro-siege/issues/20) | Campaign + Gameplay + Graphics | Harbor Watch, Cinder Cape and Moonbreak Inlet selectable from intro; each has valid shore, land layout, beaches and construction, preserves choice through restart; boss appears in intended wave with visible health/telegraph, attacks, defeat and proper reporting/rewards. Map-specific gameplay remains learnable. |
| P0 | [#18 — Original 16-bit visuals, threat cues and optional effects](https://github.com/kgrozis/retro-siege/issues/18) | Graphics + Platform | Original map/landscape, boats, squads, defenses and combat indicators visibly distinct; boss/special roles conveyed with text/shape/motion not just color; optional original non-music sound effects with user gesture and mute, no audio requirement; usable touch UI and preview. |
| P0 | [#17 — Version recovery and coherent automatic update](https://github.com/kgrozis/retro-siege/issues/17) | Platform | Current release detection/recovery for stale v0.3 clients; no cache/shell asset mixing, update failure preserves last playable build, live mid-wave update cannot disrupt battle; graceful offline behavior and reproducible service-worker checks. |
| P0 | [#17 — Independent multi-wave/terrain/mobile regression and release](https://github.com/kgrozis/retro-siege/issues/17) | Independent QA + Platform | Multiple deterministic seeds across maps and modes; simultaneous threats, viable explicit retargeting, gate/upgrade/undo, squad/boss/counter and report integrity; scaled touch behavior, original assets, version/cache, production build/CI/Pages smoke. Actual iOS separately tracked by [#1](https://github.com/kgrozis/retro-siege/issues/1), [#2](https://github.com/kgrozis/retro-siege/issues/2). |

## v0.3 — Art of Defense: historical shipped sprint

These work items are tracked in four linked GitHub issues. Each P0 item is a dependency of the integration/release gate.

| Priority | Issue-ready title | Owner | Acceptance criteria |
|---|---|---|---|
| P0 | [#15 — Manual target lock](https://github.com/kgrozis/retro-siege/issues/15) | Gameplay | No shot before valid tap. Holding a target may produce successive eligible shots at that same enemy only; no automatic acquisition or switching when it is destroyed, leaves range, or is invalid. Blank tap clears selection; destroyed or beached target clears lock. A new tap is required to engage another enemy. Towers are infantry-only and in range; cannons can engage selected valid land or sea targets. Shots already launched cannot retarget. Pause and wave boundaries cannot create implicit locks. |
| P0 | [#13 — Original geometric wall expansion](https://github.com/kgrozis/retro-siege/issues/13) | Construction + Gameplay | Eight original pieces (single, pair, corner, straight three, square, T-junction, stagger, cross). Every footprint has correct distinct occupied cells and 10g/cell price; rotation cycles through respective 2/4/1/2/1/4/2/1 orientations in cycle order Pair/Corner/Single/Straight3/Square/Junction/Stagger/Cross (disabled for symmetric shapes); complete valid/invalid preview exactly matches placement; illegal terrain, overlap, fort, off-grid and insufficient gold reject atomically; undo precisely reverts/refunds eligible current-phase build/repairs. |
| P0 | [#13 — Fortification and tactical construction](https://github.com/kgrozis/retro-siege/issues/13) | Construction + Gameplay | Fortified upgrade valid on regular wall, preserves existing missing HP; sturdy closed one-cell gate blocks enemy approach; mortar fires only explicitly selected eligible target and applies nearby hostile splash without automatic selection; trap is single-use nonblocking infantry hazard. Validate cost, terrain, damage, repair/undo, cooldown and current-phase constraints for every defense. |
| P0 | [#14 — Difficulty, scouting and battle reports](https://github.com/kgrozis/retro-siege/issues/14) | Campaign + Gameplay | Preview exact next fleet types/counts corresponding to spawn queue; select Easy/Normal/Hard before battle, retain difficulty on restart, isolate best scores, meaningfully differentiate difficulty; report actual ships/infantry defeated, HP lost, gold earned, outcome; keep prior wave report accessible without breaking next phase. |
| P0 | [#12 — Touch UX and graphics](https://github.com/kgrozis/retro-siege/issues/12) | Platform + Graphics | Manual lock/no-target prompts replace automatic-fire references. Current miniature 3×3 footprint, name, price, defense selection, difficulty, wave intel/report and combat target status legible without keyboard; distinct fortified/gate/mortar/trap visuals and combat effects, readable cues not solely color; explicit piece selection and rotate; valid controls disabled appropriately during combat/pause; scaled touch selects/drag-previews/places/undoes. |
| P0 | [#12 — Independent QA and opening-wave regression](https://github.com/kgrozis/retro-siege/issues/12) | Independent QA + Gameplay | Seeded simulations at plausible intentional tap rates show a learnable opening and mixed-threat progression; idle cannot score kills via automatic fire; towers never select an alternative target. Independently reproduce destruction/loss of lock, switching, cooldown, phase resets, undo, invalid footprint and earlier gameplay regressions. |
| P0 | [#12 — Integrate and publish candidate](https://github.com/kgrozis/retro-siege/issues/12) | Platform + Independent QA | All automated checks/build pass; version, cache and asset paths align; GitHub CI and Pages succeeds and live v0.3 smoke demonstrates manual controls and representative expanded shapes. Actual iOS acceptance remains tracked separately in [#1](https://github.com/kgrozis/retro-siege/issues/1), [#2](https://github.com/kgrozis/retro-siege/issues/2). |

## v0.2 — Land Invasion: shipped essential sprint

Essential implementation and hosted deployment completed in [PR #11](https://github.com/kgrozis/retro-siege/pull/11). Physical iOS acceptance and detailed mobile layout/PWA lifecycle verification remain open. See the [release checklist](RELEASE_CHECKLIST.md).

| Priority | Issue / title | Owner | Acceptance criteria |
|---|---|---|---|
| P0 | [#5 — Defensive towers and enemy variety](https://github.com/kgrozis/retro-siege/issues/5): fleet variety | Enemy AI + Gameplay + Graphics | Distinct ship classes differ in stats and behavior, readable original silhouettes and clear selection; landing ships preserve amphibious role; defeated ships cannot attack |
| P0 | [#7 — Landing craft and infantry invasion](https://github.com/kgrozis/retro-siege/issues/7): expand infantry roles | Enemy AI + Gameplay + Graphics | Landed units have distinct tactical roles and visible cues; craft land predictably; units threaten correct defenses/fort, respect phase and pause, and stop acting when defeated |
| P0 | [#5 — Defensive towers and enemy variety](https://github.com/kgrozis/retro-siege/issues/5): anti-infantry archer tower | Construction + Gameplay | Place a tower on valid ground; price and targeting role visible; effective against land units, balanced by range or other tradeoff; attacks respect pause/cooldown; unavailable in combat |
| P0 | [#10 — Touch construction and undo](https://github.com/kgrozis/retro-siege/issues/10) | Construction + Platform | Select wall shape/orientation without keyboard; preview valid/invalid complete footprint; reject sea, fort, overlap, insufficient gold and off-grid without mutation; undo the latest eligible construction action during current build and refund accurately; rotation and undo disabled where invalid |
| P0 | [#9 — v0.2 release integration and QA](https://github.com/kgrozis/retro-siege/issues/9) | Independent QA + Platform | Touch-select/build/rotate/undo; target varied fleets and infantry; see archer tower engage; verify existing pause/resume, wave transitions, defeat/restart and narrow landscape; run automated tests/build, review version/cache and verify live Pages |
| P0 | [#1 — iPhone Safari touch acceptance](https://github.com/kgrozis/retro-siege/issues/1), [#2 — iPad Safari touch acceptance](https://github.com/kgrozis/retro-siege/issues/2) | Independent QA | Product owner reports v0.1 was played and good, but device and iOS version were not supplied. The product owner also positively playtested v0.2; device is still unspecified. Capture device/model, orientation, touch controls and actual iOS behavior on the latest candidate. Do not infer iPhone/iPad evidence from an unspecified playtest. |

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

## Future milestone epics — planned, not yet implemented

| Milestone | Proposed epic | Owner | Acceptance |
|---|---|---|---|
| v0.5 | Conquest Campaign | Campaign + Gameplay | 12 original battlefields across four original kingdoms; objectives, stars, bosses, skill tree and weapon capacity unlocks; reliable save/reload and campaign completion |
| v0.6 | Living Fortress | Construction + Gameplay | Barracks, resources, Engineering/Logistics, upgrades, moats, drawbridges and friendly sorties; crossing-aware enemy AI and intuitive touch progression |
| v0.7 | Naval Warfare | Gameplay + Enemy AI | Friendly fleet and orders, original naval missions and balanced land/sea interactions; major original terrain, sprite and animation upgrade with performance QA |
| v0.8 | Pirate Waters | Gameplay + Enemy AI + Campaign | Independent pirate third faction, raid missions/events and faction-safe rewards/balance |
| v0.9 | Arcade Deluxe | Graphics + Audio + Platform + QA | Final graphic polish, weather/day-night, cinematics/audio, tutorial, touch/accessibility and offline testing |
| v1.0 | Definitive Release | Chief of Staff + QA | Target 20+ maps, four kingdoms, stable complete core Arcade/Campaign, reliable saves |
| v1.1 | Legendary Commanders | Campaign + Gameplay | Eight original commanders, abilities, skill trees and rival generals |
| v1.2 | Challenge Modes | Campaign + Gameplay | Survival/sandbox/daily challenges and fair records |
| v1.3+ | Multiplayer feasibility | Platform + Gameplay | Separate backend architecture, security/privacy/fairness/cost review before implementation or release |

## v0.5 and later — progression and moat defense tickets (open)

| Release / priority | Issue | Owner | Dependency / acceptance |
|---|---|---|---|
| v0.5 P0 | [#25 — Campaign skill points and persistent unlock tree](https://github.com/kgrozis/retro-siege/issues/25) | Campaign + Gameplay | Mission/star/save model first; valid prerequisites, stable IDs and idempotent rewards. |
| v0.5 P0 | [#24 — Arsenal unlocks and capacity](https://github.com/kgrozis/retro-siege/issues/24) | Construction + Gameplay | Progression contract; existing starters count, destroyed slots reopen, undo atomic, classic unchanged. |
| v0.5 P0 | [#26 — Touch skill tree and unlock feedback](https://github.com/kgrozis/retro-siege/issues/26) | Platform + Graphics | Progression and caps; purchase/respec, role capacity and locked prerequisites visible. |
| v0.5 P0 | [#28 — Progression/balance QA](https://github.com/kgrozis/retro-siege/issues/28) | Independent QA | All above; different routes remain viable, save/restore and manual-target regression. |
| v0.6 P1 | [#27 — Engineering and Logistics expansion](https://github.com/kgrozis/retro-siege/issues/27) | Construction + Gameplay | v0.5 tree + resources/barracks; migrate saves and balance upgrades. |
| v0.6 P0 | [#30 — Buildable moats](https://github.com/kgrozis/retro-siege/issues/30) | Construction + Gameplay | Engineering unlock; original terrain tiles, cost/undo, legal deployment and routes. |
| v0.6 P0 | [#31 — Drawbridges and friendly sorties](https://github.com/kgrozis/retro-siege/issues/31) | Gameplay + Platform | Moats + barracks; raised/lowered state, legal crossing, explicit troop commands. |
| v0.6 P0 | [#32 — Enemy moat specialists and AI](https://github.com/kgrozis/retro-siege/issues/32) | Enemy AI + QA | Moats/drawbridges; counterplay and bounded pathfinding, interruption and balance tests. |
| v1.1 P1 | [#29 — Commander specialization trees](https://github.com/kgrozis/retro-siege/issues/29) | Campaign + Gameplay | v0.5 shared tree, v0.6 tech and v0.7 navy; separate XP and explicit loadouts. |

## v0.7 — major graphics upgrade tickets (planned)

| Priority | Issue | Owner | Acceptance |
|---|---|---|---|
| P0 | [#34 — Original 32-bit-inspired terrain/fortress overhaul](https://github.com/kgrozis/retro-siege/issues/34) | Graphics + Platform | Original art, consistent map/build geometry, coastal details, fortress and moat/drawbridge states. |
| P0 | [#35 — Animated player fleets, troops and battle effects](https://github.com/kgrozis/retro-siege/issues/35) | Graphics + Gameplay | Distinct role silhouettes and friendly/hostile markers, ship motion/sinking and troop animation; clear damage, telegraph and target indicators; no model mutation. |
| P0 | [#33 — Rendering performance and mobile readability QA](https://github.com/kgrozis/retro-siege/issues/33) | Platform + Independent QA | Profile representative encounters, original assets, scaled touch, target hit areas, CSS layout, cache and live Pages. Record device evidence separately. |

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
| [#12 — Touch UX, graphics, QA/release](https://github.com/kgrozis/retro-siege/issues/12) | v0.3 P0 |
| [#13 — Expanded shapes and tactical construction](https://github.com/kgrozis/retro-siege/issues/13) | v0.3 P0 |
| [#14 — Difficulty, scouting and reports](https://github.com/kgrozis/retro-siege/issues/14) | v0.3 P0 |
| [#15 — Manual target lock](https://github.com/kgrozis/retro-siege/issues/15) | v0.3 P0 |
| [#17 — Platform, update recovery and release QA](https://github.com/kgrozis/retro-siege/issues/17) | v0.4 P0 |
| [#18 — Original art and audio](https://github.com/kgrozis/retro-siege/issues/18) | v0.4 P0 |
| [#19 — Fleet groups and enemy squads](https://github.com/kgrozis/retro-siege/issues/19) | v0.4 P0 |
| [#20 — Gates, maps and boss](https://github.com/kgrozis/retro-siege/issues/20) | v0.4 P0 |
| [#36 — Four kingdoms / twelve battlefields](https://github.com/kgrozis/retro-siege/issues/36) | v0.5 P0 |
| [#37 — Finite missions, bosses and stars](https://github.com/kgrozis/retro-siege/issues/37) | v0.5 P0 |
| [#38 — Campaign map and local save/resume](https://github.com/kgrozis/retro-siege/issues/38) | v0.5 P0 |
| [#40 — Range-limited manual cannon fire](https://github.com/kgrozis/retro-siege/issues/40) | v0.5.2 P0 |
| [#41 — Distinct repeat tap for one mortar](https://github.com/kgrozis/retro-siege/issues/41) | v0.5.2 P0 |
| [#42 — Automatic infantry-only archer towers](https://github.com/kgrozis/retro-siege/issues/42) | v0.5.2 P0 |
| [#43 — Fire-control UX and balance](https://github.com/kgrozis/retro-siege/issues/43) | v0.5.2 P0 |
| [#44 — Heavy cannon / Gunnery range](https://github.com/kgrozis/retro-siege/issues/44) | v0.5.2 P0 |
| [#45 — Coastal Watch range, reload and crews](https://github.com/kgrozis/retro-siege/issues/45) | v0.5.2 P0 |
| [#46 — Skill expansion, migration and economy QA](https://github.com/kgrozis/retro-siege/issues/46) | v0.5.2 P0 |
| [#47 — Independent pirate faction/hostility](https://github.com/kgrozis/retro-siege/issues/47) | v0.8 P0 |
| [#48 — Pirate raids and campaign balance](https://github.com/kgrozis/retro-siege/issues/48) | v0.8 P0 |
