#!/usr/bin/env node
/**
 * Knowledge Atlas — Zero-Dependency Static Consistency Validator
 * Checks registry.js schema, framework.css @layer & zero-@import,
 * JS syntax across repos, starter template integrity, and migration state.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DESIGN_PATTERNS_ROOT = path.resolve(ROOT, '..', 'design-patterns-guide');
const INVESTMENT_ROOT = path.resolve(ROOT, '..', 'investment-guide');
const K8S_ROOT = path.resolve(ROOT, '..', 'k8s-guide');
const CONTAINERS_ROOT = path.resolve(ROOT, '..', 'containers-guide');
const TERRAFORM_ROOT = path.resolve(ROOT, '..', 'terraform-guide');

const VALID_ACCENTS = new Set(['teal', 'emerald', 'blue', 'amber', 'violet', 'rose']);
const CONSOLE_ITEM_LIMIT = 5;

const argv = process.argv.slice(2);
let VERBOSE = false;
let WRITE_REPORT = true;
let REPORT_PATH = path.join(ROOT, '.cache', 'validate-report.log');

for (let i = 0; i < argv.length; i += 1) {
  const arg = argv[i];
  if (arg === '--verbose' || arg === '-v') {
    VERBOSE = true;
  } else if (arg === '--no-report') {
    WRITE_REPORT = false;
  } else if (arg === '--report') {
    const next = argv[i + 1];
    if (next && !next.startsWith('-')) {
      REPORT_PATH = path.resolve(process.cwd(), next);
      i += 1;
    }
  } else if (arg === '--help' || arg === '-h') {
    console.log('Usage: node scripts/validate.mjs [--verbose|-v] [--report <path>] [--no-report]');
    process.exit(0);
  }
}

let passed = 0;
let failed = 0;
let registryContainersEntry = null;
let registryTerraformEntry = null;
const registryRepoIds = [];
const reportLines = [];

function pass(label, detail = '') {
  passed += 1;
  const line = `PASS  ${label}${detail ? ` — ${detail}` : ''}`;
  reportLines.push(line);
  if (VERBOSE) {
    console.log(line);
  }
}

function info(message) {
  const line = `INFO  ${message}`;
  reportLines.push(line);
  if (VERBOSE) {
    console.log(line);
  }
}

function fail(label, detail = '', allItems = null) {
  failed += 1;
  const consoleLine = `FAIL  ${label}${detail ? ` — ${detail}` : ''}`;
  console.error(consoleLine);
  if (Array.isArray(allItems) && allItems.length > 0) {
    reportLines.push(`FAIL  ${label} — ${allItems.length} item(s)`);
    for (const item of allItems) {
      reportLines.push(`FAIL_ITEM  [${label}]  ${item}`);
    }
  } else {
    reportLines.push(consoleLine);
  }
}

function formatCappedItems(items, noun) {
  const preview = items.slice(0, CONSOLE_ITEM_LIMIT).join('; ');
  const extra = items.length > CONSOLE_ITEM_LIMIT ? ` (+${items.length - CONSOLE_ITEM_LIMIT} more in report)` : '';
  return `${items.length} ${noun}: ${preview}${extra}`;
}

function assertValidHttpsUrl(value, context) {
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') {
      throw new Error(`Invalid protocol ${u.protocol}`);
    }
  } catch (err) {
    throw new Error(`${context}: invalid URL "${value}" (${err.message})`);
  }
}

function collectJsFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '.cache') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectJsFiles(full, results);
    } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.mjs'))) {
      results.push(full);
    }
  }
  return results;
}

// 1. Validate registry.js via node:vm
try {
  const regPath = path.join(ROOT, 'framework', 'v1', 'registry.js');
  const code = fs.readFileSync(regPath, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: 'registry.js' });

  const reg = sandbox.window.KA_REGISTRY;
  if (!reg || typeof reg !== 'object') {
    throw new Error('window.KA_REGISTRY is missing');
  }
  if (!reg.version) throw new Error('registry.version is required');

  const hub = reg.hub;
  if (!hub) throw new Error('registry.hub is required');
  for (const key of ['title', 'zhTitle', 'tagline', 'url', 'showcaseUrl', 'repoUrl']) {
    if (!hub[key] || typeof hub[key] !== 'string') {
      throw new Error(`hub.${key} is missing`);
    }
  }
  assertValidHttpsUrl(hub.url, 'hub.url');
  assertValidHttpsUrl(hub.showcaseUrl, 'hub.showcaseUrl');
  assertValidHttpsUrl(hub.repoUrl, 'hub.repoUrl');

  if (!Array.isArray(reg.categories) || reg.categories.length === 0) {
    throw new Error('registry.categories must be a non-empty array');
  }
  const catIds = new Set();
  for (const cat of reg.categories) {
    if (!cat.id || !cat.label) throw new Error('Every category requires id and label');
    catIds.add(cat.id);
  }

  if (!Array.isArray(reg.repos) || reg.repos.length === 0) {
    throw new Error('registry.repos must be a non-empty array');
  }

  const repoIds = new Set();
  const requiredFields = [
    'id',
    'title',
    'zhTitle',
    'category',
    'categoryLabel',
    'accent',
    'url',
    'repoUrl',
    'summary',
    'tags',
    'topicCount',
    'updatedAt'
  ];

  for (const r of reg.repos) {
    for (const field of requiredFields) {
      if (r[field] === undefined || r[field] === null || r[field] === '') {
        throw new Error(`Repo "${r.id || 'unknown'}" missing required field "${field}"`);
      }
    }
    if (repoIds.has(r.id)) throw new Error(`Duplicate repo id "${r.id}"`);
    repoIds.add(r.id);
    registryRepoIds.push(r.id);

    if (!VALID_ACCENTS.has(r.accent)) {
      throw new Error(`Repo "${r.id}" has invalid accent "${r.accent}"`);
    }
    if (!catIds.has(r.category) || r.category === 'all') {
      throw new Error(`Repo "${r.id}" category "${r.category}" not found in categories`);
    }
    if (!Array.isArray(r.tags) || r.tags.length === 0) {
      throw new Error(`Repo "${r.id}" tags must be a non-empty array`);
    }
    if (typeof r.topicCount !== 'number' || r.topicCount < 0) {
      throw new Error(`Repo "${r.id}" topicCount must be a non-negative number`);
    }
    assertValidHttpsUrl(r.url, `repos[${r.id}].url`);
    assertValidHttpsUrl(r.repoUrl, `repos[${r.id}].repoUrl`);
    if (r.id === 'containers-guide') {
      registryContainersEntry = r;
    }
    if (r.id === 'terraform-guide') {
      registryTerraformEntry = r;
    }
  }

  pass('registry.js schema', `${reg.repos.length} repos, ${reg.categories.length} categories`);
} catch (err) {
  fail('registry.js schema', err.message);
}

// 2. Validate framework.css (@layer, zero @import & design tokens)
try {
  const cssPath = path.join(ROOT, 'framework', 'v1', 'framework.css');
  const css = fs.readFileSync(cssPath, 'utf8');
  if (!css.includes('@layer ka.reset, ka.tokens, ka.base, ka.shell, ka.components;')) {
    throw new Error('Missing @layer declaration order');
  }
  if (/^\s*@import\b/m.test(css)) {
    throw new Error('framework.css must not use @import statements');
  }
  for (const accent of VALID_ACCENTS) {
    if (!css.includes(`[data-ka-accent="${accent}"]`)) {
      throw new Error(`Missing accent token block for "${accent}"`);
    }
  }
  const requiredTokens = [
    '--ka-space-1',
    '--ka-space-4',
    '--ka-space-8',
    '--ka-space-16',
    '--ka-text-xs',
    '--ka-text-sm',
    '--ka-text-md',
    '--ka-text-base',
    '--ka-text-lg',
    '--ka-text-xl',
    '--ka-text-2xl',
    '--ka-text-3xl',
    '--ka-leading-tight',
    '--ka-leading-snug',
    '--ka-leading-normal',
    '--ka-radius-xs',
    '--ka-radius-sm',
    '--ka-radius-md',
    '--ka-radius-lg',
    '--ka-radius-pill',
    '--ka-duration-fast',
    '--ka-duration-base',
    '--ka-duration-slow',
    '--ka-ease-standard',
    '--ka-z-base',
    '--ka-z-sticky',
    '--ka-z-drawer',
    '--ka-z-header',
    '--ka-z-popover',
    '--ka-z-modal',
    '--ka-tok-kw',
    '--ka-tok-type',
    '--ka-tok-str',
    '--ka-tok-cmt',
    '--ka-tok-num',
    '--ka-tok-fn',
    '--ka-backdrop',
    '--ka-grid-line',
    '--ka-grid-axis',
    '--ka-ok-fg',
    '--ka-warn-fg',
    '--ka-danger-fg',
    '--ka-info-fg',
    '--ka-diff-add-fg',
    '--ka-diff-add-bg',
    '--ka-diff-chg-fg',
    '--ka-diff-chg-bg',
    '--ka-diff-del-fg',
    '--ka-diff-del-bg',
    '--ka-diff-rep-fg',
    '--ka-diff-rep-bg',
    '--ka-chart-1',
    '--ka-chart-2',
    '--ka-chart-3',
    '--ka-chart-4',
    '--ka-chart-5',
    '--ka-chart-6'
  ];
  for (const token of requiredTokens) {
    if (!css.includes(`${token}:`)) {
      throw new Error(`Missing required design token "${token}"`);
    }
  }
  pass('framework.css structure', `${css.split('\n').length} lines, @layer enabled, 0 @import, ${requiredTokens.length} core tokens verified`);
} catch (err) {
  fail('framework.css structure', err.message);
}

// 2b. Validate DESIGN.md & showcase token preview section
const designDocPath = path.join(ROOT, 'DESIGN.md');
if (fs.existsSync(designDocPath)) {
  pass('DESIGN.md exists');
} else {
  fail('DESIGN.md exists', 'missing DESIGN.md at repo root');
}

try {
  const showcasePath = path.join(ROOT, 'showcase', 'index.html');
  const showcaseHtml = fs.readFileSync(showcasePath, 'utf8');
  if (!showcaseHtml.includes('id="cat-tokens"')) {
    throw new Error('showcase/index.html missing id="cat-tokens" Design Tokens section');
  }
  pass('showcase/index.html tokens section', 'id="cat-tokens" verified');
} catch (err) {
  fail('showcase/index.html tokens section', err.message);
}

// Resolve mounted sibling repos dynamically from registry.js
const siblingIds =
  registryRepoIds.length > 0
    ? registryRepoIds
    : ['design-patterns-guide', 'investment-guide', 'k8s-guide', 'containers-guide', 'terraform-guide'];
const mountedSiblingRepos = siblingIds
  .map((id) => ({ name: id, dir: path.resolve(ROOT, '..', id) }))
  .filter((repo) => fs.existsSync(repo.dir));

// 3. Syntax check all JS/MJS files via node --check
const jsFiles = collectJsFiles(ROOT);
for (const repo of mountedSiblingRepos) {
  jsFiles.push(...collectJsFiles(repo.dir));
}

for (const file of jsFiles) {
  const rel = path.relative(path.resolve(ROOT, '..'), file);
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    pass(`js syntax (${rel})`);
  } catch (err) {
    fail(`js syntax (${rel})`, err.stderr ? err.stderr.toString().trim() : err.message);
  }
}

// 4. Starter template integrity
const starterFiles = [
  '.nojekyll',
  'AGENTS.md',
  'README.md',
  'site.config.js',
  'index.html',
  path.join('topics', '_template', 'index.html')
];
for (const rel of starterFiles) {
  const full = path.join(ROOT, 'templates', 'repo-starter', rel);
  if (fs.existsSync(full)) {
    pass(`starter template (${rel})`);
  } else {
    fail(`starter template (${rel})`, 'missing file');
  }
}

// 5. Design Patterns Guide migration check (when present)
if (fs.existsSync(DESIGN_PATTERNS_ROOT)) {
  const dpMigrated = fs.existsSync(path.join(DESIGN_PATTERNS_ROOT, 'site.config.js'));
  if (dpMigrated) {
    for (const reqFile of ['.nojekyll', 'AGENTS.md', 'site.config.js']) {
      if (fs.existsSync(path.join(DESIGN_PATTERNS_ROOT, reqFile))) {
        pass(`design-patterns-guide (${reqFile})`);
      } else {
        fail(`design-patterns-guide (${reqFile})`, 'missing required file');
      }
    }
    for (const legacyFile of [path.join('shared', 'theme.css'), path.join('shared', 'layout.js')]) {
      if (!fs.existsSync(path.join(DESIGN_PATTERNS_ROOT, legacyFile))) {
        pass(`design-patterns-guide legacy removed (${legacyFile})`);
      } else {
        fail(`design-patterns-guide legacy removed (${legacyFile})`, 'old shared file still exists');
      }
    }
  } else {
    info('design-patterns-guide not yet migrated; skipping migration assertions.');
  }
}

// 6. Investment Guide migration check (when present)
if (fs.existsSync(INVESTMENT_ROOT)) {
  const investMigrated = fs.existsSync(path.join(INVESTMENT_ROOT, 'site.config.js'));
  if (investMigrated) {
    for (const reqFile of ['.nojekyll', 'AGENTS.md', 'site.config.js', path.join('shared', 'invest.css')]) {
      if (fs.existsSync(path.join(INVESTMENT_ROOT, reqFile))) {
        pass(`investment-guide (${reqFile})`);
      } else {
        fail(`investment-guide (${reqFile})`, 'missing required file');
      }
    }
    for (const legacyFile of [path.join('shared', 'theme.css'), path.join('shared', 'nav.js')]) {
      if (!fs.existsSync(path.join(INVESTMENT_ROOT, legacyFile))) {
        pass(`investment-guide legacy removed (${legacyFile})`);
      } else {
        fail(`investment-guide legacy removed (${legacyFile})`, 'old shared file still exists');
      }
    }
  } else {
    info('investment-guide not yet migrated; skipping migration assertions.');
  }
}

// 7. Kubernetes Guide migration check (when present)
if (fs.existsSync(K8S_ROOT)) {
  const k8sMigrated = fs.existsSync(path.join(K8S_ROOT, 'site.config.js'));
  if (k8sMigrated) {
    for (const reqFile of [
      '.nojekyll',
      'AGENTS.md',
      'site.config.js',
      path.join('shared', 'k8s.css'),
      path.join('shared', 'k8s.js')
    ]) {
      if (fs.existsSync(path.join(K8S_ROOT, reqFile))) {
        pass(`k8s-guide (${reqFile})`);
      } else {
        fail(`k8s-guide (${reqFile})`, 'missing required file');
      }
    }
    for (const legacyFile of [
      path.join('shared', 'theme.css'),
      path.join('shared', 'nav.js'),
      'deployment-recreate.yaml',
      'deployment-rolling-update.yaml'
    ]) {
      if (!fs.existsSync(path.join(K8S_ROOT, legacyFile))) {
        pass(`k8s-guide legacy removed (${legacyFile})`);
      } else {
        fail(`k8s-guide legacy removed (${legacyFile})`, 'legacy or duplicate file still exists');
      }
    }
  } else {
    info('k8s-guide not yet migrated; skipping migration assertions.');
  }
}

// 8. Containers Guide integrity & live topic sync check (when present)
if (fs.existsSync(CONTAINERS_ROOT)) {
  const reqFiles = [
    '.nojekyll',
    'AGENTS.md',
    'README.md',
    'site.config.js',
    'index.html',
    path.join('data', 'topics.js'),
    path.join('shared', 'containers.css'),
    path.join('topics', '_template', 'index.html')
  ];
  for (const reqFile of reqFiles) {
    if (fs.existsSync(path.join(CONTAINERS_ROOT, reqFile))) {
      pass(`containers-guide (${reqFile})`);
    } else {
      fail(`containers-guide (${reqFile})`, 'missing required file');
    }
  }

  try {
    const topicsPath = path.join(CONTAINERS_ROOT, 'data', 'topics.js');
    const code = fs.readFileSync(topicsPath, 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox, { filename: 'topics.js' });
    const catalog = sandbox.window.CONTAINER_CATALOG;
    if (!catalog || typeof catalog.getLiveTopics !== 'function') {
      throw new Error('window.CONTAINER_CATALOG.getLiveTopics is missing');
    }
    const liveTopics = catalog.getLiveTopics();
    for (const topic of liveTopics) {
      const htmlPath = path.join(CONTAINERS_ROOT, topic.path);
      if (!fs.existsSync(htmlPath)) {
        throw new Error(`Live topic "${topic.slug}" path missing on disk: ${topic.path}`);
      }
    }
    if (registryContainersEntry && registryContainersEntry.topicCount !== liveTopics.length) {
      throw new Error(
        `registry.js topicCount (${registryContainersEntry.topicCount}) !== live topics (${liveTopics.length})`
      );
    }
    pass('containers-guide live topics & registry sync', `${liveTopics.length} live topic(s) verified`);
  } catch (err) {
    fail('containers-guide live topics & registry sync', err.message);
  }
}

// 9. Terraform Guide integrity & live topic sync check (when present)
if (fs.existsSync(TERRAFORM_ROOT)) {
  const reqFiles = [
    '.nojekyll',
    'AGENTS.md',
    'README.md',
    'site.config.js',
    'index.html',
    path.join('data', 'topics.js'),
    path.join('shared', 'terraform.css'),
    path.join('topics', '_template', 'index.html')
  ];
  for (const reqFile of reqFiles) {
    if (fs.existsSync(path.join(TERRAFORM_ROOT, reqFile))) {
      pass(`terraform-guide (${reqFile})`);
    } else {
      fail(`terraform-guide (${reqFile})`, 'missing required file');
    }
  }

  try {
    const topicsPath = path.join(TERRAFORM_ROOT, 'data', 'topics.js');
    const code = fs.readFileSync(topicsPath, 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox, { filename: 'topics.js' });
    const catalog = sandbox.window.TERRAFORM_CATALOG;
    if (!catalog || typeof catalog.getLiveTopics !== 'function') {
      throw new Error('window.TERRAFORM_CATALOG.getLiveTopics is missing');
    }
    const liveTopics = catalog.getLiveTopics();
    for (const topic of liveTopics) {
      const htmlPath = path.join(TERRAFORM_ROOT, topic.path);
      if (!fs.existsSync(htmlPath)) {
        throw new Error(`Live topic "${topic.slug}" path missing on disk: ${topic.path}`);
      }
    }
    if (!registryTerraformEntry) {
      throw new Error('terraform-guide entry missing in framework/v1/registry.js');
    }
    if (registryTerraformEntry.topicCount !== liveTopics.length) {
      throw new Error(
        `registry.js topicCount (${registryTerraformEntry.topicCount}) !== live topics (${liveTopics.length})`
      );
    }
    pass('terraform-guide live topics & registry sync', `${liveTopics.length} live topic(s) verified`);
  } catch (err) {
    fail('terraform-guide live topics & registry sync', err.message);
  }
}

// 9b. Generic integrity check for newly registered sibling repos
const KNOWN_SPECIALIZED_REPOS = new Set([
  'design-patterns-guide',
  'investment-guide',
  'k8s-guide',
  'containers-guide',
  'terraform-guide'
]);
for (const repo of mountedSiblingRepos) {
  if (KNOWN_SPECIALIZED_REPOS.has(repo.name)) continue;
  for (const reqFile of ['.nojekyll', 'AGENTS.md', 'site.config.js', 'index.html']) {
    if (fs.existsSync(path.join(repo.dir, reqFile))) {
      pass(`${repo.name} (${reqFile})`);
    } else {
      fail(`${repo.name} (${reqFile})`, 'missing required file');
    }
  }
}

// 9c. Full registry.js <-> site.config.js sync across all mounted sibling repos
try {
  const regPath = path.join(ROOT, 'framework', 'v1', 'registry.js');
  const regSandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(regPath, 'utf8'), regSandbox, { filename: 'registry.js' });
  const regRepos = (regSandbox.window.KA_REGISTRY && regSandbox.window.KA_REGISTRY.repos) || [];
  const regById = new Map(regRepos.map((r) => [r.id, r]));

  for (const repo of mountedSiblingRepos) {
    const regEntry = regById.get(repo.name);
    const cfgPath = path.join(repo.dir, 'site.config.js');
    if (!regEntry || !fs.existsSync(cfgPath)) continue;

    try {
      const sb = { window: {} };
      for (const dataRel of [path.join('data', 'topics.js'), path.join('data', 'patterns.js'), path.join('shared', 'topics.js')]) {
        const dataPath = path.join(repo.dir, dataRel);
        if (fs.existsSync(dataPath)) {
          vm.runInNewContext(fs.readFileSync(dataPath, 'utf8'), sb, { filename: dataRel });
        }
      }
      vm.runInNewContext(fs.readFileSync(cfgPath, 'utf8'), sb, { filename: `${repo.name}/site.config.js` });
      const site = sb.window.KA_SITE;
      if (!site || typeof site !== 'object') {
        throw new Error('window.KA_SITE is missing');
      }
      for (const key of ['id', 'title', 'zhTitle', 'accent', 'repoUrl']) {
        if (site[key] !== regEntry[key]) {
          throw new Error(`${key} mismatch (site="${site[key]}" vs registry="${regEntry[key]}")`);
        }
      }
      const pages = Array.isArray(site.pages) ? site.pages : [];
      const nonHomePages = pages.filter((p) => p && p.id !== 'home');
      if (nonHomePages.length !== regEntry.topicCount) {
        throw new Error(`topicCount mismatch (site non-home pages=${nonHomePages.length} vs registry=${regEntry.topicCount})`);
      }
      for (const p of pages) {
        const targetPath = path.join(repo.dir, p.path);
        if (!fs.existsSync(targetPath)) {
          throw new Error(`page "${p.id}" path missing on disk: ${p.path}`);
        }
      }
      pass(`registry sync (${repo.name})`, `${nonHomePages.length} page(s), metadata matched`);
    } catch (err) {
      fail(`registry sync (${repo.name})`, err.message);
    }
  }
} catch (err) {
  fail('registry sync (loader)', err.message);
}

// 10. Zero hardcoded colors audit across all mounted Knowledge Atlas repos
function collectColorAuditFiles(dir, skipTopLevelDirs = new Set(), results = [], isRoot = true) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '.cache') continue;
    if (isRoot && entry.isDirectory() && skipTopLevelDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectColorAuditFiles(full, skipTopLevelDirs, results, false);
    } else if (entry.isFile() && /\.(?:css|html|js|svg)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const HEX_OR_FUNC_RE = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\([^)]*\)|%23(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/gi;
const NAMED_COLOR_RE = /\b(?:color|background|background-color|border-color|fill|stroke|stop-color|box-shadow)\s*[:=]\s*["']?\b(white|black|red|green|blue|yellow|orange|purple|gray|grey|silver|navy|teal|maroon|olive|lime|aqua|fuchsia|cyan|magenta|pink|brown|gold|coral|crimson|indigo|violet|salmon|tomato)\b/gi;
const ALLOWED_SELECT_SVG_RE = /data:image\/svg\+xml.*stroke='%23768091'/;

const colorAuditRepos = [
  { name: 'beexify.github.io', dir: ROOT, skipTopLevel: new Set(['scripts']) },
  ...mountedSiblingRepos.map((repo) => ({ name: repo.name, dir: repo.dir, skipTopLevel: new Set() }))
];

for (const repo of colorAuditRepos) {
  if (!fs.existsSync(repo.dir)) continue;
  const files = collectColorAuditFiles(repo.dir, repo.skipTopLevel).sort();
  const violations = [];

  for (const file of files) {
    const rel = path.relative(repo.dir, file).split(path.sep).join('/');
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);

    if (repo.name === 'beexify.github.io' && rel === 'framework/v1/framework.css') {
      let inTokens = false;
      let braceDepth = 0;
      let allowedSelectSvgHits = 0;

      lines.forEach((line, idx) => {
        if (line.includes('@layer ka.tokens')) {
          inTokens = true;
          braceDepth = 0;
        }
        if (inTokens) {
          for (const ch of line) {
            if (ch === '{') braceDepth += 1;
            else if (ch === '}') {
              braceDepth -= 1;
              if (braceDepth === 0) inTokens = false;
            }
          }
          return;
        }
        if (ALLOWED_SELECT_SVG_RE.test(line)) {
          allowedSelectSvgHits += 1;
          if (allowedSelectSvgHits === 1) return;
        }
        HEX_OR_FUNC_RE.lastIndex = 0;
        NAMED_COLOR_RE.lastIndex = 0;
        const m1 = line.match(HEX_OR_FUNC_RE) || [];
        const m2 = line.match(NAMED_COLOR_RE) || [];
        if (m1.length > 0 || m2.length > 0) {
          violations.push(`${rel}:L${idx + 1} (${[...m1, ...m2].join(', ')})`);
        }
      });
      continue;
    }

    lines.forEach((line, idx) => {
      const cleaned = line
        .replace(/href="[^"]*"/g, '')
        .replace(/href='[^']*'/g, '')
        .replace(/url\(#[^)]*\)/g, '')
        .replace(/\b(?:PR|Issue|Step|No\.?)\s*#[0-9a-fA-F]+\b/gi, '')
        .replace(/#(?:cat-|ka-|sec-|step-|section-|topic-|btn-|tab-|panel-|nav-)[a-zA-Z0-9_-]*/g, '');
      HEX_OR_FUNC_RE.lastIndex = 0;
      NAMED_COLOR_RE.lastIndex = 0;
      const m1 = cleaned.match(HEX_OR_FUNC_RE) || [];
      const m2 = cleaned.match(NAMED_COLOR_RE) || [];
      if (m1.length > 0 || m2.length > 0) {
        violations.push(`${rel}:L${idx + 1} (${[...m1, ...m2].join(', ')})`);
      }
    });
  }

  if (violations.length === 0) {
    pass(`no hardcoded colors (${repo.name})`, `${files.length} files scanned`);
  } else {
    fail(
      `no hardcoded colors (${repo.name})`,
      formatCappedItems(violations, 'violation(s)'),
      violations
    );
  }
}

