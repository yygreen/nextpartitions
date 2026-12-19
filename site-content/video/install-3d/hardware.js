// Generic installation hardware for the installation videos: fasteners, brackets, door hardware and tools, modelled as
// realistic but generic manufactured parts (no manufacturer's parts, designs or branding): turned parts are lathed,
// screws and studs carry real helical threads, heads have Phillips or slotted recesses, nuts and bolt heads are
// chamfered hexagons, and brackets are formed sheet metal with bend radii and through-holes. Plus two helpers: Ops,
// which times each part's move into place (screws spin in, tools come in and back out), and Kits, the "parts for this
// step" cards rendered in a studio scene.
// Units are inches. Every model's local +y axis points out of the surface it fixes to; its origin is the seated point.
// Door hardware is drawn upright facing +z and turned by zout() so +z becomes the model's +y.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3)
const smooth = (x) => x * x * (3 - 2 * x)
const TAU = Math.PI * 2

// ---------- materials ----------
// a canvas texture, made once (the module runs in the page)
function canvasTex(w, h, draw, srgb = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}
// brushed finish: fine streaks along u, as a roughness map and a matching normal map (subtle anisotropic look)
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
function brushedMaps() {
  const N = 256, hgt = new Float32Array(N * N)
  for (let k = 0; k < 900; k++) {
    const y = Math.floor(rnd() * N), x0 = rnd() * N, len = 40 + rnd() * 200, a = (rnd() - 0.5) * 2
    for (let i = 0; i < len; i++) { const x = Math.floor(x0 + i) % N; hgt[y * N + x] += a * Math.sin((i / len) * Math.PI) }
  }
  const rough = canvasTex(N, N, (g) => {
    const im = g.createImageData(N, N)
    for (let i = 0; i < N * N; i++) { const v = Math.max(0, Math.min(255, 150 + hgt[i] * 50)); im.data.set([v, v, v, 255], i * 4) }
    g.putImageData(im, 0, 0)
  })
  const normal = canvasTex(N, N, (g) => {
    const im = g.createImageData(N, N)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dy = hgt[((y + 1) % N) * N + x] - hgt[((y + N - 1) % N) * N + x]
      const nx = 0, ny = -dy * 0.35, nz = 1, l = Math.hypot(nx, ny, nz)
      im.data.set([128 + (nx / l) * 127, 128 + (ny / l) * 127, 128 + (nz / l) * 127, 255], (y * N + x) * 4)
    }
    g.putImageData(im, 0, 0)
  })
  for (const t of [rough, normal]) t.repeat.set(0.35, 0.35)
  return { rough, normal }
}
const BR = typeof document !== 'undefined' ? brushedMaps() : { rough: null, normal: null }

