// How to measure your restroom for toilet partitions (about 3:25): the empty restroom from the installation videos
// (scene.js, toilets roughed in, no partitions yet), measured step by step with a tape measure (hardware.js) and orange
// dimension lines: wall to wall at the floor and at door height, the depth to the front line, each toilet's centerline,
// the toilet type, the ceiling height, door swings and clear space, things in the way, then photos and a sketch. Ends
// on the quote configurator. render.mjs calls window.frameAt(t) for every frame and screenshots the page. Units are
// inches; axes as in scene.js (x along the row from the left wall, y up, z towards the viewer, front line at z = 0).
import * as THREE from 'three'
import { buildScene } from '/design/render3d/scene.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js'
import * as HW from './hardware.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const clamp = (x) => Math.max(0, Math.min(1, x))
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3)
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
const win = (t, a, b, fi = 0.4, fo = 0.3) => clamp((t - a) / fi) * clamp((b - t) / fo)
const STYLE = 'overhead-braced'
const RUN = 168.5, MID = RUN / 2, DEPTH = 61.25, CEIL = 96
const RET = 30 // the alcove's side walls run 30" in front of the stall fronts, so both are in the wide shots

// ---------- timeline ----------
// [start, title, caption lines [t, text] relative to the step]; captions are the narration (about 2.8 words a second)
const STEPS = [
  [5.6, 'Measure wall to wall', [[0.3, 'You need a tape measure, a phone and a sketch of the room.'], [5.6, 'Measure to the finished wall: the face of the tile, not the wall behind it.'], [11.6, 'Measure the width at the floor,'], [14.6, 'and again at about door height.'], [18, 'Walls are rarely straight. If the two numbers differ, send both.'], [22.6, 'Write each one to the nearest eighth of an inch.']]],
  [33.5, 'Measure the depth', [[0.3, 'Then the depth: from the back wall to the line where the stall fronts will go.'], [6.6, 'Measure it at both ends of the run.'], [10.2, 'The depth decides how deep each stall can be.']]],
  [48, 'Find each toilet\'s centerline', [[0.3, 'Now the toilets. Find the center of each one.'], [4.1, 'Measure from the same side wall to each center, one after another.'], [9, 'One starting point means small errors don\'t add up.'], [12.8, 'Standard stalls are usually about 36 inches apart, center to center.'], [17.3, 'The accessible stall\'s toilet sits 16 to 18 inches from the side wall or partition.'], [23.3, 'It\'s the measurement most often wrong, so check it twice.'], [27.5, 'If every toilet measures exactly the same, check again. Real rooms rarely do.']]],
  [81, 'Note the toilet type', [[0.3, 'Note whether the toilets are floor-mounted or wall-hung.'], [4.1, 'A floor-mounted toilet stands on its own base on the floor.'], [9.4, 'A wall-hung toilet is fixed to the wall, with the floor clear underneath.'], [14.7, 'That changes how deep the accessible stall must be:'], [18.5, 'at least 59 inches with a floor-mounted toilet, or 56 with a wall-hung one.']]],
  [105, 'Measure the ceiling height', [[0.3, 'Measure the ceiling height, from the floor to the finished ceiling.'], [5, 'It matters most for ceiling hung and floor-to-ceiling partitions,'], [9.3, 'which are fixed to the ceiling or to the structure above it.'], [14.3, 'With a drop ceiling, lift a tile and photograph what\'s above.']]],
  [124.5, 'Plan door swings and clear space', [[0.3, 'Then the doors. Note which way each stall door should swing.'], [4.9, 'The accessible stall\'s door needs at least 32 inches of clear opening,'], [9.9, 'and it can\'t swing into the stall\'s minimum space.'], [13.7, 'In front of the stalls, leave room for a wheelchair to turn: a 5-foot circle.'], [19.7, 'Mark the entry door on your sketch too, and which way it swings.']]],
  [149.5, 'Note anything in the way', [[0.3, 'Look for anything in the way of a panel, pilaster or bracket:'], [5.2, 'pipes, vents and outlets,'], [7.4, 'columns and pipe chases,'], [9.6, 'and a tile base or baseboard that sticks out from the wall.'], [14.6, 'Note where each one is, and how far it sticks out.'], [19.2, 'It\'s much easier to solve on paper than on site.']]],
  [173, 'Take photos and sketch the room', [[0.3, 'Take photos of the whole wall, the floor and the ceiling.'], [4.8, 'Keep the tape measure in the shot where you can.'], [9, 'Then sketch the room from above, and write every measurement on it.'], [14, 'A hand sketch is fine.'], [16.6, 'Send it with your photos, and say how many stalls you need.']]],
]
const END0 = 195, DURATION = 205
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how to measure a restroom for toilet partitions.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Get your quote at nextpartitions.com/get-a-quote.'],
  [END0 + 5, 'Have drawings already? You can upload them there.'],
]
const KITS = [
  [S[1] + 0.4, S[1] + 5.2, 'What you need', [['Tape measure', () => { const g = HW.tapeMeasure(48); g.userData.setLength(HW.TAPE_CASE + 7); return g }], ['Phone', () => HW.phone(), 6.4], ['Paper', () => HW.notepad(), 6.4], ['Pencil', () => HW.pencil(), 5.6]]],
]

