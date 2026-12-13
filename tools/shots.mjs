// Real renders of the game in headless Chrome over CDP, one per demo scene.
// The cover is scene 1: mid-reel in a squall, contract board and log beside it.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const chromeBin = process.env.CHROME_BIN ||
  `${process.env.HOME}/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome`;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  const file = join(root, 'game', path === '/' ? 'index.html' : path);
  try {
    const body = readFileSync(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const chrome = spawn(chromeBin, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--remote-debugging-port=0', '--window-size=1280,800', 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });
const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  chrome.stderr.on('data', (d) => {
    buf += d;
    const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
    if (m) resolve(m[1]);
  });
  chrome.on('exit', () => reject(new Error(`chrome exited: ${buf.slice(-400)}`)));
  setTimeout(() => reject(new Error('chrome start timeout')), 20000);
});

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let nextId = 1;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
const send = (method, params = {}, sessionId) => new Promise((resolve) => {
  const id = nextId++;
  pending.set(id, resolve);
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});

const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Page.enable', {}, sessionId);
await send('Emulation.setDeviceMetricsOverride',
  { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);

mkdirSync(join(root, 'screenshots'), { recursive: true });
const scenes = [
  ['1-cover-reel.jpg', '?shot=1&seed=7'],
  ['2-catch-card.jpg', '?shot=2&seed=7'],
  ['3-tackle-shop.jpg', '?shot=3&seed=7'],
  ['4-day-ledger.jpg', '?shot=4&seed=7'],
];
for (const [name, query] of scenes) {
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/${query}` }, sessionId);
  await new Promise((r) => setTimeout(r, 1400));
  const title = await send('Runtime.evaluate',
    { expression: 'document.title', returnByValue: true }, sessionId);
  const shotRes = await send('Page.captureScreenshot', {
    format: 'jpeg', quality: 84,
    clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 },
    captureBeyondViewport: false,
  }, sessionId);
  const bytes = Buffer.from(shotRes.result.data, 'base64');
  writeFileSync(join(root, 'screenshots', name), bytes);
  console.log(`${name} ${bytes.length} bytes title="${title.result.result.value}"`);
}
ws.close();
chrome.kill();
server.close();
