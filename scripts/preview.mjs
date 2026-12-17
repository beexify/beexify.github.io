#!/usr/bin/env node
/**
 * Knowledge Atlas — Local Same-Origin Integration Preview Server
 * Serves beexify.github.io at `/` and sibling repositories (like
 * `../design-patterns-guide`) at `/<repo-name>/`, dynamically rewriting active
 * `<link>/<script>/<a>` URLs pointing to `https://beexify.github.io/` in HTML
 * responses so local unpublished framework changes can be tested end-to-end.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HUB_ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8'
};

function readRegistryRepoIds() {
  const fallbackIds = ['design-patterns-guide', 'investment-guide', 'containers-guide', 'k8s-guide', 'terraform-guide'];
  try {
    const regPath = path.join(HUB_ROOT, 'framework', 'v1', 'registry.js');
    const code = fs.readFileSync(regPath, 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox, { filename: 'registry.js' });
    const repos = sandbox.window.KA_REGISTRY && sandbox.window.KA_REGISTRY.repos;
    if (Array.isArray(repos) && repos.length > 0) {
      return repos.map((r) => r.id).filter(Boolean);
    }
  } catch (err) {
    console.warn(`WARN  Failed to read registry.js dynamically (${err.message}); using fallback repo list.`);
  }
  return fallbackIds;
}

function parseArgs(argv) {
  let port = Number(process.env.PORT) || 8780;
  const mounts = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--port' && argv[i + 1]) {
      port = Number(argv[++i]) || port;
    } else if (arg === '--mount' && argv[i + 1]) {
      const spec = argv[++i];
      const eq = spec.indexOf('=');
      if (eq !== -1) {
        const prefix = '/' + spec.slice(0, eq).replace(/^\/+|\/+$/g, '');
        const dir = path.resolve(spec.slice(eq + 1));
        mounts.push({ prefix, dir });
      }
    }
  }

  // Auto-mount sibling member repositories listed in framework/v1/registry.js if present
  for (const repoId of readRegistryRepoIds()) {
    const prefix = '/' + repoId.replace(/^\/+|\/+$/g, '');
    const siblingDir = path.resolve(HUB_ROOT, '..', repoId);
    if (fs.existsSync(siblingDir) && !mounts.some((m) => m.prefix === prefix)) {
      mounts.push({ prefix, dir: siblingDir });
    }
  }

  // Longest prefix matches first
  mounts.sort((a, b) => b.prefix.length - a.prefix.length);
  return { port, mounts };
}

function resolveFile(urlPath, mounts) {
  const cleanPath = decodeURIComponent(urlPath.split('?')[0]);

  let baseDir = HUB_ROOT;
  let relPath = cleanPath;

  for (const m of mounts) {
    if (cleanPath === m.prefix || cleanPath.startsWith(m.prefix + '/')) {
      baseDir = m.dir;
      relPath = cleanPath.slice(m.prefix.length) || '/';
      break;
    }
  }

  const normalized = path.posix.normalize(relPath);
  const trimmed = normalized.replace(/^\/+/, '');
  const candidate = path.resolve(baseDir, trimmed);

  // Prevent directory traversal outside baseDir
  if (candidate !== baseDir && !candidate.startsWith(baseDir + path.sep)) {
    return null;
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    const idx = path.join(candidate, 'index.html');
    if (fs.existsSync(idx)) return idx;
    return null;
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }
  return null;
}

function rewriteHtmlForLocalPreview(html) {
  // Rewrite active <link>, <script>, and <a> tags pointing to https://beexify.github.io/...
  // without altering documentation snippets inside <pre><code> blocks.
  return html.replace(
    /(<(?:link|script|a)\b[^>]*?\s(?:href|src)=["'])https:\/\/beexify\.github\.io\/([^"']*)(["'])/gi,
    '$1/$2$3'
  );
}

const { port, mounts } = parseArgs(process.argv.slice(2));

const server = http.createServer((req, res) => {
  const reqUrl = req.url || '/';

  // Convenience redirect: /design-patterns-guide -> /design-patterns-guide/
  const cleanOnly = reqUrl.split('?')[0];
  for (const m of mounts) {
    if (cleanOnly === m.prefix) {
      res.writeHead(302, { Location: m.prefix + '/' });
      res.end();
      return;
    }
  }

  const filePath = resolveFile(reqUrl, mounts);
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`404 Not Found: ${reqUrl}`);
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  try {
    if (ext === '.html') {
      const raw = fs.readFileSync(filePath, 'utf8');
      const rewritten = rewriteHtmlForLocalPreview(raw);
      res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store' });
      res.end(rewritten);
    } else {
      const data = fs.readFileSync(filePath);
      res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store' });
      res.end(data);
    }
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`500 Internal Server Error: ${err.message}`);
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Knowledge Atlas local preview server running at http://localhost:${port}/`);
  console.log(`  / -> ${HUB_ROOT}`);
  for (const m of mounts) {
    console.log(`  ${m.prefix}/ -> ${m.dir}`);
  }
});