// ---------- what gets measured ----------
// the accessible toilet sits 17" from the face of the panel that will divide it from the next stall
const PANEL0 = 59.25 // that face (scene.js: compartment line 60.5, panel centre 0.75 inside it, 1" thick)
const TOI = [PANEL0 - 17, 78.5, 114.5, 150.5]
const FLOOR_Y = 5, DOOR_Y = 70, ZW = -12 // the width tapes run 5" up (just above the tile base) and at door height
const FACE_L = 0.05, FACE_R = RUN - 0.05, FACE_B = -DEPTH + 0.05 // finished faces: the tile sits on the wall
// tapes: [extend from, extended by, retract at, hook point, case end, blade faces]
const TAPES = [
  // the first one pulls out 24" for the close-up of the hook, then runs on to the far wall
  [S[1] + 5.9, S[1] + 14, S[1] + 26.5, V(FACE_L, FLOOR_Y, ZW), V(FACE_R, FLOOR_Y, ZW), V(0, 0, 1), [1.2, 24]],
  [S[1] + 14.8, S[1] + 17.4, S[1] + 26.8, V(FACE_L, DOOR_Y, ZW), V(FACE_R, DOOR_Y, ZW), V(0, 0, 1)],
  [S[2] + 1.4, S[2] + 4.4, S[2] + 13, V(12, FLOOR_Y, FACE_B), V(12, FLOOR_Y, 0), V(1, 0, 0)],
  [S[2] + 6.8, S[2] + 9.4, S[2] + 13.2, V(132, FLOOR_Y, FACE_B), V(132, FLOOR_Y, 0), V(1, 0, 0)],
  [S[3] + 4.2, S[3] + 6.4, S[3] + 11.8, V(FACE_L, FLOOR_Y, -27), V(TOI[0], FLOOR_Y, -27), V(0, 0, 1)],
  [S[5] + 0.8, S[5] + 3.4, S[5] + 13.8, V(100, 0.02, -8), V(100, CEIL - 0.02, -8), V(0, 0, 1)],
  // in the photos: across the wall at door height, and the depth in the floor shot
  [S[8] + 0.3, S[8] + 0.4, S[8] + 3.2, V(FACE_L, DOOR_Y, ZW), V(FACE_R, DOOR_Y, ZW), V(0, 0, 1)],
  [S[8] + 3, S[8] + 3.1, S[8] + 5.9, V(96.5, FLOOR_Y, FACE_B), V(96.5, FLOOR_Y, 0), V(1, 0, 0)],
]
const f8 = (x) => { const w = Math.floor(x + 1e-6), r = Math.round((x - w) * 8); return `${w}${['', ' ⅛', ' ¼', ' ⅜', ' ½', ' ⅝', ' ¾', ' ⅞'][r]}"` }
// dimension lines: [from, to, p0, p1, text]; the line draws from p0 to p1, then its value appears
const DIMS = [
  [S[1] + 14, S[1] + 28.2, V(FACE_L, FLOOR_Y + 6, ZW), V(FACE_R, FLOOR_Y + 6, ZW), '168 ½" at the floor'],
  [S[1] + 17.4, S[1] + 28.2, V(FACE_L, DOOR_Y + 6, ZW), V(FACE_R, DOOR_Y + 6, ZW), '168 ⅜" at door height'],
  [S[2] + 4.4, S[2] + 14.4, V(16, 0.2, FACE_B), V(16, 0.2, 0), '61 ¼"'],
  [S[2] + 9.4, S[2] + 14.4, V(136, 0.2, FACE_B), V(136, 0.2, 0), '61 ⅜"'],
  ...TOI.map((x, i) => [S[3] + 6.4 + i * 0.8, S[3] + 12.6, V(FACE_L, 0.2, -22 + i * 6), V(x, 0.2, -22 + i * 6), f8(x)]),
  [S[3] + 12.8, S[3] + 17.2, V(TOI[0], 0.2, -22), V(TOI[1], 0.2, -22), f8(TOI[1] - TOI[0])],
  [S[3] + 13.4, S[3] + 17.2, V(TOI[1], 0.2, -22), V(TOI[2], 0.2, -22), '36"'],
  [S[3] + 14, S[3] + 17.2, V(TOI[2], 0.2, -22), V(TOI[3], 0.2, -22), '36"'],
  [S[3] + 18.2, S[3] + 27.4, V(TOI[0], 0.2, -24), V(PANEL0, 0.2, -24), '17"'],
  [S[3] + 27.6, S[4] - 0.2, V(FACE_L, 0.2, -22), V(TOI[0], 0.2, -22), f8(TOI[0])],
  [S[3] + 28, S[4] - 0.2, V(TOI[0], 0.2, -22), V(TOI[1], 0.2, -22), f8(TOI[1] - TOI[0])],
  [S[3] + 28.4, S[4] - 0.2, V(TOI[1], 0.2, -22), V(TOI[2], 0.2, -22), '36"'],
  [S[3] + 28.8, S[4] - 0.2, V(TOI[2], 0.2, -22), V(TOI[3], 0.2, -22), '36"'],
  [S[4] + 18.6, S[5] - 0.2, V(8, 0.2, FACE_B), V(8, 0.2, -DEPTH + 59), '59" min., floor-mounted'],
  [S[4] + 20.6, S[5] - 0.2, V(28, 0.2, FACE_B), V(28, 0.2, -DEPTH + 56), '56" min., wall-hung'],
  [S[5] + 3.4, S[5] + 13.8, V(106, 0.2, -8), V(106, CEIL - 0.2, -8), '96"'],
  [S[6] + 6.4, S[6] + 12.8, V(5.2, 46, 0.6), V(37.2, 46, 0.6), '32" min. clear'],
  [S[7] + 14.8, S[8] - 0.2, V(FACE_L, 26, FACE_B + 0.4), V(99.5, 26, FACE_B + 0.4), '99 ½" to the outlet'],
  [S[7] + 15.6, S[8] - 0.2, V(RUN - 8.5, 60, -49.8), V(RUN, 60, -49.8), '8 ½"'],
]
// floor marks: the front line (step 2) and a centerline through each toilet (step 3), dashed in the overlay
const LINES = [
  [S[2] + 0.6, S[3] - 0.2, V(0, 0.15, 0), V(RUN, 0.15, 0), 1.4],
  // each toilet's centerline: down the front of the bowl, then forward along the floor
  ...TOI.flatMap((x, i) => [[S[3] + 0.8 + i * 0.35, S[4] - 0.2, V(x, 15.2, -DEPTH + 28.6), V(x, 0.15, -DEPTH + 28.6), 0.5], [S[3] + 1.2 + i * 0.35, S[4] - 0.2, V(x, 0.15, -DEPTH + 28.6), V(x, 0.15, -18), 0.6]]),
  [S[3] + 17.6, S[4] - 0.2, V(PANEL0, 0.15, FACE_B), V(PANEL0, 0.15, 0), 1],
]

