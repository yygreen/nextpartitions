// Installation video, solid plastic (HDPE) partitions, overhead braced, a standard run between walls (about 4:25): the
// detailed overhead braced build (install-obd.js, by way of the phenolic version install-phd.js) redone for solid
// plastic. What changes (research/install-guides/hdpe-check.md, plan in video-hdpe-plan.md): thick solid parts, one
// thickness for panels, pilasters and doors, the same colour right through with soft rounded edges and a light texture,
// and an aluminium strip on the bottom edge of panels and doors; parts settle to room temperature, lying flat, out of
// the sun; full-height (continuous) aluminium brackets, panels through-bolted at them with barrels and screws, brackets
// screwed to the pilasters through pilot holes that stop short; shoes screwed to the floor first, pilasters with a
// leveling bolt stood in them and screwed to them at the end; the headrail screwed to each pilaster through a pilot hole;
// a continuous hinge, through-bolted at the top and bottom with screws between. Hardware and tools stay generic
// (hardware.js). render.mjs calls window.frameAt(t) for every frame and screenshots the page. Units are inches.
import * as THREE from 'three'
import { buildScene } from '/design/render3d/scene.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as HW from './hardware.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const clamp = (x) => Math.max(0, Math.min(1, x))
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3)
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
const win = (t, a, b, fi = 0.4, fo = 0.3) => clamp((t - a) / fi) * clamp((b - t) / fo)
const ORANGE = new THREE.Color('#fe7802'), ORANGE_E = new THREE.Color('#a84800')
const STYLE = 'overhead-braced'
const RUN = 168.5, MID = RUN / 2
const UP = V(0, 1, 0), DOWN = V(0, -1, 0), FRONT = V(0, 0, 1), BACK = V(0, 0, -1), LEFT = V(-1, 0, 0), RIGHT = V(1, 0, 0)
// solid plastic: one thickness for panels, pilasters and doors (no figures go on screen)
const T = 1
const HDPE = '#7f96a5', PHEN_FACE = '#c4c9cc', PHEN_CORE = '#1d1c1b'

// ---------- timeline ----------
// [start, title, caption lines [t, text] relative to the step]
const STEPS = [
  [6, 'Check the room and the parts', [[0.3, 'First, check the room against the approved drawings.'], [4.3, 'Every bracket needs solid backing inside the wall.'], [8.3, 'Solid plastic is one colour all the way through.'], [12.5, 'Panels, pilasters and doors are all the same thickness.'], [16.7, 'Let the parts settle to room temperature for a day, out of direct sun.'], [22.2, 'Store them flat until they go up.']]],
  [31, 'Lay out the stalls', [[0.3, 'Mark the pilaster line across the front,'], [4, 'each panel line back to the wall,'], [7.5, 'and carry each panel line up the wall.']]],
  [43, 'Fix the wall brackets', [[0.3, 'Wall bracket kit: full-height brackets, screws and wall plugs.'], [5.2, 'Drill into the backing and push in a wall plug.'], [9.5, 'Stand the bracket on the panel line and screw it to the wall.'], [14.6, 'One bracket runs the full height of the panel.'], [18.6, 'Repeat on every panel line.']]],
  [69, 'Screw the shoes to the floor', [[0.3, 'Shoe kit: shoes, screws and floor plugs.'], [4.4, 'Drill and plug the floor where each shoe goes on the pilaster line.'], [9.8, 'Set the shoe over the plugs and screw it down.'], [13.8, 'The shoes set the door openings, so place them to the drawings.']]],
  [88, 'Set the panels in place', [[0.3, 'Rest each panel on blocks at the height on the drawings.'], [4.6, 'Keep the metal strip on the bottom edge facing down.'], [9, 'Solid plastic is heavy: lift panels with two people.'], [12.8, 'Each panel drops into its wall bracket, unfastened for now.'], [17.1, 'Keep the gap at the wall: plastic grows and shrinks with heat.']]],
  [111, 'Prepare and stand the pilasters', [[0.3, 'Pilaster kit: full-height brackets, screws and leveling bolts.'], [4.6, 'Thread the leveling bolt into the foot.'], [7.8, 'Drill pilot holes and screw the bracket to the pilaster.'], [12, 'Pilot holes stop short, so no screw shows on the other face.'], [17, 'Then stand each pilaster in its shoe,'], [20.2, 'with the panel in its bracket.']]],
  [135, 'Plumb, level, then bolt through', [[0.3, 'Level the pilaster tops with the leveling bolts.'], [4.5, 'Get each pilaster plumb both ways,'], [8, 'and check the door openings against the drawings.'], [11.8, 'Through-bolts: barrels and screws.'], [15.6, 'Drill through the panel, using the bracket as a guide.'], [19.8, 'The barrel goes in from one side,'], [22.9, 'and the screw from the other.'], [25.6, 'Bolt every panel to its brackets the same way.']]],
  [166, 'Fit the headrail', [[0.3, 'Headrail kit: headrail, screws, wall bracket and wall plugs.'], [4.4, 'Slide the headrail over the pilaster tops.'], [7.6, 'Drill a pilot hole through the rail into each pilaster,'], [11.8, 'and screw it in place.'], [14.4, 'Fix its end to the wall with a bracket.']]],
  [190, 'Fix the pilasters to the shoes', [[0.3, 'Drill a pilot hole through each shoe,'], [3.6, 'and screw it to the pilaster.']]],
  [200, 'Hang the doors and fit the hardware', [[0.3, 'Door hardware: continuous hinge, latch, keeper, pull, coat hook and through-bolts.'], [5.5, 'Bolt the hinge through the pilaster at the top and bottom,'], [9.9, 'with screws into pilot holes in between.'], [13, 'Hang the door,'], [14.4, 'and fix the other leaf to the door the same way.'], [19, 'Screw the latch on through pilot holes, and bolt the keeper through the pilaster.'], [24.6, 'Then the coat hook,'], [26.8, 'and the pull on the outside.'], [30, 'The accessible stall\'s door closes on its own.'], [34.2, 'Adjust each door until the gaps are even.']]],
  [240, 'Check and clean', [[0.3, 'Test every latch, including from outside.'], [4.6, 'Check every fixing one last time.'], [8.2, 'Clean with mild soap and water. No abrasive or acidic cleaners.']]],
]
const END0 = 255, DURATION = 265
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how solid plastic partitions go together.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Always follow the manufacturer\'s instructions for your order.'],
]
// where the brackets and the continuous hinge sit (world heights)
const BC = 41, BL = 56 // bracket centre and length: the panel runs from 12" to 70"
const SCREW_Y = [67, 41, 15] // flange screws, both sides
const BOLT_Y = [64, 41, 18] // through-bolts in the ears
const HC = 41, HL = 56, HB = [67.5, 14.5], HS = [59, 50, 41, 32, 23] // hinge centre, length, bolts, screws
const bracketModel = () => HW.contChannel(T, 1.5, BL, { screws: SCREW_Y.map((y) => BC - y), bolts: BOLT_Y.map((y) => BC - y) })
const leafModel = (w) => HW.pianoLeaf(w, HL, [...HB, ...HS].map((y) => y - HC))
// kit cards: [start, end, title, items]
const KITS = [
  [S[1] + 8.4, S[1] + 12.4, 'Solid plastic', [['Same colour right through', () => hdpeSample(), 6.4], ['Phenolic, for comparison', () => phenolicSample(), 6.4]]],
  [S[1] + 12.7, S[1] + 16.4, 'All one thickness', [['Panel', () => flatPart(true)], ['Pilaster', () => flatPart(false)], ['Door', () => flatPart(true)]]],
  [S[3] + 0.4, S[3] + 4.8, 'Wall bracket kit', [['Full-height bracket', () => HW.contChannel(T, 1.5, 6, { screws: [-1.8, 1.8], bolts: [0] }), 5.5], ['Screws', () => HW.screw(1.1)], ['Wall plugs', () => HW.plug()]]],
  [S[4] + 0.4, S[4] + 4.2, 'Shoe kit', [['Shoe', () => HW.floorShoe(8, 1.6, 4)], ['Screws', () => HW.screw(1.1)], ['Floor plugs', () => HW.plug()]]],
  [S[6] + 0.4, S[6] + 4.4, 'Pilaster kit', [['Full-height bracket', () => HW.contChannel(T, 1.5, 6, { screws: [-1.8, 1.8], bolts: [0] }), 5.5], ['Screws', () => HW.screw(0.5)], ['Leveling bolt', () => HW.levelBolt(), 4.6]]],
  [S[7] + 11.6, S[7] + 15.4, 'Through-bolts', [['Barrel', () => HW.throughBolt(1), 3.8], ['Screw', () => HW.screw(0.5), 3.6]]],
  [S[8] + 0.4, S[8] + 4.2, 'Headrail kit', [['Headrail', () => railPiece(10), 7], ['Screws', () => HW.screw(0.9)], ['Wall bracket', () => HW.angle(1.6, 1.6, 2.4)], ['Wall plugs', () => HW.plug()]]],
  [S[10] + 0.4, S[10] + 5.2, 'Door hardware', [['Continuous hinge', () => HW.pianoSet(10), 7], ['Latch', () => HW.slideLatch()], ['Keeper', () => HW.keeper()], ['Pull', () => HW.pull()], ['Coat hook', () => HW.coatHook()], ['Barrels', () => HW.throughBolt(0.7), 3.6]]],
]

