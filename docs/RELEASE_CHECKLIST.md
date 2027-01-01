# Release Checklist — v0.5.2 Fire Control + Arsenal Mastery

**Candidate status:** Combined v0.5.1/v0.5.2 local candidate; v0.5.0 verified live. Local automated and independent QA pass; CI and deployment pending. Actual iOS separate.

**Local evidence:** 64/64 tests, four simulated touch smoke flows, valid old-save migration (7,200 combinations), 72 independent full campaign trials with four viable routes, static build and exact shell parity. See [development status](DEVELOPMENT_STATUS.md). 108 idle-combat and 27 Arcade trials passed weapon integrity; all five blocked optimized Hard missions cleared after respec. Real iOS and CI/Pages confirmation remain open.

## Fire control

- [x] Each standard/heavy cannon respects individual effective reach, explicit hostile ship/ground lock; no auto aim/switch or in-flight retarget.
- [x] First tap no mortar; distinct repeat same live ship orders one ready eligible in-range mortar; no ground, cooldown, out-of-range, queued or automatic shots.
- [x] No mortar triggered by drag/cancel/pointer duplication, pause/defeat, invalid/changed target or build/phase transition. Keep valid cannon lock.
- [x] Towers alone autonomously choose in-range living hostile infantry; no ship, friendly, dead unit, pause or noncombat action. Independent crews and spread, deterministic tie priority.
- [x] Standard/heavy gun cost/reach/reload/distinct sprite, shared cannon cap, range/repair/undo/cap/destruction correct. Arcade not skill-gated.
- [x] Archer range/reload/crew multipliers effective; crew independent cooldown and valid target spread, one tower slot, no unlimited projectiles.

## Progression, balance and UX

