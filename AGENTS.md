# Retro Siege — Development Operating Instructions

## Authority and scope

The product owner is the final decision-maker. Treat the initial roadmap as a working plan, not permission to add arbitrary scope. Build an original arcade coastal-defense game; do not reproduce another game's artwork, levels, audio, interface or exact mechanics. Keep Retro Flag entirely separate.

## Release priorities

1. Maintain a playable mobile-first game at every release.
2. iOS Safari (iPhone and iPad, landscape) and GitHub Pages are mandatory targets from v0.1. Touch controls must be complete; mouse/keyboard are optional conveniences, never dependencies.
3. Prefer simple, testable code and a clear phase model with input, rendering and simulation boundaries.
4. Static HTTPS hosting and subpath-aware assets are mandatory. Multiplayer, installability and offline resilience must be described separately from online single-player hosting.
5. Use original assets only; never silently include protected music or artwork.

## Organization

The chief of staff assigns development tasks and consolidates status. Role files are persistent instructions, not permanently running background agents. At the start of a session, the chief of staff or coordinating agent reads this file, `docs/ROADMAP.md`, `docs/DEVELOPMENT_STATUS.md`, and each relevant role file; starts specialist agents only when supported and requested; and reports which agents actually ran.

| Role | Instructions |
|---|---|
| Chief of staff | [chief-of-staff.md](agents/chief-of-staff.md) |
| Gameplay manager | [gameplay.md](agents/gameplay.md) |
| Construction manager | [construction.md](agents/construction.md) |
| Enemy AI manager | [enemy-ai.md](agents/enemy-ai.md) |
| Art & graphics manager | [graphics.md](agents/graphics.md) |
| Audio & cinematics manager | [audio-cinematics.md](agents/audio-cinematics.md) |
| Campaign & progression manager | [campaign.md](agents/campaign.md) |
| Platform & DevOps manager | [platform-devops.md](agents/platform-devops.md) |
| Independent QA manager | [independent-qa.md](agents/independent-qa.md) |

## Working agreement

- One clear owner per work item; define affected files and coordinate before changing shared code. Never overwrite another agent's changes.
- Break work into scoped tickets with milestone, owner, dependencies, acceptance criteria and an evidence requirement. Use GitHub issues once the repository is available.
- Prefer small branches/commits and PRs when the repository workflow supports them. Never expose secrets or make visibility changes without the product owner's knowledge.
- For gameplay changes, include deterministic tests for rules when practical and manually exercise the affected flow. For mobile changes, test pointer/touch behavior, small landscape viewports, rotation and suspend/resume.
- Specialists report work completed, tests actually run, risks, files changed and outstanding items. A claim is not proof; attach test output, commit/PR, screenshots, or a reproducible procedure.
- Independent QA checks acceptance criteria against the integrated build. QA reviews rather than silently accepting the implementation author's claims; unresolved release blockers must be reported.
- Update `docs/DEVELOPMENT_STATUS.md` after each session. Update the roadmap and changelog when scope or version changes.
- Never mark a release shipped without a successful build, QA disposition, and a verified deployment URL. Clearly distinguish automated emulation from actual device testing.
