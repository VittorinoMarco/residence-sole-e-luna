import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleQuote } from './quote.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const rootPrefix = root.endsWith(sep) ? root : root + sep;
const hidden = new Set(['server.mjs', 'quote.mjs']);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

const hits = new Map();

function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 8) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress || 'sconosciuto';
}

function fileFor(urlPath) {
  let decoded = urlPath.split('?')[0];
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    return null;
  }
  const relative = normalize(decoded)
    .replace(/^([/\\]|\.\.(\/|\\|$))+/, '')
    .replace(/[/\\]+$/, '');
  if (!relative || relative.split(/[/\\]/).some((part) => !part || part.startsWith('.') || hidden.has(part))) {
    return relative ? null : join(root, 'index.html');
  }
  const full = join(root, relative);
  if (full !== root && !full.startsWith(rootPrefix)) return null;
  if (existsSync(full) && statSync(full).isFile()) return full;
  const index = join(full, 'index.html');
  if (existsSync(index) && statSync(index).isFile()) return index;
  return null;
}

function sendJson(res, result) {
  res.writeHead(result.status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify({ ok: result.ok, message: result.message }));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 20_000) {
        reject(new Error('body'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');

  if (url.pathname === '/api/preventivo') {
    if (req.method !== 'POST') {
      res.writeHead(405, { allow: 'POST' });
      res.end();
      return;
    }
    if (limited(clientIp(req))) {
      sendJson(res, {
        status: 429,
        ok: false,
        message: 'Troppe richieste. Attendi qualche minuto, oppure scrivi a info@residencesoleluna.it.',
      });
      return;
    }
    try {
      const raw = await readBody(req);
      const data = raw ? JSON.parse(raw) : {};
      sendJson(res, await handleQuote(data));
    } catch {
      sendJson(res, { status: 400, ok: false, message: 'Controlla i campi e invia di nuovo.' });
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    res.end();
    return;
  }

  const file = fileFor(url.pathname);
  if (!file) {
    const missing = join(root, '404.html');
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    if (req.method === 'HEAD' || !existsSync(missing)) {
      res.end();
      return;
    }
    createReadStream(missing).pipe(res);
    return;
  }

  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(file).pipe(res);
});

const port = process.env.PORT || 4322;
server.listen(port, '0.0.0.0');
