# 0011. Choose small over complete, and write down the cut

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

The fastest way to slow a project is to build what nobody asked for yet: options, settings, abstractions "for later", edge cases no user meets.

## Decision

When a choice is between complete and small, choose small, and say what was cut: in the ADR if it is a structural choice, otherwise in the commit body. Build the next screen someone can use, then the next.

## Consequences

- Features land in hours, not weeks, and stay easy to change.
- Some things will need building later. Because the cut is written down, nobody mistakes it for a bug, and it is easy to pick up.
