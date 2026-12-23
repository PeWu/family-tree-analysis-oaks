# Family Tree Analysis — OAKS v1 Plugins

Offline [OAKS v1](https://github.com/PeWu/oaks) genealogy visualization plugins ported from [hurricaneworks/family-tree-analysis](https://github.com/hurricaneworks/family-tree-analysis) (MIT, Copyright © 2026 Alastair Campbell).

## Plugins

| Plugin                      | Directory                                                                      | Manifest URL                                                                                         |
| :-------------------------- | :----------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| **Ancestor Lives Timeline** | [`plugins/ancestor-lives-timeline-oaks`](plugins/ancestor-lives-timeline-oaks) | `https://pewu.github.io/family-tree-analysis-oaks/ancestor-lives-timeline-oaks/v0.1.0/manifest.json` |

## Shared Package

- [`packages/family-tree-analysis-core`](packages/family-tree-analysis-core) (`family-tree-analysis-core`): shared offline OAKS Hub adapter, Ahnentafel traversal, Research Gaps analyzer, archival formatting helpers, editorial theme variables, and portrait cache.

## Development

```bash
pnpm install
pnpm build
pnpm test
pnpm validate
```

Run an individual plugin in the OAKS Dev Shell:

```bash
pnpm --dir plugins/ancestor-lives-timeline-oaks dev
```

## Releasing a Plugin

Tag `<plugin-id>-v<version>` matching `plugins/<plugin-id>/package.json#version`:

```bash
git tag -a ancestor-lives-timeline-oaks-v0.1.0 -m "Release ancestor-lives-timeline-oaks v0.1.0"
git push origin ancestor-lives-timeline-oaks-v0.1.0
```

GitHub Actions builds the bundle, records an SLSA build provenance attestation, and publishes immutable versioned artifacts under `https://pewu.github.io/family-tree-analysis-oaks/<plugin-id>/v<version>/`.

## License

MIT — see [LICENSE](LICENSE). Original visualizations and analysis algorithms by Alastair Campbell ([hurricaneworks/family-tree-analysis](https://github.com/hurricaneworks/family-tree-analysis)).
