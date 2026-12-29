# Retro Siege — Game Design

## Experience

Overhead coastal arcade action with original pixel-inspired art, a strong readable silhouette, and short rounds suited to iPhone and iPad. The player commands a storm-battered coastal outpost facing a hostile fleet. The design draws on broad genre conventions such as construction, artillery and wave defense while introducing its own rules, settings, layouts and progression.

## Loop

1. **Prepare:** Spend a timed window and a limited construction budget on protective barriers and artillery. Preview placements before committing.
2. **Assault:** Enemy ships approach the coastline, firing at structures and threatening the outpost. Tap targets to attack. Protect the keep; damaged barriers make the next preparation urgent.
3. **Regroup:** Score the wave, replenish construction allowance, recover and repair as allowed, then confront a tougher fleet. Escalation is designed to keep sessions replayable.
4. **Outcome:** When the protected outpost is lost, show the final score and wave reached, and make restart easy. Optional campaign victories and persistent upgrades arrive in later milestones.

## v0.1 scope and acceptance

- One original map with a clear land/sea boundary and fortress objective.
- Meaningful time limit in preparation/assault, prominently displayed.
- Construction and combat both use touch-completable inputs. A rotate button is preferred to double-tap-only behavior; drag-and-drop should have tap alternatives where possible.
- Wall sections occupy valid land; cannons cannot occupy forbidden cells. Invalid placement is non-destructive and explained visually.
- Cannon attack damage and enemy attack damage resolve once per intended action; destruction is reflected in the world state.
- Enemy ships progressively approach, attack, and take damage; distinct collision and targeting feedback.
- The player can start, play at least one preparation and assault, lose or advance, and restart without a page refresh.
- First-time players receive short actionable instructions at the relevant phase.
- No mandatory account login, external game service, keyboard, mouse, or sound.

## v0.2 essentials — Land Invasion

The initial prototype already supports simple naval attackers and landings. This milestone expands them into distinct tactical threats and makes building choices more deliberate. The short prepare/assault/rebuild loop remains unchanged.

### Fleet and land forces

- Fleet variety is meaningful, not only cosmetic. Distinct classes expose different combinations of durability, speed, engagement behavior, firepower and landing capability.
- Landing craft become a tactical priority because they introduce multiple infantry roles. Different infantry silhouettes/behavior should make their threat clear even on a phone, with at least one role focused on breaching defenses and another distinct threat.
- Ships and landed units cannot attack after destruction. All enemies respect pause, wave transitions and valid targeting.
- Cannons remain the primary anti-ship artillery; the new archer tower is a dedicated land-defense option. Its role, placement price, range and attack feedback must be legible and should create a useful alternative to buying another cannon.
- Touch target selection and automatic defense behavior remain consistent across a mixed land and sea assault.

### Construction controls

- Wall building offers selectable piece geometry and explicit rotation. The footprint preview reflects the current piece/orientation, including all affected cells.
- Place only on in-map legal inland plots. Sea, blocked fortress cells, overlap, invalid footprints and insufficient gold are rejected atomically, with no gold lost or partial build left behind.
- Preview distinguishes invalid from valid placement with more than color alone where practical.
- Undo reverses the last eligible construction action of the current planning phase and accurately restores its budget. It cannot remove historical structures or revert combat damage. Undo and construction controls are disabled outside their valid phase or while paused.
- Tool selection, prices, rotation and undo are accessible without a keyboard. Reuse concise in-context instructions rather than adding a lengthy tutorial to this milestone.

### Scope limits

Release essentials were the fleet/infantry variety, archer defense and construction tools above. Audio/music, difficulty settings, battle reports, boss encounters, advanced economy, and campaign progression were deferred.

### v0.2 implementation contract (historical)

| Threat | First wave | Intended tactical identity |
|---|---:|---|
| Scout | 1 | Light naval raider |
| Landing craft | 2 (guaranteed) | Fast, armored transport arrives close behind its escort; carries two close-range melee raiders and one ranged archer |
| Frigate | 3 | Targets defensive guns |
| Bombard vessel | 4 | Long-range area damage |
| Raider | 2 | Close-range melee; attacks obstructing defenses |
| Archer | 2 | Ranged infantry; stops at attack range to fire |

