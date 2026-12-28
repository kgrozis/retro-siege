# Release Checklist — v0.1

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
