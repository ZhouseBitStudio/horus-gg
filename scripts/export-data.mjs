// Dumps every dataset in src/data to plain JSON (no UI, no design).
// Usage: node scripts/export-data.mjs [outputDir]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire, stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';

const ROOT = process.cwd();
const OUT_DIR = path.resolve(process.argv[2] || 'data-export');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const require = createRequire(import.meta.url);
const moduleCache = new Map();

function loadTsModule(relPath) {
  const absPath = path.resolve(ROOT, relPath);
  if (moduleCache.has(absPath)) return moduleCache.get(absPath).exports;

  const src = fs.readFileSync(absPath, 'utf8');
  let js = stripTypeScriptTypes(src, { mode: 'transform', sourceUrl: absPath });
  js = js
    .replace(/^\s*import\s+\*\s+as\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/gm, 'const $1 = require("$2");')
    .replace(/^\s*import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?/gm, (_, names, spec) => {
      const mapped = names.replace(/\b(\w+)\s+as\s+(\w+)\b/g, '$1: $2');
      return `const {${mapped}} = require("${spec}");`;
    })
    .replace(/^\s*import\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/gm, 'const $1 = require("$2").default || require("$2");')
    .replace(/^\s*export\s+(const|let|var|function|async\s+function|class)\s+/gm, '$1 ')
    .replace(/^\s*export\s+\{([^}]+)\};?/gm, '');

  const mod = { exports: {} };
  moduleCache.set(absPath, mod);

  const exportNames = [];
  for (const m of src.matchAll(/^\s*export\s+(?:const|let|var|function|class)\s+(\w+)/gm)) {
    exportNames.push(m[1]);
  }
  const exportFooter = exportNames.map((n) => `if (typeof ${n} !== 'undefined') exports.${n} = ${n};`).join('\n');

  const dir = path.dirname(absPath);
  const localRequire = (spec) => {
    if (spec.startsWith('.')) {
      if (spec.endsWith('.json')) {
        const jsonFile = path.resolve(dir, spec);
        if (fs.existsSync(jsonFile)) return JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
      }
      const candidate = path.resolve(dir, spec);
      const tsFile = fs.existsSync(candidate + '.ts') ? candidate + '.ts' : candidate;
      if (fs.existsSync(tsFile)) return loadTsModule(path.relative(ROOT, tsFile));
      return {};
    }
    return require(spec);
  };

  const fn = new vm.Script(
    `(function(exports, require, module, __filename, __dirname) {\n${js}\n${exportFooter}\n})`,
    { filename: absPath }
  );
  fn.runInThisContext()(mod.exports, localRequire, mod, absPath, dir);
  return mod.exports;
}

const jsonReplacer = (_key, value) => {
  if (typeof value === 'bigint') return value.toString();
  if (value instanceof Map) return Object.fromEntries(value);
  if (value instanceof Set) return [...value];
  return value;
};

const describe = (value) => {
  if (Array.isArray(value)) return `array(${value.length})`;
  if (value && typeof value === 'object') return `object(${Object.keys(value).length} keys)`;
  return typeof value;
};

fs.mkdirSync(path.join(OUT_DIR, 'raw'), { recursive: true });

const files = fs.readdirSync(DATA_DIR).sort();
const manifest = [];
const combined = {};

for (const file of files) {
  const ext = path.extname(file);
  if (ext !== '.ts' && ext !== '.json') continue;
  if (file.endsWith('.d.ts')) continue;
  const name = path.basename(file, ext);
  const datasetKey = ext === '.json' ? `${name}-json` : name;
  const entry = { file: `src/data/${file}`, dataset: datasetKey, exports: {}, error: null };

  try {
    let exportsObj;
    if (ext === '.json') {
      exportsObj = { data: JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8')) };
    } else {
      exportsObj = { ...loadTsModule(path.relative(ROOT, path.join(DATA_DIR, file))) };
    }

    const serializable = {};
    for (const [key, value] of Object.entries(exportsObj)) {
      if (typeof value === 'function' || value === undefined) continue;
      serializable[key] = value;
      entry.exports[key] = describe(value);
    }

    const json = JSON.stringify(serializable, jsonReplacer, 2);
    fs.writeFileSync(path.join(OUT_DIR, 'raw', `${datasetKey}.json`), json);
    combined[datasetKey] = serializable;
    entry.bytes = Buffer.byteLength(json);
  } catch (error) {
    entry.error = String(error && error.message ? error.message : error);
  }
  manifest.push(entry);
}

fs.writeFileSync(path.join(OUT_DIR, 'all-data.json'), JSON.stringify(combined, jsonReplacer, 2));

const totalBytes = manifest.reduce((sum, e) => sum + (e.bytes || 0), 0);
const failed = manifest.filter((e) => e.error);
const lines = [
  '# HORUS GG - complete data export',
  '',
  'Raw data only: every dataset under `src/data` exported to plain JSON.',
  'No components, styles, images or page design are included.',
  '',
  `- Datasets: ${manifest.length - failed.length} exported${failed.length ? `, ${failed.length} failed` : ''}`,
  `- Total size: ${(totalBytes / 1024).toFixed(1)} KB`,
  '- `all-data.json`: every dataset in one file, keyed by source file name.',
  '- `raw/<name>.json`: one file per source dataset.',
  '',
  '## Datasets',
  '',
  '| dataset | exports | size |',
  '| --- | --- | --- |',
];
for (const e of manifest) {
  const exportsLabel = Object.entries(e.exports).map(([k, v]) => `${k}: ${v}`).join('<br>') || (e.error ? `FAILED: ${e.error}` : '-');
  lines.push(`| ${e.dataset} | ${exportsLabel} | ${e.bytes ? `${(e.bytes / 1024).toFixed(1)} KB` : '-'} |`);
}
fs.writeFileSync(path.join(OUT_DIR, 'README.md'), lines.join('\n') + '\n');

console.log(`exported ${manifest.length - failed.length}/${manifest.length} datasets to ${OUT_DIR}`);
for (const e of failed) console.log(`FAILED ${e.dataset}: ${e.error}`);