Enemy projectiles are obstructed by defensive structures. New archer towers automatically engage only in-range infantry. Cannons retain v0.1 touch-focused and automatic targeting behavior. Timers remain 36 seconds to prepare and 48 seconds to defend.

| Control | Behavior and cost |
|---|---|
| Wall / Piece | Cycle Pair (20 gold, horizontal/vertical), Corner (30 gold, four orientations), Single (10 gold, no rotation) |
| Rotate | Change current wall orientation; disabled for single pieces |
| Cannon | 55 gold |
| Archer tower | 40 gold; automatic in-range land defense |
| Repair | 10 gold per structure repair, 20 for fortress repair |
| Undo | Reverse the most recent successful planning placement or repair and restore that action's exact cost and state; reset history at phase boundary |

Preview shows the complete footprint: valid gold/teal, invalid red with reason and price. Touch drag/release supports deliberate placement. Validation and undo must stay atomic. Control IDs agreed between gameplay and platform: `wall`, `piece`, `rotate`, `cannon`, `tower`, `repair`, `undo`; existing ready/pause/restart retained. The v0.2 core was integrated and deployed; the contract below supersedes its automatic firing behavior in v0.3.

## v0.3 Art of Defense — current design contract

### Manual combat targeting

- The battlefield begins combat with no selected enemy. A deliberate tap on a valid enemy establishes the single shared target lock.
- Eligible in-range defenses fire on the selected enemy, subject to their reload time. Cannons and mortars can engage the selected eligible land or sea enemy within range; archer towers may engage only a selected infantry enemy within range. Mortar splash is a deliberate consequence of an explicit shot, not automatic target selection. Spike traps are passive contact-triggered defenses, not auto-targeting weapons.
- A selected ship does not let a tower independently choose a nearby infantry target. A target outside a weapon's range does not cause that weapon to seek another target.
- A blank tap clears selection. Once the target is defeated, beaches/disappears, or the phase changes, clear selection and wait for a new explicit enemy tap. An out-of-range target remains selected until a deliberate new tap or lock invalidation. No default, nearest-enemy, automatic selection or auto-switch is allowed. A player may deliberately switch to another enemy by tapping it. Already-fired projectiles never retarget.
- Display a readable selection ring/label and contextual instructions when no target is locked. Explain that a new target must be selected after a kill and that towers engage land units only.
- Preserve pause/restart and mixed-threat combat. Adjust only what is necessary to keep early waves playable with reasonable manual reactions, rather than restoring automated fire or redesigning the entire difficulty system.

### Expanded original construction geometry

Wall pieces are free-choice original geometric footprints. Each occupied cell costs 10 gold. Retain the three v0.2 pieces and add five shapes, with explicit rotation and an on-screen piece name/price.

| Piece (cycle order) | Model ID | Cells | Cost | Distinct orientations |
|---|---|---:|---:|---:|
| Pair | `pair` | 2 | 20g | 2 |
| Corner | `corner` | 3 | 30g | 4 |
| Single | `single` | 1 | 10g | 1 |
| Straight three | `straight3` | 3 | 30g | 2 |
| Square | `square` | 4 | 40g | 1 |
| T-junction | `junction` | 4 | 40g | 4 |
| Stagger | `stagger` | 4 | 40g | 2 |
| Cross | `cross` | 5 | 50g | 1 |

Preview reflects every occupied cell at the actual current orientation, highlights legal and rejected placement, and includes exact price and rejection reason. Rotation uses normalized clockwise footprints and disables the rotate action on single/square/cross; other pieces cycle only through their distinct orientations. Legal placement stays entirely within inland buildable cells, outside the fortress footprint and occupied structures; invalid placement remains non-destructive. Undo reverses last current-phase placement or repair precisely, including gold, and does not undo combat damage or prior-wave structures.

The on-screen piece selector, orientation/rotation control and undo remain touch-first; canvas preview should agree with the explicit selected shape before any commit. The agreed UI contract updates the `#piece` label, cost, `data-shape` and `data-rotation` with a matching miniature 3×3 footprint; a persistent `#target` combat-only status shows selected target/health or prompts a new tap. Implemented and verified in v0.3 automated and live desktop smoke checks; physical iOS acceptance remains open. No keyboard is required. Preserve cannon, tower and repair prices from v0.2 unless separately approved.