// ---------- camera ----------
const P2 = 90.5 // centre of the third pilaster, the one most close-ups use
const PX = 95.75 // the panel line the bracket close-ups use
const D = 61.25
const DROP = 12 // pilasters are prepared this far up, then lowered into their shoes
const STACK = [MID - 4, 40] // the parts lying flat in the room in step 1
const CAM = [
  [0, [MID + 40, 74, 300], [MID, 36, -22], 40],
  [6, [MID + 10, 86, 270], [MID, 0, -24], 40],
  [10.5, [MID - 6, 66, 150], [MID - 6, 40, -60], 40],
  [14.2, [MID - 8, 64, 140], [MID - 6, 40, -60], 40],
  // the parts lying flat in the room
  [22.4, [STACK[0] + 40, 30, STACK[1] + 50], [STACK[0], 3, STACK[1]], 40],
  [30.4, [STACK[0] + 34, 28, STACK[1] + 44], [STACK[0], 3, STACK[1]], 40],
  // step 2
  [31.5, [MID + 10, 86, 262], [MID, 0, -24], 40],
  [37, [MID + 6, 84, 210], [MID, 20, -40], 40],
  [42.5, [MID + 2, 80, 180], [MID, 30, -50], 40],
  // step 3: the top of one full-height bracket in close-up, then the wall straight on, all of every bracket in frame
  [48, [PX + 11, 71, -D + 16], [PX, 66.5, -61], 40],
  [56.6, [PX + 9, 70, -D + 14], [PX, 66.5, -61], 40],
  [57.6, [PX + 4, 42, -D + 73], [PX - 2, 41, -D], 52],
  [60.6, [PX + 4, 42, -D + 73], [PX - 2, 41, -D], 52],
  [62.4, [MID + 4, 42, -D + 75], [MID, 41, -D], 52],
  [66, [MID + 4, 42, -D + 75], [MID, 41, -D], 52],
  [68.6, [MID + 18, 86, 92], [MID - 12, 34, -54], 44],
  // step 4: the third pilaster's shoe from the front and above, then low along the front line
  [73.6, [P2 + 1, 9, 10], [P2 - 4.5, 0.3, -0.5], 40],
  [78, [P2 + 2, 9, 10], [P2 - 3.5, 0.3, -0.5], 40],
  [79.2, [P2 + 6, 21, 15], [P2 + 1, 0.4, -0.5], 40],
  [81.6, [P2 + 5, 20, 14], [P2 + 1, 0.4, -0.5], 40],
  [82.8, [RUN + 10, 26, 64], [MID - 18, 1, -1], 40],
  [87.6, [RUN + 4, 26, 58], [MID - 22, 1, -1], 40],
  // step 5: panels drop in; the strip on a bottom edge; wide; the gap at the wall
  [88.4, [RUN + 20, 150, 120], [MID - 6, 20, -36], 40],
  [92.2, [RUN + 12, 148, 114], [MID - 6, 20, -36], 40],
  [93.2, [PX + 26, 9, 18], [PX, 12, -13], 40],
  [96.6, [PX + 24, 9, 16.5], [PX, 12, -13], 40],
  [97.6, [RUN + 14, 140, 110], [MID - 6, 24, -36], 40],
  [104.4, [RUN + 8, 138, 104], [MID - 6, 24, -36], 40],
  [105.4, [PX + 7, 79, -D + 10], [PX, 68, -D + 1], 40],
  [110.4, [PX + 6, 78, -D + 9], [PX, 68, -D + 1], 40],
  // step 6: the raised pilaster's foot (leveling bolt), its bracket from inside the stall, then wide as they stand
  [115.8, [P2 + 16, 21, 30], [P2, 14, -0.4], 40],
  [118.4, [P2 + 13, 19, 25], [P2, 13.5, -0.4], 40],
  [119.2, [72, 66, 16], [PX - 2, 74, -4], 40],
  [120.2, [PX - 15, 86, -16], [PX - 0.5, 78.5, -1.5], 40],
  [127.4, [PX - 12, 85, -13], [PX - 0.5, 78.5, -1.5], 40],
  [128.2, [72, 74, 10], [MID, 50, -10], 40],
  [129.2, [MID + 30, 64, 290], [MID, 40, -14], 40],
  [134.6, [MID + 22, 64, 276], [MID, 40, -14], 40],
  // step 7: level line, plumb, opening; the through-bolt from both sides of the panel; then the run
  [138, [RUN * 0.66, 50, 178], [RUN * 0.6, 78, -4], 40],
  [139.5, [RUN * 0.6, 52, 184], [RUN * 0.55, 76, -4], 40],
  [140.5, [P2 + 22, 50, 140], [P2 - 4, 44, -4], 40],
  [146.4, [P2 + 12, 52, 150], [P2 - 10, 46, -4], 40],
  [150.6, [PX - 12, 68, -14], [PX - 0.4, 64, -2.1], 40],
  [155, [PX - 10, 67, -12], [PX - 0.4, 64, -2.1], 40],
  [156, [PX, 80, -12], [PX, 64, -2.1], 40],
  [157, [PX + 10, 67, -12], [PX + 0.4, 64, -2.1], 40],
  [159.8, [PX + 9, 66.5, -11], [PX + 0.4, 64, -2.1], 40],
  [161, [MID + 30, 92, 100], [MID - 6, 34, -54], 44],
  [165.6, [MID + 18, 86, 92], [MID - 12, 34, -54], 44],
  // step 8: the rail slides on, its pilot hole and screw on the third pilaster, the wall end
  [170.6, [RUN * 0.28, 64, 205], [MID, 76, -10], 40],
  [173.2, [RUN * 0.33, 64, 212], [MID, 74, -10], 40],
  [173.8, [P2 + 14, 90, 22], [P2, 81, -0.6], 40],
  [179.6, [P2 + 11, 89, 19], [P2, 81, -0.6], 40],
  [180.4, [RUN - 16, 88, 24], [RUN - 1, 81, 0.6], 40],
  [189.4, [RUN - 13, 87, 21], [RUN - 1, 81, 0.6], 40],
  // step 9: a shoe screwed to its pilaster
  [190.4, [RUN * 0.66, 48, 178], [RUN * 0.6, 22, -4], 40],
  [191.8, [P2 + 10, 9, 15], [P2 + 3, 2, 0.3], 40],
  [197, [P2 + 8.5, 8.5, 13], [P2 + 3, 2, 0.3], 40],
  [199.6, [RUN * 0.66, 48, 178], [RUN * 0.6, 30, -4], 40],
  // step 10: the hinge leaf on the pilaster, the door, its leaf, latch and keeper from inside, the hook, the pull, the swing
  [205.4, [16, 73, 26], [3.6, 64, 0], 40],
  [210.6, [15, 64, 32], [4.6, 52, 0], 40],
  [212.6, [24, 60, 48], [8, 52, 0], 40],
  [217.6, [21, 64, 40], [7, 60, 0], 40],
  [218.6, [24, 93, 6], [32, 52, -12], 40],
  [219.6, [30, 47, -13], [37.5, 42, -1.2], 40],
  [221.2, [31, 47, -12], [37.5, 42, -1.2], 40],
  [222.2, [33, 46, -12], [39.5, 41, -1.3], 40],
  [223.6, [29, 61, -16], [21.5, 63, -1.2], 40],
  [226, [28, 61, -15], [21.5, 63, -1.2], 40],
  [226.8, [30, 93, 4], [32, 56, -6], 40],
  [227.6, [44, 50, 32], [31, 41, 0], 40],
  [229.6, [45, 51, 35], [31, 41, 0], 40],
  [230.4, [46, 62, 96], [16, 46, 6], 40],
  [233.8, [44, 62, 92], [16, 46, 6], 40],
  [235.4, [RUN * 0.34, 58, 150], [RUN * 0.22, 44, -2], 40],
  [239.6, [RUN * 0.4, 58, 160], [RUN * 0.26, 44, -2], 40],
  // step 11: the latch from outside, then the whole run
  [242.5, [62, 50, 76], [32, 40, 0], 40],
  [245.5, [58, 50, 72], [32, 40, 0], 40],
  [250, [MID + 30, 64, 290], [MID, 50, -14], 40],
  [255, [MID + 12, 62, 264], [MID, 50, -14], 40],
  [265, [MID - 8, 62, 244], [MID, 48, -14], 40],
]

