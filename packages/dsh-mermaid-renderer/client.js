window.__ModuleLoader__.load({
  id: 'dsh-mermaid-renderer',
  factory(require) {
    const React = require('react');
    const {
      Button,
      CodeBlock,
      IconCheckOutlineRegular,
      IconCodeOutlineRegular,
      IconCopyOutlineRegular,
      IconEyeOutlineRegular,
      Tooltip,
    } = require('@deepseek-ai/dsh-client-ui-primitives');
    const h = React.createElement;
    const NS = 'mermaid-renderer';
    const SLOT = 'conversation.chat.markdown.fence';
    const PREFIX = 'dsh-mermaid';

    /** Fence languages that always name a Mermaid diagram family. */
    const MERMAID_LANGS = new Set([
      'mermaid',
      'flowchart', 'graph',
      'mindmap',
      'sequence', 'sequencediagram',
      'class', 'classdiagram',
      'state', 'statediagram', 'statediagram-v2',
      'er', 'erdiagram',
      'gantt', 'pie', 'journey', 'timeline', 'gitgraph',
      'quadrantchart', 'requirement', 'requirementdiagram',
      'sankey', 'sankey-beta', 'xychart', 'xychart-beta',
      'block', 'block-beta', 'packet', 'packet-beta',
      'kanban', 'architecture', 'architecture-beta',
      'radar', 'radar-beta', 'treemap', 'treemap-beta',
      'venn', 'venn-beta', 'wardley', 'wardley-beta',
      'c4', 'c4context', 'zenuml',
    ]);

    const CSS = `
.md-code-block.${PREFIX}-block {
  margin-block: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-markdown-code-block, var(--dsw-alias-bg-layer-1));
  border-radius: var(--dsw-radius-lg, 16px);
}
.${PREFIX}-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 18px 8px 22px;
  background: var(--dsw-alias-markdown-code-block, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-label-secondary);
  font: 11px/18px var(--dsw-font-family, sans-serif);
}
.${PREFIX}-lang {
  flex: none;
  min-width: 0;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
  font-family: var(--ds-font-family-code, monospace);
}
.${PREFIX}-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: none;
}
.${PREFIX}-icon-button,
.${PREFIX}-fit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
}
.${PREFIX}-icon-button {
  width: 24px;
}
.${PREFIX}-fit {
  padding: 0 6px;
}
.${PREFIX}-icon-button:hover,
.${PREFIX}-fit:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.${PREFIX}-icon-button[aria-pressed="true"],
.${PREFIX}-fit[aria-pressed="true"] {
  background: var(--dsw-alias-interactive-bg-active, var(--dsw-alias-interactive-bg-hover));
}
.${PREFIX}-icon-button:focus-visible,
.${PREFIX}-fit:focus-visible {
  outline: 1px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.${PREFIX}-block > .md-code-block {
  margin-block: 0;
  border: 0;
  border-radius: 0;
}
.${PREFIX}-block > .md-code-block :where(pre) {
  padding: 6px 22px 20px;
}
.${PREFIX}-canvas {
  display: flex;
  justify-content: center;
  padding: 6px 22px 20px;
  overflow-x: auto;
  color: var(--dsw-alias-label-primary);
}
.${PREFIX}-canvas[data-fit="true"] > svg {
  max-width: 100%;
  height: auto;
}
.${PREFIX}-canvas[data-fit="false"] {
  justify-content: flex-start;
}
.${PREFIX}-canvas[data-fit="false"] > svg {
  max-width: none;
}
.${PREFIX}-canvas:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.${PREFIX}-canvas svg {
  display: block;
}
.${PREFIX}-loading {
  padding: 28px 16px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-align: center;
}
.${PREFIX}-error {
  padding: 10px 22px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-state-error-primary);
  background: var(--dsw-alias-markdown-code-block, var(--dsw-alias-bg-layer-1));
  font-size: 12px;
  line-height: 18px;
}
.${PREFIX}-error-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.${PREFIX}-error-text {
  margin-top: 4px;
  color: var(--dsw-alias-label-secondary);
  font-family: var(--dsw-font-markdown-code-block, monospace);
  font-size: 11px;
  white-space: pre-wrap;
  word-break: break-word;
}
`;

    function isMermaidFence(lang) {
      return typeof lang === 'string' && MERMAID_LANGS.has(lang.trim().toLowerCase());
    }

    function isDarkTheme() {
      const root = document.documentElement;
      const scheme = getComputedStyle(root).colorScheme || root.style.colorScheme;
      if (scheme.includes('dark')) return true;
      if (scheme.includes('light')) return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    /** Read resolved DSH theme tokens; Mermaid's color math cannot evaluate CSS variables. */
    function readThemeVariables() {
      const style = getComputedStyle(document.body);
      const dark = isDarkTheme();
      const read = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
      const text = read('--dsw-alias-label-primary', dark ? '#e4e4e7' : '#0f1115');
      const secondary = read('--dsw-alias-label-secondary', dark ? '#a1a1aa' : '#61666b');
      const surface = read('--dsw-alias-markdown-code-block', dark ? '#1f2023' : '#f9fafb');
      const layer1 = read('--dsw-alias-bg-layer-1', dark ? '#18181b' : '#ffffff');
      const layer2 = read('--dsw-alias-bg-layer-2', dark ? '#27272a' : '#f4f4f5');
      const border = read('--dsw-alias-border-l2', dark ? '#ffffff26' : '#0000001a');
      const banner = read('--dsw-alias-markdown-code-block-banner', surface);
      const brand = read('--dsw-alias-brand-primary', dark ? '#8ab4ff' : '#3f77d8');
      const error = read('--dsw-alias-state-error-primary', dark ? '#ff6b6b' : '#d92d20');
      // Pastel fills stay legible with dark labels in light mode; deeper fills suit light labels in dark mode.
      const scale = dark
        ? ['#3b4a6b', '#4c3f6b', '#3c5a58', '#5c4a3a', '#5a3d4d', '#3d566b']
        : ['#dbe7ff', '#e6defa', '#d5efec', '#f7e6d4', '#f5dbe6', '#dcecf5'];
      const scaleLine = dark
        ? ['#7b93c9', '#9b83c9', '#74b3ae', '#c99c74', '#c9829f', '#7ba7c9']
        : ['#8fb3f2', '#b3a1e0', '#86c4be', '#dfb88f', '#d9a0b8', '#93bed4'];

      return {
        fontFamily: read('--dsw-font-family', 'sans-serif'),
        fontSize: '13px',
        background: 'transparent',
        dropShadow: '',
        git0: dark ? '#4f62c4' : '#dbe7ff',
        gitBranchLabel0: dark ? '#ffffff' : text,
        primaryColor: surface,
        primaryTextColor: text,
        primaryBorderColor: border,
        secondaryColor: layer2,
        secondaryTextColor: text,
        secondaryBorderColor: border,
        tertiaryColor: layer1,
        tertiaryTextColor: text,
        tertiaryBorderColor: border,
        lineColor: secondary,
        textColor: text,
        mainBkg: surface,
        secondBkg: layer2,
        mainContrastColor: text,
        darkTextColor: text,
        titleColor: text,
        nodeTextColor: text,
        nodeBorder: border,
        clusterBkg: layer1,
        clusterTextColor: text,
        clusterBorder: border,
        edgeLabelBackground: banner,
        edgeLabelColor: secondary,
        actorBkg: surface,
        actorBorder: border,
        actorTextColor: text,
        actorLineColor: secondary,
        signalColor: secondary,
        signalTextColor: text,
        labelBoxBkgColor: surface,
        labelBoxBorderColor: border,
        labelTextColor: text,
        loopTextColor: secondary,
        noteBkgColor: layer2,
        noteTextColor: text,
        noteBorderColor: border,
        activationBkgColor: layer2,
        activationBorderColor: brand,
        sequenceNumberColor: banner,
        errorBkgColor: surface,
        errorTextColor: error,
        ...Object.fromEntries(scale.flatMap((color, index) => [
          [`cScale${index}`, color],
          [`cScaleInv${index}`, scaleLine[index]],
        ])),
      };
    }

    let mermaidPromise;
    let renderSequence = 0;

    /** Load the vendored Mermaid chunk once; a failed load can be retried. */
    function loadMermaid() {
      if (mermaidPromise === undefined) {
        mermaidPromise = Promise.resolve(require.async('./client.mermaid.js')).then((mod) => {
          const mermaid = mod?.default ?? mod;
          if (typeof mermaid?.render !== 'function' || typeof mermaid?.initialize !== 'function') {
            throw new Error('Mermaid chunk did not export a valid renderer');
          }
          return mermaid;
        }).catch((error) => {
          mermaidPromise = undefined;
          throw error;
        });
      }
      return mermaidPromise;
    }

    async function renderDiagram(mermaid, code) {
      const id = `dsh-mermaid-${++renderSequence}`;
      try {
        const { svg } = await mermaid.render(id, code);
        return svg;
      } finally {
        // Mermaid appends a temporary error element (`#d<id>`) to document.body on syntax errors.
        document.getElementById(id)?.remove();
        document.getElementById(`d${id}`)?.remove();
      }
    }

    function describeError(error) {
      const message = error instanceof Error ? error.message : String(error);
      return message.replace(/^Error:\s*/, '').trim() || 'Unknown Mermaid error';
    }

    async function copyText(text) {
      if (navigator.clipboard?.writeText !== undefined) {
        return navigator.clipboard.writeText(text);
      }
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }

    /** Subscribe to DSH light/dark switches and OS scheme changes in one place. */
    function useThemeRevision() {
      const [revision, setRevision] = React.useState(0);
      React.useEffect(() => {
        let frame = 0;
        const schedule = () => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => setRevision((value) => value + 1));
        };
        const observer = new MutationObserver(schedule);
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class', 'style', 'data-theme', 'data-ds-theme-source'],
        });
        observer.observe(document.body, {
          attributes: true,
          attributeFilter: ['class', 'style', 'data-theme'],
        });
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        media.addEventListener('change', schedule);
        return () => {
          cancelAnimationFrame(frame);
          observer.disconnect();
          media.removeEventListener('change', schedule);
        };
      }, []);
      return revision;
    }

    function MermaidFenceLayer({ lang, code, streaming, children, t }) {
      const enabled = isMermaidFence(lang) && code.trim().length > 0;
      const themeRevision = useThemeRevision();
      const [view, setView] = React.useState('diagram');
      const [fit, setFit] = React.useState(true);
      const [copied, setCopied] = React.useState(false);
      const [attempt, setAttempt] = React.useState(0);
      const [result, setResult] = React.useState(null);
      const timerRef = React.useRef(0);

      React.useEffect(() => () => clearTimeout(timerRef.current), []);

      React.useEffect(() => {
        if (!enabled || streaming) return undefined;
        let cancelled = false;
        const key = `${code}\u0000${themeRevision}\u0000${attempt}`;
        setResult((previous) => ({ key, status: 'loading', svg: previous?.svg }));

        const run = async () => {
          let mermaid;
          try {
            mermaid = await loadMermaid();
          } catch (error) {
            if (!cancelled) {
              console.error('[dsh-mermaid-renderer] Could not load Mermaid:', error);
              setResult({ key, status: 'error', kind: 'load', error: describeError(error) });
            }
            return;
          }
          if (cancelled) return;
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'strict',
            darkMode: isDarkTheme(),
            theme: 'base',
            themeVariables: readThemeVariables(),
          });
          try {
            const svg = await renderDiagram(mermaid, code);
            if (!cancelled) setResult({ key, status: 'ready', svg });
          } catch (error) {
            if (!cancelled) {
              console.error('[dsh-mermaid-renderer] Could not render diagram:', error);
              setResult({ key, status: 'error', kind: 'syntax', error: describeError(error) });
            }
          }
        };
        run();
        return () => { cancelled = true; };
      }, [enabled, streaming, code, themeRevision, attempt]);

      if (!enabled || streaming) return children;

      const currentKey = `${code}\u0000${themeRevision}\u0000${attempt}`;
      const current = result?.key === currentKey ? result : null;
      const status = current?.status ?? 'loading';
      const svg = current?.svg;
      const onCopy = () => {
        copyText(code).then(() => {
          setCopied(true);
          clearTimeout(timerRef.current);
          timerRef.current = setTimeout(() => setCopied(false), 1500);
        }).catch((error) => {
          console.error('[dsh-mermaid-renderer] Could not copy source:', error);
        });
      };

      return h('div', {
        className: `${PREFIX}-block md-code-block`,
        'data-status': status,
        'aria-busy': status === 'loading',
      },
        h('div', { className: `${PREFIX}-banner`, 'data-code-block-banner': true },
          h('span', { className: `${PREFIX}-lang`, 'data-text-interaction-exclude': '' }, 'mermaid'),
          h('div', { className: `${PREFIX}-actions` },
            status === 'ready' && view === 'diagram' ? h('button', {
              type: 'button',
              className: `${PREFIX}-fit`,
              'aria-pressed': fit,
              onClick: () => setFit((value) => !value),
            }, t('fit')) : null,
            status === 'ready' ? h(Tooltip, { label: t(view === 'diagram' ? 'source' : 'preview'), side: 'top', portal: true },
              h('button', {
                type: 'button',
                className: `${PREFIX}-icon-button`,
                'aria-label': t(view === 'diagram' ? 'source' : 'preview'),
                'aria-pressed': view === 'code',
                onClick: () => setView((value) => (value === 'diagram' ? 'code' : 'diagram')),
              }, view === 'diagram'
                ? h(IconCodeOutlineRegular, { size: 14 })
                : h(IconEyeOutlineRegular, { size: 14 }))) : null,
            h(Tooltip, { label: t(copied ? 'copied' : 'copy'), side: 'top', portal: true },
              h('button', {
                type: 'button',
                className: `${PREFIX}-icon-button`,
                'aria-label': t(copied ? 'copied' : 'copy'),
                onClick: onCopy,
              }, copied
                ? h(IconCheckOutlineRegular, { size: 14 })
                : h(IconCopyOutlineRegular, { size: 14 }))))),
        status === 'error' ? h('div', { className: `${PREFIX}-error`, role: 'alert' },
          h('div', { className: `${PREFIX}-error-head` },
            h('strong', null, t(current.kind === 'load' ? 'loadError' : 'error')),
            current.kind === 'load' ? h(Button, {
              variant: 'ghost',
              size: 'sm',
              onClick: () => setAttempt((value) => value + 1),
            }, t('retry')) : null),
          h('div', { className: `${PREFIX}-error-text` }, current.error)) : null,
        view === 'code' || status === 'error' ? h(CodeBlock, {
          code,
          lang: 'mermaid',
          streaming: false,
          showHeader: false,
        }) : status === 'ready' && svg !== undefined ? h('div', {
            className: `${PREFIX}-canvas`,
            'data-fit': fit,
            tabIndex: 0,
            role: 'region',
            'aria-label': t('diagramRegion'),
            dangerouslySetInnerHTML: { __html: svg },
          }) : h('div', { className: `${PREFIX}-loading`, role: 'status' }, t('loading')));
    }

    const plugin = {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style');
          style.setAttribute('data-plugin', 'dsh-mermaid-renderer');
          style.textContent = CSS;
          document.head.append(style);
          return () => style.remove();
        }, 'dsh-mermaid-renderer: stylesheet');
        ctx.effect(() => ctx.locale.register(NS, 'en', {
          fit: 'Fit width',
          source: 'Code',
          preview: 'Diagram',
          copy: 'Copy',
          copied: 'Copied',
          loading: 'Rendering diagram…',
          error: 'Diagram syntax error',
          loadError: 'Could not load the diagram renderer',
          diagramRegion: 'Diagram canvas',
          retry: 'Retry',
        }));
        ctx.effect(() => ctx.locale.register(NS, 'zh', {
          fit: '适应宽度',
          source: '源码',
          preview: '图表',
          copy: '复制',
          copied: '已复制',
          loading: '正在渲染图表…',
          error: '图表语法错误',
          loadError: '图表渲染器加载失败',
          diagramRegion: '图表画布',
          retry: '重试',
        }));
        ctx.slots.inject(SLOT, () => ctx.slots.register({
          name: SLOT,
          id: 'dsh-mermaid-renderer/fence',
          order: 10,
          locale: NS,
        }, MermaidFenceLayer));
      },
    };

    // Exposed for Node unit tests; ignored by Cordis.
    plugin._internal = { isMermaidFence, MERMAID_LANGS };
    return plugin;
  },
});
