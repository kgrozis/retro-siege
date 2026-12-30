import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json; charset=utf-8'};
const port = Number(process.env.PORT || 4173);
const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = resolve(root, '.' + decodeURIComponent(['/','/play.html'].includes(url.pathname) ? '/index.html' : url.pathname));
    if (!path.startsWith(root + sep)) { res.writeHead(403).end('Forbidden'); return; }
    const file = await stat(path);
    if (!file.isFile()) { res.writeHead(404).end('Not found'); return; }
    res.setHeader('Content-Type', mime[extname(path)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    createReadStream(path).pipe(res);
  } catch { res.writeHead(404).end('Not found'); }
});
server.listen(port, '0.0.0.0', () => console.log(`Retro Siege: http://localhost:${port}`));