export const MAT = {
  // bare and plated steel (spring clips, pins, studs): a little darker and rougher than plating
  steel: new THREE.MeshPhysicalMaterial({ color: '#aeb3b7', metalness: 1, roughness: 0.34, envMapIntensity: 1.1 }),
  // polished chrome: bright and sharp, lit mostly by the environment's reflections
  chrome: new THREE.MeshPhysicalMaterial({ color: '#eef1f4', metalness: 1, roughness: 0.09, envMapIntensity: 1.5 }),
  // clear zinc plating: bluish silver, satin
  zinc: new THREE.MeshPhysicalMaterial({ color: '#c8ced6', metalness: 1, roughness: 0.27, envMapIntensity: 1.25 }),
  // brushed stainless (shoes, sleeves): streaks in the roughness and normal maps
  stainless: new THREE.MeshPhysicalMaterial({ color: '#d4d8dc', metalness: 1, roughness: 0.42, roughnessMap: BR.rough, normalMap: BR.normal, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.4 }),
  // red ribbed plastic wall plugs
  plug: new THREE.MeshPhysicalMaterial({ color: '#c4322a', roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
  hole: new THREE.MeshBasicMaterial({ color: '#1d1a17', polygonOffset: true, polygonOffsetFactor: -3 }),
  // the inside of a recess or bore: darker metal, both faces drawn
  recess: new THREE.MeshPhysicalMaterial({ color: '#5a5f65', metalness: 1, roughness: 0.42, side: THREE.DoubleSide }),
  tool: new THREE.MeshStandardMaterial({ color: '#fe7802', roughness: 0.45 }),
  toolDark: new THREE.MeshStandardMaterial({ color: '#2b2622', roughness: 0.6 }),
  rubber: new THREE.MeshPhysicalMaterial({ color: '#1e1d1c', roughness: 0.78, clearcoat: 0.1 }),
  nylon: new THREE.MeshPhysicalMaterial({ color: '#f2efe8', roughness: 0.42, clearcoat: 0.2, clearcoatRoughness: 0.4 }),
  wood: new THREE.MeshStandardMaterial({ color: '#b98c5a', roughness: 0.85 }),
}

// ---------- geometry helpers ----------
const cyl = (r, h, mat, seg = 20, r2 = r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), mat); m.castShadow = true; return m }
const boxm = (w, h, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = true; m.receiveShadow = true; return m }
const at = (o, x, y, z) => { o.position.set(x, y, z); return o }
const group = (...o) => { const g = new THREE.Group(); g.add(...o); return g }
const mk = (geo, mat, receive = false) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = receive; return m }
// geometry cache: identical parts share one geometry (a run uses hundreds of screws)
const GC = new Map()
const cached = (key, fn) => { if (!GC.has(key)) GC.set(key, fn()); return GC.get(key) }
// merge into one geometry (position and normal only, or uv too)
function merge(geos, uv = false) {
  const out = geos.filter(Boolean).map((g) => {
    const n = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && !(uv && k === 'uv')) n.deleteAttribute(k)
    n.clearGroups()
    return n
  })
  return mergeGeometries(out, false)
}
// lathe around y from [r, y, sharp?] points; walk the outline with the solid on the left (bottom centre, out along the
// bottom, up the side, in along the top). A sharp point is doubled so its two faces keep their own normals.
function lathe(pts, seg = 32) {
  const v = []
  pts.forEach((p, i) => { v.push(new THREE.Vector2(Math.max(0, p[0]), p[1])); if (p[2] && i > 0 && i < pts.length - 1) v.push(new THREE.Vector2(Math.max(0, p[0]), p[1])) })
  return new THREE.LatheGeometry(v, seg)
}
// points along a quarter-round fillet from (x0, y0) to (x1, y1), bulging away from the corner (cx, cy)
function fillet(cx, cy, x0, y0, x1, y1, n = 4) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI / 2
    out.push([cx + (x0 - cx) * Math.cos(a) + (x1 - cx) * Math.sin(a), cy + (y0 - cy) * Math.cos(a) + (y1 - cy) * Math.sin(a)])
  }
  return out
}
// rounded corner from point a towards corner c then on towards b, with radius r (2D points), as a list
function corner(a, c, b, r, n = 4) {
  const d1 = new THREE.Vector2(c[0] - a[0], c[1] - a[1]).normalize(), d2 = new THREE.Vector2(b[0] - c[0], b[1] - c[1]).normalize()
  const p0 = [c[0] - d1.x * r, c[1] - d1.y * r], p1 = [c[0] + d2.x * r, c[1] + d2.y * r]
  const out = []
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]) }
  return out
}
// a helical thread around y between bot and top: radius between rMin (root) and R (crest), `pitch` per turn.
// env(y) caps the radius (a point, a chamfer); endR forces the first and last rows (to meet a cap or a head).
// inside: an internal thread (a tapped hole), faces turned inwards.
function thread({ top, bot, R, rMin, pitch, seg = 16, rpp = 8, env, endR, inside = false }) {
  const rows = Math.max(2, Math.ceil(((top - bot) / pitch) * rpp)), n = rows + 1, pos = []
  for (let i = 0; i <= seg; i++) {
    const th = (i / seg) * TAU, s = Math.sin(th), c = Math.cos(th)
    for (let j = 0; j <= rows; j++) {
      const y = bot + ((top - bot) * j) / rows
      const ph = ((((top - y) / pitch + i / seg) % 1) + 1) % 1
      const tri = 1 - Math.abs(2 * ph - 1)
      let r = rMin + (R - rMin) * smooth(clamp((tri - 0.14) / 0.72))
      if (env) r = Math.min(r, env(y))
      if (endR !== undefined && (j === 0 || j === rows)) r = endR
      r = Math.max(r, 0.0004)
      pos.push(s * r, y, c * r)
    }
  }
  const idx = []
  for (let i = 0; i < seg; i++) for (let j = 0; j < rows; j++) {
    const a = i * n + j, b = (i + 1) * n + j, c = (i + 1) * n + j + 1, d = i * n + j + 1
    if (inside) idx.push(a, d, b, c, b, d); else idx.push(a, b, d, c, d, b)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  // close the seam: the first and last columns share their normals
  const nr = g.attributes.normal
  for (let j = 0; j < n; j++) {
    const a = j, b = seg * n + j, v = new THREE.Vector3(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize()
    nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z)
  }
  return g
}
// a flat cap at height y: a disc of radius r with a polygon hole (2D [x, z] points), facing +y (or -y)
function capWithHole(r, y, hole, down = false) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false)
  if (hole) { const p = new THREE.Path(); hole.forEach(([x, z], i) => (i ? p.lineTo(x, -z) : p.moveTo(x, -z))); p.closePath(); s.holes.push(p) }
  const g = new THREE.ShapeGeometry(s, 24)
  g.rotateX(down ? Math.PI / 2 : -Math.PI / 2); g.translate(0, y, 0)
  return g
}
// Phillips recess outline (x, z) and its pit: the outline's edges run down to a point, like the real conical recess
function phillips(R) {
  const hw = R * 0.1, s = R * 0.46, c = hw * 1.45
  return [[s, -hw], [s, hw], [c, c], [hw, s], [-hw, s], [-c, c], [-s, hw], [-s, -hw], [-c, -c], [-hw, -s], [hw, -s], [c, -c]]
}
function pit(outline, y, depth) {
  const p = [], ap = [0, y - depth, 0]
  for (let i = 0; i < outline.length; i++) {
    const [x0, z0] = outline[i], [x1, z1] = outline[(i + 1) % outline.length]
    p.push(x0, y, z0, ap[0], ap[1], ap[2], x1, y, z1)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals()
  return g
}
// a slot outline (x, z) and its pocket: straight walls and a floor
function slotOutline(len, w) { return [[-len / 2, -w / 2], [len / 2, -w / 2], [len / 2, w / 2], [-len / 2, w / 2]] }
function pocket(outline, y, depth) {
  const p = []
  for (let i = 0; i < outline.length; i++) {
    const [x0, z0] = outline[i], [x1, z1] = outline[(i + 1) % outline.length]
    p.push(x0, y, z0, x0, y - depth, z0, x1, y, z1, x1, y, z1, x0, y - depth, z0, x1, y - depth, z1)
  }
  const [a, b, c, d] = outline
  p.push(a[0], y - depth, a[1], b[0], y - depth, b[1], c[0], y - depth, c[1], a[0], y - depth, a[1], c[0], y - depth, c[1], d[0], y - depth, d[1])
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals()
  return g
}
// hexagon prism (a nut or a bolt head) from y = 0 to h, across flats `af`, with the 30-degree chamfer that turns its
// corners into arcs; optional round hole. Each flat is its own strip, so the corners stay crisp.
function hexBody(af, h, { hole = 0, top = true, bottom = true, k = 8 } = {}) {
  const a = af / 2, Rc = a / Math.cos(Math.PI / 6), rc = a * 0.94, cz = (Rc - rc) / Math.tan(Math.PI / 6)
  const ys = new Set([0, h])
  for (const f of [0, 0.15, 0.35, 0.6, 1, 1.25]) { if (bottom) ys.add(Math.min(h, f * cz)); if (top) ys.add(Math.max(0, h - f * cz)) }
  const Y = [...ys].sort((p, q) => p - q), rad = (th, y) => {
    let r = a / Math.cos(th)
    if (top) r = Math.min(r, rc + (h - y) * Math.tan(Math.PI / 3))
    if (bottom) r = Math.min(r, rc + y * Math.tan(Math.PI / 3))
    return r
  }
  const geos = []
  for (let f = 0; f < 6; f++) {
    const a0 = (f * Math.PI) / 3, pos = [], idx = [], n = Y.length
    for (let i = 0; i <= k; i++) {
      const th = -Math.PI / 6 + (i / k) * (Math.PI / 3), ang = a0 + th
      for (const y of Y) { const r = rad(th, y); pos.push(Math.sin(ang) * r, y, Math.cos(ang) * r) }
    }
    for (let i = 0; i < k; i++) for (let j = 0; j < n - 1; j++) { const p = i * n + j, q = (i + 1) * n + j; idx.push(p, q, p + 1, q + 1, p + 1, q) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
    geos.push(g)
  }
  const face = (y, down, chamfered) => {
    if (chamfered) { const g = hole ? new THREE.RingGeometry(hole, rc, 48) : new THREE.CircleGeometry(rc, 48); g.rotateX(down ? Math.PI / 2 : -Math.PI / 2); g.translate(0, y, 0); return g }
    const s = new THREE.Shape()
    for (let i = 0; i < 6; i++) { const ang = Math.PI / 6 + (i * Math.PI) / 3; const x = Math.sin(ang) * Rc, z = Math.cos(ang) * Rc; i ? s.lineTo(x, -z) : s.moveTo(x, -z) }
    if (hole) { const p = new THREE.Path(); p.absarc(0, 0, hole, 0, TAU, true); s.holes.push(p) }
    const g = new THREE.ShapeGeometry(s, 24); g.rotateX(down ? Math.PI / 2 : -Math.PI / 2); g.translate(0, y, 0); return g
  }
  geos.push(face(h, false, top), face(0, true, bottom))
  return merge(geos)
}
// Formed sheet metal. `path` is the mid-surface as a 2D polyline (x, y); the sheet is t thick, bent with inside radius
// r at every corner, and extruded w wide along z (centred). holes: { seg, s (distance along that segment from its start
// point), z, r, len? (a slot), dir? ('s' along the segment or 'z' across it) }. Free ends get rounded corners.
export function formed(path, { t = 0.12, w = 2, r = t, holes = [], round = 0.16, bevel = true } = {}) {
  const P = path.map(([x, y]) => new THREE.Vector2(x, y)), n = P.length, rm = r + t / 2
  const dir = [], len = []
  for (let i = 0; i < n - 1; i++) { const d = P[i + 1].clone().sub(P[i]); len.push(d.length()); dir.push(d.normalize()) }
  const trim = new Array(n).fill(0), geos = []
  for (let k = 1; k < n - 1; k++) {
    const d1 = dir[k - 1], d2 = dir[k], cr = d1.x * d2.y - d1.y * d2.x, phi = Math.acos(Math.max(-1, Math.min(1, d1.dot(d2))))
    if (phi < 1e-4) continue
    const tl = rm * Math.tan(phi / 2); trim[k] = tl
    const left = cr > 0, nL = left ? new THREE.Vector2(-d1.y, d1.x) : new THREE.Vector2(d1.y, -d1.x)
    const C = P[k].clone().addScaledVector(d1, -tl).addScaledVector(nL, rm)
    const T1 = P[k].clone().addScaledVector(d1, -tl), T2 = P[k].clone().addScaledVector(d2, tl)
    const a1 = Math.atan2(T1.y - C.y, T1.x - C.x), a2 = Math.atan2(T2.y - C.y, T2.x - C.x)
    const s = new THREE.Shape(), ro = rm + t / 2, ri = Math.max(0.001, rm - t / 2)
    s.moveTo(C.x + Math.cos(a1) * ro, C.y + Math.sin(a1) * ro)
    s.absarc(C.x, C.y, ro, a1, a2, !left)
    s.lineTo(C.x + Math.cos(a2) * ri, C.y + Math.sin(a2) * ri)
    s.absarc(C.x, C.y, ri, a2, a1, left)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -w / 2)
    geos.push(g)
  }
  const bt = bevel ? Math.min(0.014, t * 0.14) : 0, ov = 0.02
  for (let i = 0; i < n - 1; i++) {
    const free0 = i === 0, free1 = i === n - 2
    const u0 = trim[i] - (free0 ? -bt : ov), u1 = len[i] - trim[i + 1] + (free1 ? -bt : ov), v0 = -w / 2 + bt, v1 = w / 2 - bt
    const rc0 = free0 ? Math.min(round, (v1 - v0) * 0.45, (u1 - u0) * 0.45) : 0, rc1 = free1 ? Math.min(round, (v1 - v0) * 0.45, (u1 - u0) * 0.45) : 0
    const s = new THREE.Shape()
    s.moveTo(u0 + rc0, v0); s.lineTo(u1 - rc1, v0)
    if (rc1) s.quadraticCurveTo(u1, v0, u1, v0 + rc1); s.lineTo(u1, v1 - rc1)
    if (rc1) s.quadraticCurveTo(u1, v1, u1 - rc1, v1); s.lineTo(u0 + rc0, v1)
    if (rc0) s.quadraticCurveTo(u0, v1, u0, v1 - rc0); s.lineTo(u0, v0 + rc0)
    if (rc0) s.quadraticCurveTo(u0, v0, u0 + rc0, v0)
    for (const h of holes.filter((h) => h.seg === i)) {
      const p = new THREE.Path(), hr = h.r + bt, L = h.len ?? 0
      if (!L) p.absarc(h.s, h.z, hr, 0, TAU, true)
      else if ((h.dir ?? 's') === 's') { p.absarc(h.s + L / 2, h.z, hr, -Math.PI / 2, Math.PI / 2, false); p.absarc(h.s - L / 2, h.z, hr, Math.PI / 2, Math.PI * 1.5, false) }
      else { p.absarc(h.s, h.z + L / 2, hr, 0, Math.PI, false); p.absarc(h.s, h.z - L / 2, hr, Math.PI, TAU, false) }
      p.closePath(); s.holes.push(p)
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: t - 2 * bt, bevelEnabled: bevel, bevelThickness: bt, bevelSize: bt, bevelSegments: 1, curveSegments: 14 })
    g.translate(0, 0, -(t / 2 - bt))
    const d = dir[i], m = new THREE.Matrix4().makeBasis(new THREE.Vector3(d.x, d.y, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(d.y, -d.x, 0))
    m.setPosition(P[i].x, P[i].y, 0); g.applyMatrix4(m)
    geos.push(g)
  }
  return merge(geos)
}
// a flat plate (geometry) in the x-z plane from y = 0 to t: rounded rectangle [x0, x1] x [z0, z1] with round holes [x, z, r]
export function plate(x0, x1, z0, z1, t, rc, holes = [], bevel = 0.012) {
  const s = new THREE.Shape(), b = bevel, X0 = x0 + b, X1 = x1 - b, Z0 = z0 + b, Z1 = z1 - b, r = Math.min(rc, (X1 - X0) / 2, (Z1 - Z0) / 2)
  s.moveTo(X0 + r, Z0); s.lineTo(X1 - r, Z0); s.quadraticCurveTo(X1, Z0, X1, Z0 + r); s.lineTo(X1, Z1 - r); s.quadraticCurveTo(X1, Z1, X1 - r, Z1)
  s.lineTo(X0 + r, Z1); s.quadraticCurveTo(X0, Z1, X0, Z1 - r); s.lineTo(X0, Z0 + r); s.quadraticCurveTo(X0, Z0, X0 + r, Z0)
  for (const [x, z, hr] of holes) { const p = new THREE.Path(); p.absarc(x, z, hr + b, 0, TAU, true); s.holes.push(p) }
  const g = new THREE.ExtrudeGeometry(s, { depth: t - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 16 })
  // shape (x, y) -> world (x, -, z): the shape's y becomes z, the extrusion becomes +y
  g.rotateX(Math.PI / 2); g.scale(1, -1, 1); g.translate(0, b, 0)
  return flipFaces(g)
}
// mirroring a geometry turns its faces inside out; this turns them back
function flipFaces(g) {
  const p = g.attributes.position, nr = g.attributes.normal
  if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t } }
  else for (let i = 0; i < p.count; i += 3) for (const a of [p, nr, g.attributes.uv].filter(Boolean)) {
    const sz = a.itemSize
    for (let c = 0; c < sz; c++) { const t = a.array[(i + 1) * sz + c]; a.array[(i + 1) * sz + c] = a.array[(i + 2) * sz + c]; a.array[(i + 2) * sz + c] = t }
  }
  return g
}
// countersink rings for holes in a plate: the cone and the bore, seen through the plate's own hole (axis +y)
function countersink(rh, rcs, t, depth) { return lathe([[rcs, t, 1], [rh, t - depth, 1], [rh, 0]], 24) }