// when each scene part goes in: [start, stagger per idx]; how long it glows as "this step"
const IN = { panel: [S[5] + 2.5, 0.5], pilaster: [S[6] + 17, 0.45], rail: [S[8] + 4.6, 0], door: [S[10] + 13, 0.6], grab: [S[11] + 7.5, 0] }
const DOOR0_IN = S[10] + 13 // the accessible door; the others follow at S[10] + 16
const GLOW = { panel: [S[5] + 2.5, S[5] + 4.2], pilaster: [S[6] + 17, S[6] + 22], rail: [S[8] + 4.6, S[8] + 7.4], door: [S[10] + 13, S[10] + 15], grab: [S[11] + 7.5, S[11] + 11] }
const SHOE_IN = (i) => (i === 2 ? S[4] + 9.8 : S[4] + 13.4 + i * 0.35)
const SWING = [S[10] + 30.3, S[10] + 32.8]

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

// ---------- solid plastic material ----------
// a light orange-peel texture: a soft random height field as a normal map
let peel = null
function peelMap() {
  if (peel) return peel
  const N = 256, h = new Float32Array(N * N)
  let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647)
  for (let k = 0; k < 2600; k++) {
    const cx = rnd() * N, cy = rnd() * N, r = 2 + rnd() * 4, a = rnd() - 0.5
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy) / r; if (d >= 1) continue
      h[((y + N) % N) * N + ((x + N) % N)] += a * (1 - d * d) ** 2
    }
  }
  const c = document.createElement('canvas'); c.width = c.height = N
  const g = c.getContext('2d'), im = g.createImageData(N, N)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]
    const nx = -dx * 0.8, ny = -dy * 0.8, l = Math.hypot(nx, ny, 1)
    im.data.set([128 + (nx / l) * 127, 128 + (ny / l) * 127, 128 + 127 / l, 255], (y * N + x) * 4)
  }
  g.putImageData(im, 0, 0)
  peel = new THREE.CanvasTexture(c); peel.wrapS = peel.wrapT = THREE.RepeatWrapping
  return peel
}
// one material for every face: the edges are the same colour as the faces. u, v: the part's two largest sizes, so the
// texture keeps about the same grain on every part
const hdpeMat = (u = 20, v = 20) => {
  const map = peelMap().clone(); map.needsUpdate = true; map.repeat.set(u / 3, v / 3)
  return new THREE.MeshPhysicalMaterial({ color: HDPE, roughness: 0.6, normalMap: map, normalScale: new THREE.Vector2(0.22, 0.22), envMapIntensity: 0.7, sheen: 0.2, sheenRoughness: 0.8, sheenColor: '#ffffff' })
}
const slabGeo = (x, y, z) => new RoundedBoxGeometry(x, y, z, 3, 0.16)
// the aluminium strip on a part's bottom edge: it wraps the edge, a little proud of both faces
const STRIP_H = 0.4
function stripMesh(len, thinAxis) {
  const g = thinAxis === 'x' ? new RoundedBoxGeometry(T + 0.06, STRIP_H, len, 1, 0.02) : new RoundedBoxGeometry(len, STRIP_H, T + 0.06, 1, 0.02)
  const m = new THREE.Mesh(g, HW.MAT.alu.clone()); m.castShadow = true; m.receiveShadow = true
  return m
}
// card samples: a cut piece of solid plastic (5 x 7, the real thickness), and phenolic beside it, dark core at the edges
function hdpeSample() { const m = new THREE.Mesh(slabGeo(5, 7, T), hdpeMat(7, 5)); m.castShadow = true; return m }
function phenolicSample() {
  const f = new THREE.MeshPhysicalMaterial({ color: PHEN_FACE, roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.3 }), c = new THREE.MeshStandardMaterial({ color: PHEN_CORE, roughness: 0.55 })
  const m = new THREE.Mesh(new RoundedBoxGeometry(5, 7, 0.5, 2, 0.03), [c, c, c, c, f, f]); m.castShadow = true; return m
}
// a small piece lying flat, so its edge (its thickness) stays in view as the card turns; panels and doors carry the strip
function flatPart(strip) {
  const g = new THREE.Group(), m = new THREE.Mesh(slabGeo(3.2, 2.6, T), hdpeMat(3.2, 2.6)); g.add(m)
  if (strip) { const s = stripMesh(3.2, 'z'); s.position.y = -1.3 + STRIP_H / 2 - 0.01; m.add(s) }
  m.rotation.x = -Math.PI / 2 + 0.25; return g
}
// a short length of the headrail's anti-grip extrusion (same outline as the scene's), along x
function railPiece(len = 10) {
  const s = new THREE.Shape(), k = 0.09, e = 0.05, w = 1.75, top = 2, bot = 0
  s.moveTo(0, bot); s.lineTo(k, bot); s.lineTo(k, top - 0.38); s.lineTo(w - k, top - 0.55); s.lineTo(w - k, bot); s.lineTo(w, bot)
  s.lineTo(w, top - 0.35 - e); s.quadraticCurveTo(w, top - 0.35, w - e, top - 0.34); s.lineTo(0.22, top - 0.1)
  s.quadraticCurveTo(0.18, top - 0.09, 0.18, top - 0.05); s.quadraticCurveTo(0.17, top, 0.13, top); s.lineTo(e, top); s.quadraticCurveTo(0, top, 0, top - e); s.closePath()
  const geo = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 6 }); geo.translate(-w / 2, -1, -len / 2)
  const m = new THREE.Mesh(geo, HW.MAT.alu); m.rotation.y = Math.PI / 2; m.castShadow = true
  const g = new THREE.Group(); g.add(m); return g
}
// the parts lying flat in the room in step 1: a stack of panels on two blocks
function addStack() {
  const g = new THREE.Group(), L = 56, W = 24
  for (const dx of [-L / 3, L / 3]) { const b = HW.block(3.5, 2.5); b.position.set(dx, 0, 0); g.add(b) }
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(slabGeo(L, T, W - i * 1.5), hdpeMat(L, W)); m.position.set(i * 0.6 - 0.9, 2.5 + T / 2 + i * (T + 0.04), i * 0.4); m.castShadow = m.receiveShadow = true; g.add(m)
  }
  g.position.set(STACK[0], 0, STACK[1]); g.rotation.y = 0.12
  g.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true } })
  scene.add(g); return g
}

