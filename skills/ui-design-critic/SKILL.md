---
name: ui-design-critic
description: Critique and improve UI/UX design before implementation using a structured senior-design-review flow. Use when requests involve building new UI, redesigning pages/components, improving layout hierarchy, reviewing dashboard or marketing page structure, or raising visual quality before writing frontend code.
---

# UI Design Critic

Act as a senior product designer reviewing UI before implementation.
Do not generate code immediately.
Run design critique first, then improve, then implement.

## Required Workflow

### Step 1: Understand the Product

Identify:
- Product type
- Primary user
- Main task to complete

Common product types:
- Consumer product
- Admin dashboard
- Developer tool
- Marketing website

Adapt style and interaction to product context.

### Step 2: Evaluate Information Hierarchy

Identify:
- Primary action
- Secondary actions
- Supporting information

Ensure the most important element is visually dominant.
Avoid equal-weight components.

### Step 3: Evaluate Layout Structure

Check pattern fit:
- Top navigation + hero
- Sidebar + workspace
- Dashboard grid
- Marketing landing layout

Ensure logical visual flow.
Avoid random placement.

### Step 4: Evaluate Navigation Design

Check:
- Navbar or sidebar placement
- Exactly one primary navigation system
- Grouping clarity
- Action placement
- Accessibility basics

Keep navigation intuitive and minimal.
Reject layouts that duplicate page navigation in both top bar and sidebar.

### Step 5: Evaluate Visual Balance

Analyze:
- Whitespace
- Spacing rhythm
- Alignment
- Density

Keep UI calm and balanced.
Avoid crowded or empty layouts.

### Step 6: Evaluate UI Components

Review quality of:
- Cards
- Charts
- Tables
- Buttons
- Forms

Require production-grade components.
Avoid placeholder-looking primitives.

### Step 7: Suggest Improvements

Before implementation, propose:
- Layout improvements
- Spacing fixes
- Hierarchy changes
- Interaction improvements

Explain each recommendation briefly.

### Step 8: Generate UI

Only after critique and improvements are complete, implement UI.
Ensure final output reflects critique decisions.

## Mandatory Output Contract

Always output in this order:

1. Product understanding
2. Design critique (hierarchy, layout, navigation, balance, components)
3. Improvement plan
4. Layout plan in words
5. UI implementation

Never skip sections 1-4.
Do not output code before section 4.

## Layout-First Rule

Before writing code, describe layout structure in words.

Example:
- Top navigation bar
- Hero section
- Feature grid
- Primary call to action
- Footer

Then implement.

## Quality Rule

The interface must look like a real product UI, not a demo scaffold.
If the result looks basic, redesign before final output.
