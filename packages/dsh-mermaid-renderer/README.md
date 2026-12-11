# <img src="icon.svg#svgView(viewBox(4.5,6,36.375,31.25))" alt="Mermaid Diagram Renderer icon" width="40" height="36" align="absmiddle" /> Mermaid Diagram Renderer

<sup>**English** | [中文](README-zh-CN.md)</sup>

Renders Mermaid flowcharts, mindmaps, and other diagrams in DSH chat replies.

When a reply contains a fenced code block tagged `mermaid` (or a diagram family such as `flowchart` or `mindmap`), the settled block renders as an SVG diagram inside a card styled with DSH theme tokens. Cards switch automatically when you change between light and dark themes.

Each diagram card provides:

- **Fit width**: toggle between scaling wide diagrams down to the column width and scrolling them at full size.
- **Code / Diagram**: switch between the rendered SVG and the raw Mermaid source.
- **Copy**: copy the Mermaid source to the clipboard.
- **Error fallback**: if Mermaid cannot parse the source, the card shows the syntax error and keeps the raw code visible; if the renderer chunk fails to load, a retry button appears.

Mindmaps, sequence diagrams, class diagrams, state diagrams, ER diagrams, Gantt charts, and other Mermaid 12 diagram types are supported. Mermaid is bundled inside the plugin (`client.mermaid.js`) and loaded on demand only when a diagram is present, so rendering works offline and sends no code to external services.

Code fences without a language tag (bare ` ``` `) are rendered by DSH directly as plain code blocks and are not routed through the Markdown fence slot; tag diagram blocks with ` ```mermaid `. While a reply is still streaming, the fence shows the plain code block and renders once the message settles.

## Install

Requires DSH 0.2.2-rc.5 or later with the Web UI.

```sh
dsh plugin --profile <profile> add dsh-mermaid-renderer
```

Or clone [agou-dsh-plugins](https://github.com/agoudbg/agou-dsh-plugins) and add `packages/dsh-mermaid-renderer` by absolute path in the plugin manager. Reload the DSH page after installing so the client module loads.

## Development

`client.mermaid.js` is generated from the pinned `mermaid` dependency with esbuild. After changing the Mermaid version, regenerate and verify it with:

```sh
pnpm --filter dsh-mermaid-renderer build
pnpm --filter dsh-mermaid-renderer test
```

## License

[MIT](./LICENSE)