// ---------- camera: [t, position, target, fov] ----------
const CAM = [
  [0, [MID + 40, 74, 300], [MID, 36, -22], 40],
  [S[1], [MID + 10, 70, 270], [MID, 30, -24], 40],
  // the hook on the tile at the left wall, then wide for both widths
  [S[1] + 5.4, [18, 13, 10], [4, 5.5, -12], 40],
  [S[1] + 10.6, [20, 14, 12], [4, 5.5, -12], 40],
  [S[1] + 13.6, [MID, 46, 212], [MID, 38, -20], 40],
  [S[1] + 27.5, [MID + 6, 46, 206], [MID, 38, -20], 40],
  // the depth at both ends, from the right front
  [S[2] + 1.2, [MID + 22, 92, 156], [MID, 0, -26], 40],
  [S[2] + 13.8, [MID + 16, 90, 150], [MID, 0, -26], 40],
  // the toilets from above, the accessible one closer, then all of them again
  [S[3] + 1.5, [MID - 6, 118, 104], [MID - 6, 0, -26], 42],
  [S[3] + 16.6, [MID - 10, 116, 100], [MID - 6, 0, -26], 42],
  [S[3] + 18.6, [52, 74, 30], [40, 0, -32], 40],
  [S[3] + 26.4, [50, 72, 28], [40, 0, -32], 40],
  [S[3] + 28.4, [MID - 6, 118, 104], [MID - 6, 0, -26], 42],
  [S[4] - 0.4, [MID - 10, 116, 100], [MID - 6, 0, -26], 42],
  // the accessible toilet, low from the front, then above for the stall depths
  [S[4] + 1.8, [78, 30, 16], [40, 13, -44], 40],
  [S[4] + 14.2, [74, 28, 12], [40, 13, -44], 40],
  [S[4] + 16.4, [74, 112, 68], [30, 0, -30], 40],
  [S[5] - 0.4, [72, 110, 66], [30, 0, -30], 40],
  // floor to ceiling, then up at the ceiling
  [S[5] + 1.4, [MID + 46, 44, 150], [MID + 8, 50, -12], 42],
  [S[5] + 13.6, [MID + 38, 44, 140], [MID + 8, 50, -12], 42],
  [S[5] + 15.6, [MID - 10, 40, 70], [MID - 6, 96, -24], 42],
  [S[6] - 0.2, [MID - 12, 40, 66], [MID - 6, 96, -24], 42],
  // doors from above, the accessible door, back up for the turning space
  [S[6] + 1.2, [MID + 10, 104, 196], [MID, 0, -6], 40],
  [S[6] + 4.4, [MID + 6, 102, 190], [MID, 0, -6], 40],
  [S[6] + 6.2, [44, 66, 92], [22, 26, -8], 40],
  [S[6] + 9.6, [42, 66, 90], [22, 24, -8], 40],
  [S[6] + 11, [60, 98, 70], [30, 0, -24], 40],
  [S[6] + 13.2, [58, 96, 68], [30, 0, -24], 40],
  [S[6] + 15, [MID + 10, 112, 214], [MID, 0, 10], 40],
  [S[7] - 0.2, [MID + 4, 110, 208], [MID, 0, 10], 40],
  // the back wall straight on, the tile base close up, back out
  [S[7] + 2, [MID, 50, 104], [MID, 44, -61], 42],
  [S[7] + 9.4, [MID - 4, 50, 100], [MID, 44, -61], 42],
  [S[7] + 10.8, [13, 8, -52], [5, 4, -61], 40],
  [S[7] + 13.6, [12, 7.5, -53], [5, 4, -61], 40],
  [S[7] + 15, [MID, 50, 104], [MID, 44, -61], 42],
  [S[8] - 0.2, [MID - 4, 50, 100], [MID, 44, -61], 42],
  // the three photos
  [S[8] + 0.6, [MID, 50, 196], [MID, 44, -40], 40],
  [S[8] + 2.7, [MID, 50, 192], [MID, 44, -40], 40],
  [S[8] + 3.6, [MID, 90, 26], [MID, 0, -36], 44],
  [S[8] + 5.4, [MID, 90, 24], [MID, 0, -36], 44],
  [S[8] + 6.4, [MID, 46, 58], [MID, 96, -24], 44],
  [S[8] + 8.6, [MID, 46, 56], [MID, 96, -24], 44],
  // the finished row behind the end card
  [S[8] + 9.2, [MID + 30, 64, 290], [MID, 50, -14], 40],
  [END0, [MID + 12, 62, 264], [MID, 50, -14], 40],
  [DURATION, [MID - 8, 62, 244], [MID, 48, -14], 40],
]
const SHOTS = [S[8] + 2.2, S[8] + 5, S[8] + 7.8] // shutter times

