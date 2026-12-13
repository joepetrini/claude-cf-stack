# 0008. Pages are built from one UI kit

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

When each page writes its own markup for cards, tables, forms and banners, they drift apart, and a design change means editing every page.

## Decision

`src/ui/kit.tsx` holds every shape a page uses: `PageHeader`, `Card`, `Stats`, `Banner`, `Chip`, `Empty`, `DataTable`, `Form`, `Field`, `Button`, `ActionButton`, `LinkButton`. Their CSS is in `public/css/app.css`, one block per component in the same order. Views compose kit components; they don't hand-write `<table>`, `<form>`, `class="card"` or a banner. When a page needs a new shape, add it to the kit (with its CSS) first, then use it.

## Consequences

- Every list looks and behaves the same, and a style change is one edit.
- The kit grows a component at a time, only when a page needs one.
- The `reviewer` agent greps views for raw `<table`, `<form` and `class="` to catch bypasses.
