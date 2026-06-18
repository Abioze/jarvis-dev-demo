// Serveur statique minimal (sans dépendance) pour la démo.
// Expose la route dédiée /contact -> public/contact.html
// et sert les assets src/ et styles/.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = process.env.PORT || 3000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const ROUTES = {
  '/': 'public/contact.html',
  '/contact': 'public/contact.html',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = decodeURIComponent(url.pathname);

    // Empêche la remontée de répertoires.
    const relative = ROUTES[pathname] || normalize(pathname).replace(/^([/\\])+/, '');
    const filePath = join(ROOT, relative);
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403).end('Forbidden');
      return;
    }

    const data = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 — Page introuvable');
  }
});

server.listen(PORT, () => {
  console.log(`Contact demo: http://localhost:${PORT}/contact`);
});