// 11. Two-level chapter & section numbering audit across mounted sibling repos & templates
function stripHtmlText(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

for (const repo of mountedSiblingRepos) {
  const cfgPath = path.join(repo.dir, 'site.config.js');
  if (!fs.existsSync(cfgPath)) continue;

  try {
    const sb = { window: {} };
    for (const dataRel of [path.join('data', 'topics.js'), path.join('data', 'patterns.js'), path.join('shared', 'topics.js')]) {
      const dataPath = path.join(repo.dir, dataRel);
      if (fs.existsSync(dataPath)) {
        vm.runInNewContext(fs.readFileSync(dataPath, 'utf8'), sb, { filename: dataRel });
      }
    }
    vm.runInNewContext(fs.readFileSync(cfgPath, 'utf8'), sb, { filename: `${repo.name}/site.config.js` });
    const site = sb.window.KA_SITE;
    const pages = Array.isArray(site && site.pages) ? site.pages : [];
    const nonHomePages = pages.filter((p) => p && p.id !== 'home');
    const numberingIssues = [];

    for (let i = 0; i < nonHomePages.length; i += 1) {
      const p = nonHomePages[i];
      const ch = i + 1;
      const titleRe = new RegExp(`^第 ${ch} 章：`);
      const shortTitleRe = new RegExp(`^${ch}\\. `);
      if (!titleRe.test(String(p.title || ''))) {
        numberingIssues.push(`site.config.js page "${p.id}" title must start with "第 ${ch} 章：" (got "${p.title}")`);
      }
      if (!shortTitleRe.test(String(p.shortTitle || ''))) {
        numberingIssues.push(`site.config.js page "${p.id}" shortTitle must start with "${ch}. " (got "${p.shortTitle}")`);
      }

      const htmlPath = path.join(repo.dir, p.path);
      if (!fs.existsSync(htmlPath)) {
        numberingIssues.push(`page "${p.id}" missing HTML file: ${p.path}`);
        continue;
      }
      const html = fs.readFileSync(htmlPath, 'utf8');
      const heroMatch = html.match(/<section\b[^>]*class="[^"]*\bka-hero\b[^"]*"[^>]*>([\s\S]*?)<\/section>/i);
      if (!heroMatch) {
        numberingIssues.push(`${p.path}: missing .ka-hero section`);
        continue;
      }
      const heroHtml = heroMatch[1];
      const heroText = stripHtmlText(heroHtml);
      if (!heroText.includes(`第 ${ch} 章`)) {
        numberingIssues.push(`${p.path}: hero missing "第 ${ch} 章"`);
      }
      if (/<span[^>]*class="[^"]*ka-eyebrow[^"]*"[^>]*>\s*0?\d+\s*\//i.test(heroHtml)) {
        numberingIssues.push(`${p.path}: hero eyebrow uses legacy single-level "0N /" format`);
      }

      const bodyAfterHero = html.slice(heroMatch.index + heroMatch[0].length);
      const sectionLabels = [];
      for (const m of bodyAfterHero.matchAll(/<span[^>]*class="[^"]*(?:ka-eyebrow|section-step)[^"]*"[^>]*>([\s\S]*?)<\/span>/gi)) {
        const text = stripHtmlText(m[1]);
        if (text.includes('/') || /^\d/.test(text)) {
          sectionLabels.push(text);
        }
      }
      if (sectionLabels.length === 0) {
        numberingIssues.push(`${p.path}: missing numbered section eyebrow/section-step labels`);
      } else {
        for (let j = 0; j < sectionLabels.length; j += 1) {
          const expectedPrefix = `${ch}.${j + 1} / `;
          if (!sectionLabels[j].startsWith(expectedPrefix)) {
            numberingIssues.push(`${p.path}: section label #${j + 1} must start with "${expectedPrefix}" (got "${sectionLabels[j]}")`);
          }
        }
      }

      if (/data-ka-toc/.test(bodyAfterHero)) {
        const tocLabels = [...bodyAfterHero.matchAll(/<a[^>]*class="[^"]*ka-toc__link[^"]*"[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => stripHtmlText(m[1]));
        if (tocLabels.length === 0) {
          numberingIssues.push(`${p.path}: has data-ka-toc but no .ka-toc__link items`);
        } else {
          for (let j = 0; j < tocLabels.length; j += 1) {
            const expectedPrefix = `${ch}.${j + 1} `;
            if (!tocLabels[j].startsWith(expectedPrefix)) {
              numberingIssues.push(`${p.path}: TOC link #${j + 1} must start with "${expectedPrefix}" (got "${tocLabels[j]}")`);
            }
          }
          if (tocLabels.length !== sectionLabels.length) {
            numberingIssues.push(`${p.path}: TOC count (${tocLabels.length}) !== section label count (${sectionLabels.length})`);
          }
        }
      }
    }

    if (numberingIssues.length === 0) {
      pass(`chapter numbering (${repo.name})`, `${nonHomePages.length} chapter(s) verified`);
    } else {
      fail(`chapter numbering (${repo.name})`, formatCappedItems(numberingIssues, 'issue(s)'), numberingIssues);
    }
  } catch (err) {
    fail(`chapter numbering (${repo.name})`, err.message);
  }
}

const templatePaths = [
  { label: 'beexify.github.io/templates/repo-starter', file: path.join(ROOT, 'templates', 'repo-starter', 'topics', '_template', 'index.html') },
  ...mountedSiblingRepos.map((repo) => ({
    label: repo.name,
    file: path.join(repo.dir, 'topics', '_template', 'index.html')
  }))
].filter((item) => fs.existsSync(item.file));

for (const tpl of templatePaths) {
  const html = fs.readFileSync(tpl.file, 'utf8');
  const heroMatch = html.match(/<section\b[^>]*class="[^"]*\bka-hero\b[^"]*"[^>]*>([\s\S]*?)<\/section>/i);
  const bodyAfterHero = heroMatch ? html.slice(heroMatch.index + heroMatch[0].length) : html;
  const labels = [...bodyAfterHero.matchAll(/<span[^>]*class="[^"]*(?:ka-eyebrow|section-step)[^"]*"[^>]*>([\s\S]*?)<\/span>/gi)]
    .map((m) => stripHtmlText(m[1]))
    .filter((t) => t.includes('/') || /^\d/.test(t));
  const issues = [];
  if (labels.length === 0 || !labels[0].startsWith('1.1 / ')) {
    issues.push(`first section eyebrow must start with "1.1 / " (got "${labels[0] || ''}")`);
  }
  if (/01\s*\//.test(html)) {
    issues.push('contains legacy single-level "01 /" numbering');
  }
  if (issues.length === 0) {
    pass(`template numbering (${tpl.label})`, `${labels.length} section label(s) verified`);
  } else {
    fail(`template numbering (${tpl.label})`, formatCappedItems(issues, 'issue(s)'), issues);
  }
}

const displayReportPath =
  REPORT_PATH.startsWith(ROOT + path.sep)
    ? path.relative(ROOT, REPORT_PATH).split(path.sep).join('/')
    : REPORT_PATH;

if (WRITE_REPORT) {
  try {
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    const reportContent = [
      '# Knowledge Atlas Validation Report',
      `# Generated: ${new Date().toISOString()}`,
      `# Summary: ${passed} passed, ${failed} failed`,
      '',
      ...reportLines,
      '',
      `Summary: ${passed} passed, ${failed} failed.`,
      ''
    ].join('\n');
    fs.writeFileSync(REPORT_PATH, reportContent, 'utf8');
  } catch (err) {
    console.error(`WARN  Failed to write report (${displayReportPath}): ${err.message}`);
  }
}

if (failed === 0 && !VERBOSE) {
  console.log(`PASS  All ${passed} checks passed.`);
}
console.log(`${VERBOSE ? '\n' : ''}Summary: ${passed} passed, ${failed} failed.`);
if (WRITE_REPORT) {
  console.log(`Report: ${displayReportPath}`);
}
if (failed > 0) {
  process.exit(1);
}