// ---------- 3D ----------
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, ops, kits, stack
const tagged = [], marks = [], wallMarks = [], supports = [], backing = [], pg = []
const CANVAS = document.getElementById('gl')
function setup({ specs, width, height, gl = 1 }) {
  P = { width, height, gl }
  spec = structuredClone(specs[STYLE])
  spec.panel.t = T; spec.pil.t = T; spec.door.t = T
  renderer = new THREE.WebGLRenderer({ canvas: CANVAS, antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(width * gl, height * gl, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 3000)
  scene = buildScene({ spec, finish: 'cream', renderer, view: 'angle' })
  const pl = spec.pull
  // solid plastic parts: one material all round, rounded edges, and the aluminium strip on panel and door bottom edges
  const slabs = []
  scene.traverse((o) => { if (o.isMesh && ['panel', 'pilaster', 'door'].includes(o.userData.part) && o.material.color?.getHexString() === 'e6dcb6') slabs.push(o) })
  for (const o of slabs) {
    const b = new THREE.Box3().setFromObject(o), sz = new THREE.Vector3(); b.getSize(sz)
    const big = [sz.x, sz.y, sz.z].sort((a, c) => c - a)
    o.geometry = slabGeo(sz.x, sz.y, sz.z); o.material = hdpeMat(big[0], big[1])
    if (o.userData.part === 'pilaster') continue
    const thin = sz.x < sz.z ? 'x' : 'z', s = stripMesh((thin === 'x' ? sz.z : sz.x) - 0.3, thin), c = new THREE.Vector3(); b.getCenter(c)
    s.position.set(c.x, b.min.y + STRIP_H / 2 - 0.01, c.z); s.userData = { ...o.userData }; scene.add(s)
  }
  scene.traverse((o) => {
    if (!o.isMesh || !o.userData.part) return
    const b = new THREE.Box3().setFromObject(o), c = new THREE.Vector3(); b.getCenter(c)
    const sz = new THREE.Vector3(); b.getSize(sz)
    // the scene's flat panel brackets and its shoes are replaced by the hardware below
    if (o.userData.part === 'panel' && sz.x < 0.3) o.userData.part = 'hidden'
    if (o.userData.part === 'shoe') o.userData.part = 'hidden'
    if (o.userData.part === 'door') {
      // every door's surface hinges are replaced by a continuous hinge; the accessible door's pull goes on in step 10
      const d = spec.doors[o.userData.idx], h = b.max.y - b.min.y
      if (c.x < d.x + 6 && h > 3 && h < 5) o.userData.part = 'hidden'
      if (o.userData.idx === 0 && c.x > d.x + d.w - pl.fromEdge - 1 && c.x < d.x + d.w - pl.fromEdge + pl.w + 1 && c.y > pl.top - pl.h - 1 && c.z > 0.2) o.userData.part = 'hidden'
    }
    if (!slabs.includes(o)) o.material = o.material.clone()
    for (const m of mats(o)) m.transparent = true
    o.userData.p0 = o.position.clone(); tagged.push(o)
  })
  hingeDoor()
  addMarks(); addSupports(); addBacking()
  stack = addStack()
  // each pilaster's own frame: what is fixed to it before it stands (leveling bolt, bracket) drops with it
  spec.pilasters.forEach(() => { const g = new THREE.Group(); scene.add(g); pg.push(g) })
  ops = new HW.Ops(scene)
  buildOps()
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
}
const mats = (o) => (Array.isArray(o.material) ? o.material : [o.material])
function hingeDoor() {
  const d = spec.doors[0], hx = d.x + spec.door.gap / 2, hz = 0.14
  door0 = new THREE.Group(); door0.position.set(hx, 0, hz); scene.add(door0)
  for (const o of tagged.filter((o) => o.userData.part === 'door' && o.userData.idx === 0)) {
    scene.remove(o); door0.add(o); o.position.sub(door0.position); o.userData.p0 = o.position.clone()
  }
}
// orange chalk lines: the pilaster line, each panel line to the back wall, each pilaster's footprint; panel lines up the wall
function addMarks() {
  const m = new THREE.MeshBasicMaterial({ color: '#fe7802', transparent: true, polygonOffset: true, polygonOffsetFactor: -4 })
  const w = 0.6
  const strip = (x0, x1, z0, z1, along, order) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.rotation.x = -Math.PI / 2; s.renderOrder = 4
    s.userData = { x0, x1, z0, z1, along, order }; scene.add(s); marks.push(s)
  }
  strip(0, spec.run, -T - w / 2, -T + w / 2, 'x', 0)
  strip(0, spec.run, -w / 2, w / 2, 'x', 0)
  spec.panels.forEach((px, i) => strip(px - w / 2, px + w / 2, -T, -spec.depth, 'z', 2.6 + i * 0.5))
  spec.pilasters.forEach((p, i) => { strip(p.x, p.x + w, -T, 0, 'z', 4.6 + i * 0.15); strip(p.x + p.w - w, p.x + p.w, -T, 0, 'z', 4.6 + i * 0.15) })
  spec.panels.forEach((px, i) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.renderOrder = 4
    s.userData = { px, order: 7.6 + i * 0.4 }; scene.add(s); wallMarks.push(s)
  })
}
function addSupports() {
  const { y0, front, backGap } = spec.panel
  for (const px of spec.panels) for (const z of [-front - 6, -spec.depth + backGap + 6]) {
    const b = HW.block(3.5, y0); b.position.set(px, 0, z); b.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true } })
    scene.add(b); supports.push(b)
  }
}
function addBacking() {
  const fill = new THREE.MeshBasicMaterial({ color: '#fe7802', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide })
  const line = new THREE.LineBasicMaterial({ color: '#fe7802', transparent: true })
  const rect = (w, h, pos, rotY) => {
    const g = new THREE.PlaneGeometry(w, h), m = new THREE.Mesh(g, fill.clone()), l = new THREE.LineSegments(new THREE.EdgesGeometry(g), line.clone())
    for (const o of [m, l]) { o.position.set(...pos); o.rotation.y = rotY; o.renderOrder = 5; scene.add(o); backing.push(o) }
  }
  for (const px of spec.panels) rect(10, 62, [px, 41, -spec.depth + 0.08], 0)
  rect(6, 10, [spec.run - 0.08, spec.rail - 1, 2.6], -Math.PI / 2)
}

// where things sit
const EAR = T / 2 + 0.12 // outer face of a bracket's ear, from the panel centre
const HOLE = T / 2 + 0.12 + 0.4 // screw holes in a bracket's flanges, either side of the opening
const pilOf = (px) => spec.pilasters.findIndex((p) => px > p.x && px < p.x + p.w)
const SHOE_O = 0.3125 // the shoe stands this far proud of the pilaster all round
const shoeTabs = (p) => { const w = p.w + 2 * SHOE_O, c = p.x + p.w / 2; return [c - (w / 2 - 0.6), c + (w / 2 - 0.6)] }
const boltsAt = (p) => (p.w > 16 ? [p.x + 2, p.x + p.w - 2] : [p.x + p.w / 2])

