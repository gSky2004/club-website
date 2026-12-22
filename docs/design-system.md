# Design System — Direction

**Status:** Implemented in Phase 1. Tokens live in `src/styles/tokens.css` and are exposed to
Tailwind in `src/index.css`; contrast is enforced by `src/lib/contrast.test.ts`.

Utility names follow the token names: `bg-canvas`, `bg-surface`, `bg-sunken`, `text-ink`,
`text-muted`, `text-subtle`, `border-line`, `border-control`, `bg-primary`, `text-on-primary`,
`bg-success-subtle`, `text-danger`.

---

## 1. Design personality

Professional, credible and technical without being cold. The reference points are developer
tools rather than consumer education apps: dense where information matters, calm everywhere else.

- **Structure over decoration.** Layout and hierarchy carry the design; colour is used sparingly
  and meaningfully.
- **Instrument, not poster.** Inside the application there are no marketing headlines, no hero
  gradients and no decorative statistics.
- **Earned emphasis.** A screen has exactly one primary action. Everything else is quieter.
- **Progress is visible.** Advancement is the emotional core of the product and is always legible
  at a glance.

The public site may be more expressive than the application; the two share tokens but not density.

### Explicitly avoided

Card grids where a table or list reads better · gradients as backgrounds · glassmorphism ·
oversized headings inside dashboards · vanity metrics · emoji as interface iconography · mixed
icon families · per-component colour invention · animation without purpose · heavy shadows ·
pill-shaped containers for everything · charts with no real data · placeholder text.

---

## 2. Colour tokens

Semantic CSS custom properties. Components reference these names, never raw values, so a rebrand
is a single-file change (FR-1114, NFR-007).

### 2.1 Light theme

| Token                    | Value              | Use                                            |
| ------------------------ | ------------------ | ---------------------------------------------- |
| `--color-canvas`         | `#F7F8FC`          | Application background                         |
| `--color-surface`        | `#FFFFFF`          | Cards, panels, tables                          |
| `--color-raised`         | `#FFFFFF` + shadow | Popovers, dialogs, dropdowns                   |
| `--color-sunken`         | `#EFF1F7`          | Wells, code block background, inactive track   |
| `--color-ink`            | `#101828`          | Primary text                                   |
| `--color-muted`          | `#475467`          | Secondary text, labels, captions               |
| `--color-subtle`         | `#667085`          | Metadata, timestamps, placeholders             |
| `--color-line`           | `#E4E7EC`          | Decorative separators, card edges              |
| `--color-control`        | `#79869C`          | Input, checkbox and control boundaries         |
| `--color-primary`        | `#3155D9`          | Primary actions, active navigation, links      |
| `--color-primary-hover`  | `#2A49BE`          | Primary hover                                  |
| `--color-primary-active` | `#233FA8`          | Primary pressed                                |
| `--color-primary-subtle` | `#EEF2FE`          | Selected rows, primary-tinted surfaces         |
| `--color-on-primary`     | `#FFFFFF`          | Text on primary                                |
| `--color-accent`         | `#0F766E`          | Secondary emphasis, practical-learning accents |
| `--color-accent-subtle`  | `#EFFBF8`          | Accent-tinted surfaces                         |
| `--color-success`        | `#15803D`          | Passed, approved, complete                     |
| `--color-warning`        | `#B45309`          | Due soon, awaiting review, attention           |
| `--color-danger`         | `#DC2626`          | Failed, overdue, destructive                   |
| `--color-info`           | `#3155D9`          | Neutral informational                          |
| `--color-focus`          | `#3155D9`          | Focus ring                                     |

### 2.2 Dark theme