// ---------- fasteners ----------
// pan-head screw with a Phillips recess and a helical thread to a point: the head on the origin, shank down -y
export function screw(len = 1, r = 0.09, mat = MAT.chrome) {
  const R = r * 2.3, hh = Math.min(0.1, R * 0.48), rt = R * 0.58, cross = phillips(R)
  const g = cached(`screw|${len}|${r}`, () => {
    const dome = []
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); dome.push([rt + (R - rt) * Math.cos(a), hh * 0.32 + hh * 0.68 * Math.sin(a)]) }
    const head = lathe([[r * 0.7, 0], [R - 0.012, 0, 1], [R, 0.012], ...dome.slice(0, -1), [rt, hh]], 36)
    const tip = r * 2.6
    const th = thread({ top: 0, bot: -len, R: r, rMin: r * 0.66, pitch: r * 0.85, env: (y) => (y < -len + tip ? r * 0.04 + ((y + len) / tip) * r : 9), endR: undefined })
    return { metal: merge([head, capWithHole(rt, hh, cross), th]), pit: pit(cross, hh, hh * 0.8) }
  })
  return group(mk(g.metal, mat), mk(g.pit, MAT.recess))
}
// flat-head (countersunk) screw: the head's top flush with the origin, cone and thread down -y
export function flatScrew(len = 1, r = 0.09, mat = MAT.chrome) {
  const R = r * 2.1, hd = (R - r) * 1.1, cross = phillips(R * 0.95)
  const g = cached(`flat|${len}|${r}`, () => {
    const head = lathe([[r * 0.7, -hd], [r * 1.02, -hd + 0.01], [R, -0.012], [R, 0, 1], [R - 0.004, 0]], 36)
    const tip = r * 2.6
    const th = thread({ top: -hd + 0.01, bot: -len, R: r, rMin: r * 0.66, pitch: r * 0.85, env: (y) => (y < -len + tip ? r * 0.04 + ((y + len) / tip) * r : 9) })
    return { metal: merge([head, capWithHole(R - 0.004, 0, cross), th]), pit: pit(cross, 0, R * 0.5) }
  })
  return group(mk(g.metal, mat), mk(g.pit, MAT.recess))
}
// hex lag bolt: the head's underside (a washer face) on the origin, head up +y; plain shank then a coarse thread to a
// gimlet point down -y
export function lagBolt(len = 2.5, r = 0.19, mat = MAT.zinc) {
  const af = r * 3, hh = r * 1.35
  const g = cached(`lag|${len}|${r}`, () => {
    const face = lathe([[r, 0], [af * 0.48, 0, 1], [af * 0.48, 0.03, 1], [r, 0.03]], 36)
    const head = hexBody(af, hh, { bottom: false }); head.translate(0, 0.03, 0)
    const plain = len * 0.35, tip = r * 2.4
    const shank = lathe([[r, -plain - 0.01], [r, 0]], 20)
    const th = thread({ top: -plain, bot: -len, R: r, rMin: r * 0.62, pitch: r * 1.05, env: (y) => (y < -len + tip ? r * 0.04 + ((y + len) / tip) * r : 9), endR: undefined })
    return merge([face, head, shank, th])
  })
  return group(mk(g, mat))
}
// wall plug: red ribbed plastic sleeve with barbs and two anti-turn fins, its collar flush at the origin, a bore in the
// top for the screw
export function plug(len = 1, r = 0.17) {
  const g = cached(`plug|${len}|${r}`, () => {
    const C = r * 1.38, rb = r * 0.42, ribs = []
    const n = Math.max(3, Math.round((len - 0.2) / 0.13))
    for (let i = 0; i < n; i++) {
      const y = -0.1 - i * ((len - 0.3) / n), taper = 1 - (i / n) * 0.18
      ribs.push([r * 1.12 * taper, y], [r * 0.9 * taper, y - 0.03, 1], [r * 0.9 * taper, y - ((len - 0.3) / n) + 0.005, 1])
    }
    ribs.reverse()
    const body = lathe([[0, -len], [r * 0.62, -len, 1], [r * 0.78, -len + 0.08], ...ribs, [r * 0.95, -0.07, 1], [C, -0.07, 1], [C, -0.015], [C - 0.015, 0], [rb, 0, 1], [rb, -0.4, 1], [0, -0.4]], 28)
    const fins = []
    for (const s of [-1, 1]) {
      const f = new THREE.BoxGeometry(0.035, len * 0.42, r * 0.32); f.translate(0, -0.12 - len * 0.21, s * (r * 0.95))
      fins.push(f)
    }
    return merge([body, ...fins])
  })
  return group(mk(g, MAT.plug))
}
// sex bolt barrel (the through-bolt used through panels): a low slotted dome head on the origin, a polished barrel down
// -y with a tapped bore at its end
export function throughBolt(len = 1.4, r = 0.14) {
  return barrel(len, r, r * 2.4, 0.12, true)
}
function barrel(len, r, R, hh, slotted, boss = 0) {
  const g = cached(`barrel|${len}|${r}|${R}|${hh}|${boss}`, () => {
    const rt = R * 0.8, ch = Math.min(0.03, r * 0.2), rb = r * 0.55
    const dome = []
    for (let i = 0; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2); dome.push([rt + (R - rt) * Math.cos(a), hh * 0.3 + hh * 0.7 * Math.sin(a)]) }
    const top = hh + boss
    const head = lathe([[r, 0], [R - 0.012, 0, 1], [R, 0.012], ...dome.slice(0, -1), ...(boss ? [[rt, hh, 1], [r * 1.4, hh, 1], [r * 1.4, top, 1]] : [[rt, hh]])], 40)
    const capR = boss ? r * 1.4 : rt, sl = slotOutline(capR * 1.75, R * 0.2)
    const body = lathe([[rb, -len + 0.3, 1], [rb, -len, 1], [r - ch, -len, 1], [r, -len + ch], [r, 0]], 28)
    const bore = lathe([[0, -len + 0.3], [rb, -len + 0.3]], 20)
    const tapped = thread({ top: -len + 0.3, bot: -len, R: rb * 1.12, rMin: rb, pitch: r * 0.45, endR: rb, inside: true, seg: 14, rpp: 6 })
    return { metal: merge([head, capWithHole(capR, top, slotted ? sl : null), body]), dark: merge([pocket(sl, top, hh * 0.55), bore, tapped]) }
  })
  return group(mk(g.metal, MAT.chrome), mk(g.dark, MAT.recess))
}
// hex nut: chamfered both faces, tapped through; base on the origin, up +y. r is the corner radius (as before)
export function nut(r = 0.5, h = 0.4) {
  const g = cached(`nut|${r}|${h}`, () => {
    const af = r * Math.sqrt(3), rh = r * 0.47
    return merge([hexBody(af, h, { hole: rh }), thread({ top: h, bot: 0, R: rh * 1.14, rMin: rh, pitch: r * 0.17, endR: rh, inside: true, seg: 18, rpp: 6 })])
  })
  return group(mk(g, MAT.zinc))
}
// flat washer with eased edges, on the origin, up +y
export function washer(r = 0.75, h = 0.08) {
  const ri = Math.max(0.27, r * 0.4), f = h * 0.35
  const g = cached(`washer|${r}|${h}`, () => lathe([[ri + f * 0.5, 0], [r - f, 0], [r - f * 0.3, f * 0.3], [r, f], [r, h - f], [r - f * 0.3, h - f * 0.3], [r - f, h], [ri + f * 0.5, h], [ri, h - f * 0.5], [ri, f * 0.5], [ri + f * 0.5, 0]], 48))
  return group(mk(g, MAT.zinc))
}
// external-tooth lock washer (star washer): a ring with twisted teeth, on the origin, up +y
export function starWasher(r = 0.42, h = 0.045, teeth = 10) {
  const g = cached(`star|${r}|${h}|${teeth}`, () => {
    const ri = r * 0.48, rb = r * 0.7, s = new THREE.Shape()
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * TAU, da = TAU / teeth
      const pts = [[rb, a0], [r, a0 + da * 0.16], [r, a0 + da * 0.62], [rb, a0 + da * 0.78]]
      pts.forEach(([rr, a], j) => (i === 0 && j === 0 ? s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)))
    }
    s.closePath()
    const hole = new THREE.Path(); hole.absarc(0, 0, ri, 0, TAU, true); s.holes.push(hole)
    const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 24 })
    // twist each tooth: its leading edge up, trailing edge down
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), rr = Math.hypot(x, y)
      if (rr <= rb * 1.01) continue
      const a = ((Math.atan2(y, x) % TAU) + TAU) % TAU, ph = ((a / TAU) * teeth) % 1
      p.setZ(i, p.getZ(i) + (ph - 0.39) * h * 2.2 * ((rr - rb) / (r - rb)))
    }
    geo.rotateX(-Math.PI / 2)
    const out = geo.toNonIndexed(); out.deleteAttribute('uv'); out.computeVertexNormals()
    return out
  })
  return group(mk(g, MAT.zinc))
}
// threaded stud set in the floor: origin at floor level, length above it along +y, chamfered top
export function stud(len = 3, r = 0.25) {
  const g = cached(`stud|${len}|${r}`, () => {
    const top = r * 0.8
    const th = thread({ top: len, bot: -0.05, R: r, rMin: r * 0.8, pitch: 0.077 * (r / 0.25), seg: 18, rpp: 6, env: (y) => top + (len - y) * 1.0 })
    return merge([th, capWithHole(top, len)])
  })
  return group(mk(g, MAT.zinc))
}
// barrel nut: the female half of a through-bolt (a screw comes in from the far side); low slotted round head at the
// origin, plain sleeve down -y
export function barrelNut(len = 0.5, r = 0.13) {
  return barrel(len, r, r * 2.3, 0.1, true, 0.04)
}
// leveling bolt for a solid pilaster's foot: origin at the seat (the pilaster's bottom face); `len` of thread goes in
// along -y, `out` stands proud along +y and ends in a hex head that sits on the floor
export function levelBolt(len = 1.2, out = 1, r = 0.16) {
  const g = cached(`level|${len}|${out}|${r}`, () => {
    const af = r * 2.4 * Math.sqrt(3), y1 = out - 0.3
    const th = thread({ top: y1, bot: -len, R: r, rMin: r * 0.8, pitch: r * 0.4, seg: 16, rpp: 6, env: (y) => r * 0.78 + (y + len) * 1.0 })
    const head = hexBody(af, 0.3); head.translate(0, y1, 0)
    return merge([th, capWithHole(r * 0.78, -len, null, true), head])
  })
  return group(mk(g, MAT.zinc))
}
// nylon top-hat bushing: flange on the origin, sleeve down -y, bore through
export function bushing(r = 0.25, len = 0.4, flange = 0.38) {
  const g = cached(`bush|${r}|${len}|${flange}`, () => {
    const rb = r * 0.6, f = 0.06
    return lathe([[rb + 0.01, -len], [r - 0.015, -len], [r, -len + 0.015], [r, -f, 1], [flange - 0.02, -f, 1], [flange, -f + 0.02], [flange, -0.015], [flange - 0.015, 0], [rb + 0.02, 0], [rb, -0.02], [rb, -len + 0.01], [rb + 0.01, -len]], 36)
  })
  return group(mk(g, MAT.nylon))
}
// plain nylon spacer: a sleeve from the origin up +y
export function spacer(r = 0.25, len = 0.5) {
  const g = cached(`spacer|${r}|${len}`, () => { const rb = r * 0.55, e = 0.015; return lathe([[rb + e, 0], [r - e, 0], [r, e], [r, len - e], [r - e, len], [rb + e, len], [rb, len - e], [rb, e], [rb + e, 0]], 36) })
  return group(mk(g, MAT.nylon))
}
// pilaster shoe (for the kit card): an open-ended brushed stainless sleeve with rounded corners and a rolled top edge
export function shoe(w = 6, d = 1.4, h = 3) {
  const g = cached(`shoe|${w}|${d}|${h}`, () => {
    const t = 0.05, rr = 0.18
    const rect = (W, D, r, hole) => {
      const s = hole ? new THREE.Path() : new THREE.Shape(), x = W / 2, z = D / 2
      s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z)
      s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z)
      return s
    }
    const ring = (W, D, T, H, r) => { const s = rect(W, D, r); s.holes.push(rect(W - 2 * T, D - 2 * T, Math.max(0.02, r - T), true)); const e = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: false, curveSegments: 6 }); e.rotateX(-Math.PI / 2); return e }
    const body = ring(w, d, t, h - 0.1, rr)
    const lip = ring(w + 0.04, d + 0.04, t + 0.02, 0.1, rr + 0.02); lip.translate(0, h - 0.1, 0)
    return merge([body, lip], true)
  })
  return group(mk(g, MAT.stainless, true))
}