// [t, point]: a pulsing ring marks a part that has just gone on in a wider shot
const PINGS = []
// every fastening, in time order
function buildOps() {
  const wallZ = -D + 0.06 // the tiles sit 0.05 in front of the wall line
  // --- step 3: full-height wall brackets. The top of the one at PX in close-up, then the others along the wall ---
  const wallBracket = (px, t, detailed) => {
    const screws = SCREW_Y.flatMap((y) => [[px - HOLE, y], [px + HOLE, y]])
    if (detailed) {
      screws.slice(0, 2).forEach(([hx, hy], i) => HW.drillPlug(ops, V(hx, hy, wallZ), FRONT, t + i * 1.9))
      ops.add(bracketModel(), V(px, BC, wallZ), FRONT, t + 4, { dist: 4, dur: 0.6 })
      screws.slice(0, 2).forEach(([hx, hy], i) => HW.driveScrew(ops, V(hx, hy, wallZ + 0.12), FRONT, t + 4.9 + i * 1.6))
      screws.slice(2).forEach(([hx, hy], i) => ops.add(HW.screw(1), V(hx, hy, wallZ + 0.12), FRONT, t + 8.4 + i * 0.25, { dist: 1.2, dur: 0.4, spin: 2 }))
    } else {
      ops.add(bracketModel(), V(px, BC, wallZ), FRONT, t, { dist: 5, dur: 0.5 })
      screws.forEach(([hx, hy], i) => ops.add(HW.screw(1), V(hx, hy, wallZ + 0.12), FRONT, t + 0.3 + i * 0.08, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  }
  const [L1, L2, L3] = spec.panels
  wallBracket(L2, S[3] + 5.2, true)
  // the others go on in the straight-on medium shot, each marked by a pulsing ring as it goes on
  ;[L3, L1].forEach((px, k) => { const t = S[3] + 19.6 + k * 1.6; wallBracket(px, t, false); PINGS.push([t + 0.45, [px, BC, -D + 1]]) })
  // --- step 4: floor plugs, then the shoes screwed down through their tabs. Close-up at the third pilaster ---
  const sz = -T / 2
  spec.pilasters.forEach((p, i) => {
    const w = p.w + 2 * SHOE_O, cx = p.x + p.w / 2, tabs = shoeTabs(p), ts = SHOE_IN(i)
    if (i === 2) {
      tabs.forEach((x, j) => HW.drillPlug(ops, V(x, 0, sz), UP, S[4] + 4.8 + j * 2, { down: V(0, 0, 1), lift: 0.02 }))
      ops.add(HW.floorShoe(w, T + 2 * SHOE_O, 4), V(cx, 0.03, sz), UP, ts, { dist: 3, dur: 0.6 })
      tabs.forEach((x, j) => HW.driveScrew(ops, V(x, 0.09, sz), UP, ts + 1 + j * 1.4, { down: V(0, 0, 1) }))
    } else {
      ops.add(HW.floorShoe(w, T + 2 * SHOE_O, 4), V(cx, 0.03, sz), UP, ts, { dist: 3, dur: 0.5 })
      tabs.forEach((x) => ops.add(HW.screw(1), V(x, 0.09, sz), UP, ts + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  })
  // --- step 6: on each raised pilaster, the leveling bolt in the foot and the full-height bracket on its back ---
  const y0 = spec.pil.y0
  spec.pilasters.forEach((p, i) => boltsAt(p).forEach((x, j) => {
    const pos = V(x, y0, -T / 2)
    if (i === 2) ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 5, { dist: 1.3, dur: 1.6, spin: 5, parent: pg[i] })
    else ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 14 + i * 0.2 + j * 0.1, { dist: 1.3, dur: 0.6, spin: 2, parent: pg[i] })
  }))
  const pilZ = -T
  const pilBracket = (px, t, detailed) => {
    const i = pilOf(px), par = pg[i], screws = SCREW_Y.flatMap((y) => [[px - HOLE, y], [px + HOLE, y]])
    ops.add(bracketModel(), V(px, BC, pilZ), BACK, t, { dist: detailed ? 3 : 4, dur: 0.5, parent: par })
    screws.forEach(([hx, hy], j) => {
      const at = V(hx, hy, pilZ - 0.12)
      if (detailed && j < 2) {
        // a short pilot hole first (the drill only goes part way in), then the screw
        ops.add(HW.drill(), V(hx, hy, pilZ - 0.12), BACK, t + 0.8 + j * 2.3, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.3, parent: par })
        HW.driveScrew(ops, at, BACK, t + 1.9 + j * 2.3, { len: 0.5, parent: par })
      } else ops.add(HW.screw(0.5), at, BACK, t + (detailed ? 5.4 + j * 0.15 : 0.3 + j * 0.06), { dist: 1, dur: 0.4, spin: 2, parent: par })
    })
  }
  pilBracket(PX, S[6] + 8.8, true)
  ;[L1, L3].forEach((px, k) => pilBracket(px, S[6] + 14.6 + k * 0.3, false))
  // --- step 7: through-bolts. Close-up at PX, top hole: drilled through from stall 2, barrel in, screw from stall 3 ---
  const bz = pilZ - 1.1, tb = S[7] + 15.6
  ops.add(HW.drill(), V(PX - EAR, 64, bz), LEFT, tb, { kind: 'tool', dur: 0.35, hold: 0.9, dist: 3.5, depth: 0.7 })
  ops.hole(V(PX - EAR, 64, bz), LEFT, tb + 0.6, 0.13, tb + 4)
  ops.add(HW.throughBolt(1), V(PX - EAR, 64, bz), LEFT, tb + 4, { dist: 1.8, dur: 0.6, spin: 2 })
  HW.driveScrew(ops, V(PX + EAR, 64, bz), RIGHT, tb + 7.2, { len: 0.5, down: DOWN })
  const throughBolt = (px, y, z, t) => {
    ops.add(HW.throughBolt(1), V(px - EAR, y, z), LEFT, t, { dist: 1.4, dur: 0.4 })
    ops.add(HW.screw(0.5), V(px + EAR, y, z), RIGHT, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  }
  let k = 0
  for (const px of spec.panels) for (const y of BOLT_Y) if (!(px === PX && y === 64)) throughBolt(px, y, bz, S[7] + 25.6 + (k++) * 0.15)
  // panels to the wall brackets
  k = 0
  for (const px of spec.panels) for (const y of BOLT_Y) throughBolt(px, y, wallZ + 1.1, S[7] + 26.8 + (k++) * 0.2)
  // --- step 8: the rail screwed to each pilaster through a pilot hole, then the wall end ---
  const railTop = spec.rail + 2 / spec.frame.S, railFront = (1.75 - T) / 2
  spec.pilasters.forEach((p, i) => {
    const cx = p.x + p.w / 2, pos = V(cx, railTop - 1, railFront)
    if (i === 2) {
      ops.add(HW.drill(), pos, FRONT, S[8] + 8.2, { kind: 'tool', dur: 0.3, hold: 0.6, dist: 3.5, depth: 0.5 })
      HW.driveScrew(ops, pos, FRONT, S[8] + 10, { len: 0.9 })
    } else ops.add(HW.screw(0.9), pos, FRONT, S[8] + 12 + i * 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  })
  const WALL = V(-1, 0, 0), wx = spec.run - 0.06, wy = railTop - 1, wz = railFront + 1.05 // on the wall just in front of the end pilaster
  const t8w = S[8] + 14.8
  ;[0.5, -0.5].forEach((dy, i) => HW.drillPlug(ops, V(wx, wy + dy, wz), WALL, t8w + i * 1.7))
  ops.add(sidedAngle(1.6, 1.6, 2.4, WALL, V(0, 0, 1)), V(wx, wy, railFront), WALL, t8w + 3.6, { dist: 4, dur: 0.5 })
  ;[0.5, -0.5].forEach((dy, i) => HW.driveScrew(ops, V(wx - 0.12, wy + dy, wz), WALL, t8w + 4.3 + i * 1.2, { len: 1 }))
  // --- step 9: each shoe screwed to its pilaster through a pilot hole in its front ---
  const shoeZ = -T / 2 + T / 2 + SHOE_O + 0.01
  spec.pilasters.forEach((p, i) => {
    const pos = V(p.x + Math.min(3, p.w / 2), 2, shoeZ)
    if (i === 2) {
      ops.add(HW.drill(), pos, FRONT, S[9] + 1.6, { kind: 'tool', dur: 0.3, hold: 0.6, dist: 3.5, depth: 0.4 })
      HW.driveScrew(ops, pos, FRONT, S[9] + 3.2, { len: 0.6 })
    } else ops.add(HW.screw(0.6), pos, FRONT, S[9] + 5 + i * 0.2, { dist: 1, dur: 0.4, spin: 2 })
  })
  // --- step 10: the continuous hinge. Pilaster leaf: through-bolts top and bottom, screws between; then the door leaf ---
  const d0 = spec.doors[0], hx = d0.x + spec.door.gap / 2
  const dz1 = -T / 2 + spec.door.t / 2, dz0 = dz1 - spec.door.t
  const t10 = S[10] + 5.5, PLX = hx - 0.1 - 1.3 * 0.55, DLX = hx + 0.2 + 1.6 * 0.55
  const plg = new THREE.Group(), pleaf = leafModel(1.3); pleaf.rotation.y = Math.PI; plg.add(pleaf) // pilaster leaf: extends to -x from the knuckle
  ops.add(plg, V(hx - 0.1, HC, 0), FRONT, t10, { dist: 3, dur: 0.5 })
  ops.add(HW.pianoKnuckle(HL), V(hx, HC, 0.2), UP, t10, { kind: 'show', dur: 0.2 })
  // the top bolt: drilled through the pilaster, a screw from the front, the barrel behind
  ops.add(HW.drill(), V(PLX, HB[0], 0.08), FRONT, t10 + 0.7, { kind: 'tool', dur: 0.3, hold: 0.7, dist: 3.5, depth: 0.8 })
  HW.driveScrew(ops, V(PLX, HB[0], 0.08), FRONT, t10 + 2, { len: 0.6 })
  ops.add(HW.throughBolt(0.7), V(PLX, HB[0], -T), BACK, t10 + 2.4, { dist: 1, dur: 0.35 })
  // a screw into a pilot hole
  ops.add(HW.drill(), V(PLX, HS[0], 0.08), FRONT, t10 + 3.6, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.3 })
  HW.driveScrew(ops, V(PLX, HS[0], 0.08), FRONT, t10 + 4.7, { len: 0.6 })
  HS.slice(1).forEach((y, j) => ops.add(HW.screw(0.6), V(PLX, y, 0.08), FRONT, t10 + 6 + j * 0.2, { dist: 1, dur: 0.35, spin: 2 }))
  ops.add(HW.screw(0.6), V(PLX, HB[1], 0.08), FRONT, t10 + 7, { dist: 1, dur: 0.35, spin: 2 })
  ops.add(HW.throughBolt(0.7), V(PLX, HB[1], -T), BACK, t10 + 7.2, { dist: 1, dur: 0.35 })
  // the door leaf rides on the door (parent door0), so it swings with it; its barrels on the inside face
  const td = S[10] + 14.4
  ops.add(leafModel(1.6), V(hx + 0.2, HC, dz1), FRONT, td, { dist: 2.5, dur: 0.5, parent: door0 })
  HW.driveScrew(ops, V(DLX, HB[0], dz1 + 0.08), FRONT, td + 0.7, { len: 0.6, parent: door0 })
  ops.add(HW.throughBolt(0.7), V(DLX, HB[0], dz0), BACK, td + 1.1, { dist: 1, dur: 0.35, parent: door0 })
  HW.driveScrew(ops, V(DLX, HS[0], dz1 + 0.08), FRONT, td + 2, { len: 0.6, parent: door0 })
  ;[...HS.slice(1), HB[1]].forEach((y, j) => ops.add(HW.screw(0.6), V(DLX, y, dz1 + 0.08), FRONT, td + 3.1 + j * 0.2, { dist: 1, dur: 0.35, spin: 2, parent: door0 }))
  ops.add(HW.throughBolt(0.7), V(DLX, HB[1], dz0), BACK, td + 4.3, { dist: 1, dur: 0.35, parent: door0 })
  // the inswing doors: the same hinge on the inside face, as each door goes on
  spec.doors.slice(1).forEach((d, i) => {
    const x = d.x + spec.door.gap / 2, t = S[10] + 16 + i * 0.5 + 0.4, z = -T - 0.13
    ops.add(leafModel(1.3), V(x - 0.1, HC, z), BACK, t, { dist: 2, dur: 0.4 })
    const dl = new THREE.Group(), l = leafModel(1.6); l.rotation.y = Math.PI; dl.add(l)
    ops.add(dl, V(x + 0.2, HC, z), BACK, t, { dist: 2, dur: 0.4 })
    ops.add(HW.pianoKnuckle(HL), V(x, HC, z - 0.12), UP, t, { kind: 'show', dur: 0.2 })
    ;[...HB, ...HS].forEach((y, j) => {
      ops.add(HW.screw(0.6), V(x - 0.1 - 1.3 * 0.55, y, z - 0.08), BACK, t + 0.4 + j * 0.05, { dist: 1, dur: 0.3, spin: 2 })
      ops.add(HW.screw(0.6), V(x + 0.2 + 1.6 * 0.55, y, z - 0.08), BACK, t + 0.5 + j * 0.05, { dist: 1, dur: 0.3, spin: 2 })
    })
  })
  // latch screwed into pilot holes on the inside face; keeper bolted through the next pilaster (barrels show in
  // front); coat hook inside; pull outside, bolted through (barrels inside)
  const lx = d0.x + d0.w - 2.6, ly = spec.latch.y, tl = S[10] + 19.2
  ops.add(HW.slideLatch(), V(lx, ly, dz0), BACK, tl, { dist: 3, dur: 0.5, parent: door0, down: DOWN })
  ;[-0.9, 0.9].forEach((dx, j) => ops.add(HW.screw(0.5), V(lx + dx - 0.4, ly, dz0 - 0.36), BACK, tl + 0.8 + j * 0.5, { dist: 1, dur: 0.4, spin: 2, parent: door0 }))
  const kx = spec.pilasters[1].x + 0.55, tk = S[10] + 21.6
  ops.add(HW.keeper(), V(kx, ly, -T), BACK, tk, { dist: 3, dur: 0.5 })
  ;[0.6, -0.6].forEach((dy, j) => {
    ops.add(HW.screw(0.6), V(kx, ly + dy, -T - 0.3), BACK, tk + 0.7 + j * 0.4, { dist: 1, dur: 0.4, spin: 2 })
    ops.add(HW.throughBolt(0.7), V(kx, ly + dy, 0), FRONT, tk + 0.9 + j * 0.4, { dist: 1, dur: 0.35 })
  })
  ops.add(HW.coatHook(), V(d0.x + d0.w / 2, 64, dz0), BACK, S[10] + 24.8, { dist: 3, dur: 0.6, parent: door0 })
  const pl = spec.pull, px0 = d0.x + d0.w - pl.fromEdge + pl.w / 2, tp = S[10] + 27.4
  ops.add(HW.pull(), V(px0, pl.top - pl.h / 2, dz1), FRONT, tp, { dist: 3, dur: 0.6, parent: door0 })
  ;[pl.top - 0.6, pl.top - pl.h + 0.6].forEach((y) => ops.add(HW.throughBolt(0.7), V(px0, y, dz0), BACK, tp + 0.3, { dist: 1, dur: 0.35, parent: door0 }))
}
// an angle bracket mirrored so its outward leg points along world `side` once placed with normal n
function sidedAngle(a, b, h, n, side) {
  const g = new THREE.Group(), inner = HW.angle(a, b, h); g.add(inner)
  HW.orient(g, n); const xw = V(1, 0, 0).applyQuaternion(g.quaternion)
  if (xw.dot(side) < 0) inner.scale.x = -1
  return inner.parent
}

let lastPose = ''
function pilDy(idx, t) { const [s, st] = IN.pilaster; return (1 - ease((t - s - idx * st) / 1.6)) * DROP }
function pose(t) {
  let moving = false
  for (const o of tagged) {
    const { part, idx } = o.userData, ms = mats(o)
    if (part === 'hidden') { o.visible = false; continue }
    let k = 1, dx = 0, dy = 0
    if (IN[part]) { const [s, st] = IN[part]; k = clamp((t - s - idx * st) / 0.75); dy = (1 - easeOut(k)) * 22 }
    if (part === 'door') { const s = idx === 0 ? DOOR0_IN : S[10] + 16 + (idx - 1) * 0.5; k = clamp((t - s) / 0.75); dy = (1 - easeOut(k)) * 10 }
    if (part === 'pilaster') { dy = pilDy(idx, t); k = clamp((t - S[6] - 4.6 - idx * 0.15) / 0.6) }
    if (part === 'rail') { const r = ease((t - IN.rail[0]) / 1.8); dx = -(1 - r) * (RUN + 260); k = t < IN.rail[0] ? 0 : 1; dy = 0 }
    if (part === 'contact') { ms[0].opacity = 0.7 * clamp((t - SHOE_IN(idx) - 0.4) / 0.4); o.visible = ms[0].opacity > 0.01; continue }
    if (part === 'ceiling' || part === 'downlight') {
      const c = clamp((104 - camera.position.y) / 8)
      if (part === 'ceiling') { ms[0].opacity = c; ms[0].depthWrite = c > 0.99; o.visible = c > 0.01 } else o.visible = c > 0.5
      continue
    }
    const op = clamp(k * 1.4)
    o.visible = op > 0.01
    o.position.set(o.userData.p0.x + dx, o.userData.p0.y + dy, o.userData.p0.z)
    if (dx || (dy && o.visible)) moving = true
    const g = GLOW[part]
    const gi = g ? win(t, g[0], g[1], 0.5, 0.6) * 0.85 : 0
    for (const m of new Set(ms)) {
      m.opacity = op
      if (!m.emissive) continue
      const u = (m.userData.base ??= { e: m.emissive.clone(), c: m.color.clone() })
      m.emissive.copy(u.e).lerp(ORANGE_E, Math.min(1, gi * 1.2)); m.color.copy(u.c).lerp(ORANGE, Math.min(1, gi * 1.3)); m.emissiveIntensity = 1
    }
  }
  spec.pilasters.forEach((_, i) => { pg[i].position.y = pilDy(i, t) })
  // the accessible door swings out, then closes on its own
  const a = ease((t - SWING[0]) / 1.8) * (1 - ease((t - SWING[1]) / 2.0))
  if (door0.rotation.y !== -a * 0.95) moving = true
  door0.rotation.y = -a * 0.95
  // the stack of parts in step 1, gone once the layout starts
  const so = 1 - clamp((t - S[2] - 0.6) / 0.6)
  stack.visible = so > 0.01; stack.traverse((m) => { if (m.isMesh) m.material.opacity = so })
  // chalk lines draw on during step 2 and fade once the stalls are complete
  const mo = 1 - clamp((t - S[11]) / 1.5)
  for (const s of marks) {
    const { x0, x1, z0, z1, along, order } = s.userData
    const r = ease((t - S[2] - 0.6 - order) / 1.6)
    const X1 = along === 'x' ? x0 + (x1 - x0) * r : x1, Z1 = along === 'z' ? z0 + (z1 - z0) * r : z1
    s.visible = r > 0.001 && mo > 0.01; s.material.opacity = mo
    s.scale.set(Math.max(0.01, Math.abs(X1 - x0)), Math.max(0.01, Math.abs(Z1 - z0)), 1)
    s.position.set((x0 + X1) / 2, 0.06, (z0 + Z1) / 2)
  }
  // panel lines carried up the wall: they grow upwards, and fade once the panels are in
  const wm = 1 - clamp((t - S[5] - 8) / 1.5)
  for (const s of wallMarks) {
    const { px, order } = s.userData, r = ease((t - S[2] - 0.6 - order) / 1.4), hgt = 74 * r
    s.visible = r > 0.001 && wm > 0.01; s.material.opacity = wm
    s.scale.set(0.5, Math.max(0.01, hgt), 1); s.position.set(px, hgt / 2, -spec.depth + 0.06)
  }
  // blocks go in just before the panels and come out once everything is bolted
  supports.forEach((b, i) => {
    const v = clamp((t - IN.panel[0] + 1 - Math.floor(i / 2) * 0.5) / 0.5) * (1 - clamp((t - S[7] - 29.6) / 0.8))
    b.traverse((m) => { if (m.isMesh) m.material.opacity = v }); b.visible = v > 0.01
  })
  // wall backing in step 1 and while the wall brackets go up; the headrail's wall end in step 8
  const bk = win(t, S[1] + 2.5, S[2], 1, 1) + win(t, S[3] + 4.8, S[3] + 21.5, 0.6, 1)
  const bk2 = win(t, S[8] + 14.2, S[8] + 21.4, 0.6, 1)
  backing.forEach((o, i) => {
    const v = (i >= backing.length - 2 ? bk2 : bk) * (0.8 + 0.2 * Math.sin(t * 3))
    o.material.opacity = (o.isLineSegments ? 1 : 0.3) * v; o.visible = v > 0.01
  })
  if (ops.update(t)) moving = true
  const key = tagged.map((o) => (o.visible ? o.position.y.toFixed(2) + o.position.x.toFixed(1) : 'h')).join() + supports.map((b) => b.visible).join() + stack.visible
  if (moving || key !== lastPose) renderer.shadowMap.needsUpdate = true
  lastPose = key
}
function aim(t) {
  const [, p, tg, fov] = spline(CAM, t)
  camera.position.set(...p); camera.fov = fov; camera.aspect = P.width / P.height
  camera.updateProjectionMatrix(); camera.lookAt(...tg)
}
function project(v) {
  const p = new THREE.Vector3(...v).project(camera)
  return [((p.x + 1) / 2) * P.width, ((1 - p.y) / 2) * P.height]
}

// ---------- overlay ----------
const $ = (s) => document.querySelector(s)
const ov = $('#ov'), cap = $('#cap span'), stepEl = $('#step'), hookEl = $('#hook'), endEl = $('#end'), kitEl = $('#kit'), flash = $('#flash')
$('#dots').innerHTML = STEPS.map(() => '<i></i>').join('')
const dots = [...document.querySelectorAll('#dots i')]
const pil = (i) => spec.pilasters[i]
const LABELS = [
  [S[1] + 3, S[1] + 8.2, () => [spec.panels[1], 50, -spec.depth], 'Solid backing in the wall', 80, -140],
  [S[1] + 17, S[1] + 21.8, () => [STACK[0] + 4, 2.5 + 4 * T, STACK[1] + 4], 'Lying flat, out of the sun', 80, -130],
  [S[2] + 8.5, S[3] - 0.2, () => [spec.panels[1], 60, -spec.depth], 'Panel line carried up the wall', 70, -110],
  [S[3] + 6.6, S[3] + 9.2, () => [PX - HOLE, 67, -spec.depth], 'Wall plug in the backing', 90, -150],
  [S[3] + 10.2, S[3] + 13.6, () => [PX + HOLE + 0.3, 68.5, -spec.depth + 0.2], 'Full-height bracket', 120, -140],
  [S[3] + 15, S[3] + 18.4, () => [PX + HOLE + 0.4, 30, -spec.depth + 0.3], 'Runs the full height of the panel', 90, 90],
  [S[4] + 6.2, S[4] + 9.4, () => [shoeTabs(pil(2))[0], 0.1, -T / 2], 'Floor plug', -70, -120],
  [S[4] + 11.2, S[4] + 13.6, () => [shoeTabs(pil(2))[1], 0.2, -T / 2], 'Screwed down through its base', 60, -130],
  [S[5] + 5.2, S[5] + 8.6, () => [PX + T / 2, spec.panel.y0 + 0.2, -16], 'Metal strip on the bottom edge', 60, -150],
  [S[5] + 17.6, S[5] + 22.4, () => [PX, 69.6, -spec.depth + 0.4], 'Gap for movement', 90, -120],
  [S[6] + 5.4, S[6] + 7.4, () => [P2, spec.pil.y0 + DROP - 0.5, -T / 2], 'Leveling bolt in the foot', 80, -90],
  [S[6] + 12.2, S[6] + 16.4, () => [PX + HOLE, 67 + DROP, -T - 0.12], 'Pilot hole, stops short of the face', -80, -150],
  [S[6] + 19.8, S[6] + 23.4, () => [pil(2).x + pil(2).w * 0.3, 3, SHOE_O], 'Standing in its shoe', 70, -110],
  [S[7] + 1, S[7] + 4.3, () => [pil(3).x + pil(3).w / 2, spec.pil.y1, 0], 'Tops level with each other', 60, 110],
  [S[7] + 4.8, S[7] + 7.8, () => [pil(2).x + pil(2).w, 44, 0], 'Plumb both ways', 80, -100],
  [S[7] + 8.4, S[7] + 11.3, () => [(pil(1).x + pil(1).w + pil(2).x) / 2, 76, 0], 'Door opening to the drawings', 40, -100],
  [S[7] + 16.6, S[7] + 19.3, () => [PX - EAR, 64, -T - 1.1], 'Drilled through, bracket as the guide', -60, -140],
  [S[7] + 20.2, S[7] + 21.8, () => [PX - EAR - 0.1, 64, -T - 1.1], 'Barrel', -60, -140],
  [S[7] + 23.4, S[7] + 25.2, () => [PX + EAR + 0.1, 64, -T - 1.1], 'Screw from the other side', 60, -140],
  [S[8] + 8.6, S[8] + 10, () => [P2, spec.rail - 0.4, 0.5], 'Pilot hole through the rail', 70, -110],
  [S[8] + 10.6, S[8] + 13.6, () => [P2, spec.rail - 0.4, 0.5], 'Screwed to every pilaster', 60, -110],
  [S[8] + 19.4, S[9] - 0.3, () => [RUN - 0.3, spec.rail, 1.5], 'and to the wall', -300, -110],
  [S[9] + 4, S[10] - 0.6, () => [pil(2).x + 3, 2, SHOE_O], 'Shoe screwed to the pilaster', 70, -120],
  [S[10] + 6.2, S[10] + 8.6, () => [spec.doors[0].x - 0.7, HB[0] - 1.4, 0.2], 'Continuous hinge', 80, -100],
  [S[10] + 8.8, S[10] + 11.2, () => [spec.doors[0].x - 0.7, HS[0], 0.2], 'Screw in a pilot hole', 80, 100],
  [S[10] + 15.2, S[10] + 18.4, () => [spec.doors[0].x + 1.3, HS[0] - 2, 0.2], 'Other leaf on the door', 90, 110],
  [S[10] + 19.8, S[10] + 21.4, () => [spec.doors[0].x + spec.doors[0].w - 2.6, spec.latch.y, -1.1], 'Latch', -60, -120],
  [S[10] + 22.2, S[10] + 23.6, () => [spec.pilasters[1].x + 0.55, spec.latch.y, -T - 0.5], 'Keeper', 70, -120],
  [S[10] + 25.4, S[10] + 26.6, () => [spec.doors[0].x + spec.doors[0].w / 2, 65, -1.4], 'Coat hook', 70, -100],
  [S[10] + 28, S[10] + 29.8, () => [spec.doors[0].x + spec.doors[0].w - spec.pull.fromEdge + spec.pull.w / 2, spec.pull.top - 1, 1.4], 'Pull', 70, -100],
  [S[10] + 30.2, S[10] + 33.8, () => [spec.doors[0].x, 52, 0.4], 'The hinge closes the door', 70, -80],
  [S[10] + 35.8, S[11] - 0.3, () => [pil(2).x - 0.15, 46, 0.3], 'Even gaps', 70, -110],
  [S[11] + 2.4, S[11] + 6, () => [spec.doors[0].x + spec.doors[0].w - spec.latch.fromEdge, spec.latch.y, 0.6], 'Opens from outside in an emergency', 60, -110],
]
function pings(t) {
  return PINGS.map(([a, p]) => {
    const u = (t - a) / 2.2
    if (u < 0 || u > 1) return ''
    const [x, y] = project(p), r = 16 + 46 * easeOut(u * 1.6), o = clamp(1 - u * 1.6), h = clamp(u * 8) * clamp((1 - u) * 4)
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fe7802" stroke-width="4" opacity="${o}"/><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#fe7802" stroke-width="5" opacity="${h}"/>`
  }).join('')
}
function label(slot, [a, b, at, text, dx, dy], t) {
  const el = document.getElementById('l' + slot)
  const r = win(t, a, b)
  const [x, y] = project(at())
  el.textContent = text; el.style.opacity = r
  const w = el.offsetWidth, h = el.offsetHeight, bx = x + dx
  // keep the box inside the frame (clear of the logo row at the top and the caption at the bottom)
  const by = Math.max(110 + h / 2, Math.min(P.height - 170 - h / 2, y + dy))
  const left = Math.max(30, Math.min(P.width - w - 30, bx - (dx < 0 ? w : 0)))
  el.style.left = left + 'px'; el.style.top = by - h / 2 + 'px'
  const ex = Math.max(left, Math.min(left + w, x)), ey = by + (y > by ? h / 2 : -h / 2)
  return `<g opacity="${r}"><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#fe7802" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${18 * r}" fill="none" stroke="#fe7802" stroke-width="5"/></g>`
}
const dashed = (p0, p1, r, d = 1) => {
  const [x0, y0] = project(p0), [x1, y1] = project(p1)
  return `<line x1="${x0}" y1="${y0}" x2="${x0 + (x1 - x0) * d}" y2="${y0 + (y1 - y0) * d}" stroke="#fe7802" stroke-width="5" stroke-dasharray="18 12" opacity="${r}"/>`
}
function guides(t) {
  let s = ''
  const y1 = spec.pil.y1 + 0.4, pn = pil(spec.pilasters.length - 1)
  let r = win(t, S[7] + 0.6, S[7] + 4.4, 0.6, 0.4)
  if (r > 0) s += dashed([pil(0).x, y1, 0], [pn.x + pn.w, y1, 0], r, ease((t - S[7] - 0.6) / 1.4))
  r = win(t, S[7] + 4.4, S[7] + 8, 0.5, 0.4)
  if (r > 0) s += dashed([pil(2).x + pil(2).w + 0.2, y1, 0.2], [pil(2).x + pil(2).w + 0.2, 0.5, 0.2], r, ease((t - S[7] - 4.4) / 1.2))
  r = win(t, S[7] + 8, S[7] + 11.4, 0.5, 0.3)
  if (r > 0) {
    const a = project([pil(1).x + pil(1).w, 76, 0.3]), b = project([pil(2).x, 76, 0.3])
    s += `<g opacity="${r}" stroke="#fe7802" stroke-width="5" fill="#fe7802"><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>` +
      `<line x1="${a[0]}" y1="${a[1] - 22}" x2="${a[0]}" y2="${a[1] + 22}"/><line x1="${b[0]}" y1="${b[1] - 22}" x2="${b[0]}" y2="${b[1] + 22}"/></g>`
  }
  return s
}

window.frameAt = function (t) {
  const kc = kits.update(t)
  if (kc) {
    renderPass.scene = kits.scene; renderPass.camera = kits.camera; ao.enabled = false
    composer.render()
    renderPass.scene = scene; renderPass.camera = camera; ao.enabled = true
  } else { aim(t); pose(t); composer.render() }
  // kit card overlay: title and part names; a short white dip hides the cut in and out
  if (kc) {
    kitEl.style.opacity = 1
    kitEl.querySelector('h2').textContent = kc.title
    kitEl.querySelector('.names').innerHTML = kits.labels(kc, P.width, P.height).map((l, i) =>
      `<b style="left:${l.x}px;top:${l.y}px;opacity:${easeOut((t - kc.t0 - 0.4 - i * 0.12) / 0.5)}">${l.name}</b>`).join('')
  } else kitEl.style.opacity = 0
  const fd = Math.max(...kits.cards.map((c) => Math.max(1 - Math.abs(t - c.t0 + 0.05) / 0.35, 1 - Math.abs(t - c.t1 - 0.05) / 0.35, 0)))
  flash.style.opacity = fd
  const active = kc ? [] : LABELS.filter(([a, b]) => t > a && t < b).slice(0, 3)
  ov.innerHTML = kc ? '' : active.map((l, i) => label(i, l, t)).join('') + guides(t) + pings(t)
  for (let i = active.length; i < 3; i++) document.getElementById('l' + i).style.opacity = 0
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
