// Draws the sky without a window.
//   node tools/render.mjs film   OUT.mp4 [--lang en|ru] [--size 1080x1350] [--page index.html] [--from 0] [--to 720] [--sub 8]
//   node tools/render.mjs frames FOLDER  [--at 1.0,4.2,6.9,8.3,9.6,11.0] and the same options
// Uses the installed Google Chrome (or CHROME=path) and ffmpeg. 60 frames per second, every frame is an average of --sub moments.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import {spawn} from 'node:child_process'; import {fileURLToPath} from 'node:url'; import {chromium} from 'playwright-core';
const [what, out, ...rest] = process.argv.slice(2), opt = {lang: 'en', size: '1080x1350', page: 'index.html', from: '0', to: '720', sub: '8', at: '1.0,4.2,6.9,8.3,9.6,11.0'};
for (let i = 0; i < rest.length; i += 2) opt[rest[i].slice(2)] = rest[i + 1];
const [W, H] = opt.size.split('x').map(Number), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), TYPE = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.ttf': 'font/ttf'};
const T0 = Date.now(), took = () => ((Date.now() - T0) / 1000).toFixed(0) + ' s';
let ff = null;
const server = http.createServer((q, r) => {
  if (q.method === 'POST') { q.pipe(ff.stdin, {end: false}); q.on('end', () => r.end('ok')); return; }
  const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; }
  r.setHeader('Content-Type', TYPE[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
});
await new Promise(k => server.listen(0, '127.0.0.1', k)); const port = server.address().port;
const gpu = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({...(process.env.CHROME ? {executablePath: process.env.CHROME} : {channel: 'chrome'}), headless: true, args: [...gpu, '--hide-scrollbars', '--mute-audio']});
let bad = 0;
try {
  const page = await browser.newPage({viewport: {width: W, height: H}, deviceScaleFactor: 1}); page.setDefaultTimeout(0);
  page.on('pageerror', e => { bad++; console.log('PAGE ERROR', String(e).slice(0, 600)); });
  await page.goto(`http://127.0.0.1:${port}/${opt.page}?hold=1&lang=${opt.lang}`); await page.waitForFunction('window.ready === true', null, {timeout: 120000});
  console.log('drawn by', await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); }));
  if (what === 'frames') {
    fs.mkdirSync(out, {recursive: true});
    for (const t of opt.at.split(',')) { const a = Date.now(); await page.evaluate(([t, sub]) => window.draw(t, sub, .55 / 60), [Number(t), Number(opt.sub)]); await page.screenshot({path: `${out}/t${Number(t).toFixed(2).padStart(5, '0')}.png`}); console.log('frame', t, Date.now() - a, 'ms'); }
  } else {
    ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', `${W}x${H}`, '-r', '60', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-maxrate', '12M', '-bufsize', '24M', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out], {stdio: ['pipe', 'inherit', 'inherit']});
    const done = new Promise((ok, no) => { ff.on('error', no); ff.on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok()); });
    const r = await page.evaluate(([a, z, s, port]) => window.film(a, z, 60, s, port, true), [Number(opt.from), Number(opt.to), Number(opt.sub), port]);
    ff.stdin.end(); await done; if (r.gl) bad++; console.log(out, JSON.stringify(r), (fs.statSync(out).size / 1e6).toFixed(1) + ' MB', took());
  }
} finally { await browser.close(); server.close(); }
if (bad) process.exit(1);
