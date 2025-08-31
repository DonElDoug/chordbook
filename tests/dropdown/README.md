# Dropdown UX Tests

This suite validates the chord dropdown panel (Basics / Extensions / Borrowed / Custom) for visuals, accessibility, and behavior.

## Run

- Headless CI run:

```
npm run test:dropdown
```

- Interactive UI:

```
npm run design:ui
```

Artifacts (screenshots, traces) are stored under `test-results/`.

## Coverage
- Visual states: default, hover, focus-visible, active
- Viewports: mobile (Pixel 5) and desktop (1280×800)
- Axe accessibility checks
- Behavior: open/close, keyboard navigation, tabs/swipe page changes, superscripts stability, portal positioning, slash-chord builder