| Token                | Value     | Use                    |
| -------------------- | --------- | ---------------------- |
| `--color-canvas`     | `#0B0F17` | Application background |
| `--color-surface`    | `#151A23` | Cards, panels          |
| `--color-sunken`     | `#10151D` | Code blocks, wells     |
| `--color-ink`        | `#E6E9F0` | Primary text           |
| `--color-muted`      | `#9BA6B8` | Secondary text         |
| `--color-line`       | `#2A3140` | Decorative separators  |
| `--color-control`    | `#667085` | Control boundaries     |
| `--color-primary`    | `#8AA2F5` | Primary accent on dark |
| `--color-on-primary` | `#0B0F17` | Text on primary        |
| `--color-accent`     | `#4FD1C5` | Secondary emphasis     |
| `--color-success`    | `#4ADE80` | Passed, complete       |
| `--color-warning`    | `#FBBF24` | Attention              |
| `--color-danger`     | `#F87171` | Failed, destructive    |

Dark mode uses surface elevation rather than shadow for depth; borders replace shadows entirely.

### 2.3 Contrast validation

Measured with the WCAG 2.x relative-luminance formula. All ratios below are computed, not estimated.

| Combination                     | Ratio | Result             |
| ------------------------------- | ----- | ------------------ |
| Text on background (light)      | 16.72 | AA / AAA           |
| Text on surface (light)         | 17.75 | AA / AAA           |
| Muted text on surface (light)   | 7.69  | AA / AAA           |
| Subtle text on surface (light)  | 4.97  | AA                 |
| Primary text link on surface    | 6.12  | AA                 |
| White on primary (button)       | 6.12  | AA                 |
| White on primary-active         | 8.94  | AA                 |
| White on accent `#0F766E`       | 5.47  | AA                 |
| Success on surface              | 5.02  | AA                 |
| Warning on surface              | 5.02  | AA                 |
| Danger on surface               | 4.83  | AA                 |
| Control border on surface       | 3.68  | AA (≥3:1 non-text) |
| Control border on background    | 3.47  | AA (≥3:1 non-text) |
| Dark: text on surface           | 14.35 | AA / AAA           |
| Dark: muted text on surface     | 7.09  | AA                 |
| Dark: primary on surface        | 7.12  | AA                 |
| Dark: accent on surface         | 9.35  | AA                 |
| Dark: danger on surface         | 6.31  | AA                 |
| Dark: control border on surface | 3.51  | AA (≥3:1 non-text) |

**Corrections made to the supplied starting palette:**

1. Accent `#0D9488` reaches only **3.74** against white — below AA for normal text. The accent is
   darkened to `#0F766E` (**5.47**) for any text or white-on-accent use. `#0D9488` remains
   acceptable for large display text and non-text graphics only.
2. Border `#E4E7EC` reaches **1.24** against white — acceptable for decorative separators but not
   for control boundaries, which require 3:1. A separate `--color-control` (`#79869C`,
   **3.68**) is introduced for inputs, checkboxes, radios and switches.

Every status colour is paired with an icon and a text label so meaning never rests on colour
alone (NFR-002).

---

## 3. Typography

| Role            | Family            | Size / line height       | Weight | Tracking |
| --------------- | ----------------- | ------------------------ | ------ | -------- |
| Display         | Plus Jakarta Sans | 48 / 56 (mobile 36 / 44) | 700    | −0.02em  |
| Page title      | Plus Jakarta Sans | 30 / 38 (mobile 24 / 32) | 600    | −0.01em  |
| Section heading | Plus Jakarta Sans | 20 / 28                  | 600    | −0.01em  |
| Card heading    | Inter             | 16 / 24                  | 600    | 0        |
| Body            | Inter             | 16 / 26                  | 400    | 0        |
| Body small      | Inter             | 14 / 22                  | 400    | 0        |
| Form label      | Inter             | 14 / 20                  | 500    | 0        |
| Caption         | Inter             | 12 / 18                  | 500    | 0.01em   |
| Code inline     | JetBrains Mono    | 14 / 22                  | 400    | 0        |
| Code block      | JetBrains Mono    | 14 / 24                  | 400    | 0        |

Display and headings use Plus Jakarta Sans; body text uses Inter for long-form legibility; code
uses JetBrains Mono. Fonts are self-hosted variable subsets (NFR-005).

