---
name: ui-design-system-guardian
description: Enforce a single UI styling system and prevent CSS architecture drift. Use when editing global styles, Tailwind config, design token files, admin/dashboard UI, or component styles that could introduce duplicate or conflicting definitions.
---

# UI Design System Guardian

Preserve one coherent styling system.
Consolidate duplicates instead of layering overrides.

## Workflow

1. Audit style sources before changes.
- Inspect global styles, token files, Tailwind config, and shared components used by the target UI.
- Detect duplicate systems: multiple admin blocks, repeated global rules, conflicting overrides, repeated component patterns.

2. Enforce one source of truth.
- Keep global primitives in one location (for example `globals.css`, `design-tokens.css`, `tailwind.config.*`).
- Keep component styles in reusable components, not page-local patches.
- Merge or remove competing definitions for the same UI role.

3. Apply token-first styling.
- Use design tokens for colors, spacing, radius, shadows, and typography.
- Add a token before using a new value.
- Avoid arbitrary hardcoded values unless defining a new token.

4. Reuse before creating.
- Reuse existing classes and primitives first.
- Follow established spacing and type scales.
- Avoid creating parallel admin/page style systems.

5. Refactor drift immediately.
- If inconsistent styles are found, refactor into tokens or shared components.
- Do not stack overrides as a quick fix.

## Guardrails

- Do not add a new global stylesheet when an existing one can be extended.
- Do not duplicate style blocks for the same component category.
- Do not bypass tokens with inline or arbitrary values unless unavoidable.
- Keep spacing, typography, radius, shadows, and color usage consistent across admin UI.

## Completion Checklist

- Duplicate style definitions were consolidated.
- New style values come from existing or newly defined tokens.
- UI remains consistent with existing design language.
- No competing global or admin-specific override systems were introduced.
