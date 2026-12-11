import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');

const ReactStub = {
  Fragment: 'Fragment',
  createElement: (type, props, ...children) => ({ type, props, children }),
  useState: (initial) => [initial, () => {}],
  useEffect: () => {},
  useRef: (initial) => ({ current: initial }),
};

function load() {
  let registration;
  const styles = new Set();
  const requested = [];
  const primitivesStub = {
    Button: 'Button',
    CodeBlock: 'CodeBlock',
    IconCheckOutlineRegular: 'IconCheckOutlineRegular',
    IconCodeOutlineRegular: 'IconCodeOutlineRegular',
    IconCopyOutlineRegular: 'IconCopyOutlineRegular',
    IconEyeOutlineRegular: 'IconEyeOutlineRegular',
    Tooltip: 'Tooltip',
  };
  const documentStub = {
    createElement: (tag) => ({
      tagName: tag.toUpperCase(),
      textContent: '',
      setAttribute() {},
      remove() { styles.delete(this); },
    }),
    head: { append(node) { styles.add(node); } },
  };
  runInNewContext(source, {
    window: { __ModuleLoader__: { load(value) { registration = value; } } },
    document: documentStub,
  });
  assert.equal(registration.id, 'dsh-mermaid-renderer');
  const plugin = registration.factory((id) => {
    requested.push(id);
    if (id === 'react') return ReactStub;
    if (id === '@deepseek-ai/dsh-client-ui-primitives') return primitivesStub;
    assert.fail(`unexpected module: ${id}`);
  });
  return { plugin, styles, requested };
}

test('recognizes mermaid fences and diagram-family aliases case-insensitively', () => {
  const { plugin } = load();
  const { isMermaidFence } = plugin._internal;
  for (const lang of ['mermaid', 'Mermaid', 'flowchart', 'mindmap', 'sequenceDiagram', 'stateDiagram-v2', 'xychart-beta']) {
    assert.equal(isMermaidFence(lang), true, lang);
  }
  for (const lang of ['', 'js', 'typescript', 'diff', 'math', 'bash', 'json', undefined, null]) {
    assert.equal(isMermaidFence(lang), false, String(lang));
  }
});

test('passes non-Mermaid and streaming fences through as plain code blocks', () => {
  const { plugin, styles, requested } = load();
  assert.deepEqual(requested, ['react', '@deepseek-ai/dsh-client-ui-primitives']);
  const entries = [];
  const dictionaries = {};
  const cleanups = [];
  plugin.apply({
    effect(callback) { cleanups.push(callback()); },
    locale: {
      register(ns, locale, dict) {
        assert.equal(ns, 'mermaid-renderer');
        dictionaries[locale] = dict;
        return () => {};
      },
    },
    slots: {
      inject(name, callback) {
        assert.equal(name, 'conversation.chat.markdown.fence');
        callback();
      },
      register(options, Component) {
        entries.push({ options, Component });
        return () => {};
      },
    },
  });

  assert.equal(entries.length, 1);
  assert.equal(entries[0].options.id, 'dsh-mermaid-renderer/fence');
  assert.equal(entries[0].options.locale, 'mermaid-renderer');
  assert.deepEqual(Object.keys(dictionaries.en).sort(), Object.keys(dictionaries.zh).sort());

  assert.equal(styles.size, 1);
  for (const cleanup of cleanups.reverse()) cleanup();
  assert.equal(styles.size, 0);

  const plain = entries[0].Component({ lang: 'typescript', code: 'const a = 1;', streaming: false, children: 'plain' });
  assert.equal(plain, 'plain');
  const streaming = entries[0].Component({ lang: 'mermaid', code: 'flowchart TB', streaming: true, children: 'streaming' });
  assert.equal(streaming, 'streaming');
});
