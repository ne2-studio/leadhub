# Design

The admin panel shares its interface with CashClarity and FanFlow: the components, type, spacing,
neutral colors and light/dark themes all come from the package
[`@ne2-studio/ui`](https://github.com/ne2-studio/ui) (shadcn/ui on Base UI, Tailwind CSS v4). To
change any of that, change the package, so the three apps stay the same.

## What is LeadHub's own

Only the brand, set in [`frontend/src/index.css`](../frontend/src/index.css):

| Token | Light | Dark | Used for |
|-------|-------|------|----------|
| `--brand` | `#05e69b` | `#05e69b` | Primary button, focus ring, app icon |
| `--brand-foreground` | `#182935` | `#182935` | Text and icons on top of `--brand` |
| `--brand-text` | `#047857` | `#34d399` | Brand-colored icons on the page background, where `--brand` would be illegible |

## Rules

- Screens use the package's components and theme colors, never hand-made buttons or tables nor
  loose colors. `npm run lint` checks it.
- One primary button per view. The actions of a table row go in its "…" menu.
- Status colors: green for Ham and Enabled, amber for Suspected spam, red for Spam and for
  destructive actions, gray for the rest. Always with text, never color alone.
- The theme is light by default; the user can choose dark or the system's.
- Wide tables scroll inside themselves; the page never scrolls sideways.