- [x] Old v0.5.0 save preserves earned stars, all valid owned skill IDs, sequential unlock and local difficulty profiles; migration idempotent, no forced respec or duplicate points.
- [x] New nodes, costs/prereqs and legitimate point economy with explicit confirmed between-mission purchases/respec; no active battle mutation or Arcade gating.
- [x] Touch-only feedback for locked target/range, ready/cooling mortar, automatic arc/crew and shared capacity; scale/gesture regression.
- [x] Independent seeded all-12-map multi-route campaign and Arcade balance; starter cannons viable early, named bosses reachable, late Hard variance documented; every skill route viable with considered builds. All five blocked optimized Hard missions cleared after respec.
- [x] Idle test: zero friendly cannon/heavy/mortar launches; only eligible automatic ground arrows; no ship kills from towers. Do not claim all idle attacks prohibited after deliberate design change.
- [x] Full automated test/build, static/versioned cache, identical fresh entry shell, independent QA and no copied content.
- [ ] CI and Pages deployment plus representative live desktop smoke.
- [ ] Actual iPhone Safari (#1), iPad Safari (#2) and installed PWA lifecycle (#4) separately verified.

Work tracked in [#40 — Range-limited manual cannon fire](https://github.com/kgrozis/retro-siege/issues/40), [#41 — Distinct repeat tap for one mortar](https://github.com/kgrozis/retro-siege/issues/41), [#42 — Automatic infantry-only archer towers](https://github.com/kgrozis/retro-siege/issues/42), [#43 — Fire-control UX and balance](https://github.com/kgrozis/retro-siege/issues/43), [#44 — Heavy cannon / Gunnery range](https://github.com/kgrozis/retro-siege/issues/44), [#45 — Coastal Watch range, reload and crews](https://github.com/kgrozis/retro-siege/issues/45), [#46 — Skill expansion, migration and economy QA](https://github.com/kgrozis/retro-siege/issues/46).

**Release disposition:** Pending implementation and local integration. No live v0.5.2 claim.

---

# Historical Release Checklist — v0.5.0 Conquest Campaign

**Release status:** v0.5.0 shipped via [PR #39](https://github.com/kgrozis/retro-siege/pull/39), [CI](https://github.com/kgrozis/retro-siege/actions/runs/53015479890) and [Pages](https://github.com/kgrozis/retro-siege/actions/runs/53015479951); independent QA and representative live desktop smoke passed. Physical iOS remains unverified.

## Campaign content and rules

- [x] Four original kingdoms and 12 unique playable battlefields, all map geometry checked (36 beaches, 25,233 sampled inland positions); original procedural render source and map contracts reviewed. Actual browser visual review pending.
- [x] Separate Classic Arcade and Campaign with explicit mission selection, all objectives and unlock prerequisites visible before starting.
- [x] Finite mission success/failure and boss encounters; outcome stops combat and prevents further damage/reward, clear report and return/replay/next mission.
- [x] Up to three stars with transparent criteria, monotonic best results and no duplicate skill awards; failed or abandoned missions do not unlock/win.
- [x] Multiple skill routes viable; ordinary deliberate retarget, no automatic selection/switch; role/weapon behavior and previous Arcade mechanics unchanged.
- [x] All 12 maps and all difficulties included in independent seeded test strategy.

## Campaign tree and persistence

- [x] Earn one point per newly achieved star; prerequisites/affordability and invalid choices checked, no duplicate purchases.
- [x] Four shared branches: Gunnery, Siegeworks, Coastal Watch and Engineering; intentional purchase and confirmed respec outside active battle; clear effects and costs.
- [x] Cannon/mortar/tower caps and gated defensive tools enforced consistently in Campaign only; starter counts, destruction, repairs, valid/invalid placements and exact Undo preserved; Classic Arcade unrestricted.
- [x] Validated versioned local save restores progression, stars, skills/points and unlocks; malformed/unsupported/storage-unavailable safe; Arcade records preserved and distinct. Document one active campaign tab per difficulty and lack of cloud/multi-tab synchronization.
- [x] No mid-battle resume claimed unless implemented and verified; aborted/reloaded battle gives no mission credit.

## Touch, presentation and release

- [x] Touch-only navigation between modes/kingdoms/missions, tree purchases/respec, builder capacity/locked feedback, mission result/return/replay passed scaled input simulation. Actual browser viewport legibility/visual review still pending.
- [x] Original presentation paths retained (no copied material or protected music); sound optional and original 16-bit role cues preserved by source/Canvas facade regression. Actual visual/audio device review pending.
- [x] Versioned module imports/shell/cache, fresh play recovery and safe update confirmation/regression.
- [x] Integrated npm test/build, independent model/skill route simulations and diff check pass.
- [x] CI and Pages deployment passed; representative live v0.5 desktop smoke confirmed.
- [ ] Physical iPhone Safari: [#1](https://github.com/kgrozis/retro-siege/issues/1).
- [ ] Physical iPad Safari: [#2](https://github.com/kgrozis/retro-siege/issues/2).
- [ ] Installed PWA/offline/update in physical iOS: [#4](https://github.com/kgrozis/retro-siege/issues/4).

Work tracked in [#36](https://github.com/kgrozis/retro-siege/issues/36), [#37](https://github.com/kgrozis/retro-siege/issues/37), [#38](https://github.com/kgrozis/retro-siege/issues/38), [#24](https://github.com/kgrozis/retro-siege/issues/24), [#25](https://github.com/kgrozis/retro-siege/issues/25), [#26](https://github.com/kgrozis/retro-siege/issues/26), [#28](https://github.com/kgrozis/retro-siege/issues/28).

| QA environment | Result | Evidence |
|---|---|---|
| Local integrated test/build | PASS | 58/58 Node tests, static verification, all three scaled smoke flows, build, identical shells, diff check |
| Independent campaign/model balance | PASS | 72 primary progression attempts, 6 respec retries, 108 idle controls, 12-map geometry and 36 beach checks; additional Hard strategy variance documented in [development status](DEVELOPMENT_STATUS.md). |
| Local scaled touch / update | PASS | Three simulated DOM/Canvas flows, 8 SW and 6 update-client tests; not human or real-device testing. |
| CI and Pages | PASS | [CI](https://github.com/kgrozis/retro-siege/actions/runs/53015479890), [Pages](https://github.com/kgrozis/retro-siege/actions/runs/53015479951) |
| Live desktop browser smoke | PASS (coordinating agent) | Representative v0.5 hosted smoke; actual narrow mobile viewport/device checks pending. |
| Actual iPhone/iPad and installed PWA | Unverified | — |

**Release disposition:** v0.5.0 hosted prototype shipped after independent candidate QA, CI, verified Pages and desktop smoke. Physical iOS acceptance remains open.

---


# Historical Release Checklist — v0.4 Total Siege

**Release status:** v0.4 hosted prototype released. Independent QA, [CI](https://github.com/kgrozis/retro-siege/actions/runs/52771201989), [Pages](https://github.com/kgrozis/retro-siege/actions/runs/52771201941) and representative live desktop browser smoke passed; physical iOS and installed-PWA acceptance remain separate.

Work tracked in [#17 — Platform/QA](https://github.com/kgrozis/retro-siege/issues/17), [#18 — Art/audio](https://github.com/kgrozis/retro-siege/issues/18), [#19 — Fleet and squads](https://github.com/kgrozis/retro-siege/issues/19) and [#20 — Gates/maps/boss](https://github.com/kgrozis/retro-siege/issues/20). Preserve the v0.3.1 and v0.3.2 refinement/module-split regression tests.

## Coordinated attack and specialist AI

- [x] Seeded waves produce materially simultaneous active ships in different lanes/groups; planned fleet/group/landing counts agree with scheduled and actual arrivals. Multiple distinct beaches can be attacked in one wave.
- [x] Every map's selected shore, legal inland cells and beach lanes are consulted consistently by model and visual/input preview; no impossible beach spawns, invalid landings or fortress/build conflicts.
- [x] Sapper abstract wind-up and telegraphed area wall damage are readable and deterministic; interruption/destroyed-unit behavior, fortified/gate resistance and affected-defense/report accounting pass.
- [x] Heavy infantry has distinct durability/resistance or frontline behavior; crossbowman longer-range attack; commander buff/squad coordination and removal on death; each has a distinct visual/threat cue.
- [x] Squad movement/attack obeys map/phase/pause in tested scenarios; no defeated-unit actions, duplicate kills or observed path stalls in seeded checks.
- [x] Native Canvas and source review confirm distinct enemy attack, danger and threat cues not dependent solely on sound/color; browser review verified representative ships and target indicators; specialist/boss browser review remains separate.
- [x] Eligible friendly weapons obey single explicit lock, no automatic selection/switch, blank tap/target defeat/beaching/phase boundary clears, already-launched projectiles cannot retarget; towers infantry-only.

## Gate, maps, and standalone boss

- [x] Build-only free gate toggle changes a valid existing gate; open permits hostile movement/projectiles and closed blocks them. Both states still occupy placement; invalid toggle/pause/combat rejects transaction; exact prior gate state and wallet restored by Undo.
- [x] Fortified structures resist intended specialist attacks better than regular walls; no damage/repair/upgrade/undo accounting regression.
- [x] Harbor Watch (`harbor`), Cinder Cape (`cape`), Moonbreak Inlet (`inlet`) are selectable pregame, have distinct terrain/valid beaches; chosen map persists through restart; existing difficulty choice and game transition remain supported.
- [x] Original Dreadwake flagship boss appears at intended wave 6; distinct health/threat and attack cue, valid player counterplay, defeat counted/rewarded once and progression remains possible.
- [x] Three original maps and standalone boss do not imply full campaign persistence/progression (v0.5).

## Visual, optional effects, and mobile

- [x] Original 16-bit-inspired procedural map, vessel, troop, boss, gate and fort artwork distinct; no copied protected material. Coordinating agent inspected native Canvas screenshots for all three maps; not a browser viewport.
- [ ] New land/sea threats, gate state, wind-up and attacks are readable in actual browser view; selected-target cue and build preview stay clear with simultaneous entities.
- [x] Touch-only map/difficulty selection, gate toggle, placement, aiming, undo, pause/resume/restart, intel and report wiring work in scaled-input simulation. Actual clipping and legibility require browser/device QA.
- [x] Optional original procedural non-music effects use gesture initialization and opt-in/mute control (verified by source and simulated UI); no gameplay/critical cue depends on sound. Actual sound playback/device behavior pending.
- [ ] Actual iPhone Safari (model, iOS version, orientation, result): [#1](https://github.com/kgrozis/retro-siege/issues/1).
- [ ] Actual iPad Safari (model, iPadOS version, orientation, result): [#2](https://github.com/kgrozis/retro-siege/issues/2).

## Version recovery and release continuity

- [x] Asset/version markers and static shell are consistent, generated `play.html` matches current shell and offers fresh entry past legacy root cache; no mixed release assets during update.
- [x] Current/new worker can recover from stale shell with valid fresh network play navigation; safe fallback coherent on offline/failed fetch.
- [x] Automatic worker update check on load/focus/visible, waiting version notice and explicit activation; unsafe active session requires confirmation; only initiating tab reloads, others keep existing battle and see reload notice. No retroactive update guarantee to pre-v0.4 cached root page.
- [x] Local full automated `npm test`, independent seeded/model reviews, scaled-input and service-worker tests plus `npm run build` pass.
- [x] Several deterministic seeds across maps/modes and ordinary retarget (roughly 0.75–1.25s) show viable initial waves and increased simultaneous enemy pressure; idle weapons do not auto-fire. Check mixed encounters, boss, and prior reports/targeting/construction regressions.
- [x] CI and Pages pass; current version and representative new controls, ships and manual targeting verified at [fresh-entry URL](https://kgrozis.github.io/retro-siege/play.html). Update-control lifecycle is covered by simulation; physical-device/installed-PWA testing remains open.

## Independent QA disposition

| Test environment | Result | Evidence |
|---|---|---|
| Integrated local test/build | PASS | 46/46 Node tests, 17 shape/rotation checks, static version/module contracts and smoke; production build and diff check pass. |
| Independent model/map/assault balance | PASS | 105 seeded runs, 3,300 formation schedules, 7,080 infantry position samples; no idle shots/kills; all maps/beaches and all 11 roles. |
| Scaled touch and cache simulation | PASS | Both scaled pointer flows; 8 SW and 5 update-controller tests. Not physical touch/layout or actual PWA operation. |
| Native Canvas visual inspection | PASS (coordinating agent) | Three original maps, coast, gate, fort/sprites, boss and sapper telegraph. Not real browser/device. |
| Live browser | PASS (representative desktop smoke) | v0.4 fresh entry, map, gates, threat counts, manual aim/shots, restart and sound toggle passed. Later-wave visual/sound playback/device tests not established. |
| Physical iPhone Safari | Unverified | — |
| Physical iPad Safari | Unverified | — |
| v0.4 live Pages | PASS | [Deployment](https://github.com/kgrozis/retro-siege/actions/runs/52771201941), [CI](https://github.com/kgrozis/retro-siege/actions/runs/52771201989), [play](https://kgrozis.github.io/retro-siege/play.html). |

**Release decision:** Hosted prototype shipped after independent QA, CI, deployment and representative live desktop smoke. Actual iOS and installed-PWA acceptance remain unverified.

---

# Historical Release Checklist — v0.3 Art of Defense

**Release status:** v0.3 hosted prototype shipped (local model, static, scaled touch, service-worker, CI, Pages and live desktop smoke passed). Physical iOS and further mobile visual coverage remain pending. The v0.2 hosted prototype and positive product owner playtest are baseline evidence, not substitutes for v0.3 review or physical Safari acceptance.

Work tracked in [#15 — Manual target lock](https://github.com/kgrozis/retro-siege/issues/15), [#13 — Original geometry and tactical construction](https://github.com/kgrozis/retro-siege/issues/13), [#14 — Difficulty, scouting and reports](https://github.com/kgrozis/retro-siege/issues/14), and [#12 — Touch UX, graphics, QA/release](https://github.com/kgrozis/retro-siege/issues/12).

## Manual targeting essentials

- [x] Combat starts without any selected enemy; before a valid explicit tap no cannon, mortar or tower fires even when targets are in range. Passive spike traps trigger only on contact and are treated separately.
- [x] Tap selects the intended visible hostile, and only that selected target is eligible for weapon fire.
- [x] Cannons and mortars may shoot selected eligible land/sea enemies in range; archer towers may shoot selected infantry only, never a ship.
- [x] Selecting a ship cannot make an archer tower independently shoot an in-range infantry enemy.
- [x] Selecting an out-of-range enemy never produces an alternate target; lock is retained but weapon waits.
- [x] Defeated, beached or otherwise disappeared targets clear selection; no next target is acquired until another valid tap.
- [x] Deliberate new/blank taps switch or clear lock respectively; in-flight projectiles remain bound to their original target and cannot retarget.
- [x] Pause/resume, phase transition and restart preserve the expected guard/reset behavior without creating an implicit lock.
- [x] Manual combat feedback shows target/health or actionable no-target prompt and clearly explains retapping after defeat; verified on live desktop.
- [x] Seeded ordinary-cadence play runs demonstrate a viable opening and at least one mixed-threat encounter, while idle artillery cannot fire or acquire targets (trap kills, if triggered, are legitimate passive defense).

## Original geometric wall construction

- [x] Cycle all eight pieces in agreed order; IDs, displayed name, miniature footprint, orientation and cost stay coherent.
- [x] Pair 20g / 2 orientations; Corner 30g / 4; Single 10g / 1; Straight three 30g / 2; Square 40g / 1; T-junction 40g / 4; Stagger 40g / 2; Cross 50g / 1.
- [x] Distinct orientations are normalized, preserve exact cell count, and cycle without duplicates; Rotate disabled for single/square/cross.
- [ ] Valid/invalid full preview exactly matches committed footprint, price and rejection reason; no visual footprint mismatch.
- [x] Reject sea, fortress, overlap, off-grid, partially invalid footprint and insufficient budget without partial mutation, deduction or undo entry.
- [x] Successful build deducts exactly 10g/cell; undo restores every affected cell and exact prior gold. Repairs retain exact transactional undo; no historical or combat undo.
- [x] Existing cannon/tower/repair controls, construction/undo availability, wave transitions, score and reset remain coherent.

## Fortified defenses and visual feedback

- [x] Upgrading a regular wall costs 15g, changes maximum HP to 80, retains prior missing HP, and has visibly fortified appearance. Non-wall/already fortified/insufficient-gold actions are rejected without mutation; undo restores old wall state and gold.
- [x] Closed gate costs 25g, occupies one cell and has 85 HP, blocks approaching enemies, accepts appropriate repair and undo, and is visibly distinct. No unsupported open/close claim.
- [x] Mortar costs 75g, fires only on the explicit in-range eligible enemy (range 930, roughly 3s reload) for 36 direct damage and 45% splash to live nearby hostiles within 58 world units; no automatic targeting, friendly damage or splash if the acquired target is gone.
- [x] Spike trap costs 20g, is single-use and nonblocking; triggering nearby hostile infantry inflicts 50 direct damage, consumes the trap, provides visible effect, and cannot repeatedly trigger or target vessels.
- [x] All tools obey planning-only placement, pause, no duplicate occupants, legal terrain/budget, price/preview match and exact transactional undo. Enemy damage resolves and structures disappear at zero HP.
- [ ] New defenses, attack classes, splash/impact and trap activation effects are original and visually distinguishable at representative scaled viewports.

## Wave intelligence, difficulties and reports

- [x] Intel before assault reports exact upcoming fleet type/counts and matches actual spawn queue for current difficulty/wave.
- [x] Intro allows selection of Easy, Normal and Hard. Normal remains baseline; Easy scales enemy HP/damage to 82%/72% and Hard 120%/122%; timers unchanged. Chosen mode survives restart and does not change current game midway through combat.
- [x] Difficulty-specific best scores remain independent, including existing normal high-score storage preservation (verified in `tests/game-smoke.cjs` in v0.3.1).
- [x] Report shows actual ships/infantry kills, HP lost (fort plus structures, clamped overkill), earned gold (including wave-clear bonus) and outcome for just-completed battle; verified against deterministic model counters, including defeat, new wave and restart boundaries.
- [ ] Report/intel and mode selection do not obscure essential touch controls or break planning timing, pause or progress. Text/visual guidance is actionable and readable.
- [x] Ordinary manual targeting is viable on introductory Easy/Normal waves and Hard conveys increased challenge; no automatic fire fallback introduced.

## Touch / mobile and release integration

- [ ] Tap/drag/rotate/piece cycling/undo work without keyboard; scaled viewport simulation passes and actual browser layout is visually reviewed.
- [ ] Essential controls remain accessible and readable at small landscape phone and tablet sizes, with no inadvertently hidden controls or canvas; touch targets remain sufficiently large.
- [ ] Actual iPhone Safari (model, iOS version, orientation and outcome) recorded: [#1](https://github.com/kgrozis/retro-siege/issues/1).
- [ ] Actual iPad Safari (model, iPadOS version, orientation and outcome) recorded: [#2](https://github.com/kgrozis/retro-siege/issues/2).
- [x] Tests distinguish model/input facade, live browser and physical device; do not infer physical-device evidence from unspecified positive playtest.
- [x] Automated `npm test` and `npm run build` pass; regression covers manual lock, geometry, touch controls, static release and SW.
- [x] Version labels, package/build metadata, release cache and asset paths agree; static/cache tests pass.
- [x] Independent review completed with defects recorded and any P0 fixes retested.
- [x] CI and Pages succeed; live v0.3 loads and representative target/build/upgrade, mortar, default difficulty, and intel controls were verified. Report and difficulty changes passed simulated input; full mobile browser review remains open.
- [x] Only original assets introduced; no secrets or protected existing-game content included.

## Independent QA disposition

| Test environment | Result | Evidence |
|---|---|---|
| Integrated local tests/build | PASS | `npm test`: 28/28 Node tests (23 gameplay model, 5 service-worker), static verification and both touch smoke flows; `npm run build`: pass. |
| Independent model and opening-cadence review | PASS | 30 seeded runs; model isolation checks for targeting, geometry and economy; previously failing same-update loss/report replay now passes. See development status for methods/results. |
| Scaled input simulation | PASS | Two simulated DOM/Canvas pointer flows and static miniature-shape checks; not actual browser layout or physical touch. |
| Live desktop browser | PASS (smoke) | v0.3, intel, fortify, mortar, undo, straight-three placement, manual scout lock and restart; mobile layout review pending. |
| Physical iPhone Safari | Unverified | — |
| Physical iPad Safari | Unverified | — |
| v0.3 live Pages | PASS | [Deployment](https://github.com/kgrozis/retro-siege/actions/runs/52599261063), [CI](https://github.com/kgrozis/retro-siege/actions/runs/52599261111), [game](https://kgrozis.github.io/retro-siege/). |

**Release decision:** Independent local review found no remaining P0 implementation blockers; full integration/build passed; hosted prototype published after CI and live Pages verification. Physical iOS acceptance remains open. The chief of staff records tests and blockers separately from actual deployment and physical-device acceptance.

---

# Historical Release Checklist — v0.2 Land Invasion

**Release status:** v0.2 hosted prototype shipped. Automated, CI, live Pages and desktop smoke passed; physical iOS acceptance pending. The v0.1 hosted prototype and positive product owner playtest were baseline evidence. The product owner later positively playtested the v0.2 release; device details remain unspecified.

Work tracked by [#5 Defensive towers / fleet variety](https://github.com/kgrozis/retro-siege/issues/5), [#7 Land invasion](https://github.com/kgrozis/retro-siege/issues/7), [#10 Touch construction and undo](https://github.com/kgrozis/retro-siege/issues/10), and [#9 Release integration and QA](https://github.com/kgrozis/retro-siege/issues/9).

## Essential gameplay review

- [x] Scout, landing craft, frigate and bombard vessel have distinct readable behavior; waves 1–4 introduce them as specified.
- [x] Wave 2 includes a landing craft that can carry two melee raiders and a ranged archer; each has distinct behavior and a readable visual role.
- [x] Infantry and ships attack valid targets, respect obstruction/pause, cannot act after destruction, and have understandable attack/damage feedback.
- [x] Archer tower costs 40 gold, validates terrain/occupancy/budget, attacks in-range infantry only and provides visible feedback.
- [x] Cannons retain targeting and automatic combat behavior; mixed land/sea targets remain touch-selectable.
- [x] Existing 36-second planning / 48-second battle flow, wave advance, scoring, damage, pause/resume, defeat and restart regressions pass.

## Essential construction review

- [x] Explicit piece control cycles Pair (20g) → Corner (30g) → Single (10g); price stays consistent with actual deduction.
- [x] Pair rotates between horizontal and vertical; corner rotates through four valid orientations; single does not rotate.
- [ ] Preview reflects the complete footprint/orientation and makes valid/invalid outcomes and reasons visible.
- [x] Invalid sea, fortress, off-grid, occupied, insufficient-budget or partially invalid footprint commits do not mutate state, spend gold or create undo entries.
- [x] Undo reverses exactly the latest successful planning build or repair, restores the original affected state and refunds the action's exact cost.
- [x] Undo history resets at the phase boundary; no reversal of historical or combat-damaged structures. Undo/rotation/build buttons are correctly guarded against invalid phase, pause or empty history.
- [x] Touch selection, drag/preview/release and ordinary tap controls work without a keyboard; cost/role cues remain readable.

## Mobile UI / regression

- [ ] All essential controls remain accessible in representative small landscape and tablet dimensions; touch buttons meet 44 CSS px target size where feasible.
- [ ] No control overlap, inaccessible canvas, safe-area collision or accidental scrolling during gameplay.
- [ ] Rotation, pause/resume and interrupted gameplay preserve coherent state.
- [ ] Actual iPhone Safari coverage recorded (model, iOS version, orientation, result): [#1](https://github.com/kgrozis/retro-siege/issues/1).
- [ ] Actual iPad Safari coverage recorded (model, iPadOS version, orientation, result): [#2](https://github.com/kgrozis/retro-siege/issues/2).
- [x] Distinguish test doubles, browser/emulation, actual physical devices and product owner feedback. Do not infer device evidence from unspecified feedback.

## Integration / deployment

- [x] Automated tests and production build pass (`npm test`: 17/17 Node tests, static verification and input smoke; `npm run build`: pass).
- [x] Static version labels, package/build metadata, cache and asset paths agree; five simulated service-worker lifecycle tests passed. Actual browser update / installed PWA remains pending.
- [x] No protected existing-game assets introduced; no sensitive files/secrets included.
- [x] [Main CI](https://github.com/kgrozis/retro-siege/actions/runs/52421074242) and [Pages deployment](https://github.com/kgrozis/retro-siege/actions/runs/52421074289) passed; live HTTPS v0.2 gameplay verified.
- [ ] More extensive offline/PWA tests and device-specific acceptance remain explicitly pending if not available.

## Independent QA disposition

| Test environment | Result | Evidence |
|---|---|---|
| Integrated local tests and build | PASS | 17/17 Node tests (12 gameplay, 5 service-worker); static and scaled touch smoke passed; production build passed. |
| Mixed threat and construction regression | PASS (model and simulated input) | Independent review, 12 seeded comparison runs with both landing and priority-fire counterplay, touch smoke at two scaled canvas sizes |
| Live desktop browser | PASS (smoke) | v0.2 header; rotated corner placement (180→150g), Undo (150→180g), tower placement (180→140g), DEFEND, restart. |
| Representative mobile viewport | Pending real-browser layout review | Two scaled simulated touch flows passed, not physical Safari. |
| Physical iPhone Safari | Unverified | — |
| Physical iPad Safari | Unverified | — |
| v0.2 live Pages | PASS | [Deployment](https://github.com/kgrozis/retro-siege/actions/runs/52421074289) and [live game](https://kgrozis.github.io/retro-siege/). |

**Release decision:** Hosted prototype released following independent local model/input review, CI, Pages deployment, and live desktop smoke. Chief of staff records verified results and distinguishes hosted prototype delivery from full physical-device acceptance. Audio, difficulty settings, battle reports and bosses are deferred and not required for this release.

---

# Historical Release Checklist — v0.1

The chief of staff updates this checklist with links/evidence. Independent QA must review the integrated candidate. Unchecked items are not assumed to have failed; they are unverified or pending.

## Product / gameplay
- [x] Source review: original procedural artwork, map and mechanics; no copied assets, music or levels.
- [x] Automated model and simulated input checks: start, preparation, construction/rotation, combat, damage, wave progression, game over and restart.
- [x] Simulated invalid placements and economy validation pass; visual feedback remains device QA.
- [x] Automated phase/timer, pause/resume and transition checks pass.
- [ ] A beginner can understand the first wave from in-game instructions.

## Touch / iOS
- [ ] Full gameplay possible without a keyboard or mouse.
- [ ] Layout usable at representative small and large landscape phone/tablet viewport sizes.
- [ ] Controls are large, readable and do not overlap device safe areas.
- [ ] Touch preview and commit coordinates match visual placement at different DPRs.
- [ ] No accidental page scroll or browser gesture conflicts during normal game input.
- [ ] Portrait/landscape changes preserve usable state or supply an honest orientation prompt.
- [ ] Background/foreground interruptions and pause/resume preserve a coherent timer and state.
- [ ] Actual iPhone Safari tested (record model, iOS version, date and outcome).
- [ ] Actual iPad Safari tested (record model, iPadOS version, date and outcome).
- [x] No functioning local browser executable: DOM/Canvas facade tests are not browser emulation or device testing.

## Engineering / deployment
- [x] Dependency-free Node.js build completed (npm run build).
- [x] npm test: platform checks, simulated touch smoke test, six model tests pass.
- [ ] Browser console clean of unexpected errors in gameplay.
- [x] [GitHub CI workflow successful](https://github.com/kgrozis/retro-siege/actions/runs/52399508225) for initial game commit (Pages deployment is separate).
- [x] Pages source configured and [deployment succeeded](https://github.com/kgrozis/retro-siege/actions/runs/52399697173).
- [x] [Live HTTPS game](https://kgrozis.github.io/retro-siege/) loaded with working visual battlefield, controls, wall placement, combat, ship selection and restart.
- [ ] PWA install or offline support claims made only after tests; no stale build after update.
- [ ] Version display/changelog consistent and no sensitive files or secrets included.

## Independent QA disposition

| Test environment | Result | Evidence |
|---|---|---|
| Local automated | PASS | npm test (static verification, simulated touch smoke test and 6 model tests); npm run build PASS |
| Live desktop browser | PASS (smoke) | Verified initial layout, start, wall placement and gold, combat, ship targeting and restart. Mobile rendering, offline and service-worker behavior remain unverified. |
| Physical iPhone | Pending | — |
| Physical iPad | Pending | — |
| Live Pages deployment | PASS | [Successful GitHub Actions run](https://github.com/kgrozis/retro-siege/actions/runs/52399697173) and [live game](https://kgrozis.github.io/retro-siege/) |

**Release decision:** Hosted prototype passes automated checks and browser smoke test. Full v0.1 acceptance remains pending actual iOS Safari and PWA verification. QA reports blockers with reproduction steps, severity and owner. The chief of staff distinguishes prototype delivery from a fully accepted v0.1 release.