Lesson content uses a **68–72 character** measure, 16px minimum body size and 1.625 line height.
Headings inside lesson content step down from section heading; no display sizes appear in lessons.

---

## 4. Spacing, layout and shape

**Spacing scale** (4px base): 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.
Only scale values are used; arbitrary pixel values are not permitted.

**Radius:** `sm` 4px (badges, inputs) · `md` 8px (buttons, cards) · `lg` 12px (panels, dialogs) ·
`full` only for avatars and pure indicators. Nothing larger than 12px on a container.

**Elevation:** `0` flat with a border (default) · `1` subtle shadow for raised cards ·
`2` for popovers · `3` for dialogs. Light theme only; dark theme uses surfaces and borders.

**Content widths:** application content max 1280px · reading content 720px ·
forms 560px · dialogs 480–640px.

**Breakpoints:** `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536.
Verified at 360, 390, 768, 1024, 1366 and 1440px (NFR-001).

**Grid:** 12 columns at `lg` and above, 8 at `md`, 4 below. Gutters 24px desktop, 16px mobile.

---

## 5. Component language

- **Buttons** — variants: primary, secondary (bordered), ghost, danger, link. Sizes: sm 32px,
  md 40px, lg 48px. Minimum touch target 44px on mobile. Loading state replaces the label with a
  spinner and keeps the width, and the button stays disabled while pending.
- **Inputs** — label above, 40px height, 1px `--color-control`, 2px focus ring offset 2px,
  helper text below, error text replacing helper text with an icon and `aria-describedby`.
- **Cards** — border by default, shadow only when raised. Used for grouping, comparison and
  navigation; never as a wrapper around a single statistic.
- **Tables** — the default for member, submission and review data: sticky header, zebra-free rows
  with 1px separators, numeric columns right-aligned, row actions in a trailing column. On mobile
  a table becomes a definition list of stacked rows, never a horizontally scrolling page.
- **Badges** — status colour plus an icon plus text. Fixed vocabulary per domain.
- **Progress** — linear bar with an adjacent numeric value; a ring only for a single headline
  figure. Always accompanied by "x of y items complete".
- **Empty states** — one line explaining the state, one line of guidance, one action.
- **Dialogs** — focus trapped, `Escape` closes, focus returns to the trigger, destructive actions
  name the object and require explicit confirmation.

Primitives follow the shadcn/ui pattern — source owned in `components/ui`, variants via
`class-variance-authority` — added individually as features require them.

---

## 6. Iconography

Lucide React exclusively, 1.5px stroke, 16px inline / 20px default / 24px navigation.
Icons are decorative by default (`aria-hidden`); an icon-only control carries an accessible label.
Status icons are fixed: check for complete, clock for pending, alert-triangle for attention,
x-circle for failed, lock for locked.

---

## 7. Motion

Duration 150ms for state change, 200ms for entry and exit, 250ms maximum for layout change.
Easing: `cubic-bezier(0.2, 0, 0, 1)` entering, `cubic-bezier(0.4, 0, 1, 1)` leaving.
Motion is used for orientation only — drawers, dialogs, accordions, toasts, optimistic feedback.
No parallax, no looping animation, no animated numbers.
`prefers-reduced-motion: reduce` reduces every transition to an opacity change (NFR-008).

---

## 8. Interaction states

Every interactive element implements: default, hover, focus-visible, active, disabled, loading
and, where applicable, selected. Focus is a 2px `--color-focus` ring at 2px offset and is never
removed. Disabled controls carry an explanation of why they are disabled via tooltip or helper
text. Destructive actions are confirmed; reversible bulk actions offer undo in the toast.

---

## 9. Data visualisation

Recharts with tokens, wrapped so theming is applied once. Rules: no chart without real data; no
3D; no pie chart beyond four slices; a tabular alternative available for every chart; series
distinguished by shape or pattern as well as colour; axes always labelled with units.
