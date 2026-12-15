// The hard rules from CLAUDE.md as checks that fail CI, so they hold without anyone remembering them.
// Run: npm run guards. Each rule says what it protects; an exception goes in ALLOW with its reason.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const DASH = String.fromCharCode(0x2014);
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'shots', 'server/dist', '__pycache__']);
const TEXT = /\.(ts|tsx|js|mjs|cjs|md|css|html|json|yml|yaml|txt|py|sh)$/;

// File (repo path) to the rules it may break, each with why.
const ALLOW = {
  'src/shared/progress.ts': { random: 'heroId: a save id, decides no outcome' },
  'src/shared/names.ts': { random: 'drawNames: a cosmetic draw of names, the room passes its own rng' },
};

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name), rel = relative(ROOT, full).split(sep).join('/');
    if (SKIP_DIRS.has(name) || SKIP_DIRS.has(rel)) continue;
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (TEXT.test(name) && name !== 'package-lock.json' && st.size < 2_000_000) out.push(rel);
  }
  return out;
};

// Blank out comments so rules about code don't trip on prose (keeps line numbers).
const stripComments = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

const fails = [];
const fail = (rule, file, line, why) => {
  if (ALLOW[file]?.[rule]) return;
  fails.push(`${file}:${line}  [${rule}] ${why}`);
};
const eachLine = (text, fn) => text.split('\n').forEach((l, i) => fn(l, i + 1));

const files = walk(ROOT);
for (const file of files) {
  const raw = readFileSync(file, 'utf8');
  const code = /\.(ts|tsx|js|mjs|cjs)$/.test(file) ? stripComments(raw) : '';

  // No em dashes anywhere (docs, UI copy, comments). Tests may name one in a check that it's absent.
  eachLine(raw, (l, n) => {
    if (!l.includes(DASH)) return;
    if (file.startsWith('tests/') && /toMatch|toContain|includes\(/.test(l)) return;
    fail('emdash', file, n, 'em dash; use a colon, comma or full stop');
  });

  if (!code) continue;
  const inSim = file.startsWith('src/sim/'), inShared = file.startsWith('src/shared/');

  // The room decides everything with its seeded Rng: Math.random never touches the rules.
  if (inSim || inShared)
    eachLine(code, (l, n) => /\bMath\.random\b/.test(l) && fail('random', file, n, "Math.random in the rules; use the room's seeded Rng"));

  // Layers: shared is pure and isomorphic, sim never reaches into drawing.
  eachLine(code, (l, n) => {
    const m = l.match(/^\s*(import|export)\s+(type\s+)?[^'"]*from\s+['"]([^'"]+)['"]/) || l.match(/import\(\s*['"]([^'"]+)['"]\s*\)/);
    if (!m) return;
    const spec = m[3] ?? m[1], typeOnly = !!m[2];
    const reaches = (layer) => spec.startsWith('.') && new RegExp(`(^|/)${layer}/`).test(spec);
    if (inShared && reaches('client')) fail('layers', file, n, 'src/shared imports src/client');
    if (inShared && reaches('sim') && !typeOnly) fail('layers', file, n, 'src/shared imports src/sim (only `import type` may)');
    if (inSim && reaches('client')) fail('layers', file, n, 'src/sim imports src/client');
  });
  if (inSim || inShared)
    eachLine(code, (l, n) => /(^|[^.\w])(document|localStorage|sessionStorage|requestAnimationFrame)\s*[.(]/.test(l) && fail('layers', file, n, 'browser API in the rules; it belongs in src/client'));

  // No external hosts at runtime: everything is bundled, online talks only to /api/*.
  if (file.startsWith('src/'))
    eachLine(code, (l, n) => {
      const urls = l.match(/https?:\/\/[^\s'"`)]+/g) ?? [];
      for (const u of urls) if (!/^https?:\/\/(localhost|127\.0\.0\.1|www\.w3\.org)/.test(u)) fail('hosts', file, n, `external host at runtime: ${u}`);
    });
}

if (fails.length) {
  console.error(`guards: ${fails.length} problem(s)\n` + fails.join('\n'));
  console.error('\nEach rule is a hard rule in CLAUDE.md. Fix the code; an exception goes in ALLOW in scripts/guards.mjs with its reason.');
  process.exit(1);
}
console.log(`guards: ${files.length} files clean (emdash, random, layers, hosts)`);
