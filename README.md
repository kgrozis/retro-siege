# Retro Siege

**Build your coastal stronghold. Hold the tide. Rebuild for the next assault.**

Retro Siege is an original, touch-first arcade strategy game for iPhone and iPad. Command a coastal fortress through timed preparations and incoming naval raids, then survive increasingly dangerous waves. The initial release targets iOS Safari and GitHub Pages; desktop pointer play is a secondary convenience.

## Getting started on macOS

The initial prototype uses dependency-free JavaScript and HTML Canvas. A Phaser/TypeScript/Vite migration can be evaluated after the core loop is proven; mobile gameplay is the priority. Use Node.js 22 or newer (no npm install is needed).

If needed, install Node.js with Homebrew:

```sh
brew install node
```

From the directory containing the project:

```sh
cd retro-siege
npm start
```

Open `http://localhost:4173` on your Mac. To test on an iPhone or iPad connected to the same trusted Wi-Fi network, use your Mac's LAN address:

```sh
ipconfig getifaddr en0
```

On the iOS device, open `http://YOUR_MAC_IP:4173` in Safari. The development server listens on all network interfaces, so use it on a trusted local network only; firewall and network settings may require adjustment. Local HTTP preview does not establish installability or offline support.

Validate the project and build the static deployment artifact:

```sh
npm test
npm run build
```

### Connect the GitHub repository

