'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { handleContactSubmission } = require('./handler');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MAX_BODY_BYTES = 64 * 1024; // guard against oversized payloads

const STATIC_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

/**
 * Read the full request body (string), enforcing a size cap.
 * @param {http.IncomingMessage} req
 * @returns {Promise<string>}
 */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('payload too large'), { code: 'TOO_LARGE' }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveStatic(req, res) {
  const urlPath = req.url === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0]);
  // Prevent path traversal.
  const filePath = path.normalize(path.join(PUBLIC_DIR, urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { ok: false, message: 'Forbidden' });
    return;
  }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      sendJson(res, 404, { ok: false, message: 'Not found' });
      return;
    }
    const type = STATIC_TYPES[path.extname(filePath)] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  // --- contact endpoint ---
  if (req.url.split('?')[0] === '/api/contact' && req.method === 'POST') {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      const tooLarge = err && err.code === 'TOO_LARGE';
      sendJson(res, tooLarge ? 413 : 400, {
        ok: false,
        message: tooLarge ? 'Requête trop volumineuse.' : 'Requête invalide.',
        errors: {},
      });
      return;
    }

    let payload;
    try {
      payload = body ? JSON.parse(body) : {};
    } catch (_err) {
      sendJson(res, 400, {
        ok: false,
        message: 'Le corps de la requête doit être du JSON valide.',
        errors: {},
      });
      return;
    }

    const { status, body: responseBody } = await handleContactSubmission(payload);
    sendJson(res, status, responseBody);
    return;
  }

  // --- method guard on the endpoint ---
  if (req.url.split('?')[0] === '/api/contact') {
    res.writeHead(405, { Allow: 'POST', 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, message: 'Méthode non autorisée.', errors: {} }));
    return;
  }

  // --- static front-end ---
  if (req.method === 'GET') {
    serveStatic(req, res);
    return;
  }

  sendJson(res, 404, { ok: false, message: 'Not found' });
});

// Only listen when run directly (so tests can import without binding a port).
if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Serveur de contact démarré sur http://localhost:${port}`);
  });
}

module.exports = { server };
