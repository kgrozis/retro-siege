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
