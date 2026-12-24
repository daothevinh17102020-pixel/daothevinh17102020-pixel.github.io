import { lstat, open, realpath } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const distPath = fileURLToPath(new URL('../dist', import.meta.url));
const distStat = await lstat(distPath);
if (!distStat.isDirectory() || distStat.isSymbolicLink()) throw new Error('dist must be a real directory');
const dist = await realpath(distPath);
const host = '127.0.0.1';
const port = Number(process.env.PORT || 4321);
const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.woff2', 'font/woff2'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
  ['.svg', 'image/svg+xml'],
  ['.pdf', 'application/pdf'],
  ['.vtt', 'text/vtt; charset=utf-8'],
  ['.mp4', 'video/mp4'],
]);

async function openFile(segments) {
  const candidate = resolve(dist, ...segments);
  try {
    const path = await realpath(candidate);
    const fromDist = relative(dist, path);
    if (isAbsolute(fromDist) || fromDist === '..' || fromDist.startsWith('..' + sep)) {
      return null;
    }
    const file = await open(path, 'r');
    try {
      const stat = await file.stat();
      if (stat.isFile()) return { file, size: stat.size };
      await file.close();
      return null;
    } catch (error) {
      await file.close();
      throw error;
    }
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EISDIR', 'EINVAL', 'EACCES', 'EPERM', 'ELOOP'].includes(error.code)) {
      return null;
    }
    throw error;
  }
}

function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return undefined;
  if (size === 0) return null;
  // BigInt also handles bounds expressed with more digits than a JS safe integer.
  const length = BigInt(size);
  const end = match[2] ? BigInt(match[2]) : length - 1n;
  if (!match[1]) {
    if (end === 0n) return null;
    return { start: Number(end >= length ? 0n : length - end), end: size - 1 };
  }
  const start = BigInt(match[1]);
  if (start >= length || start > end) return null;
  return { start: Number(start), end: Number(end >= length ? length - 1n : end) };
}

async function serve(request, response) {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  // Read the raw request target before a URL parser can normalize dot segments.
  let pathname;
  try {
    pathname = decodeURIComponent(request.url.split('?')[0]);
  } catch {
    response.writeHead(400).end();
    return;
  }
  const segments = pathname.split('/').filter(Boolean);
  if (!pathname.startsWith('/') || /[\\:\p{Cc}]/u.test(pathname)
    || segments.some(segment => segment.startsWith('.') || /[. ]$/.test(segment))) {
    response.writeHead(400).end();
    return;
  }

  let status = 200;
  let extension = extname(segments.at(-1) ?? '').toLowerCase();
  let asset = !pathname.endsWith('/') && mimeTypes.has(extension) ? await openFile(segments) : null;
  if (!asset && (!extension || pathname.endsWith('/'))) {
    extension = '.html';
    asset = await openFile([...segments, 'index.html']);
  }
  if (!asset) {
    status = 404;
    extension = '.html';
    if (segments[0] === 'vi') asset = await openFile(['vi', '404.html']);
    asset ??= await openFile(['404.html']);
  }
  if (!asset) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(request.method === 'HEAD' ? undefined : 'Not found');
    return;
  }

  const { file, size } = asset;
  try {
    response.setHeader('Content-Type', mimeTypes.get(extension));
    let range;
    if (extension === '.mp4') {
      response.setHeader('Accept-Ranges', 'bytes');
      // No validator is served, so an If-Range request gets the full representation.
      if (request.method === 'GET' && request.headers.range && !request.headers['if-range']) {
        range = byteRange(request.headers.range, size);
      }
      if (range === null) {
        response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      if (range) {
        status = 206;
        response.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
      }
    }
    response.setHeader('Content-Length', range ? range.end - range.start + 1 : size);
    response.writeHead(status);
    if (request.method === 'HEAD') response.end();
    else await pipeline(file.createReadStream(range), response);
  } finally {
    await file.close();
  }
}

createServer((request, response) => {
  serve(request, response).catch(error => {
    if (['ERR_STREAM_PREMATURE_CLOSE', 'ECONNRESET', 'ABORT_ERR'].includes(error.code)) return;
    console.error('Preview request failed:', error.code ?? error.name);
    if (response.headersSent) response.destroy();
    else response.writeHead(500).end();
  });
}).listen(port, host, () => console.log(`http://${host}:${port}/`));
