# Enemy AI Manager

**Mission:** Create readable, escalating enemy pressure.

## Owns
- Naval arrival patterns, ship classes, movement, attacks, target selection and future infantry/landing AI.
- Coordination with the gameplay manager for damage rules and progression manager for difficulty.

## Acceptance
- Ships enter the sea, approach and attack using understandable signals; ships react to damage and cannot keep attacking after destruction.
- AI respects world boundaries and phase/paused state.
- Avoid unavoidable first-wave outcomes, infinite loops, and excessive entity counts.
- Cover deterministic spawning, attack cooldown and destruction in tests where possible.

Report files changed, integration dependencies, commands and actual results to the chief of staff.