// ---------- camera spline (Hermite, monotone tangents: no overshoot into walls or floor) ----------
function spline(keys, t) {
  const n = keys.length
  if (t <= keys[0][0]) return keys[0]
  if (t >= keys[n - 1][0]) return keys[n - 1]
  let i = 0; while (keys[i + 1][0] < t) i++
  const [t0, t1] = [keys[i][0], keys[i + 1][0]], h = t1 - t0, u = (t - t0) / h
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2
  const tan = (j, get) => {
    if (j <= 0 || j >= n - 1) return 0
    const a = (get(keys[j]) - get(keys[j - 1])) / (keys[j][0] - keys[j - 1][0]), b = (get(keys[j + 1]) - get(keys[j])) / (keys[j + 1][0] - keys[j][0])
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  const comp = (get) => h00 * get(keys[i]) + h10 * h * tan(i, get) + h01 * get(keys[i + 1]) + h11 * h * tan(i + 1, get)
  return [t, [0, 1, 2].map((c) => comp((k) => k[1][c])), [0, 1, 2].map((c) => comp((k) => k[2][c])), comp((k) => k[3])]
}

// partitions: hidden while the room is measured, a see-through preview for the doors, then in
// full behind the end card
function ghost(t) {
  return 0.42 * win(t, S[6], S[7] + 1.2, 1.2, 1.2) + clamp((t - S[8] - 18) / 2)
}
const OPEN = [S[6] + 5, S[6] + 12.5] // the accessible door opens to 90 degrees, then closes
const PED = [S[4] + 9.4, S[5] + 0.6] // the accessible toilet's pedestal fades out (wall-hung), then back

// ---------- 3D ----------
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, kits, pedestal = []
const tagged = [], tapes = [], arcs = [], fills = [], ghosts = []
const OBST = {}
const CANVAS = document.getElementById('gl')
function setup({ specs, width, height, gl = 1 }) {
  P = { width, height, gl }
  spec = structuredClone(specs[STYLE])
  spec.toilets = TOI.slice()
  renderer = new THREE.WebGLRenderer({ canvas: CANVAS, antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(width * gl, height * gl, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 3000)
  scene = buildScene({ spec, finish: 'cream', renderer, view: 'angle', ret: RET })
  scene.traverse((o) => {
    if (!o.isMesh || !o.userData.part) return
    o.material = o.material.clone(); o.material.transparent = true
    o.userData.cast = o.castShadow
    tagged.push(o)
  })
  hingeDoor(); findPedestal(); addObstructions(); addFloorMarks(); addGhostPilasters()
  for (const [a, b, c, p0, p1, n, pre] of TAPES) {
    const g = HW.tapeMeasure(); g.visible = false; scene.add(g)
    g.traverse((m) => { if (m.isMesh) m.castShadow = true })
    tapes.push({ g, a, b, c, p0, p1, n, pre })
  }
  kits = new HW.Kits(width, height); kits.setEnv(renderer, RoomEnvironment)
  for (const [a, b, title, items] of KITS) kits.card(a, b, title, items.map(([name, make, size]) => ({ name, make, size })))
  const W = width * gl, H = height * gl
  composer = new EffectComposer(renderer)
  composer.setPixelRatio(1); composer.setSize(W, H)
  renderPass = new RenderPass(scene, camera); composer.addPass(renderPass)
  ao = new GTAOPass(scene, camera, W, H)
  ao.updateGtaoMaterial({ radius: 14, distanceExponent: 1.4, thickness: 6, scale: 1.1, samples: Number(new URLSearchParams(location.search).get('ao') ?? 16) }); ao.blendIntensity = 0.85
  if (!location.search.includes('noao')) composer.addPass(ao)
  composer.addPass(new OutputPass())
  if (!location.search.includes('nosmaa')) composer.addPass(new SMAAPass(W, H))
  renderer.shadowMap.needsUpdate = true
  return snapshots()
}
function hingeDoor() {
  const d = spec.doors[0], hx = d.x + spec.door.gap / 2, hz = 0.14
  door0 = new THREE.Group(); door0.position.set(hx, 0, hz); scene.add(door0)
  for (const o of tagged.filter((o) => o.userData.part === 'door' && o.userData.idx === 0)) {
    scene.remove(o); door0.add(o); o.position.sub(door0.position)
  }
}
// the accessible toilet's pedestal and its contact shadow: fading them out turns it into a wall-hung toilet
function findPedestal() {
  scene.traverse((o) => {
    if (!o.isMesh || o.userData.part) return
    const p = new THREE.Vector3(); o.getWorldPosition(p)
    if (Math.abs(p.x - TOI[0]) > 0.5 || Math.abs(p.z - (-DEPTH + 15)) > 0.5) return
    const lathePed = o.geometry.type === 'LatheGeometry' && o.scale.z > 1.6
    const blob = o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 16
    if (lathePed || blob) { o.material = o.material.clone(); o.material.transparent = true; o.userData.op0 = o.material.opacity; pedestal.push(o) }
  })
}
// a pipe up the back wall by a panel line, an outlet beside another, a vent up high, a pipe chase in the far corner
function addObstructions() {
  const copper = new THREE.MeshPhysicalMaterial({ color: '#b8734a', metalness: 1, roughness: 0.32, envMapIntensity: 1.2 })
  const g = new THREE.Group()
  const px = 129.5, pz = -DEPTH + 1.6
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 30, 24), copper); riser.position.set(px, 15, pz)
  const elbow = new THREE.Mesh(new THREE.TorusGeometry(1, 0.6, 12, 24, Math.PI / 2), copper); elbow.rotation.y = Math.PI / 2; elbow.position.set(px, 30, pz - 1)
  const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.6, 24), copper); stub.rotation.x = Math.PI / 2; stub.position.set(px, 31, -DEPTH + 0.3)
  const esc = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.2, 32), HW.MAT.chrome); esc.rotation.x = Math.PI / 2; esc.position.set(px, 31, -DEPTH + 0.15)
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.2, 32), HW.MAT.chrome); flange.position.set(px, 0.1, pz)
  g.add(riser, elbow, stub, esc, flange)
  // outlet: a white duplex plate
  const white = new THREE.MeshPhysicalMaterial({ color: '#f3f1ea', roughness: 0.35, clearcoat: 0.4 })
  const plate = new THREE.Mesh(new THREE.BoxGeometry(2.75, 4.5, 0.2), white); plate.position.set(99.5, 18, -DEPTH + 0.15)
  g.add(plate)
  for (const dy of [0.8, -0.8]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 0.12), white); r.position.set(99.5, 18 + dy, -DEPTH + 0.3); g.add(r)
    for (const dx of [-0.28, 0.28]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.02), HW.MAT.toolDark); s.position.set(99.5 + dx, 18 + dy + 0.12, -DEPTH + 0.37); g.add(s) }
  }
  // vent grille, 12 x 8, up high
  const grey = new THREE.MeshStandardMaterial({ color: '#d7d9d6', roughness: 0.5, metalness: 0.3 })
  const frame = new THREE.Mesh(new THREE.BoxGeometry(13, 9, 0.3), grey); frame.position.set(40, 88, -DEPTH + 0.2); g.add(frame)
  for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.35, 0.5), HW.MAT.toolDark); s.position.set(40, 84.6 + i * 1.12, -DEPTH + 0.3); g.add(s) }
  // pipe chase in the far corner, painted to match the wall
  const chase = new THREE.Mesh(new THREE.BoxGeometry(8.5, CEIL, DEPTH - 50), new THREE.MeshStandardMaterial({ color: '#b4beb3', roughness: 0.9, envMapIntensity: 0.45 }))
  chase.position.set(RUN - 4.25, CEIL / 2, (-DEPTH + -50) / 2); g.add(chase)
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
  scene.add(g)
  Object.assign(OBST, { pipe: [px, 22, pz], outlet: [99.5, 18, -DEPTH + 0.4], vent: [40, 88, -DEPTH + 0.4], chase: [RUN - 8.5, 70, -55] })
}
// on the floor: the door swing arcs, the accessible stall's minimum space, the turning circle
const flat = (geo, op = 0.9) => {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#fe7802', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 }))
  m.rotation.x = -Math.PI / 2; m.renderOrder = 4; m.userData.op = op; scene.add(m); return m
}
function addFloorMarks() {
  // arcs: hinge at the door's hinge edge; the accessible door swings out (+z), the others in (-z)
  spec.doors.forEach((d, i) => {
    const r = d.w - spec.door.gap, hx = d.x + spec.door.gap / 2, out = d.out
    const a = flat(new THREE.RingGeometry(r - 0.6, r + 0.6, 64, 1, out ? -Math.PI / 2 : 0, Math.PI / 2))
    a.position.set(hx, 0.12, -spec.pil.t / 2)
    const leaf = flat(new THREE.PlaneGeometry(1.2, r))
    leaf.position.set(hx, 0.12, -spec.pil.t / 2 + (out ? r / 2 : -r / 2))
    arcs.push({ a, leaf, i })
  })
  // the accessible stall's minimum space, 60" wide by 59" deep (floor-mounted toilet)
  const minA = flat(new THREE.PlaneGeometry(60, 59), 0.28); minA.position.set(30, 0.1, -DEPTH + 29.5)
  fills.push({ m: minA, a: S[6] + 10.2, b: S[6] + 13.6 })
  // turning space: a 60" circle in front of the stalls
  const disc = flat(new THREE.CircleGeometry(30, 64), 0.22); disc.position.set(104, 0.1, 44)
  const ring = flat(new THREE.RingGeometry(29.2, 30.4, 96), 0.95); ring.position.set(104, 0.11, 44)
  fills.push({ m: disc, a: S[6] + 14.2, b: S[7] - 0.1 }, { m: ring, a: S[6] + 14.2, b: S[7] - 0.1 })
}
// floor-to-ceiling and ceiling-hung partitions are fixed at the ceiling: a see-through pilaster at each position
function addGhostPilasters() {
  const mat = new THREE.MeshStandardMaterial({ color: '#fe7802', emissive: '#a84800', emissiveIntensity: 0.5, transparent: true, opacity: 0, depthWrite: false })
  for (const p of spec.pilasters) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(p.w, CEIL, spec.pil.t), mat); m.position.set(p.x + p.w / 2, CEIL / 2, -spec.pil.t / 2)
    m.renderOrder = 5; scene.add(m); ghosts.push(m)
  }
}

