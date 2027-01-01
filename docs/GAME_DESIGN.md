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

## v0.3 Art of Defense — historical design contract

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

The on-screen piece selector, orientation/rotation control and undo remain touch-first; canvas preview should agree with the explicit selected shape before any commit. The agreed UI contract updates the `#piece` label, cost, `data-shape` and `data-rotation` with a matching miniature 3×3 footprint; a persistent `#target` combat-only status shows selected target/health or prompts a new tap. Gameplay and platform agents are implementing the same contract; integration evidence remains pending. No keyboard is required. Preserve cannon, tower and repair prices from v0.2 unless separately approved.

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

## v0.4 Total Siege — current design contract

The owner-approved v0.4 release emphasizes several enemies active together, coordinated amphibious pressure and clear counterplay. Retain manual targeting: cannons, mortars and towers fire on only the locked eligible enemy; no automatic acquisition or switching. Traps remain passive contact hazards. A new target tap is required after defeat or landing; explicit retargeting becomes meaningful when several threats coexist.

### Coordinated waves and specialist squads

- Naval formations arrive in small concurrent groups across distinct lanes: wave 1 uses singleton scouts, wave 2 begins grouped attacks, wave 3 onward uses groups of up to three ships. Landing craft deploy infantry at legal, different beach sectors rather than converging on a single spawn. Threat/landing indicators and fleet intel communicate the attack before the player commits.
- In addition to raiders and archers, use these original fictional role types:
  - **Sapper:** specialist against fortifications; readable abstract warning/wind-up followed by a stylized area wall-damage event. Fortified defenses and closed gates have meaningful resistance.
  - **Heavy infantry:** high-HP armored frontline troop absorbing punishment and threatening barriers.
  - **Crossbowman:** longer-range slower ranged opponent with a distinct silhouette and attack cue.
  - **Commander:** squad leader whose nearby infantry receive understandable tactical buffs/coordination. Defeating leaders removes the associated buff, not an arbitrary hidden difficulty spike.
- Squad members move/engage with coordinated objectives, preserve valid terrain/phase/paused behavior and use understandable formations. Enemy-specific attack timing, target roles and all kill/report counts remain deterministic when seeded.

### Fortification response

Gates remain single-cell buildable defenses. Closed gates block enemies and shots; open gates permit enemy movement/shots while continuing to occupy their construction cell. An explicit **Toggle gate** tool is free (0g), applicable only to existing gates in planning, preserving exact prior state in undo. Gate HP and current damage are unaffected by opening/closing. Fortified walls resist the specialized abstract attack better than ordinary walls; armor and resistance calculations remain legible and deterministic.

### Original map selection

| Map ID | Label | Intended terrain |
|---|---|---|
| `harbor` | Harbor Watch | Original harbor coastline / familiar baseline |
| `cape` | Cinder Cape | Exposed headland with different landing sectors |
| `inlet` | Moonbreak Inlet | Recessed bay and distinct approach lanes |

Map choice is available before starting and preserved across restart. Local best scores are isolated by map and difficulty; Harbor Watch/Normal preserves the original score key. All maps use an original shared game grid; use the selected shoreline and legal beach definitions for building and amphibious movement, while the fortress and starting structures remain in legal land. Different terrain should be meaningful for defense without requiring a keyboard or precise tiny-cell tapping.

### Standalone boss and presentation

An original **Dreadwake** flagship encounter occurs at wave 6 and repeats every sixth wave. Boss arrival, threat/health and attack cues are distinguishable; deliberate targeting and splash/defensive choices provide counterplay. Report boss defeat once, or a retreat if the flagship survives the timed battle. Reports also include landings. This is a standalone escalating-wave encounter, not a multi-map campaign with persistent chapter progression; full campaign mode moves to v0.5.

Visually overhaul original procedural coastal landscapes, buildings, vessels, squads and effects with 16-bit-inspired pixel silhouettes and stronger silhouettes/contrast, not copied existing-game art. Use readable threat icons/text and stylized hit/splash/landing/wind-up cues; avoid relying only on color or sound. Optional original procedural non-music sound effects may emphasize action, with user gesture initialization, sound toggle and mute persistence where implemented. Sound is never required to understand the game.

### Version and mobile continuity