// ---------- brackets ----------
// angle bracket: leg A flat on the fixing surface (x-z plane at y = 0, extending +x), leg B standing up along +y.
// Formed from one sheet with a bend radius; screw holes through leg A, an adjusting slot through leg B for the bolt.
export function angle(a = 1.5, b = 1.5, h = 2, t = 0.12, mat = MAT.chrome) {
  const g = cached(`angle|${a}|${b}|${h}|${t}`, () => {
    const R = 2 * t, hx = Math.max(R + 0.16, 0.667 * a - 0.05), zs = h >= 1.8 ? [-0.5, 0, 0.5] : [-h * 0.25, h * 0.25]
    const y0 = R + 0.22, y1 = Math.max(y0, b - 0.38)
    return formed([[a, t / 2], [t / 2, t / 2], [t / 2, b]], {
      t, w: h, holes: [...zs.map((z) => ({ seg: 0, s: a - hx, z, r: 0.105 })), { seg: 1, s: (y0 + y1) / 2 - t / 2, z: 0, r: 0.13, len: y1 - y0 }],
    })
  })
  return group(mk(g, mat, true))
}
// one-ear (an L) and two-ear (a U) panel brackets with slotted holes: the base on the fixing surface at y = 0, ears up
// +y; the panel (w thick) sits between the ears of the two-ear kind
export function earBracket(ears = 2, w = 1.24, d = 1.5, h = 2, t = 0.12, mat = MAT.chrome) {
  const g = cached(`ear|${ears}|${w}|${d}|${h}|${t}`, () => {
    if (ears === 1) return formed([[1.4, t / 2], [t / 2, t / 2], [t / 2, d]], { t, w: h, holes: [{ seg: 0, s: 0.5, z: 0, r: 0.1, len: 0.5, dir: 'z' }, { seg: 1, s: d * 0.55, z: 0, r: 0.12, len: d * 0.4 }] })
    const x = w / 2 + t / 2
    return formed([[-x, d], [-x, t / 2], [x, t / 2], [x, d]], { t, w: h, r: t * 0.8, holes: [{ seg: 0, s: d * 0.42, z: 0, r: 0.12, len: d * 0.32 }, { seg: 2, s: d * 0.58 - t / 2, z: 0, r: 0.12, len: d * 0.32 }, { seg: 1, s: x, z: 0, r: 0.1, len: 0.5, dir: 'z' }] })
  })
  return group(mk(g, mat, true))
}
// U-bracket: the panel sits between the two ears; flanges either side of the ears on the fixing surface, with screw
// holes, and a hole through both ears for the barrel nut
export function channel(w = 1.24, d = 1.5, h = 2, t = 0.12, mat = MAT.chrome) {
  const g = cached(`chan|${w}|${d}|${h}|${t}`, () => {
    const geos = [], xe = w / 2 + t / 2, xf = w / 2 + t + 0.8, zs = h >= 2 ? [-0.6, 0.6] : [-h * 0.3, h * 0.3]
    for (const s of [-1, 1]) {
      const geo = formed([[s * xf, t / 2], [s * xe, t / 2], [s * xe, d]], { t, w: h, holes: [...zs.map((z) => ({ seg: 0, s: 0.4, z, r: 0.1 })), { seg: 1, s: d - 0.4 - t / 2, z: 0, r: 0.12 }] })
      geos.push(geo)
    }
    const web = new RoundedBoxGeometry(2 * xe, t, h - 0.02, 1, 0.02); web.translate(0, t / 2, 0); geos.push(web)
    return merge(geos)
  })
  return group(mk(g, mat, true))
}
// leveling bracket at a pilaster's foot: a formed angle; the base sits on the floor studs (slots for them), the tab
// stands against the pilaster face (slots for its screws). Base centred on y = 0, tab up +y at z = side * tabZ.
export function levelBracket(w = 10, d = 1.25, o = {}) {
  const { tab = 1.6, side = -1, t = 0.14, tabZ = d / 2 + 0.15 - t / 2, far = d / 2 + 0.15, holeY = tab * 0.56, studX = w / 2 - 1.1, screwX = w / 2 - 1.2 } = o
  const g = cached(`lvl|${w}|${d}|${tab}|${side}|${t}|${tabZ}|${far}|${holeY}`, () => {
    // built in the z-y plane (as the sheet's x-y) and turned so the sheet's x is world z and its width runs along x
    const geo = formed([[-side * far, 0], [side * tabZ, 0], [side * tabZ, tab]], {
      t, w, holes: [
        ...[-studX, studX].map((z) => ({ seg: 0, s: far, z, r: 0.28, len: 0.6, dir: 'z' })),
        ...[-screwX, screwX].map((z) => ({ seg: 1, s: holeY, z, r: 0.1, len: 0.35 })),
      ],
    })
    geo.rotateY(-Math.PI / 2)
    return geo
  })
  return group(mk(g, MAT.zinc, true))
}
// saddle bracket (an inverted U) that sits over a pilaster top or the like: its top plate on y = 0..t, ears down -y by
// `drop` either side of a `gap`, w long. axis 'z': the ears face x and run along z; axis 'x': they face z, run along x.
export function saddle({ gap = 1.25, w = 2, drop = 1.25, t = 0.12, axis = 'x', mat = MAT.zinc } = {}) {
  const g = cached(`saddle|${gap}|${w}|${drop}|${t}|${axis}`, () => {
    const x = gap / 2 + t / 2
    const geo = formed([[-x, -drop], [-x, t / 2], [x, t / 2], [x, -drop]], {
      t, w, r: t * 0.7, holes: [{ seg: 0, s: drop / 2 + 0.05, z: 0, r: 0.1 }, { seg: 2, s: drop / 2 + t / 2 - 0.05, z: 0, r: 0.1 }, { seg: 1, s: x, z: 0, r: 0.12 }],
    })
    if (axis === 'x') geo.rotateY(-Math.PI / 2)
    return geo
  })
  return group(mk(g, mat, true))
}
// headrail bracket: a saddle over the pilaster top, ears down either side
export function railBracket(w = 1.6) { return saddle({ gap: w, w: 1.6, drop: 1.2, t: 0.12, axis: 'z' }) }

