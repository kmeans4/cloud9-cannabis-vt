import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css',
  '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg', '.woff2':'font/woff2', '.pdf':'application/pdf', '.mp4':'video/mp4', '.webm':'video/webm' };
const server = createServer((req,res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    // Preview must never send a real message.
    if (path === '/api/inquiry') {
      res.setHeader('Content-Type','application/json');
      res.end(JSON.stringify({sent:false, reason:'unconfigured'}));
      return;
    }
    const route = path.replace(/\/+$/,'') || '/index';
    const file = resolve(root, '.' + route + (extname(route) ? '' : '.html'));
    if (!file.startsWith(root) || file.includes(sep + '.') || !statSync(file).isFile()) throw Error();
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end('Not found');
  }
});
server.listen(Number(process.env.PORT || 4180), '127.0.0.1', () => {
  console.log('Preview at http://127.0.0.1:' + server.address().port + '/');
});
