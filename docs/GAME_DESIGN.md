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

Release essentials are the fleet/infantry variety, archer defense and construction tools above. Audio/music, difficulty settings, battle reports, boss encounters, advanced economy, and campaign progression are deferred. ### Agreed implementation contract (pending integration verification)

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

Preview shows the complete footprint: valid gold/teal, invalid red with reason and price. Touch drag/release supports deliberate placement. Validation and undo must stay atomic. Control IDs agreed between gameplay and platform: `wall`, `piece`, `rotate`, `cannon`, `tower`, `repair`, `undo`; existing ready/pause/restart retained. All UI contracts are design intent until tested against integrated code.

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