// ---------- door hardware ----------
// these are drawn facing +z (upright, as seen on a door) and turned so +z becomes the model's out axis (+y)
const zout = (g) => { const w = new THREE.Group(); g.rotation.x = -Math.PI / 2; w.add(g); return w }
// a plate drawn facing +z: [x0, x1] x [y0, y1], t thick from z = 0, with countersunk holes [x, y]
function facePlate(x0, x1, y0, y1, t, rc, holes, rh = 0.1) {
  const g = plate(x0, x1, -y1, -y0, t, rc, holes.map(([x, y]) => [x, -y, rh * 1.7]))
  g.rotateX(Math.PI / 2)
  const cs = holes.map(([x, y]) => { const c = countersink(rh, rh * 1.7, t, t * 0.6); c.rotateX(Math.PI / 2); c.translate(x, y, 0); return c })
  return merge([g, ...cs])
}
// surface hinge leaf: a plate with rounded corners and three countersunk screw holes; built separately from the
// knuckle so each half can go on by itself
export function hingeLeaf(w = 2, h = 4.4, t = 0.14) {
  const g = cached(`leaf|${w}|${h}|${t}`, () => facePlate(0, w, -h / 2, h / 2, t, 0.22, [-h / 3, 0, h / 3].map((y) => [w * 0.6, y])))
  return zout(group(mk(g, MAT.chrome, true)))
}
// hinge knuckle: chrome barrels on a steel pin, with nylon cam rings between them; along y, centred on the origin
export function knuckle(h = 4.4, r = 0.25) {
  const g = cached(`knuckle|${h}|${r}`, () => {
    const cam = 0.16, n = 3, seg = (h - (n - 1) * cam) / n, e = 0.035, metal = [], nyl = []
    for (let i = 0; i < n; i++) {
      const y0 = -h / 2 + i * (seg + cam), y1 = y0 + seg
      metal.push(lathe([[0, y0], [r - e, y0], [r - e * 0.3, y0 + e * 0.3], [r, y0 + e], [r, y1 - e], [r - e * 0.3, y1 - e * 0.3], [r - e, y1], [0, y1]], 32))
      if (i < n - 1) nyl.push(lathe([[0, y1], [r * 0.96, y1, 1], [r * 0.96, y1 + cam, 1], [0, y1 + cam]], 28))
    }
    // domed pin ends
    metal.push(lathe([[0, h / 2], [r * 0.55, h / 2, 1], [r * 0.5, h / 2 + 0.05], [r * 0.3, h / 2 + 0.085], [0, h / 2 + 0.095]], 24))
    metal.push(lathe([[0, -h / 2 - 0.095], [r * 0.3, -h / 2 - 0.085], [r * 0.5, -h / 2 - 0.05], [r * 0.55, -h / 2, 1], [0, -h / 2]], 24))
    return { metal: merge(metal), nylon: merge(nyl) }
  })
  return group(mk(g.metal, MAT.chrome), mk(g.nylon, MAT.nylon))
}
// slide latch: a flanged housing with rounded corners, the slide bar running through it and out to the right, and a
// turned knob on the bar
export function slideLatch() {
  const g = cached('latch', () => {
    const base = facePlate(-1.5, 1.5, -0.6, 0.6, 0.09, 0.22, [[-1.28, 0.33], [-1.28, -0.33], [1.28, 0.33], [1.28, -0.33]], 0.07)
    const house = new RoundedBoxGeometry(2.3, 0.64, 0.3, 3, 0.09); house.translate(0.05, 0, 0.2)
    const bar = new THREE.CylinderGeometry(0.13, 0.13, 3.2, 24); bar.rotateZ(Math.PI / 2); bar.translate(0.7, 0, 0.27)
    const barEnd = lathe([[0, 0], [0.13, 0, 1], [0.13, 0.02], [0.1, 0.06], [0, 0.07]], 24); barEnd.rotateZ(-Math.PI / 2); barEnd.translate(2.3, 0, 0.27)
    const knob = lathe([[0, 0], [0.09, 0, 1], [0.09, 0.22], [0.2, 0.3], [0.25, 0.38], [0.25, 0.44], [0.2, 0.5], [0, 0.52]], 28)
    knob.rotateX(Math.PI / 2); knob.translate(0.2, 0, 0.3)
    return merge([base, house, bar, barEnd, knob])
  })
  return zout(group(mk(g, MAT.chrome, true)))
}
// keeper: a plate with two countersunk holes and a formed channel standing out from it that the bar slides into
export function keeper() {
  const g = cached('keeper', () => {
    const base = facePlate(-0.45, 0.45, -0.9, 0.9, 0.09, 0.2, [[0, 0.64], [0, -0.64]], 0.07)
    // the channel: built in the z-y plane (the sheet's x-y), turned so its width runs along x
    const ch = formed([[0.04, -0.32], [1.0, -0.32], [1.0, 0.32], [0.04, 0.32]], { t: 0.1, w: 0.9, r: 0.08 })
    ch.rotateY(-Math.PI / 2)
    return merge([base, ch])
  })
  return zout(group(mk(g, MAT.chrome, true)))
}
// a rosette: a domed round base on the face (z = 0 up), radius R
function rosette(R, h) {
  const g = lathe([[0, 0], [R - 0.02, 0, 1], [R, 0.02], [R, h * 0.35], [R * 0.86, h * 0.8], [R * 0.6, h], [0, h]], 40)
  g.rotateX(Math.PI / 2)
  return g
}
// door pull: a bent chrome tube on two round mounting pads
export function pull() {
  const g = cached('pull', () => {
    const rb = 0.55, Y = 2.3, Z = 1.3, rt = 0.27, path = new THREE.CurvePath()
    const v = (y, z) => new THREE.Vector3(0, y, z)
    path.add(new THREE.LineCurve3(v(-Y, 0.1), v(-Y, Z - rb)))
    path.add(new THREE.QuadraticBezierCurve3(v(-Y, Z - rb), v(-Y, Z), v(-Y + rb, Z)))
    path.add(new THREE.LineCurve3(v(-Y + rb, Z), v(Y - rb, Z)))
    path.add(new THREE.QuadraticBezierCurve3(v(Y - rb, Z), v(Y, Z), v(Y, Z - rb)))
    path.add(new THREE.LineCurve3(v(Y, Z - rb), v(Y, 0.1)))
    const tube = new THREE.TubeGeometry(path, 120, rt, 18, false)
    const pads = [-Y, Y].map((y) => { const p = rosette(0.5, 0.2); p.translate(0, y, 0); return p })
    return merge([tube, ...pads])
  })
  return zout(group(mk(g, MAT.chrome)))
}
// coat hook: a chrome rosette, an arm that curves out and up, and a rubber tip
export function coatHook() {
  const g = cached('hook', () => {
    const base = rosette(0.6, 0.28)
    const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(0, -0.05, 0.2), new THREE.Vector3(0, -0.1, 1.05), new THREE.Vector3(0, 0.25, 1.45), new THREE.Vector3(0, 0.95, 1.5))
    const arm = new THREE.TubeGeometry(curve, 48, 0.15, 16, false)
    const neck = lathe([[0, 0], [0.2, 0, 1], [0.2, 0.06], [0.16, 0.16], [0.15, 0.25], [0, 0.25]], 24); neck.rotateX(Math.PI / 2); neck.translate(0, -0.05, 0.18)
    const tip = lathe([[0, 0], [0.16, 0], [0.24, 0.06], [0.28, 0.18], [0.26, 0.3], [0.18, 0.39], [0, 0.42]], 28); tip.translate(0, 0.9, 1.5)
    return { metal: merge([base, arm, neck]), rubber: tip }
  })
  return zout(group(mk(g.metal, MAT.chrome), mk(g.rubber, MAT.rubber)))
}
// door stop / bumper: a chrome rosette and post with a black rubber tip
export function bumper() {
  const g = cached('bumper', () => {
    const base = rosette(0.6, 0.2)
    const post = lathe([[0, 0.15], [0.32, 0.15, 1], [0.32, 0.5], [0.3, 0.55], [0, 0.55]], 32); post.rotateX(Math.PI / 2)
    const tip = lathe([[0, 0.5], [0.4, 0.5, 1], [0.44, 0.58], [0.45, 0.95], [0.4, 1.1], [0.28, 1.18], [0, 1.2]], 32); tip.rotateX(Math.PI / 2)
    return { metal: merge([base, post]), rubber: tip }
  })
  return zout(group(mk(g.metal, MAT.chrome), mk(g.rubber, MAT.rubber)))
}
export function endCap() { return group(mk(cached('endcap', () => new RoundedBoxGeometry(0.2, 2.4, 2.1, 2, 0.04)), MAT.zinc)) }
export function block(w = 3.5, h = 12) { const m = mk(new RoundedBoxGeometry(w, h, w, 2, 0.12), MAT.wood, true); m.position.y = h / 2; return group(m) }

