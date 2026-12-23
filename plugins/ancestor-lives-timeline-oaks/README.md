# Ancestor Lives Timeline (`ancestor-lives-timeline-oaks`)

Offline [OAKS v1](https://github.com/PeWu/oaks) lifespan Gantt chart plugin ported from [hurricaneworks/family-tree-analysis](https://github.com/hurricaneworks/family-tree-analysis) (MIT, Copyright © 2026 Alastair Campbell).

![Ancestor Lives Timeline screenshot](assets/screenshot.png)

## Plugin Manifest

```text
https://pewu.github.io/family-tree-analysis-oaks/ancestor-lives-timeline-oaks/v0.1.0/manifest.json
```

## Features

- Plots direct ancestors as horizontal lifespan bars showing generational overlap across paternal and maternal branches
- Marks estimated birth or death years with translucent bars
- Overlay markers for World, British & Irish, Polish & Central European, or United States historical events
- Sort by generation (Ahnentafel) or chronologically by birth year
- Portrait inspector footer, keyboard focus support, double-click re-rooting, light/dark themes, English and Polish localization
- Standalone SVG, PNG, and printable HTML exports

## Development

```bash
pnpm --dir plugins/ancestor-lives-timeline-oaks dev
pnpm --dir plugins/ancestor-lives-timeline-oaks test
pnpm --dir plugins/ancestor-lives-timeline-oaks build
pnpm --dir plugins/ancestor-lives-timeline-oaks validate
```

## License

MIT — see [../../LICENSE](../../LICENSE).