let lastKey = ''
function pose(t) {
  let moving = false
  const gp = ghost(t)
  for (const o of tagged) {
    const { part } = o.userData, m = o.material
    if (part === 'ceiling' || part === 'downlight') {
      const c = clamp((104 - camera.position.y) / 8)
      if (part === 'ceiling') { m.opacity = c; m.depthWrite = c > 0.99; o.visible = c > 0.01 } else o.visible = c > 0.5
      continue
    }
    m.opacity = part === 'contact' ? 0.7 * gp : Math.min(1, gp)
    m.depthWrite = gp > 0.99
    o.visible = gp > 0.01
    o.castShadow = o.userData.cast && gp > 0.99
  }
  // the accessible door opens to 90 degrees while its clear opening is shown
  const a = ease((t - OPEN[0]) / 1.4) * (1 - ease((t - OPEN[1]) / 1.4))
  door0.rotation.y = -a * Math.PI / 2
  // wall-hung: the pedestal fades away and comes back
  const pv = 1 - win(t, PED[0], PED[1], 1, 0.6)
  for (const o of pedestal) { o.material.opacity = (o.userData.op0 ?? 1) * pv; o.material.depthWrite = pv > 0.99; o.visible = pv > 0.01; o.castShadow = pv > 0.99 && o.geometry.type === 'LatheGeometry' }
  // tapes: pop in at the hook, run out to the far end, then reel back into the case
  for (const tp of tapes) {
    const { g, a, b, c, p0, p1, n } = tp
    const on = t > a - 0.35 && t < c + 0.9
    g.visible = on
    if (!on) continue
    const L = p0.distanceTo(p1), dir = p1.clone().sub(p0).normalize()
    const full = L - HW.TAPE_CASE, part = tp.pre ? Math.min(full, tp.pre[1]) : 0
    const out = HW.TAPE_CASE + (tp.pre ? part * easeOut((t - a) / tp.pre[0]) + (full - part) * ease((t - b + (b - a - tp.pre[0]) * 0.4) / ((b - a - tp.pre[0]) * 0.4)) : full * ease((t - a) / (b - a)))
    const back = ease((t - c) / 0.8)
    // reeling in, the hook travels to the case, which stays put
    const hook = p0.clone().addScaledVector(dir, (out - HW.TAPE_CASE) * back)
    g.userData.place(hook, p0.clone().addScaledVector(dir, out), n)
    g.userData.setLength(out - (out - HW.TAPE_CASE) * back)
    g.scale.setScalar(Math.max(0.001, easeOut((t - a + 0.35) / 0.35)) * (1 - clamp((t - c - 0.8) / 0.1)))
    if (t < b + 0.1 || t > c - 0.1) moving = true
  }
  for (const { a, leaf, i } of arcs) {
    const v = win(t, S[6] + 0.8 + i * 0.3, S[7] - 0.2, 0.6, 0.6)
    a.material.opacity = leaf.material.opacity = 0.9 * v; a.visible = leaf.visible = v > 0.01
  }
  for (const { m, a, b } of fills) { const v = m.userData.op * win(t, a, b, 0.6, 0.6); m.material.opacity = v; m.visible = v > 0.005 }
  const gv = win(t, S[5] + 5.2, S[5] + 14.2, 1, 0.8)
  for (const m of ghosts) { m.material.opacity = 0.42 * gv; m.visible = gv > 0.01 }
  const key = [gp > 0.99, pv > 0.99, a.toFixed(3)].join()
  if (moving || key !== lastKey) renderer.shadowMap.needsUpdate = true
  lastKey = key
}
function aim(t) {
  const [, p, tg, fov] = spline(CAM, t)
  camera.position.set(...p); camera.fov = fov; camera.aspect = P.width / P.height
  camera.updateProjectionMatrix(); camera.lookAt(...tg)
}
function project(v) {
  const p = (v.isVector3 ? v.clone() : new THREE.Vector3(...v)).project(camera)
  return [((p.x + 1) / 2) * P.width, ((1 - p.y) / 2) * P.height, p.z]
}
// the three photos, rendered once from their shutter moments (the same frame the video shows then)
const thumbs = []
function snapshots() {
  const c = document.createElement('canvas'); c.width = 800; c.height = 450
  const g = c.getContext('2d')
  for (const t of SHOTS) {
    aim(t); pose(t); renderer.shadowMap.needsUpdate = true; composer.render()
    g.drawImage(CANVAS, 0, 0, c.width, c.height)
    thumbs.push(c.toDataURL('image/jpeg', 0.9))
  }
  const imgs = [...document.querySelectorAll('#thumbs img, #sketch .side img')]
  imgs.forEach((im, i) => { im.src = thumbs[i % 3] })
  lastKey = ''
  return Promise.all(imgs.map((im) => im.decode().catch(() => {})))
}