Detect available release updates and recover stale cached clients into the correct hosted release without mixing shell/assets or unexpectedly losing ongoing battles. The generated `play.html` is an identical fresh-entry shell that bypasses a legacy v0.2/v0.3 worker's root-page cache; direct users there if an old root page remains pinned. The current/new worker uses network-first verified play navigation with offline cached fallback, while root/index remains pinned to coherent cached release. Register/check updates at launch, focus and visibility changes. A waiting worker prompts activation; ask before replacing an in-progress session (READY/GAME OVER are safe), reload only the initiating tab on controller change, and notify other tabs to reopen rather than discarding their ongoing battles. Cannot retroactively add update checks to an old cached v0.3 root shell. Version recovery failures/offline retain a coherent last-known playable release where possible. Actual physical iPhone/iPad Safari update and installed-PWA lifecycle coverage are separate acceptance tasks. The UI remains landscape-first, touch-completable: intro-only `#map` selector near difficulty; free planning `#toggleGate`; combat-only `#threat` indicator; construction info, intel/report and user-gesture `#sound` control with pressed/mute state; update banner and explicit safe activation control.

The locally verified model includes weighted inland route selection, group-lane separation, squads of raiders/archers in wave 2, shield guards from wave 3, sappers/crossbows from wave 4, commanders from wave 5, and boss from wave 6. Closed gates and fortified walls mitigate specialized fictional wall damage; commander buffs end when the leader is no longer in range/alive. See the independent QA record for balance, lane coverage, and report evidence. Audio is opt-in per page session; it is not music and sound playback on physical iOS is unverified. Full campaign progression, allied movement and extensive economy systems are deferred.

## v0.5.0 Conquest Campaign (shipped historical)

Separate Classic Arcade (v0.4 endless waves, unrestricted building, manual aim) from finite Conquest Campaign. Campaign contains 12 original battlefields organized into four fictional kingdoms; each location lists mission objective, threat and unlock status before launch. The player intentionally enters a mission with an acquired skill loadout; success/failure stops combat and records a report. Successful completion grants up to three stars, tracks best rating and unlocks the next eligible mission. Boss encounters use the shared original flagship telegraph/combat family with distinct names, maps and fleet composition; defeatable via deliberate targeting. Replay is allowed and cannot duplicate already earned points. Every mission remains learnable with multiple shared-tree routes, including the option to respec.

A versioned local save stores campaign best stars, unlocks/skill nodes and point accounting; restore on reload, handle malformed or unavailable storage safely, and keep Arcade records separate. Campaign selection, objectives, lock/cap feedback, result and skill purchase/respec are touch-first; do not require keyboard. No claim of cloud sync. An unfinished battle must not generate completion or star rewards even if the tab reloads. **Historical v0.5.0 implementation contract (published):** 12 finite missions, one or two waves each, increasing from wave 1 to late wave 6. Three existing original maps plus nine new distinct maps. Four kingdoms, each with its own final named flagship: Shoreguard — Ironwake; Tidebound Isles — Tempest Crown; Ember Coast — Ember Leviathan; Northcrown — Crownbreaker. Normal recurring Arcade bosses are suppressed during Campaign; the applicable flagship is scheduled on a kingdom-ending mission's final wave. Campaign starting gold scales modestly by mission: 180 + 15 × (starting wave − 1) + 15 for a flagship mission, ranging from 180 to 255; Classic Arcade retains 180. Ordinary mission success requires surviving the scheduled waves; flagship mission success additionally requires sinking the boss. A success earns one star, the documented secondary objective earns a second, and satisfying that objective while retaining at least 75 fort HP earns a third. Failure earns zero; best-star improvements alone grant points.

Mission map is forced; selected difficulty retained. Per-difficulty versioned local profiles (`retro-siege.campaign.v1.easy`, `.normal`, `.hard`) contain sequential best stars and acquired skill IDs; point balance is derived rather than independently trusted. Complete previous mission to unlock the next. Campaign hub is the War Table with Missions and Skill Tree tabs; campaign navigation only at mission boundaries, explicit abandon/restart, failed mission does not alter save. In-progress battles are not saved or resumed; after reload select Campaign and the same difficulty to return to stored progression. Saves are local to the browser/device, not cloud-synced. Only one active campaign tab per difficulty is recommended: simultaneous editing of a local profile is not synchronized and may overwrite newer progress.

The skill tier costs are 1/3/5 per weapon capacity branch and 1/2/3/4 Engineering. A perfect 36-star campaign supplies 36 points toward 37 total cost, making choice/respec intentional. Basic gates (85 HP) and open/close tool are always available; Engineering tier 3 boosts new gates to 115 HP. Engineering's final tier adds 10 HP to ordinary repairs without changing price. Local integrated tests verify cap/undo, reward and profile rules, and independently seeded progression demonstrates multiple viable paths with documented Hard variation.

