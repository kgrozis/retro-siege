# Release Checklist — v0.2 Land Invasion

**Release status:** v0.2 hosted prototype shipped. Automated, CI, live Pages and desktop smoke passed; physical iOS acceptance pending. The v0.1 hosted prototype and positive product owner playtest are established baseline evidence, not substitutes for v0.2 regression or physical Safari acceptance.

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