// shoe clip (steel partitions): a spring-steel clip that sits under the floor L-bracket and catches the shoe when it is
// lowered; base flat on the floor at the origin, two springy tabs standing up along +y with their lips turned out
export function shoeClipSprung(w = 1.6, d = 1.2) {
  const t = 0.05, x = w / 2 - t / 2
  const g = cached(`clipS|${w}|${d}`, () => formed([[-(w / 2 + 0.16), 0.95], [-x, 0.86], [-x, t / 2], [x, t / 2], [x, 0.86], [w / 2 + 0.16, 0.95]], { t, w: d * 0.85, r: 0.05, holes: [{ seg: 2, s: x, z: 0, r: 0.1 }] }))
  return group(mk(g, MAT.steel, true))
}
// wrap-around hinge, door half: a formed channel that wraps the door's hinge edge. Origin at the middle of the edge,
// +y out of the edge (the way it slides on), cheeks of width w running back along -y on both faces (gap t, across
// local x), height h along local z (orient() turns local z to world down). Through-holes in both cheeks.
export function wrapLeaf(t = 1, w = 1.8, h = 4.4) {
  const k = 0.12, x = t / 2 + k / 2
  const g = cached(`wrap|${t}|${w}|${h}`, () => formed([[-x, -w + k], [-x, k / 2], [x, k / 2], [x, -w + k]], {
    t: k, w: h, r: 0.05,
    holes: [-h / 3, 0, h / 3].flatMap((z) => [{ seg: 0, s: 0.45 * w - k, z, r: 0.1 }, { seg: 2, s: k / 2 + 0.55 * w, z, r: 0.1 }]),
  }))
  return group(mk(g, MAT.chrome, true))
}
// touch-up paint pen: a small brush tip at the origin pointing -y, a ferrule, then a body in the paint colour
export function touchUp(color = '#64788c') {
  const paint = new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.5 })
  const tipG = lathe([[0, 0], [0.04, 0.02], [0.14, 0.35], [0.16, 0.5], [0, 0.5]], 16)
  const fer = lathe([[0, 0.5], [0.2, 0.5, 1], [0.2, 1.0, 1], [0, 1.0]], 24)
  const body = lathe([[0, 1.0], [0.36, 1.0, 1], [0.38, 1.1], [0.38, 5.1], [0.36, 5.2, 1], [0, 5.2]], 32)
  const cap = lathe([[0, 5.2], [0.4, 5.2, 1], [0.4, 6.3], [0.32, 6.42], [0, 6.44]], 32)
  return group(mk(tipG, paint), mk(fer, MAT.chrome), mk(body, paint), mk(cap, MAT.toolDark))
}

// ---------- tools ----------
// cordless drill in brand orange: bit tip at the origin pointing -y; the body behind it along +y, the grip along +z
export function drill(bit = 2.6) {
  const g = group(
    at(cyl(0.09, bit, MAT.steel, 10, 0.06), 0, bit / 2, 0),
    at(cyl(0.45, 1.2, MAT.toolDark, 20), 0, bit + 0.6, 0),
    at(cyl(1.05, 5.5, MAT.tool, 24), 0, bit + 3.9, 0),
    at(boxm(1.4, 1.6, 4.6, MAT.toolDark), 0, bit + 4.5, 2.6),
    at(boxm(2.2, 2.4, 1.6, MAT.tool), 0, bit + 4.7, 5.1),
  )
  g.userData.spinPart = g.children[0]
  g.scale.setScalar(0.55)
  return g
}
// open-end wrench: the jaw's centre at the origin, around the y axis; the handle along +z
export function wrench(len = 7) {
  const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.28, 10, 20, Math.PI * 1.5), MAT.steel)
  jaw.rotation.x = Math.PI / 2; jaw.castShadow = true
  return group(jaw, at(boxm(0.7, 0.3, len, MAT.steel), 0, 0, 0.85 + len / 2))
}
// spirit level: a bar with a bubble vial, lying along +x
export function level(len = 24) {
  return group(at(boxm(len, 1.4, 0.8, MAT.tool), 0, 0.7, 0), at(boxm(2.2, 0.5, 0.82, new THREE.MeshStandardMaterial({ color: '#c7e67a', roughness: 0.3, transparent: true, opacity: 0.9 })), 0, 0.9, 0))
}

// ---------- placement ----------
// point a model's +y along n; its +z (a tool's grip) towards `down` where possible (default: world down)
export function orient(obj, n, down = new THREE.Vector3(0, -1, 0)) {
  const y = n.clone().normalize()
  let z = down.clone().sub(y.clone().multiplyScalar(down.dot(y)))
  if (z.lengthSq() < 1e-6) z = new THREE.Vector3(0, 0, 1).sub(y.clone().multiplyScalar(y.z))
  z.normalize()
  const x = new THREE.Vector3().crossVectors(y, z).normalize()
  obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))
  return obj
}

// Ops: every timed move. Each op shows `obj` at its seated pose from t0 + dur on, sliding in along its own +y over
// [t0, t0 + dur] (and spinning if `spin` turns are given). Kinds:
//   'in'   a part going in (default), stays;  'tool' a tool that comes in, holds and backs out;  'show' fade only
const GLOW = new THREE.Color('#fe7802')
export class Ops {
  constructor(scene) { this.scene = scene; this.list = [] }
  add(obj, pos, n, t0, o = {}) {
    const op = { obj, pos: pos.clone(), n: n.clone().normalize(), t0, kind: 'in', dur: 0.6, dist: 2, spin: 0, hold: 0.8, until: Infinity, from: 0, ...o }
    orient(obj, op.n, o.down)
    op.q0 = obj.quaternion.clone()
    obj.visible = false
    // a parent (a door that swings) carries the part with it; positions are given in world space at rest
    if (o.parent) { op.pos.sub(o.parent.position); o.parent.add(obj) } else this.scene.add(obj)
    this.list.push(op)
    obj.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.userData.part = 'op' } })
    // glow: [t1, t2] tints the part orange from when it appears until t1, fading out by t2 (to find it in a wide shot)
    if (o.glow) obj.traverse((m) => { if (m.isMesh && m.material.emissive) { m.material = m.material.clone(); m.material.emissive.set('#fe7802'); m.userData.c0 = m.material.color.clone(); m.userData.mt0 = m.material.metalness } })
    return op
  }
  // a hole in a surface: a dark disc that appears at t
  hole(pos, n, t, r = 0.16, until = Infinity) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), MAT.hole)
    const op = this.add(group(m), pos.clone().add(n.clone().multiplyScalar(0.02)), n, t, { kind: 'show', dur: 0.15, until })
    m.rotation.x = -Math.PI / 2
    return op
  }
  update(t) {
    let moving = false
    for (const op of this.list) {
      const { obj, pos, n, t0, kind, dur, dist, spin, hold, until } = op
      if (t < t0 || t > until) { obj.visible = false; continue }
      obj.visible = true
      let off = 0, turn = 0
      if (kind === 'in') { const u = easeOut((t - t0) / dur); off = dist * (1 - u); turn = spin * (1 - u) * Math.PI * 2; if (u < 1) moving = true }
      else if (kind === 'tool') {
        const a = (t - t0) / dur, b = (t - t0 - dur - hold) / dur
        if (b > 1) { obj.visible = false; continue }
        const dd = (op.depth ?? 0) * clamp((t - t0 - dur) / hold) * (1 - ease(Math.max(0, b)))
        off = dist * (1 - ease(a)) + dist * ease(Math.max(0, b)) * 1.6 - dd
        if (obj.userData.spinPart) obj.userData.spinPart.rotation.y = t * 40
        if (op.swing) turn = op.swing * Math.sin(clamp((t - t0 - dur) / hold) * Math.PI * 2)
        moving = true
      }
      if (op.glow) {
        const [g1, g2] = op.glow, g = t < g1 ? 1 : clamp(1 - (t - g1) / (g2 - g1))
        obj.traverse((m) => {
          if (!m.isMesh || !m.userData.c0) return
          m.material.emissiveIntensity = 0.6 * g
          m.material.color.copy(m.userData.c0).lerp(GLOW, g)
          m.material.metalness = m.userData.mt0 * (1 - g)
        })
      }
      obj.position.copy(pos).addScaledVector(n, off)
      obj.quaternion.copy(op.q0)
      if (turn) obj.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(n, turn))
    }
    return moving
  }
}
// a screw going in with the drill: the drill arrives, the screw spins in under it, the drill backs out
export function driveScrew(ops, pos, n, t, o = {}) {
  const s = ops.add(screw(o.len ?? 1), pos, n, t + 0.25, { spin: 4, dist: o.len ?? 1, dur: 0.7, parent: o.parent })
  if (o.tool !== false) ops.add(drill(), pos.clone().addScaledVector(n, 0.12), n, t, { kind: 'tool', dur: 0.3, hold: 0.6, dist: 3.5, down: o.down, parent: o.parent })
  return s
}
// drill a hole and push a plug into it
export function drillPlug(ops, pos, n, t, o = {}) {
  ops.add(drill(), pos, n, t, { kind: 'tool', dur: 0.35, hold: 0.55, dist: 3.5, depth: 0.6, down: o.down })
  ops.hole(pos, n, t + 0.5, 0.17, o.holeUntil ?? t + 1.6)
  // lift: set the plug's cap a hair proud of a surface that sits exactly at pos, so the two don't flicker
  ops.add(plug(), o.lift ? pos.clone().add(n.clone().multiplyScalar(o.lift)) : pos, n, t + 1.4, { dist: 1.4, dur: 0.4 })
}

