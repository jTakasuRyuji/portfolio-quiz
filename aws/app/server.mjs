import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHandler } from './api/src/handler.mjs';
import { createStoreFromEnv } from './api/src/store.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.join(__dirname, 'web');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.yaml': 'text/yaml; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const store = createStoreFromEnv();
const apiHandler = createHandler({ store });

async function readRequestBody(req) {
  const chunks = [];
  let total = 0;
  const maxBody = 128 * 1024;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBody) {
      throw new Error('Request body too large');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function serveStatic(reqUrl, res) {
  const requestedPath = reqUrl.pathname === '/' ? '/index.html' : reqUrl.pathname;
  const safePath = path.normalize(requestedPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(WEB_ROOT, safePath);

  if (!fullPath.startsWith(WEB_ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  try {
    const data = await fs.readFile(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (reqUrl.pathname.startsWith('/api')) {
    try {
      const body = req.method === 'GET' || req.method === 'HEAD' ? '' : await readRequestBody(req);
      const lambdaEvent = {
        httpMethod: req.method,
        path: reqUrl.pathname,
        rawPath: reqUrl.pathname,
        headers: req.headers,
        queryStringParameters: Object.fromEntries(reqUrl.searchParams.entries()),
        body,
        isBase64Encoded: false,
      };

      const result = await apiHandler(lambdaEvent);
      res.writeHead(result.statusCode || 200, result.headers || {});
      res.end(result.body || '');
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'BAD_REQUEST', message: err.message }));
    }
    return;
  }

  await serveStatic(reqUrl, res);
});

server.listen(PORT, HOST, () => {
  console.log(`[portfolio-quiz] Server listening at http://${HOST}:${PORT}`);
  console.log(`[portfolio-quiz] Storage adapter: ${store.kind}`);
});
