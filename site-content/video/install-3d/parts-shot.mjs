// Screenshots the hardware test sheet (parts.html) in headless Chromium, the same way render.mjs renders the videos.
//   node parts-shot.mjs [out.png] [query]   e.g. node parts-shot.mjs out/parts-before.png "hw=out/before/hardware.js"
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const HERE = fileURLToPath(new URL('.', import.meta.url))
const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const outPath = process.argv[2] ?? join(HERE, 'out', 'parts.png'), query = process.argv[3] ?? ''
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png' }
const server = createServer(async (req, res) => {
  const path = normalize(join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)))
  if (!path.startsWith(ROOT)) { res.writeHead(403).end(); return }
  try { res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(await readFile(path)) }
  catch { res.writeHead(404).end() }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => console.log('[page error]', e.message))
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()) })
  await page.goto(`http://127.0.0.1:${server.address().port}/video/install-3d/parts.html${query ? '?' + query : ''}`)
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 300000 })
  await page.screenshot({ path: outPath, fullPage: true })
  console.log('wrote', outPath)
} finally { await browser.close(); server.close() }