// ---------- kit cards ----------
// soft contact shadow under each part on the card
let blob = null
function blobTex() {
  return blob ??= canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    r.addColorStop(0, 'rgba(0,0,0,0.42)'); r.addColorStop(0.5, 'rgba(0,0,0,0.16)'); r.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  })
}
// A studio scene: the parts for the next step laid out in a row on a white card, each turning slowly over a soft
// shadow, named below.
export class Kits {
  constructor(width, height) {
    this.scene = new THREE.Scene()
    // a white card: brighter than 1 in linear light so it reads white after tone mapping
    this.scene.background = new THREE.Color().setRGB(2.1, 2.08, 2.04)
    this.camera = new THREE.PerspectiveCamera(30, width / height, 1, 400)
    this.camera.position.set(0, 2.5, 46); this.camera.lookAt(0, 0, 0)
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#d8d2ca', 0.9))
    const d = new THREE.DirectionalLight('#ffffff', 2.4); d.position.set(10, 20, 30); this.scene.add(d)
    const r = new THREE.DirectionalLight('#ffe9d6', 1.1); r.position.set(-20, 6, -10); this.scene.add(r)
    this.cards = []
  }
  // reflections for the metal parts: the same studio environment the restroom uses
  setEnv(renderer, RoomEnvironment) {
    const pm = new THREE.PMREMGenerator(renderer)
    this.scene.environment = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture
  }
  // items: [{ name, make: () => Object3D, size? (largest dimension on the card, default 6), spin? (turn rate, default 0.5) }]
  card(t0, t1, title, items) {
    const g = new THREE.Group(), n = items.length, gap = Math.min(10.5, 44 / n)
    const placed = items.map((it, i) => {
      const o = it.make(), b = new THREE.Box3().setFromObject(o), s = new THREE.Vector3(); b.getSize(s)
      const k = (it.size ?? 6) / Math.max(s.x, s.y, s.z), c = new THREE.Vector3(); b.getCenter(c)
      const holder = new THREE.Group(), inner = new THREE.Group()
      inner.add(o); o.position.sub(c); inner.scale.setScalar(k); inner.rotation.set(0.5, 0.6, 0.2)
      holder.add(inner); holder.position.set((i - (n - 1) / 2) * gap, 0.6, 0); g.add(holder)
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, toneMapped: false }))
      sh.rotation.x = -Math.PI / 2; sh.position.set(holder.position.x, -3.1, 0); sh.scale.setScalar((it.size ?? 6) * 1.15); g.add(sh)
      return { holder, inner, sh, name: it.name, spin: it.spin ?? 0.5 }
    })
    g.visible = false; this.scene.add(g)
    this.cards.push({ t0, t1, title, g, placed })
  }
  active(t) { return this.cards.find((c) => t >= c.t0 - 0.35 && t <= c.t1 + 0.35) }
  update(t) {
    for (const c of this.cards) c.g.visible = false
    const c = this.active(t); if (!c) return null
    c.g.visible = true
    c.placed.forEach((p, i) => {
      const a = easeOut((t - c.t0 - 0.15 - i * 0.12) / 0.5)
      p.holder.position.y = 0.6 - (1 - a) * 3; p.holder.scale.setScalar(Math.max(0.001, a))
      p.inner.rotation.y = 0.6 + (t - c.t0) * p.spin
      p.sh.material.opacity = a
    })
    return c
  }
  // screen position of each item's name (below the item), for the overlay
  labels(c, W, H) {
    return c.placed.map((p) => {
      const v = new THREE.Vector3(p.holder.position.x, -3.6, 0).project(this.camera)
      return { name: p.name, x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H }
    })
  }
}

// ---------- steel partitions (additions for the powder-coated steel video) ----------
// shoe clip: a spring-steel strip that sits on the floor plug under an L-bracket and runs forward under the pilaster's
// foot, ending in a sprung tab the shoe snaps down over. Built like angle(): flat on the fixing surface (y = 0), the
// strip along +x behind the origin (`back`) and -x in front of it (`front`), the tab rising at the front end.
export function shoeClip(front = 1.5, back = 1.05, w = 0.8, tab = 0.85, t = 0.05) {
  const g = cached(`clip|${front}|${back}|${w}|${tab}|${t}`, () => formed(
    [[back, t / 2], [-front + t / 2, t / 2], [-front + t / 2, tab - 0.1], [-front - 0.1, tab + 0.04]],
    { t, w, r: 0.04, holes: [{ seg: 0, s: 0.35, z: 0, r: 0.1 }] },
  ))
  return group(mk(g, MAT.steel, true))
}
// gravity hinge, pilaster half: a wrap-around bracket. Drawn upright facing +z as seen on the pilaster (the origin at
// the pilaster's front edge corner, at the door's bottom edge), and turned like the door hardware so +z becomes the
// model's out axis. `side` = 1 for the bottom bracket (ear under the door, pin up), -1 for the top one (ear over the
// door, a hole for the top pin). `axis` is the hinge line from the corner (x along the door, z into the pilaster).
export function gravityBracket(side = 1, axis = [0.85, -0.625], depth = 1.25) {
  const s = side, [ax, az] = axis, ear = 0.15, gap = 0.5
  const g = cached(`grav|${s}|${ax}|${az}|${depth}`, () => {
    // plate on the pilaster face, wrapped round its edge: a formed L in the x-z plane, 2.5 tall
    const wrap = formed([[-1.6, 0.06], [0.05, 0.06], [0.05, -depth + 0.01]], { t: 0.1, w: 2.5, r: 0.05, holes: [{ seg: 0, s: 0.8, z: -s * 0.55, r: 0.11 }, { seg: 0, s: 0.8, z: s * 0.65, r: 0.11 }] })
    wrap.rotateX(Math.PI / 2); wrap.translate(0, -s * 1.55, 0)
    // the ear under or over the door, rounded at the hinge end
    const L = ax + 0.7, es = new THREE.Shape(), zr = 0.45
    es.moveTo(0, az - zr); es.lineTo(L - zr, az - zr); es.absarc(L - zr, az, zr, -Math.PI / 2, Math.PI / 2, false); es.lineTo(0, az + zr); es.closePath()
    if (s < 0) { const h = new THREE.Path(); h.absarc(ax, az, 0.19, 0, TAU, true); es.holes.push(h) }
    const eg = new THREE.ExtrudeGeometry(es, { depth: ear - 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 16 })
    eg.translate(0, 0, 0.01); eg.rotateX(Math.PI / 2); eg.translate(0, s > 0 ? -gap : gap + ear, 0)
    const parts = [wrap, eg]
    if (s > 0) { const pin = lathe([[0, -gap], [0.17, -gap, 1], [0.17, -0.04], [0.14, 0], [0, 0]], 24); pin.translate(ax, 0, az); parts.push(pin) }
    return merge(parts)
  })
  const metal = mk(g, MAT.chrome, true)
  return zout(group(metal))
}
// gravity hinge cam: a nylon sleeve split on a slope, which lifts the door as it opens and lets it fall back closed
export function hingeCam(h = 0.9, r = 0.3) {
  const g = cached(`cam|${h}|${r}`, () => {
    const slope = Math.tan(0.5) * r, gap = 0.025, halves = []
    for (const up of [false, true]) {
      const c = new THREE.CylinderGeometry(r, r, 1, 40, 6), p = c.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), v = p.getY(i) + 0.5, cut = slope * (Math.hypot(x, z) > 1e-6 ? x / r : 0)
        const y = up ? cut + gap / 2 + (h / 2 - cut - gap / 2) * v : -h / 2 + (cut - gap / 2 + h / 2) * v
        p.setY(i, y)
      }
      c.computeVertexNormals(); halves.push(c)
    }
    return merge(halves)
  })
  return group(mk(g, MAT.nylon))
}
// gravity hinge top pin: a round head at the origin, pin down -y
export function hingePin(len = 1.4, r = 0.15) {
  const g = cached(`pin|${len}|${r}`, () => lathe([[0, -len], [r * 0.7, -len, 1], [r, -len + 0.05], [r, 0, 1], [r * 1.9, 0, 1], [r * 2, 0.025], [r * 1.85, 0.08], [r * 1.3, 0.11], [0, 0.12]], 28))
  return group(mk(g, MAT.chrome))
}

// ---------- solid plastic partitions (additions for the solid plastic (HDPE) video) ----------
// satin aluminium (continuous brackets, continuous hinges, the strip on a solid plastic part's bottom edge)
MAT.alu = new THREE.MeshPhysicalMaterial({ color: '#d3d8dc', metalness: 1, roughness: 0.3, roughnessMap: BR.rough, normalMap: BR.normal, normalScale: new THREE.Vector2(0.2, 0.2), envMapIntensity: 1.3 })
// continuous (full-height) U-channel: like channel(), but `len` long, with screw holes through both flanges at each
// local z in `screws` and a bolt hole through both ears at each local z in `bolts` (local z runs down the bracket once
// placed: orient() turns it to world down)
export function contChannel(w = 1, d = 1.5, len = 56, { screws = [], bolts = [], t = 0.12, mat = MAT.alu } = {}) {
  const g = cached(`cchan|${w}|${d}|${len}|${screws.join()}|${bolts.join()}|${t}`, () => {
    const geos = [], xe = w / 2 + t / 2, xf = w / 2 + t + 0.8
    for (const s of [-1, 1]) {
      geos.push(formed([[s * xf, t / 2], [s * xe, t / 2], [s * xe, d]], {
        t, w: len, round: 0.3, holes: [...screws.map((z) => ({ seg: 0, s: 0.4, z, r: 0.1 })), ...bolts.map((z) => ({ seg: 1, s: d - 0.4 - t / 2, z, r: 0.12 }))],
      }))
    }
    const web = new RoundedBoxGeometry(2 * xe, t, len - 0.02, 1, 0.02); web.translate(0, t / 2, 0); geos.push(web)
    return merge(geos)
  })
  return group(mk(g, mat, true))
}
// floor-fixed pilaster shoe: the open stainless sleeve of shoe() with a tab inside each end, flat on the floor, each
// with a screw hole at x = +-(w / 2 - 0.6). Origin on the floor at the shoe's centre, up +y, w along x, d along z.
export function floorShoe(w = 6, d = 1.4, h = 4) {
  const g = cached(`fshoe|${w}|${d}`, () => {
    const t = 0.06, x = w / 2 - 0.06, z = d / 2 - 0.06
    return merge([plate(-x, -x + 1.1, -z, z, t, 0.08, [[-(w / 2 - 0.6), 0, 0.1]]), plate(x - 1.1, x, -z, z, t, 0.08, [[w / 2 - 0.6, 0, 0.1]])])
  })
  const s = shoe(w, d, h)
  s.add(mk(g, MAT.stainless, true))
  return s
}
// continuous (piano) hinge leaf: a long plate drawn facing +z like the door hardware, from x = 0 to w, centred on y,
// with countersunk holes at local heights `holes` (y up)
export function pianoLeaf(w = 1.4, len = 56, holes = [], t = 0.08) {
  const g = cached(`pleaf|${w}|${len}|${holes.join()}|${t}`, () => facePlate(0, w, -len / 2, len / 2, t, 0.1, holes.map((y) => [w * 0.55, y]), 0.09))
  return zout(group(mk(g, MAT.alu, true)))
}
// continuous hinge knuckle: short aluminium barrels end to end on one pin (a hairline between them), along y, centred
export function pianoKnuckle(len = 56, r = 0.2, seg = 2) {
  const g = cached(`pknuck|${len}|${r}|${seg}`, () => {
    const n = Math.max(2, Math.round(len / seg)), L = len / n, e = 0.02, gap = 0.025, parts = []
    for (let i = 0; i < n; i++) {
      const y0 = -len / 2 + i * L + gap / 2, y1 = y0 + L - gap
      parts.push(lathe([[0, y0], [r - e, y0], [r, y0 + e], [r, y1 - e], [r - e, y1], [0, y1]], 20))
    }
    return merge(parts)
  })
  return group(mk(g, MAT.alu))
}
// a short length of continuous hinge, both leaves and the knuckle (for the kit card)
export function pianoSet(len = 10) {
  const g = new THREE.Group(), holes = [-len / 3, 0, len / 3], a = pianoLeaf(1.3, len, holes), b = pianoLeaf(1.3, len, holes), k = pianoKnuckle(len)
  // the leaves (after zout) face +y with their length along z; the knuckle is turned to lie along z too
  a.rotation.y = Math.PI; a.position.x = -0.1; b.position.x = 0.1; k.rotation.x = Math.PI / 2; k.position.y = 0.2
  g.add(a, b, k); return g
}

