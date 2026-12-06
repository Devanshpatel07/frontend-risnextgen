import fs from 'node:fs';
import path from 'node:path';

/**
 * Work around enhanced-resolve escaping literal `#` characters as `\0#`
 * when the project workspace path itself contains `#` (e.g. `E:\C#\risnext`).
 * No-ops immediately when the working directory contains no `#` (e.g. Vercel/CI).
 */
if (!process.cwd().includes('#')) {
  process.exit(0);
}

const root = process.cwd();

const tailwindTargets = [
  path.join(root, 'node_modules', '@tailwindcss', 'node', 'dist', 'index.js'),
  path.join(root, 'node_modules', '@tailwindcss', 'node', 'dist', 'index.mjs'),
];

for (const file of tailwindTargets) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');
  const nextContent = content.replace(
    /e\.resolve\(\{\},t,r,\{\},\(l,o\)=>\{if\(l\)return i\(l\);n\(o\)\}\)/g,
    'e.resolve({},t,r,{},(l,o)=>{if(l)return i(l);n(typeof o==="string"?o.replace(/\\0#/g,"#"):o)})'
  );
  if (nextContent !== content) {
    fs.writeFileSync(file, nextContent, 'utf8');
  }
}

const nextTracePlugin = path.join(
  root,
  'node_modules',
  'next',
  'dist',
  'build',
  'webpack',
  'plugins',
  'next-trace-entrypoints-plugin.js'
);

if (fs.existsSync(nextTracePlugin)) {
  const traceContent = fs.readFileSync(nextTracePlugin, 'utf8');
  if (!traceContent.includes('__risSanitizedResult') && traceContent.includes('resolve([\n                                    result,')) {
    const patchedTrace = traceContent.replace(
      'resolve([\n                                    result,',
      'resolve([/* __risSanitizedResult */ typeof result === "string" ? result.replace(/\\0#/g, "#") : result,'
    );
    if (patchedTrace !== traceContent) {
      fs.writeFileSync(nextTracePlugin, patchedTrace, 'utf8');
    }
  }
}

const flightManifestPlugin = path.join(
  root,
  'node_modules',
  'next',
  'dist',
  'build',
  'webpack',
  'plugins',
  'flight-manifest-plugin.js'
);

if (fs.existsSync(flightManifestPlugin)) {
  const fmContent = fs.readFileSync(flightManifestPlugin, 'utf8');
  const needle =
    "let resource = mod.type === 'css/mini-extract' ? mod.identifier().slice(mod.identifier().lastIndexOf('!') + 1) : mod.resource;";
  if (!fmContent.includes('__risSanitizedResource') && fmContent.includes(needle)) {
    const patchedFm = fmContent.replace(
      needle,
      `${needle}\n                /* __risSanitizedResource */ if (typeof resource === 'string') resource = resource.replace(/\\0#/g, '#');`
    );
    if (patchedFm !== fmContent) {
      fs.writeFileSync(flightManifestPlugin, patchedFm, 'utf8');
    }
  }
}

