#!/usr/bin/env node
/**
 * Bundles Mermaid into a self-contained DSH client chunk (`client.mermaid.js`).
 *
 * DSH serves package-local chunks named `client.<name>.js` next to `client.js`
 * on demand, so the 5 MB renderer is fetched only when a Mermaid fence settles.
 * Use `--from <dir>` to resolve esbuild and mermaid from an isolated install,
 * and `--check` to verify that the committed chunk matches the installed Mermaid.
 */
import { createRequire } from 'node:module';
import { existsSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(packageDir, 'client.mermaid.js');

function parseArgs(argv) {
  let check = false;
  let from = packageDir;
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--check') {
      check = true;
    } else if (argv[index] === '--from' && argv[index + 1] !== undefined) {
      from = path.resolve(argv[index + 1]);
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${argv[index] ?? ''}. Usage: node scripts/build-mermaid.mjs [--check] [--from <dir>]`);
    }
  }
  return { check, from };
}

export async function buildMermaid({ check = false, from = packageDir } = {}) {
  const requireFrom = createRequire(path.join(from, 'package.json'));
  const { version: mermaidVersion } = requireFrom('mermaid/package.json');
  const { build } = requireFrom('esbuild');

  const result = await build({
    stdin: {
      contents: 'import mermaid from "mermaid";\nmodule.exports = mermaid;\n',
      resolveDir: from,
      loader: 'js',
    },
    bundle: true,
    format: 'cjs',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    legalComments: 'eof',
    logLevel: 'silent',
    banner: {
      js: [
        `// Generated from mermaid@${mermaidVersion} by scripts/build-mermaid.mjs. Do not edit.`,
        'window.__ModuleLoader__.load({',
        "  id: 'dsh-mermaid-renderer',",
        "  chunk: 'client.mermaid.js',",
        '  factory(require) {',
        '    const module = { exports: {} };',
        '    const exports = module.exports;',
      ].join('\n'),
    },
    footer: {
      js: '    return module.exports;\n  },\n});\n',
    },
    write: false,
  });

  const output = result.outputFiles.find((file) => file.path.endsWith('.js'))?.text
    ?? result.outputFiles[0]?.text;
  if (typeof output !== 'string' || output.length === 0) {
    throw new Error('esbuild produced no output for client.mermaid.js');
  }

  const current = existsSync(outputPath) ? readFileSync(outputPath, 'utf8') : undefined;
  if (check) {
    if (current !== output) {
      throw new Error('client.mermaid.js is stale; run pnpm --filter dsh-mermaid-renderer build');
    }
    return { changed: false, bytes: Buffer.byteLength(output), mermaidVersion };
  }
  if (current !== output) {
    writeFileSync(outputPath, output);
    // DSH versions sibling chunks by the entry artifact's filesystem generation.
    const now = new Date();
    utimesSync(path.join(packageDir, 'client.js'), now, now);
  }
  return { changed: current !== output, bytes: Buffer.byteLength(output), mermaidVersion };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const options = parseArgs(process.argv.slice(2));
    const result = await buildMermaid(options);
    const action = options.check ? 'verified' : result.changed ? 'wrote' : 'unchanged';
    console.log(`[dsh-mermaid-renderer] ${action} client.mermaid.js (mermaid@${result.mermaidVersion}, ${(result.bytes / 1024 / 1024).toFixed(2)} MiB)`);
  } catch (error) {
    console.error('[dsh-mermaid-renderer] Failed to build client.mermaid.js:', error);
    process.exitCode = 1;
  }
}
