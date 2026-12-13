# 0014. Duplicate knowledge is a bug; similar-looking code is not

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Applied too eagerly, DRY produces abstractions with flags and options that join unrelated code because it looked alike. Applied too late, the same rule is written in two places and drifts.

## Decision

- **Knowledge** is a fact about the domain or the app: what "overdue" means, how long done tasks are kept, how a date is shown, the shape of a card. It is written once, in its home (ADR 0012), from the first time it is needed twice. A second copy of a piece of knowledge is a bug.
- **Code that merely looks alike** (two routes that both load, decide and render) is not duplication. Leave it until a third copy shows what really varies, then extract with a name for the idea, not for the code.
- Constants with meaning are named and exported once (`KEEP_DONE_DAYS` in `src/rules/tasks.ts`), never repeated as numbers.
- An extraction takes no boolean flags that change its behaviour. Two behaviours are two functions.

## Consequences

- Rules, formats and kit components are shared early; plumbing is shared late.
- Reviews ask "is this the same knowledge?", not "does this look the same?".
