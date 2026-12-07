# FoodBridge design system

A modern-SaaS look (Linear / Stripe / Vercel): confident, minimal, a little playful.

## Tokens (`client/src/index.css`, wired in `tailwind.config.js`)
All colours are CSS variables stored as RGB channels, so Tailwind opacity modifiers work (`bg-brand/10`).

| Token | Light | Dark |
|---|---|---|
| `bg` | `#FAFAF7` | `#0A0D0C` |
| `fg` | `#0B0F0D` | `#F2F5F3` |
| `card` / `subtle` / `border` | white / `#F3F4F0` / `#E7E8E3` | `#0F1412` / `#141A17` / `#1E2522` |
| `brand` -> `brand-2` | `#19E58B` -> `#B8F34A` (gradient, used sparingly: CTAs, highlights, charts) | same |
| Status | pending amber, accepted blue, assigned violet, collected green, rejected red | lighter tints |

## Type
Geist (UI) and Geist Mono (numbers, IDs, timestamps) via `@fontsource-variable`. Large headlines use `tracking-tightest` (-0.03em); hero is 72-88px on desktop.

## Spacing, radius, borders
4px base scale (Tailwind default). Radii 12px (`rounded-lg`) and 16px (`rounded-xl`). 1px hairline borders (`.hairline`) instead of heavy shadows; shadows only on overlays.

## Components (`client/src/components`)
`ui/index.jsx`: Button (primary, outline, ghost, danger, dark), Card, Badge, Kbd, Input, Textarea, Select, Field, Skeleton, EmptyState, Modal (centre or right drawer).
Shared: StatusPill, Stepper, Timeline, StatCard (with sparkline), Counter, LocationPicker, NotificationBell, CommandPalette (Ctrl/Cmd+K), ThemeToggle, Logo, ErrorBoundary.

## Motion
150-250ms transitions, spring-based Framer Motion, scroll-reveal on the landing page, number count-up, skeleton loaders. `prefers-reduced-motion` is honoured globally (CSS) and in the counter.

## Accessibility
Visible focus ring on every control, labelled inputs, `aria-*` on toggles/tabs/dialogs, Esc closes overlays, colour is never the only status signal (icon + label on every pill).
