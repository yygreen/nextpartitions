// Hero drawing for each city buy page (pages/service-area_<slug>.md with city, state, lat and lng in its front
// matter): the state's outline in the drawing style of design/diagrams.mjs (ink line, hatched fill) with the city
// marked in orange, the one colored thing on the drawing. Writes design/diagrams/city-<slug>.svg (780 x 400) and
// its phone variant city-<slug>-m.svg (360 x 300). Run before build.mjs: `node city-maps.mjs`.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { feature } from 'topojson-client'
import { geoMercator, geoPath, geoCircle } from 'd3-geo'
const require = createRequire(import.meta.url)
const us = require('us-atlas/states-10m.json')
const STATES = feature(us, us.objects.states).features
const C = { ink: '#1c0e05', muted: '#7a6a5e', struct: '#f2f0ec', hatch: '#cfc7bc', orange: '#fe7802', tint: '#fff1e5' }
const FONT = 'Inter, ui-sans-serif, system-ui, sans-serif'
const PAGES = '../pages', OUT = '../design/diagrams'
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const r1 = (d) => d.replace(/-?\d+\.\d+/g, (n) => (+n).toFixed(1))

function draw(name, W, H, { city, state, lat, lng }) {
  const st = STATES.find((f) => f.properties.name === state)
  if (!st) throw new Error(`no outline for state "${state}"`)
  const pad = W > 400 ? 30 : 20, labelRoom = 22
  const proj = geoMercator().fitExtent([[pad, pad], [W - pad, H - pad - labelRoom]], st)
  const path = geoPath(proj)
  const [x, y] = proj([lng, lat])
  // about 50 miles around the city: the nearby cities the page lists
  const ring = r1(path(geoCircle().center([lng, lat]).radius(50 / 69)()))
  const big = W > 400
  // the city's name goes on the side with more room inside the drawing
  const [[bx0], [bx1, by1]] = path.bounds(st), [cx] = path.centroid(st)
  // the name sits on the side away from the middle of the state, where there is usually open space
  const left = x < cx
  const lx = left ? x - 24 : x + 24, anchor = left ? 'end' : 'start'
  const fs = big ? 20 : 17
  // crop to the drawing itself, so the hero is no taller than the map needs
  const [[, by0]] = path.bounds(st), tw = city.length * fs * 0.6
  const vx0 = Math.floor(Math.min(bx0, left ? lx - tw : bx0) - 4), vx1 = Math.ceil(Math.max(bx1, left ? bx1 : lx + tw) + 4)
  const vy0 = Math.floor(by0 - 4), vy1 = Math.ceil(by1 + 26)
  const vw = vx1 - vx0, vh = vy1 - vy0
  return `<svg xmlns="http://www.w3.org/2000/svg" class="np-city-map" viewBox="${vx0} ${vy0} ${vw} ${vh}" width="${vw}" height="${vh}" role="img" aria-labelledby="t-${name} d-${name}" font-family="${FONT}">
<title id="t-${name}">${esc(city)} on a map of ${esc(state)}</title>
<desc id="d-${name}">Outline of ${esc(state)} with ${esc(city)} marked in orange and a ring around the nearby cities we deliver to.</desc>
<defs><pattern id="hatch-${name}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="${C.struct}"/><line x1="0" y1="0" x2="0" y2="8" stroke="${C.hatch}" stroke-width="1.5"/></pattern>
<clipPath id="clip-${name}"><path d="${r1(path(st))}"/></clipPath></defs>
<rect x="${vx0}" y="${vy0}" width="${vw}" height="${vh}" fill="#ffffff"/>
<path d="${r1(path(st))}" fill="url(#hatch-${name})" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>
<g clip-path="url(#clip-${name})"><path d="${ring}" fill="${C.tint}" stroke="${C.orange}" stroke-width="1.5" stroke-dasharray="5 4"/></g>
<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big ? 7 : 6}" fill="${C.orange}" stroke="#ffffff" stroke-width="2"/>
<text x="${lx.toFixed(1)}" y="${(y + fs * 0.35).toFixed(1)}" text-anchor="${anchor}" font-size="${fs}" font-weight="700" fill="${C.ink}" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${esc(city)}</text>
<text x="${((bx0 + bx1) / 2).toFixed(1)}" y="${(by1 + 18).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" letter-spacing="1.2" fill="${C.muted}">${esc(state.toUpperCase())}</text>
</svg>
`
}

