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

The public GitHub repository [kgrozis/retro-siege](https://github.com/kgrozis/retro-siege) contains the initial playable prototype. [Play the live game](https://kgrozis.github.io/retro-siege/). CI and GitHub Pages deployment passed, and a live desktop browser smoke test verified the core controls. Public visibility exposes the source code. Private repositories require an eligible GitHub plan/organization to publish GitHub Pages.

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

- [Roadmap](docs/ROADMAP.md): milestones v0.1 through v1.0
- [Prioritized issue backlog](docs/BACKLOG.md): work items with links to GitHub issues
- [Game design](docs/GAME_DESIGN.md): core loop and original mechanics
- [Architecture](docs/ARCHITECTURE.md): mobile and deployment requirements
- [Development status](docs/DEVELOPMENT_STATUS.md): owner assignments, evidence and blockers
- [Release checklist](docs/RELEASE_CHECKLIST.md): acceptance criteria and independent QA
- [Agent instructions](AGENTS.md): engineering workflow and team responsibilities
- [Changelog](CHANGELOG.md): release history

**Status:** v0.2 Land Invasion is live on [GitHub Pages](https://kgrozis.github.io/retro-siege/) and received positive product-owner playtest feedback. Its fleet, infantry, archer tower and wall improvements passed automated checks, CI, deployment and live desktop browser smoke. v0.3 Art of Defense is a locally verified release candidate (28 Node tests, static/scale-input checks and build passed; publication pending): manual aiming, expanded original wall pieces, fortified walls, closed gate barricades, mortars, traps, wave intelligence, difficulty and battle reports, plus improved touch/visual feedback. Physical iPhone/iPad Safari and installed-PWA acceptance remain unverified; the playtest device was unspecified. See the chief of staff dashboard for evidence and the roadmap for current acceptance gates.