### Fortified defenses and specialized weapons

| Defense | Agreed gameplay intent |
|---|---|
| Fortified wall upgrade | 15g; upgrade existing regular wall to 80 maximum HP while preserving its prior missing HP, rather than granting a free repair. Transactional undo restores original wall state and gold. |
| Gate | 25g closed sturdy single-cell 85 HP barricade; blocks threats. There is no open/close toggle or allied pathfinding in the current design. |
| Mortar | 75g manually directed splash-damage weapon; range 930 world units, roughly 3-second reload and 36 direct damage. Nearby live hostiles within 58 units take 45% splash, with no friendly damage or splash from a projectile whose original target already disappeared. No automatic retarget. |
| Spike trap | 20g single-use nonblocking infantry hazard; 50 damage on contact within roughly 20 world units and reward if lethal. Triggered by hostile infantry contact only, not by automatic weapon target selection. |

All additions share existing placement validation, contextual cost/role cues and phase/undo rules. Fortified wall, gate, mortar and trap have visually distinct procedural silhouettes and effects. Rejected placements/upgrades leave the economy and state unchanged. Passive traps are intentional exceptions to intentional-tap weapon firing, not free-firing artillery.

### Wave intelligence, difficulty and battle reports

- During planning, show the exact upcoming fleet composition/counts. The intel respects the actual spawn queue, so the player can prioritize defenses knowingly.
- At the intro select Easy, Normal or Hard. Normal uses the baseline enemy statistics; Easy uses 82% enemy HP / 72% enemy damage and Hard 120% HP / 122% damage. Timers stay unchanged, difficulty persists through restart, and scores are difficulty-specific (normal retains its existing storage key).
- After each battle, present actual ships and infantry defeated, HP lost (fort and structures, clamped to actual HP lost rather than overkill), gold earned (including clear bonus), and outcome. Reports describe the resolved encounter and appear in next build or lost state, not forecast data. Reports should not corrupt next-wave planning or undo accounting; losing still presents final battle information.
- Keep clear original combat effects (projectiles, damage, splash, trap activation) and usable mobile touch controls. The agreed UI contract uses `#upgrade`, `#gate`, `#mortar`, `#trap` tool buttons with prices; intro-only `#difficulty` select; collapsible phase-appropriate `#intelPanel` / `#reportPanel` with text in `#intel` / `#report`. Side deck scrolls on narrow/short landscape, essential battle action stays easy to reach, and touch targets are at least 44px where feasible.

**Scope boundary:** Manual combat, wall variety, new defensive options, difficulty/intel/reports and original visual/mobile feedback are full v0.3 essentials. Deeper resources, openable gates, allied movement, audio, campaign and boss systems remain later work.

## Longer-term design

| System | Direction |
|---|---|
| Walls | Material tradeoffs, breach pressure, gates and repair choices |
| Artillery | Distinct fire arcs, range, reload behavior and tactical targets |
| Enemies | Original factions, landing forces, fast raiders, heavily armored ships and commanders |
| Campaign | A chain of original coastal maps with evolving threats and upgrades |
| Progression | Rewards that unlock options, not automatic wins; local save first |
| Presentation | Readable, stylized animation, original sound design and cinematic transitions |
| Modes | Campaign, survival and sandbox; multiplayer only after separate design and infrastructure review |

## Mobile interaction

Use large explicit build/rotate/start/pause buttons; touch target size should be at least 44 CSS px where possible. Tap a legal plot to place, or use an optional drag gesture with preview. In combat, tap a target; continuous fire or control buttons may be added if they remain readable and comfortable. Treat pinch zoom and two-finger panning as optional enhancements rather than core controls. Prevent accidental scrolling only in the active game region and preserve accessible navigation elsewhere.

## Art direction

Original coastal cliffs, sea textures, stonework and vessel silhouettes. A restrained palette makes friendly, hostile, damaged, valid and invalid targets unmistakable. Critical cues must not rely solely on color. All art and sound assets are original, user-supplied with permission, or appropriately licensed.