// A state page's drawing: the state's outline with every city that has a page, each dot and name a link to that
// city's page. Names are placed where they don't run into each other; a name with no free spot is left off (its dot
// still links, and the page lists every city under the drawing).
function drawState(name, W, H, state, cities) {
  const st = STATES.find((f) => f.properties.name === state)
  if (!st) throw new Error(`no outline for state "${state}"`)
  const big = W > 400, pad = big ? 70 : 46, fs = big ? 15 : 13, r = big ? 6 : 5
  const proj = geoMercator().fitExtent([[pad, 16], [W - pad, H - 16]], st)
  const path = geoPath(proj)
  const pts = cities.map((c) => ({ ...c, xy: proj([c.lng, c.lat]) }))
  const boxes = pts.map(({ xy: [x, y] }) => [x - r - 2, y - r - 2, x + r + 2, y + r + 2])
  const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]
  const labels = pts.map((p, i) => {
    const [x, y] = p.xy, tw = p.name.length * fs * 0.58, g = r + 6
    const spots = [
      ['start', x + g, y + fs * 0.35, [x + g, y - fs * 0.6, x + g + tw, y + fs * 0.6]],
      ['end', x - g, y + fs * 0.35, [x - g - tw, y - fs * 0.6, x - g, y + fs * 0.6]],
      ['middle', x, y - g - 2, [x - tw / 2, y - g - fs - 2, x + tw / 2, y - g]],
      ['middle', x, y + g + fs, [x - tw / 2, y + g, x + tw / 2, y + g + fs + 2]],
    ]
    const ok = spots.find(([, , , b]) => b[0] > 2 && b[2] < W - 2 && b[1] > 2 && b[3] < H - 2 && !boxes.some((o, j) => j !== i && hit(b, o)))
    if (ok) boxes.push(ok[3])
    return ok
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" class="np-state-map" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="${esc(state)}: cities with their own page" font-family="${FONT}">
<defs><pattern id="hatch-${name}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="${C.struct}"/><line x1="0" y1="0" x2="0" y2="8" stroke="${C.hatch}" stroke-width="1.5"/></pattern></defs>
<path d="${r1(path(st))}" fill="url(#hatch-${name})" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>
${pts.map((p, i) => { const [x, y] = p.xy, l = labels[i]; return `<a href="/service-area/${p.slug}"><title>Bathroom partitions in ${esc(p.name)}</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r + 9}" fill="transparent"/><circle class="np-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${C.orange}" stroke="#ffffff" stroke-width="2"/>${l ? `<text x="${l[1].toFixed(1)}" y="${l[2].toFixed(1)}" text-anchor="${l[0]}" font-size="${fs}" font-weight="700" fill="${C.ink}" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${esc(p.name)}</text>` : ''}</a>` }).join('\n')}
</svg>
`
}

const byState = {}, hubs = []
for (const f of readdirSync(PAGES).filter((x) => /^service-area_.+\.md$/.test(x))) {
  const fm = Object.fromEntries(readFileSync(`${PAGES}/${f}`, 'utf8').match(/^---\n([\s\S]*?)\n---/)[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]))
  if (fm.hub === 'state') { hubs.push([f.replace(/^service-area_|\.md$/g, ''), fm.state]); continue }
  if (!fm.lat || !fm.lng) { console.log('skipped (no lat/lng):', f); continue }
  ;(byState[fm.state] ||= []).push({ name: fm.city, slug: f.replace(/^service-area_|\.md$/g, ''), lat: +fm.lat, lng: +fm.lng })
  const slug = f.replace(/^service-area_|\.md$/g, ''), d = { city: fm.city, state: fm.state, lat: +fm.lat, lng: +fm.lng }
  writeFileSync(`${OUT}/city-${slug}.svg`, draw(`city-${slug}`, 780, 400, d))
  writeFileSync(`${OUT}/city-${slug}-m.svg`, draw(`city-${slug}-m`, 360, 300, d))
  console.log('wrote city-' + slug, (readFileSync(`${OUT}/city-${slug}.svg`).length / 1024).toFixed(0) + ' KB')
}
for (const [slug, state] of hubs) {
  const cities = (byState[state] || []).sort((a, b) => a.name.localeCompare(b.name))
  writeFileSync(`${OUT}/state-${slug}.svg`, drawState(`state-${slug}`, 640, 460, state, cities))
  writeFileSync(`${OUT}/state-${slug}-m.svg`, drawState(`state-${slug}-m`, 360, 300, state, cities))
  console.log('wrote state-' + slug, cities.length + ' cities')
}
