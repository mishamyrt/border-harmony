# Border Harmony

Border Harmony is a small visual tool for explaining border-radius harmony.

It helps you show a designer why nested rounded rectangles can look wrong when their radii are not coordinated. The tool makes the relationship between outer radius, padding, and inner radius visible, so the problem is easier to discuss than with formulas alone.

## What It Shows

- How the outer radius affects the inner corner.
- Why the inner radius should usually be calculated from the outer radius and padding.
- The basic metric rule: `Inner radius = Outer radius - Padding`.

## Use Case

Use it during design reviews, UI polish discussions, or design-system work when you need to explain why matching or arbitrary corner radii can create visually inconsistent components.

## Development

```bash
pnpm install
pnpm dev
```

Build for production:

```bash
pnpm build
```