The public GitHub repository [kgrozis/retro-siege](https://github.com/kgrozis/retro-siege) contains the playable prototype and its development roadmap. [Play v0.5.0 (fresh entry)](https://kgrozis.github.io/retro-siege/play.html). CI and GitHub Pages deployment passed, and a live desktop browser smoke test verified the core controls. Public visibility exposes the source code. Private repositories require an eligible GitHub plan/organization to publish GitHub Pages.

If GitHub CLI is not installed:

```sh
brew install gh
gh auth login
```

If a GitHub repository named `retro-siege` does not already exist, choose **one** of these commands inside the local project directory (ensure all desired files are committed first):

```sh
# Private source repository — verify Pages plan eligibility
gh repo create retro-siege --private --source=. --remote=origin --push
```

```sh
# Public source repository — only if the product owner approves
gh repo create retro-siege --public --source=. --remote=origin --push
```

To work on the existing remote, prefer cloning the repository. If you already have independent local work, connect and reconcile the histories rather than overwriting the remote. Replace YOUR_GITHUB_USER with your account name if needed:

```sh
git remote add origin https://github.com/YOUR_GITHUB_USER/retro-siege.git
git branch -M main
git fetch origin
git merge origin/main --allow-unrelated-histories
# Resolve any README conflict, stage the resolution and commit before pushing.
git push -u origin main
```

On GitHub, open the repository and choose **Settings → Pages → Build and deployment → Source → GitHub Actions**. The included Pages workflow builds the static game on main. If necessary, open **Actions → Deploy Retro Siege → Run workflow**. Once the deployment succeeds, use the actual URL shown in the Pages settings or workflow environment. A standard project URL takes the form `https://YOUR_GITHUB_USER.github.io/retro-siege/` (example pattern, not a verified live link).

### Play from the iPhone or iPad home screen

After a successful HTTPS deployment, open the verified Pages URL in Safari, rotate into landscape, use Share → Add to Home Screen (which may appear under More), and launch from the new icon. Verify that updates and offline behavior work before treating the game as fully installable/offline-capable; no App Store installation is required to play the hosted game.

## Design priorities

- Landscape-first, responsive and usable with touch; no keyboard required.
- Rapid fortification, then direct artillery combat and enemy landings.
- Original coastal maps, visual identity, rules, progression and game assets.
- Clear phase timers, construction feedback, damage and readable pixel-inspired graphics.
- Pausing and foreground/background handling so mobile interruptions do not punish players unfairly.
- Static hosting: single-player first, with online multiplayer considered separately later.

## Development hub

- [Roadmap](docs/ROADMAP.md): milestones v0.1 through v1.3+
- [Prioritized issue backlog](docs/BACKLOG.md): work items with links to GitHub issues
- [Game design](docs/GAME_DESIGN.md): core loop and original mechanics
- [Architecture](docs/ARCHITECTURE.md): mobile and deployment requirements
- [Development status](docs/DEVELOPMENT_STATUS.md): owner assignments, evidence and blockers
- [Release checklist](docs/RELEASE_CHECKLIST.md): acceptance criteria and independent QA
- [Agent instructions](AGENTS.md): engineering workflow and team responsibilities
- [Changelog](CHANGELOG.md): release history

**Status:** v0.5.0 Conquest Campaign is live on [GitHub Pages](https://kgrozis.github.io/retro-siege/play.html) ([PR #39](https://github.com/kgrozis/retro-siege/pull/39), [CI passed](https://github.com/kgrozis/retro-siege/actions/runs/53015479890), [Pages passed](https://github.com/kgrozis/retro-siege/actions/runs/53015479951)). Twelve battlefields, four kingdoms, finite missions, flagship bosses, star-earned skill progression and Classic Arcade passed 58 automated tests, independent balance and representative live desktop smoke. The v0.5.2 Fire Control + Arsenal Mastery refinement consolidates proposed v0.5.1 and v0.5.2 scope and has passed local implementation, QA and build, not yet deployed. If an older cached page loads, use the [fresh play URL](https://kgrozis.github.io/retro-siege/play.html). Physical iPhone/iPad Safari and installed-PWA acceptance remain unverified. See [development status](docs/DEVELOPMENT_STATUS.md) and [release checklist](docs/RELEASE_CHECKLIST.md).

## Development roadmap

Owner-approved milestone sequence; future feature/content targets are plans, not release dates or already-available features.

| Version | Milestone | Scope |
|---|---|---|
| 0.1–0.3 | Arcade Foundations → Land Invasion → Art of Defense | Playable prototype, mixed fleet and infantry, manual targeting and tactical construction; hosted baseline. |
| 0.4 | **Total Siege — released** | Coordinated fleets, multi-beach invasions, specialist squads, gates, three maps, flagship boss, original 16-bit visuals, optional sound effects and update recovery. |
| 0.5.0 | **Conquest Campaign — released** | 12 unique battlefields in four original kingdoms, campaign missions/objectives, stars, save/reload, bosses, campaign skill trees and weapon/capacity unlocks. |
| 0.5.2 | **Fire Control + Arsenal Mastery — in development** | Range-limited manually aimed cannon variants; explicit repeat-tap mortar orders; autonomous ground-only archers, expanded arsenal/skill tree, safe old-save migration. |
| 0.6 | **Living Fortress** | Barracks, resources, engineering/logistics skills, fortress upgrades, buildable moats, operable drawbridges, friendly sorties and enemy crossing specialists. |
| 0.7 | **Naval Warfare** | Friendly fleet, ship orders, naval missions and a major original 32-bit-inspired art/animation overhaul. |
| 0.8 | **Pirate Waters** | Independent hostile-to-both pirate faction, opportunistic raids, faction-aware naval combat, optional events and dedicated missions. |
| 0.9 | **Arcade Deluxe** | Final visual polish, weather/day-night, cinematics, original audio, tutorial, touch/accessibility/offline testing. |
| 1.0 | **Definitive Release** | Target 20+ maps, four kingdoms, stable complete Classic Arcade and Conquest Campaign, reliable saves and gameplay stability. |
| 1.1 | **Legendary Commanders** | Eight original commanders with distinct skill trees, abilities and rival generals. |
| 1.2 | **Challenge Modes** | Survival, sandbox, daily challenge and records; proposed additional modes. |
| 1.3+ | **Multiplayer feasibility** | Explore online multiplayer via a separate backend; scope/modes/date not committed. |

### Current sprint — Finish v0.5: Fire Control + Arsenal Mastery

The previously planned v0.5.1 and v0.5.2 changes are integrated into one v0.5.2 candidate. [Play the verified v0.5.0 release](https://kgrozis.github.io/retro-siege/play.html) until the candidate is merged and deployed. Same fire-control rules in Arcade and Campaign; campaign alone gates arsenal/skill capabilities and caps.

- First tap selects a hostile ship or ground troop for each compatible in-range cannon; a new target requires an explicit tap. Heavy cannon is a distinct cost/reload/range tradeoff, sharing total cannon slots.
- A subsequent distinct tap on the same live hostile ship orders one eligible ready mortar. First tap/switch, empty tap, cooldown, out-of-range, drag/cancel, pause or phase transition cannot issue a mortar shot. This is state-based, not a rapid double-tap gesture.
- Archer towers alone automatically attack eligible in-range hostile ground troops. Range/reload and multi-archer tower crew perks introduce specialized defenses; never automatically fire cannons or mortars.
- Original campaign skills and stars/records retained across local save migration; unlock heavy artillery, range and archer perks with meaningful choices. No paid unlocks. Campaign saves remain local-only, one active tab per difficulty; no active-battle resume or cloud/multitab sync.

Tracked by [#40 — Range-limited manual cannon fire](https://github.com/kgrozis/retro-siege/issues/40), [#41 — Distinct repeat tap for one mortar](https://github.com/kgrozis/retro-siege/issues/41), [#42 — Automatic infantry-only archer towers](https://github.com/kgrozis/retro-siege/issues/42), [#43 — Fire-control UX and balance](https://github.com/kgrozis/retro-siege/issues/43), [#44 — Heavy cannon / Gunnery range](https://github.com/kgrozis/retro-siege/issues/44), [#45 — Coastal Watch range, reload and crews](https://github.com/kgrozis/retro-siege/issues/45), [#46 — Skill expansion, migration and economy QA](https://github.com/kgrozis/retro-siege/issues/46). Local independent balance, migration, scaled-input and production build passed (64 automated tests). Issues #43 and #46 remain open for CI and live Pages checks. Physical iOS remains unverified. Nineteen skills cost 47 points total against the unchanged 36-star maximum; choose routes, with confirmed respec between missions.

### Progression and moat defense

The shipped v0.5.0 introduces star-earned skill points and four shared branches in v0.5 (Gunnery, Siegeworks, Coastal Watch and Engineering). Proposed capacity unlocks: cannon 2 → 3 → 4 → 6; mortar locked → 1 → 2 → 3; archer tower 1 → 2 → 3 → 5. Classic Arcade retains unrestricted construction. v0.5.2 keeps manual cannon aim, explicit repeat-tap mortar orders and autonomous ground-only archery. In v0.6 Engineering expands into moats, drawbridges, friendly troop sorties, and enemy crossing specialists; commander-specific trees arrive in v1.1. Values are balance targets, not guarantees. See [planned skill tree and moat design](docs/GAME_DESIGN.md#v05-campaign-skill-trees-shipped-historical), [backlog](docs/BACKLOG.md), and [#25 — progression](https://github.com/kgrozis/retro-siege/issues/25), [#24 — arsenal](https://github.com/kgrozis/retro-siege/issues/24), [#30 — moats](https://github.com/kgrozis/retro-siege/issues/30), [#31 — drawbridges](https://github.com/kgrozis/retro-siege/issues/31), [#32 — crossing specialists](https://github.com/kgrozis/retro-siege/issues/32).

### Graphics roadmap

v0.7 Naval Warfare includes the **major graphics upgrade**: original 32-bit-inspired terrain/fortress visuals, animated fleets and infantry, improved impacts, damage and sinking, moat/drawbridge state, clear friendly/enemy/target cues, and iOS rendering performance. Work tracked by [#34 — battlefield art](https://github.com/kgrozis/retro-siege/issues/34), [#35 — animated ships and troops](https://github.com/kgrozis/retro-siege/issues/35), and [#33 — performance/readability QA](https://github.com/kgrozis/retro-siege/issues/33). v0.9 Arcade Deluxe retains final visual polish, weather/day-night, cinematics and audio. Keep mobile-first touch and manual targeting throughout.

All releases retain touch-first iOS Safari and GitHub Pages hosting. See the [roadmap](docs/ROADMAP.md) for acceptance gates and the [release checklist](docs/RELEASE_CHECKLIST.md) for verified results. Real-time multiplayer is distinct from the current online-hosted single-player game.
