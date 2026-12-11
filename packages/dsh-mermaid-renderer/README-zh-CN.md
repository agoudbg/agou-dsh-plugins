# <img src="icon.svg#svgView(viewBox(4.5,6,36.375,31.25))" alt="Mermaid 图表渲染图标" width="40" height="36" align="absmiddle" /> Mermaid 图表渲染

<sup>[English](README.md) | **中文**</sup>

在 DSH 对话回复中渲染 Mermaid 流程图、思维导图等图表。

回复中包含 `mermaid`（或 `flowchart`、`mindmap` 等图表类型）代码块时，消息输出完成后会把代码渲染成 SVG 图表卡片，样式跟随 DSH 主题，切换明暗主题时自动重新配色。

每张图表卡片都支持：

- **适应宽度**：切换宽图表缩放到对话栏宽度内，或按原始尺寸横向滚动查看。
- **源码 / 图表**：在渲染结果和 Mermaid 源码之间切换。
- **复制**：一键复制 Mermaid 源码。
- **错误回退**：语法解析失败时显示具体错误原因并保留原始代码；渲染器加载失败时提供重试按钮。

支持 Mermaid 12 的思维导图、时序图、类图、状态图、ER 图、甘特图等全部图表类型。Mermaid 已内置于插件中（`client.mermaid.js`），只在页面出现图表时按需加载，离线也能使用，不会把代码发送到任何外部服务。

不带语言标记的代码块（裸 ` ``` `）由 DSH 直接按普通代码块渲染，不会进入 Markdown 代码块扩展插槽，因此请用 ` ```mermaid ` 标记图表。回复流式输出期间先显示普通代码块，消息结束后再渲染图表。

## 安装

需要 DSH 0.2.2-rc.5 或更高版本，并使用网页界面。

```sh
dsh plugin --profile <profile> add dsh-mermaid-renderer
```

也可以克隆 [agou-dsh-plugins](https://github.com/agoudbg/agou-dsh-plugins) 仓库，在插件管理器中通过 `packages/dsh-mermaid-renderer` 目录的绝对路径安装。安装后刷新一次 DSH 页面即可生效。

## 开发

`client.mermaid.js` 由锁定版本的 `mermaid` 依赖通过 esbuild 生成。升级 Mermaid 后重新构建并验证：

```sh
pnpm --filter dsh-mermaid-renderer build
pnpm --filter dsh-mermaid-renderer test
```

## 许可证

[MIT](./LICENSE)