Tracked by [#36 — kingdom/map content](https://github.com/kgrozis/retro-siege/issues/36), [#37 — missions/bosses/stars](https://github.com/kgrozis/retro-siege/issues/37) and [#38 — campaign map/save](https://github.com/kgrozis/retro-siege/issues/38).

## v0.5 Campaign skill trees (shipped historical)

**Intent:** campaign progression unlocks new construction options and expands arsenal capacity, not automatic wins. Earn one skill point per new/improved mission star (up to three per mission; repeated identical ratings provide no extra points). Spend points between missions via a touch-first tree. Use stable node IDs, prerequisites, tier/cost/effect and versioned local campaign save; confirmed respec refunds spent points in planning only, without altering an active mission. Mission rating, unspent/spent totals and unlock state survive reload. Classic Arcade retains v0.4 rules (two starting cannons but no per-type construction cap), without required skill points or retroactive restrictions.

| Shared branch | Starter | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|---|
| Gunnery | 2 cannons | 3 cannons | 4 cannons | 6 cannons |
| Siegeworks | Mortar locked | 1 mortar unlocked | 2 mortars | 3 mortars |
| Coastal Watch | 1 archer tower | 2 towers | 3 towers | 5 towers |
| Engineering | Basic walls, gate | Fortified walls | Spike traps | Reinforced gate or repair improvement |

Proposed caps are simultaneous live deployed structures, not lifetime placements or free objects. Gold/material costs still apply; the two starter cannons count. Destroying a structure frees a slot, repair doesn't create another, Undo restores exact state/economy; blocked/invalid placement mutates nothing. Display used/capacity and actionable required skill unlock; no automatic purchasing or aiming. Tune costs, prerequisites, initial mission resources, tower availability and rewards to avoid mandatory single-path builds, especially early infantry encounters. Optional reload/range perks only after capacity balance.

Tracked by [#25 — progression](https://github.com/kgrozis/retro-siege/issues/25), [#24 — arsenal caps](https://github.com/kgrozis/retro-siege/issues/24), [#26 — touch tree](https://github.com/kgrozis/retro-siege/issues/26), [#28 — balance and regression](https://github.com/kgrozis/retro-siege/issues/28). V0.6 extends Engineering and Logistics ([#27 — tech expansion](https://github.com/kgrozis/retro-siege/issues/27)); v1.1 adds commander-specific XP/perks ([#29 — commander trees](https://github.com/kgrozis/retro-siege/issues/29)). Shared campaign points, construction resources and commander XP are separate.

## v0.5.2 Fire Control + Arsenal Mastery (in development)

Supersedes historical weapon eligibility and automatic/manual behavior. Both Classic Arcade and Campaign share this combat loop; arcade retains unrestricted construction without campaign skills. Campaign respects the purchased loadout and live deployed caps.

- **Cannons:** A deliberate hostile tap selects a target for all compatible in-range standard/heavy cannons. A lock may remain out of range but directed weapons cannot independently acquire or switch targets. Each cannon computes its range independently. Heavy cannon uses one existing cannon slot, distinct greater reach/strength and cost/slower reload; upgrade path and preview use actual effective stats.
- **Mortars:** First tap sets lock, subsequent distinct tap on the same live ship orders exactly one ready mortar in range. Choose deterministically from eligible mortars; no queue, no cooling/out-of-range, blank, invalid/drag-cancel or first/switch tap firing. Ship-only direct and splash effects; no automatic mortar or ground bombardment. An explicit repeat tap requires no rapid double-tap timing. Launched projectiles do not retarget.
- **Archer towers:** Only archer towers automatically acquire eligible living hostile infantry in their own range. Their independent archers spread targets where practical, respect cooldown/phase/pause, no ship/friendly targeting. Range/reload and crew-count upgrades do not create extra tower slots. Critical threat/weapon cues readable without sound.
- **Progression:** Preserve all valid v0.5.0 stars, locked/unlocked mission history, skill IDs, per-difficulty local profiles and Arcade records; migration idempotent without forced respec or duplicate rewards. Extend the Gunnery and Coastal Watch branches with new weapon/perk choices, tune prices/point economy and validate independently. Respec remains confirmed between missions. Exact contract reconciled after implementation.
- **Presentation/input:** visible range preview, manual cannon compatibility, mortar readiness/blocked reason and auto-archery status, heavy sprite/crew indicators, no accidental dual pointer/click order. Preserve touch-first layout and previous safe release recovery.

## v0.8 Pirates as independent third faction (planned)

Original pirates are hostile to both player and invading coalition, not controllable allies. Following v0.7 friendly fleet/order and graphic foundation, introduce faction/hostility rules, deterministic opportunistic targets, withdrawal and faction-aware ship/ground attack ownership. Pirate-caused invader losses never award player gold, kill or star credit; required boss and early tutorial missions protected from random interference. Distinct silhouettes/flags/text and faction-specific intel/report. Proposed optional seeded events and dedicated three-way missions, no backend dependency. Tracked by [#47 — Independent pirate faction/hostility](https://github.com/kgrozis/retro-siege/issues/47) and [#48 — Pirate raids and campaign balance](https://github.com/kgrozis/retro-siege/issues/48). Future commander specializations shift to v1.1 and challenge modes to v1.2.

## v0.6 Moats, drawbridges and crossing specialists (planned)

**Intent:** an optional ground defense layer whose access is controlled by the player, with distinct counterplay. Engineering unlocks moat pieces and then drawbridges. Build original straight/corner footprints on valid inland cells, checking structure/fort/shore overlap and access; costs, sizes and limits must be balanced in the Living Fortress resource economy. Normal land units cannot cross moat water. Legal ranged attacks remain independent of land movement. Warn if no sortie path exists and prevent invalid deployment, rather than forcing one fortress layout.

- **Drawbridge:** a player-operated crossing on valid land-to-land moat access. Raised blocks ordinary land movement; lowered permits friendly and hostile crossing. Friendly barracks troops can be ordered to rally outside, sortie or return. Prevent raising/closing on an occupied tile, handle damage/state changes and replan routes; never teleport across blocked tiles. Show state and consequences with touch-legible controls; combat toggles require balance/phase guard. Undo construction exactly.
- **Bridge crew:** enemy specialist with visible abstract wind-up before a temporary legal moat crossing becomes available. Defeat interrupts incomplete progress; crossing expiration/destruction triggers replanning. Ordinary troops can use the temporary crossing only while it is active.
- **Amphibious scout:** lightweight specialist capable of limited narrow-moat traversal at movement penalty, without granting ordinary troops that ability. Shield guards can protect specialists; commanders may coordinate. Do not let regular troops ignore moats or get permanently stuck. Drawbridges left lowered create a deliberate tactical vulnerability.
- **QA:** model/render/placement/route consistency, map geometry, resource/undo/save rules, friendly sortie/return, raised/lowered occupancy, legal crossings, interruption/counterplay, AI bounded progress, manual targeting and multiple viable layouts across difficulty. Original graphics; no physical-device claim until verified.

Tracked by [#30 — moat terrain and skill unlock](https://github.com/kgrozis/retro-siege/issues/30), [#31 — drawbridge/ally orders](https://github.com/kgrozis/retro-siege/issues/31) and [#32 — enemy crossing specialists](https://github.com/kgrozis/retro-siege/issues/32). This belongs to v0.6 alongside barracks, friendly movement and resources, not v0.5's progression foundation. No moat or friendly troop movement has been implemented yet.

## v0.7 Naval Warfare graphics upgrade (planned)

**Intent:** visibly raise production quality alongside player-controlled ships and naval missions while preserving quick, readable arcade play. The visual target is original 32-bit-inspired pixel art, not exact emulation or reproduction of a commercial game. Major upgrade moved forward from v0.9; Arcade Deluxe retains cinematic, ambient, weather/day-night and audio polish.

- **Terrain/fortress:** varied original biome/tile art, coast and water depth, vegetation, roads, rock formations, docks, intricate masonry, towers, siege defenses, moats and drawbridges; layered lighting/shadows, visible damage progression and true build legality. Do not change collision/grid merely for decoration.
- **Sprites and motion:** recognizable silhouettes and player/enemy markings, hull details, turning, sail/wake motion, recoil and sinking; troop walk/attack and role-specific action cues, readable siege/boss/damage telegraphs, distinct friendly orders and bridge states. Keep manual target lock and touch hit regions tied to the model rather than animation.
- **Effects and performance:** capped smoke, projectiles, impacts, sparks and debris; use cached static art and reusable sprites; reduced-effects option and non-color critical cues. Aim for smooth 60 fps on modern devices and stable 30 fps where feasible, measure rather than promise. Compare representative before/after screenshots, frame timings, load/asset budgets and versioned cache performance. Actual device acceptance separate from simulation and browser smoke.

Tracked by [#34 — terrain and fortress art](https://github.com/kgrozis/retro-siege/issues/34), [#35 — ship and troop animation](https://github.com/kgrozis/retro-siege/issues/35), and [#33 — mobile graphics QA](https://github.com/kgrozis/retro-siege/issues/33). Dependencies: completed v0.5 maps, v0.6 fortress/troop and moat systems, and v0.7 naval gameplay. No implementation in v0.4.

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