// ---------- overlay ----------
const $ = (s) => document.querySelector(s)
const ov = $('#ov'), cap = $('#cap span'), stepEl = $('#step'), hookEl = $('#hook'), endEl = $('#end'), kitEl = $('#kit'), flash = $('#flash')
$('#dots').innerHTML = STEPS.map(() => '<i></i>').join('')
const dots = [...document.querySelectorAll('#dots i')]
// labels: [from, to, point, text, dx, dy]
const LABELS = [
  [S[1] + 6.2, S[1] + 11, () => [FACE_L, FLOOR_Y + 0.3, ZW], 'Hook on the face of the tile', 90, -150],
  [S[2] + 1.2, S[2] + 6.4, () => [MID + 30, 0.2, 0], 'Where the stall fronts will go', 30, 120],
  [S[3] + 18.4, S[3] + 23, () => [PANEL0, 0.2, -40], 'Where the partition goes', 60, -150],
  [S[3] + 19, S[3] + 27.2, () => [TOI[0], 15, -DEPTH + 18], '16" to 18" from the side', -110, -130],
  [S[4] + 4.4, S[4] + 9.2, () => [TOI[0], 2, -DEPTH + 18], 'Floor-mounted: stands on its base', -90, 110],
  [S[4] + 10.6, S[4] + 14.4, () => [TOI[0], 4, -DEPTH + 18], 'Wall-hung: the floor stays clear', -90, 110],
  [S[5] + 5.8, S[5] + 13.6, () => [spec.pilasters[3].x + spec.pilasters[3].w / 2, CEIL - 2, 0], 'Fixed at the ceiling', -60, 90],
  [S[5] + 15.8, S[6] - 0.3, () => [MID - 6, CEIL, -24], 'Drop ceiling? Photograph what\'s above', 60, 160],
  [S[6] + 1.6, S[6] + 4.6, () => [spec.doors[0].x + 14, 0.2, 26], 'Swings out', 60, -110],
  [S[6] + 1.9, S[6] + 4.6, () => [spec.doors[2].x + 12, 0.2, -16], 'Swings in', 70, -120],
  [S[6] + 10.6, S[6] + 13.4, () => [30, 0.2, -30], 'The door can\'t swing in here', 80, -130],
  [S[6] + 14.8, S[7] - 0.3, () => [104, 0.2, 74], 'Room to turn: a 5-foot circle', 90, -60],
  [S[7] + 5.4, S[7] + 9.4, () => OBST.pipe, 'Pipe', 70, -110],
  [S[7] + 6.1, S[7] + 9.4, () => OBST.vent, 'Vent', 70, 90],
  [S[7] + 6.8, S[7] + 9.4, () => OBST.outlet, 'Outlet', -70, -120],
  [S[7] + 7.6, S[7] + 9.4, () => OBST.chase, 'Pipe chase', -80, -120],
  [S[7] + 11.2, S[7] + 14.2, () => [6, 4, -DEPTH + 0.4], 'Tile base sticks out ⅜"', 70, -140],
]
const PINGS = [[S[7] + 5.2, () => OBST.pipe], [S[7] + 5.9, () => OBST.vent], [S[7] + 6.6, () => OBST.outlet], [S[7] + 7.4, () => OBST.chase]]
function pings(t) {
  return PINGS.map(([a, p]) => {
    const u = (t - a) / 2.2
    if (u < 0 || u > 1) return ''
    const [x, y] = project(p()), r = 16 + 46 * easeOut(u * 1.6), o = clamp(1 - u * 1.6), h = clamp(u * 8) * clamp((1 - u) * 4)
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fe7802" stroke-width="4" opacity="${o}"/><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#fe7802" stroke-width="5" opacity="${h}"/>`
  }).join('')
}
function label(slot, [a, b, at, text, dx, dy], t) {
  const el = document.getElementById('l' + slot)
  const r = win(t, a, b)
  const [x, y] = project(at())
  el.textContent = text; el.style.opacity = r
  const w = el.offsetWidth, h = el.offsetHeight, bx = x + dx, by = Math.max(130 + h / 2, Math.min(P.height - 320 - h / 2, y + dy))
  const left = Math.max(30, Math.min(P.width - w - 30, bx - (dx < 0 ? w : 0)))
  el.style.left = left + 'px'; el.style.top = by - h / 2 + 'px'
  const ex = Math.max(left, Math.min(left + w, x)), ey = by + (y > by ? h / 2 : -h / 2)
  return `<g opacity="${r}"><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#fe7802" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${18 * r}" fill="none" stroke="#fe7802" stroke-width="5"/></g>`
}
// a dimension line: grows from p0 to p1 with end ticks, then its value in an orange tag on the line
function dim([a, b, p0, p1, text], t) {
  const r = win(t, a, b, 0.3, 0.4)
  if (r <= 0) return ''
  const g = ease((t - a) / 0.8)
  const A = project(p0), B0 = project(p1), B = [A[0] + (B0[0] - A[0]) * g, A[1] + (B0[1] - A[1]) * g]
  const dx = B0[0] - A[0], dy = B0[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * 16, ny = dx / L * 16
  const tick = (p) => `<line x1="${p[0] - nx}" y1="${p[1] - ny}" x2="${p[0] + nx}" y2="${p[1] + ny}"/>`
  const tr = clamp((t - a - 0.7) / 0.3), mx = (A[0] + B0[0]) / 2, my = (A[1] + B0[1]) / 2, w = text.length * 17 + 34
  return `<g opacity="${r}" stroke="#fe7802" stroke-width="5" stroke-linecap="round"><line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>${tick(A)}${g > 0.98 ? tick(B0) : ''}</g>` +
    `<g opacity="${r * tr}"><rect x="${mx - w / 2}" y="${my - 25}" width="${w}" height="50" rx="9" fill="#fe7802"/><text x="${mx}" y="${my + 11}" text-anchor="middle" font-size="31" font-weight="700" fill="#fff">${text}</text></g>`
}
const dashed = ([a, b, p0, p1, wdt], t) => {
  const r = win(t, a, b, 0.4, 0.4)
  if (r <= 0) return ''
  const d = ease((t - a) / (wdt ?? 1)), [x0, y0] = project(p0), [x1, y1] = project(p1)
  return `<line x1="${x0}" y1="${y0}" x2="${x0 + (x1 - x0) * d}" y2="${y0 + (y1 - y0) * d}" stroke="#fe7802" stroke-width="5" stroke-dasharray="18 12" opacity="${r}"/>`
}

// the sketch: a plan of the room drawn line by line, then the measurements written on it
const SK = (() => {
  const k = 3.6, X = (x) => 150 + x * k, Z = (z) => 150 + (z + DEPTH) * k * 1.25 // plan, the back wall at the top
  const L = [], T = []
  const ln = (d, t) => L.push([d, t])
  const tx = (x, y, s, t, cls = '', rot = 0) => T.push([x, y, s, t, cls, rot])
  const t0 = S[8] + 9.4
  ln(`M${X(0)} ${Z(-DEPTH)} L${X(RUN)} ${Z(-DEPTH)}`, t0)
  ln(`M${X(0)} ${Z(-DEPTH)} L${X(0)} ${Z(RET)}`, t0 + 0.3)
  ln(`M${X(RUN)} ${Z(-DEPTH)} L${X(RUN)} ${Z(RET)}`, t0 + 0.5)
  ln(`M${X(RUN - 8.5)} ${Z(-DEPTH)} L${X(RUN - 8.5)} ${Z(-50)} L${X(RUN)} ${Z(-50)}`, t0 + 0.8)
  TOI.forEach((x, i) => ln(`M${X(x)} ${Z(-DEPTH + 18)} m-26 0 a26 34 0 1 0 52 0 a26 34 0 1 0 -52 0`, t0 + 1 + i * 0.25))
  ln(`M${X(0)} ${Z(0)} L${X(RUN)} ${Z(0)}`, t0 + 2)
  const dm = (d, t) => L.push([d, t, 'dm'])
  dm(`M${X(0)} ${Z(RET) + 46} L${X(RUN)} ${Z(RET) + 46}`, t0 + 2.6)
  tx(X(MID), Z(RET) + 36, 32, '168 ½ (floor) / 168 ⅜ (door ht)', 'o')
  dm(`M${X(RUN) + 46} ${Z(-DEPTH)} L${X(RUN) + 46} ${Z(0)}`, t0 + 3.4)
  tx(X(RUN) + 62, Z(-DEPTH / 2), 30, '61 ¼ / 61 ⅜', 'o', 90)
  TOI.forEach((x, i) => { dm(`M${X(0)} ${Z(-DEPTH) - 40 - i * 0} L${X(x)} ${Z(-DEPTH) - 40}`, t0 + 4 + i * 0.3); tx(X(x), Z(-DEPTH) - 50 - (i % 2) * 34, 28, f8(x).replace('"', ''), 'o') })
  tx(X(MID), Z(-DEPTH) + 205, 26, 'toilets floor-mounted', '', 0)
  tx(X(MID), Z(0) + 32, 26, 'front of stalls', '')
  tx(X(40), Z(-DEPTH) + 160, 24, 'vent 88" up', '')
  tx(X(99.5), Z(-DEPTH) + 160, 24, 'outlet 18" up', '')
  tx(X(129.5) + 28, Z(-DEPTH) + 160, 24, 'pipe', '')
  tx(X(RUN - 4), Z(-DEPTH) + 160, 24, 'chase', '')
  tx(X(MID), Z(RET) + 90, 30, 'Ceiling 96"   ·   4 stalls, 1 accessible', '')
  tx(X(RUN) - 60, Z(RET) - 20, 26, 'entry door →', '')
  // times for the notes: written one after another
  T.forEach((x, i) => { x[6] = t0 + 3 + i * 0.45 })
  return { L, T }
})()
const skSvg = $('#sketch svg')
skSvg.innerHTML = SK.L.map(([d, , c]) => `<path class="${c ?? 'ln'}" d="${d}" pathLength="1" stroke-dasharray="1 1"/>`).join('') +
  SK.T.map(([x, y, s, txt, cls, rot]) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" class="${cls}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${txt}</text>`).join('')
const skPaths = [...skSvg.querySelectorAll('path')], skTexts = [...skSvg.querySelectorAll('text')]
function sketch(t) {
  const v = clamp((t - S[8] - 8.8) / 0.5) * clamp((END0 + 0.1 - t) / 0.5)
  $('#sketch').style.opacity = v
  if (v <= 0) return
  SK.L.forEach(([, a], i) => skPaths[i].style.strokeDashoffset = 1 - ease((t - a) / 0.6))
  SK.T.forEach((x, i) => { skTexts[i].style.opacity = clamp((t - x[6]) / 0.4) })
  document.querySelectorAll('#sketch .th2').forEach((el, i) => { const a = easeOut((t - S[8] - 16.6 - i * 0.35) / 0.5); el.style.opacity = a; el.style.transform = `translateX(${60 * (1 - a)}px)` })
}
function phoneUI(t) {
  const v = win(t, S[8] + 0.2, S[8] + 9, 0.5, 0.4)
  $('#phone').style.opacity = v
  $('#phone .white').style.opacity = Math.max(...SHOTS.map((s) => clamp(1 - Math.abs(t - s - 0.06) / 0.18)))
  $('#thumbs').style.opacity = v
  document.querySelectorAll('#thumbs .th').forEach((el, i) => { const a = easeOut((t - SHOTS[i] - 0.2) / 0.5); el.style.opacity = a; el.style.transform = `translateY(${-40 * (1 - a)}px) scale(${0.9 + 0.1 * a})` })
}

window.frameAt = function (t) {
  const kc = kits.update(t)
  if (kc) {
    renderPass.scene = kits.scene; renderPass.camera = kits.camera; ao.enabled = false
    composer.render()
    renderPass.scene = scene; renderPass.camera = camera; ao.enabled = true
  } else { aim(t); pose(t); composer.render() }
  if (kc) {
    kitEl.style.opacity = 1
    kitEl.querySelector('.kt span').textContent = 'Before you start'
    kitEl.querySelector('h2').textContent = kc.title
    kitEl.querySelector('.names').innerHTML = kits.labels(kc, P.width, P.height).map((l, i) =>
      `<b style="left:${l.x}px;top:${l.y}px;opacity:${easeOut((t - kc.t0 - 0.4 - i * 0.12) / 0.5)}">${l.name}</b>`).join('')
  } else kitEl.style.opacity = 0
  const fd = Math.max(...kits.cards.map((c) => Math.max(1 - Math.abs(t - c.t0 + 0.05) / 0.35, 1 - Math.abs(t - c.t1 - 0.05) / 0.35, 0)))
  flash.style.opacity = fd
  const active = kc ? [] : LABELS.filter(([a, b]) => t > a && t < b).slice(0, 4)
  ov.innerHTML = kc ? '' : LINES.map((l) => dashed(l, t)).join('') + DIMS.map((d) => dim(d, t)).join('') + active.map((l, i) => label(i, l, t)).join('') + pings(t)
  for (let i = active.length; i < 4; i++) document.getElementById('l' + i).style.opacity = 0
  phoneUI(t); sketch(t)
  hookEl.style.opacity = clamp((S[1] - t) / 0.7)
  $('#hook .txt').style.opacity = clamp((t - 0.3) / 0.8) * clamp((S[1] - 0.2 - t) / 0.5)
  const si = STEPS.findLastIndex(([s]) => t >= s), inStep = si >= 0 && t < END0
  if (inStep) {
    const [s0] = STEPS[si], s1 = si + 1 < STEPS.length ? STEPS[si + 1][0] : END0
    stepEl.style.opacity = win(t, s0, s1)
    stepEl.querySelector('.num').textContent = si + 1
    stepEl.querySelector('.of').textContent = `Step ${si + 1} of ${STEPS.length}`
    stepEl.querySelector('h2').textContent = STEPS[si][1]
  } else stepEl.style.opacity = 0
  dots.forEach((d, j) => (d.className = inStep && j <= si ? 'on' : ''))
  $('#dots').style.opacity = inStep ? 1 : 0
  endEl.style.opacity = clamp((t - END0) / 0.6)
  endEl.querySelectorAll('.e').forEach((el, j) => { const a = easeOut((t - END0 - 0.3 - j * 0.3) / 0.6); el.style.opacity = a; el.style.transform = `translateY(${20 * (1 - a)}px)` })
  $('#brand').style.opacity = t >= END0 ? 0 : 1
  $('#brand').style.color = t < S[1] ? '#fbfaf9' : '#1c0e05'
  let c = CAPTIONS[0]; for (const x of CAPTIONS) if (t >= x[0]) c = x
  cap.textContent = c[1]
  cap.parentElement.style.opacity = t < c[0] ? 0 : clamp((t - c[0]) / 0.25)
  return true
}
window.DURATION = DURATION
window.setupFilm = setup
window.__ready = true
