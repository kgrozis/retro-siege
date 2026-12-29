# Release Checklist — v0.3 Art of Defense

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
- [x] Difficulty-specific best scores remain independent, including existing normal high-score storage preservation (verified in `tests/game-smoke.cjs`).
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