// ---------- measuring (additions for the how-to-measure video) ----------
// A generic 25-foot tape measure: yellow blade with inch numbers and 1/8" ticks (a red tint on every foot), a hook tab
// at the blade's end, and an orange case with a dark grip. tapeMeasure() returns a group with setLength(L): the hook
// sits at the local origin and the blade runs along +x, face up (+y), 1" wide across z; the case's front face sits at
// x = L - CASE (the blade enters it there) and its back at x = L, so L is the whole reading, case included.
// place(p0, p1, n) puts the hook at p0, the case's back at p1, with the blade face towards n.
const BLADE = { w: 1, px: 48, seg: 48 } // blade width, texture pixels per inch, inches per blade segment
const CASE = 3.1
const BT = new Map() // blade textures, shared by every tape (each mesh clones its own so it can crop)
function bladeTex(i0) {
  // one segment's markings, inches i0 .. i0 + BLADE.seg
  const { px, seg } = BLADE
  return canvasTex(seg * px, px, (g, w, h) => {
    g.fillStyle = '#f1c232'; g.fillRect(0, 0, w, h)
    for (let k = 0; k < seg; k++) {
      const inch = i0 + k, x0 = k * px
      if (inch > 0 && inch % 12 === 0) { g.fillStyle = 'rgba(200,40,30,0.22)'; g.fillRect(x0 - px * 0.5, 0, px, h) }
      for (let e = 0; e < 8; e++) {
        const x = x0 + (e / 8) * px, len = e === 0 ? 0.42 : e === 4 ? 0.3 : e % 2 === 0 ? 0.22 : 0.14
        g.fillStyle = '#1b1712'; g.fillRect(x - (e === 0 ? 1.5 : 1), 0, e === 0 ? 3 : 2, h * len)
      }
      if (inch > 0) {
        g.fillStyle = inch % 12 === 0 ? '#c8281e' : '#1b1712'
        g.font = `700 ${Math.round(px * 0.42)}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
        g.fillText(String(inch), x0, h * 0.93)
      }
    }
  }, true)
}
export function tapeMeasure(maxLen = 312) {
  const g = new THREE.Group(), blade = new THREE.Group(); g.add(blade)
  const segs = []
  for (let i0 = 0; i0 < maxLen; i0 += BLADE.seg) {
    if (!BT.has(i0)) BT.set(i0, bladeTex(i0))
    const tex = BT.get(i0).clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, BLADE.w), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.1, side: THREE.DoubleSide }))
    m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.castShadow = true
    m.userData.i0 = i0; blade.add(m); segs.push(m)
  }
  blade.position.y = 0.04
  // hook: a small formed tab standing up at the blade's end, two rivets
  const hookMat = MAT.steel
  const tab = boxm(0.05, 0.38, BLADE.w + 0.08, hookMat); tab.position.set(-0.025, 0.19, 0)
  const lip = boxm(0.5, 0.04, BLADE.w * 0.86, hookMat); lip.position.set(0.25, 0.07, 0)
  g.add(tab, lip)
  for (const z of [-0.22, 0.22]) g.add(at(cyl(0.05, 0.03, hookMat, 10), 0.32, 0.1, z))
  // the case: a rounded block, front face at x = L - CASE, sitting on y = 0
  const body = new THREE.Group()
  const shell = mk(new RoundedBoxGeometry(CASE, 3.1, 1.75, 4, 0.55), MAT.tool, true); shell.position.set(CASE / 2, 1.55, 0)
  const grip = mk(new RoundedBoxGeometry(CASE * 0.78, 2.4, 1.82, 3, 0.4), MAT.rubber); grip.position.set(CASE / 2 + 0.15, 1.75, 0)
  const lock = mk(new RoundedBoxGeometry(0.5, 0.3, 0.6, 2, 0.1), MAT.toolDark); lock.position.set(0.55, 3.15, 0)
  const mouth = boxm(0.1, 0.22, BLADE.w + 0.1, MAT.toolDark); mouth.position.set(0, 0.16, 0)
  const clip = boxm(0.12, 2.2, 0.9, MAT.steel); clip.position.set(CASE / 2, 1.6, -0.95)
  body.add(shell, grip, lock, mouth, clip); g.add(body)
  g.userData.setLength = (L) => {
    const vis = Math.max(0.01, L - CASE)
    for (const m of segs) {
      const a = m.userData.i0, len = Math.min(BLADE.seg, vis - a)
      m.visible = len > 0.005
      if (!m.visible) continue
      m.scale.x = len; m.position.x = a + len / 2
      m.material.map.repeat.x = len / BLADE.seg
    }
    body.position.x = vis
  }
  g.userData.setLength(CASE + 0.01)
  // hook at p0, case back at p1, blade face towards n
  g.userData.place = (p0, p1, n) => {
    const x = p1.clone().sub(p0), L = x.length(); x.normalize()
    const y = n.clone().sub(x.clone().multiplyScalar(n.dot(x))).normalize(), z = new THREE.Vector3().crossVectors(x, y)
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); g.position.copy(p0)
    return L
  }
  return g
}
export const TAPE_CASE = CASE
// a phone, screen towards +z, standing upright (for the kit card)
export function phone() {
  const body = mk(new RoundedBoxGeometry(2.9, 6, 0.32, 4, 0.3), MAT.toolDark, true)
  const glass = mk(new RoundedBoxGeometry(2.7, 5.8, 0.02, 2, 0.008), new THREE.MeshPhysicalMaterial({ color: '#1f2c38', roughness: 0.08, clearcoat: 1, emissive: '#16222c' }))
  glass.position.z = 0.17
  const lens = at(cyl(0.22, 0.08, MAT.toolDark, 24), -0.8, 2.3, -0.2); lens.rotation.x = Math.PI / 2
  const ring = at(cyl(0.28, 0.06, MAT.chrome, 24), -0.8, 2.3, -0.17); ring.rotation.x = Math.PI / 2
  return group(body, glass, lens, ring)
}
// a notepad with a pencil sketch of a restroom plan on its top sheet (for the kit card), lying flat, top towards +y
export function notepad() {
  const tex = canvasTex(512, 640, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h)
    g.strokeStyle = 'rgba(70,110,170,0.25)'; g.lineWidth = 2
    for (let y = 70; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
    g.strokeStyle = '#4a4744'; g.lineWidth = 5; g.lineJoin = 'round'
    g.strokeRect(70, 150, 372, 220)
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(70 + i * 93, 150); g.lineTo(70 + i * 93, 300); g.stroke() }
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(116 + i * 93, 200, 16, 22, 0, 0, 7); g.stroke() }
    g.beginPath(); g.moveTo(70, 440); g.lineTo(442, 440); g.stroke()
    g.fillStyle = '#4a4744'; g.font = 'italic 600 34px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('168 1/2', 256, 485)
  }, true)
  const pad = mk(new RoundedBoxGeometry(6, 0.4, 7.5, 2, 0.08), new THREE.MeshStandardMaterial({ color: '#d9d3c8', roughness: 0.9 }), true)
  const top = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 7.4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }))
  top.rotation.x = -Math.PI / 2; top.position.y = 0.205
  return group(pad, top)
}
// a pencil along +x, point at the origin
export function pencil(len = 6.5) {
  const wood = new THREE.MeshStandardMaterial({ color: '#e2b46a', roughness: 0.7 }), paint = new THREE.MeshStandardMaterial({ color: '#f0c430', roughness: 0.45 })
  const tip = cyl(0.08, 0.25, MAT.toolDark, 12, 0.03), cone = cyl(0.16, 0.7, wood, 6, 0.08), shaft = cyl(0.16, len - 1.6, paint, 6)
  const fer = cyl(0.165, 0.35, MAT.alu, 16), rub = cyl(0.15, 0.3, new THREE.MeshStandardMaterial({ color: '#e58c8c', roughness: 0.8 }), 16)
  tip.position.y = 0.125; cone.position.y = 0.6; shaft.position.y = 0.95 + (len - 1.6) / 2; fer.position.y = len - 0.475; rub.position.y = len - 0.15
  const g = group(tip, cone, shaft, fer, rub); g.rotation.z = -Math.PI / 2
  return group(g)
}
