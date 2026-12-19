// Installation video, powder coated steel partitions in an alcove, overhead braced (about 4:44): the detailed overhead
// braced build (install-obd.js, install-phd.js) redone for steel and for an alcove. What changes
// (research/install-guides/steel-alcove-check.md):
//   steel   hollow shells (two face sheets over a honeycomb core, formed edges with a seam), reinforced inside where
//           hardware fixes; two-ear brackets for panels, one-ear brackets for a pilaster at a wall, U-brackets on the
//           pilasters; sheet-metal screws into pilot holes drilled through one face only; a shoe clip under each floor
//           L-bracket that the shoe snaps onto; wrap-around hinges, through-bolted to the pilaster; touch-up paint.
//   alcove  walls on three sides. The front runs from a wall pilaster (fixed to the left side wall), past the doors, to
//           an alcove pilaster joined in line to a front panel that is fixed to the right side wall. The wall pilaster
//           goes up first and the door openings are set from it; the headrail is cut to fit wall to wall and fixed to a
//           bracket on each side wall, with no end cap or return.
// Hardware and tools stay generic (hardware.js). render.mjs calls window.frameAt(t) for every frame. Units are inches.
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
const UP = V(0, 1, 0), DOWN = V(0, -1, 0), FRONT = V(0, 0, 1), BACK = V(0, 0, -1), LEFT = V(-1, 0, 0), RIGHT = V(1, 0, 0)
// steel for the model: panels and doors 1", pilasters 1-1/4" (the spec's own thicknesses); a satin powder coat
const PT = 1, T = 1.25
const FACE = '#64788c', SEAM = '#34404b', CORE = '#c9a46c'
// the alcove: its side walls return this far in front of the pilaster faces
const RET = 20
// the right end of the front: an alcove pilaster this wide, then an in-line front panel to the right wall
const AP_W = 5, FP_LEN = 30, FP_GAP = 0.5, FP_WALL = 1 // the panel is wide enough not to read as a door
const RUN = 156.5 + AP_W + FP_GAP + FP_LEN + FP_WALL, MID = RUN / 2
const FP = { x0: 156.5 + AP_W + FP_GAP, x1: RUN - FP_WALL, y0: 12, y1: 70 }

// ---------- timeline ----------
// [start, title, caption lines [t, text] relative to the step]
const STEPS = [
  [6, 'Check the alcove and the parts', [[0.3, 'First, check the alcove against the approved drawings.'], [4.2, 'Measure wall to wall near the top, the middle and the floor.'], [8.2, 'Brackets need solid backing in the back wall and both side walls.'], [11.8, 'Panels, pilasters and doors are steel shells over a honeycomb core.'], [15.2, 'Inside, steel plates reinforce the spots where hardware fixes.'], [18.6, 'Steel dents and scratches: keep parts wrapped and flat until they go up.']]],
  [28, 'Lay out the stalls', [[0.3, 'Mark the pilaster line from wall to wall,'], [4, 'each panel line back to the wall,'], [7.5, 'and carry the lines up the back wall and both side walls.']]],
  [40, 'Fix the wall brackets', [[0.3, 'Wall bracket kit: two-ear and one-ear brackets, screws and wall plugs.'], [5.2, 'Drill into the backing and push in a wall plug.'], [9.5, 'Screw a two-ear bracket to the back wall on each panel line.'], [13.4, 'The panel slides in between its ears.'], [16.8, 'Repeat at each bracket height on every panel line.'], [21.2, 'On the side walls, one-ear brackets hold the wall pilaster and the front panel.']]],
  [70, 'Set the floor fixings', [[0.3, 'Floor fixings: shoe clips, L-brackets, screws and floor plugs.'], [4.6, 'Drill and plug the floor on the pilaster line.'], [8.4, 'A shoe clip goes down first, then the L-bracket.'], [11.6, 'Screw them down loosely, so the pilaster can still be moved.'], [14.6, 'A narrow pilaster takes one bracket. At a wall, it goes on the side away from the wall.']]],
  [88, 'Set the panels in place', [[0.3, 'Rest each panel on blocks at the height on the drawings.'], [4.4, 'Carry steel parts flat and set them down gently: the faces dent.'], [8, 'Each panel slides into its wall brackets, unfastened for now. So does the front panel.']]],
  [100, 'Prepare the pilasters', [[0.3, 'Pilaster kit: U-brackets, sheet-metal screws, a leveling bolt and the shoe.'], [5.2, 'Screw the U-brackets to the back through pilot holes,'], [8.8, 'drilled through the back face only, never through both faces.'], [13.4, 'Thread the leveling bolt into the reinforced foot.'], [17.2, 'Slide the shoe on and tape it up out of the way.'], [20.6, 'The wall pilaster has no U-brackets. It fixes to the side wall.']]],
  [124, 'Stand the wall pilaster first', [[0.3, 'In an alcove, the pilaster at the wall goes up first.'], [4.2, 'Stand it on its L-bracket and level it with its leveling bolt.'], [8.4, 'Plumb it, with the gap to the wall shown on the drawings,'], [12.4, 'then drill pilot holes and screw it to the one-ear brackets.'], [16.6, 'Screw it to its L-bracket.']]],
  [144, 'Stand and fix the pilasters', [[0.3, 'Stand the other pilasters on their L-brackets, each panel between its brackets.'], [5, 'Level the tops with the leveling bolts, and plumb each pilaster both ways.'], [9.5, 'Set the door openings from the wall pilaster. The last one has to come out right at the far wall.'], [15, 'Drill through each bracket hole into one face of the panel,'], [19, 'and drive a sheet-metal screw from each side.'], [22.8, 'Alcove clips join the end pilaster to the front panel, in line.'], [30.4, 'Screw the pilasters to their L-brackets, tighten them,'], [33, 'fix each panel to its wall brackets, then take the blocks out.']]],
  [180, 'Fit the headrail wall to wall', [[0.3, 'Headrail kit: the headrail, two wall brackets, screws and wall plugs.'], [4.8, 'Cut the headrail to fit between the side walls.'], [8.6, 'Screw a headrail bracket to each side wall,'], [13.4, 'lower the rail over the pilaster tops,'], [16.4, 'and screw it into the back of every pilaster'], [20.4, 'and to the brackets on both walls.'], [23.2, 'The walls close both ends, so there is no end cap or return.']]],
  [206, 'Lower the shoes', [[0.3, 'Lower each shoe until it snaps over its clip,'], [4.4, 'and check that it sits flat on the floor.']]],
  [214, 'Hang the doors', [[0.3, 'Door hardware: wrap-around hinges, latch, keeper, pull, coat hook and through-bolts.'], [5.5, 'Bolt the hinge halves through the pilaster, where it is reinforced,'], [10.5, 'hang the door,'], [12.5, 'and screw the wrap-around halves around its edge.'], [19.5, 'Screw the latch on through pilot holes, and bolt the keeper through the pilaster.'], [24.5, 'Then the coat hook,'], [27, 'and the pull on the outside.'], [31, 'The accessible stall\'s door closes on its own.'], [36, 'Adjust each door until the gaps are even.']]],
  [258, 'Touch up, check and clean', [[0.3, 'Test every latch, including from outside.'], [4.4, 'Touch up small scratches with the matching paint, where your specs allow it.'], [8.8, 'A thin coat, then let it dry.'], [11.2, 'Clean with mild soap and water. No scouring pads or harsh cleaners.']]],
]
const END0 = 274, DURATION = 284
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how powder coated steel partitions go together in an alcove.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Always follow the manufacturer\'s instructions for your order.'],
]
// kit cards: [start, end, title, items]
const KITS = [
  [S[1] + 11.6, S[1] + 18.4, 'Powder coated steel', [['Panel', () => steelSample(PT, 'closed'), 6, -0.06], ['Inside: honeycomb core', () => steelSample(PT, 'open'), 6, -0.06], ['Pilaster, reinforced inside', () => steelSample(T, 'plate'), 6, -0.06]]],
  [S[3] + 0.4, S[3] + 4.8, 'Wall bracket kit', [['Two-ear bracket', () => HW.channel(PT, 1.5, 2.4)], ['One-ear bracket', () => HW.angle(1.5, 1.5, 2.4)], ['Screws', () => HW.screw(1.1)], ['Wall plugs', () => HW.plug()]]],
  [S[4] + 0.4, S[4] + 4.2, 'Floor fixings', [['Shoe clip', () => HW.shoeClipSprung(), 3.6], ['L-bracket', () => HW.angle(1.1, 2.2, 2)], ['Screws', () => HW.screw(1.1)], ['Floor plugs', () => HW.plug()]]],
  [S[6] + 0.4, S[6] + 4.6, 'Pilaster kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['Sheet-metal screws', () => HW.screw(0.6)], ['Leveling bolt', () => HW.levelBolt(), 4.6], ['Shoe', () => HW.shoe()]]],
  [S[8] + 22.6, S[8] + 25.4, 'Alcove clips', [['Alcove clip', () => alcoveClip(), 3.6], ['Sheet-metal screws', () => HW.screw(0.6), 3.6]]],
  [S[9] + 0.4, S[9] + 4.4, 'Headrail kit', [['Headrail', () => railPiece()], ['Wall brackets', () => railWallBracket()], ['Screws', () => HW.screw(0.6)], ['Wall plugs', () => HW.plug()]]],
  [S[11] + 0.4, S[11] + 5.2, 'Door hardware', [['Wrap-around hinge', () => hingeSet()], ['Latch', () => HW.slideLatch()], ['Keeper', () => HW.keeper()], ['Pull', () => HW.pull()], ['Coat hook', () => HW.coatHook()], ['Barrel nuts', () => HW.barrelNut(), 3.6]]],
]

// ---------- camera ----------
const P2 = 90.5 // centre of the third pilaster, the one most close-ups use
const PX = 95.75 // the panel line the bracket close-ups use
const D = 61.25
const DROP = 12 // pilasters are prepared this far up, then lowered onto the floor brackets
const CAM = [
  [0, [MID + 30, 80, 340], [MID, 40, -20], 40],
  // step 1: the alcove, wall to wall, the backing
  [6, [MID + 10, 86, 300], [MID, 24, -24], 40],
  [10, [MID, 66, 250], [MID, 46, -10], 40],
  [14, [MID - 10, 74, 190], [MID - 6, 40, -34], 40],
  [17.4, [MID - 12, 72, 180], [MID - 6, 40, -34], 40],
  [24.6, [MID + 20, 90, 240], [MID, 20, -24], 40],
  // step 2
  [28.5, [MID + 10, 86, 262], [MID, 0, -24], 40],
  [34, [MID + 6, 84, 210], [MID, 20, -40], 40],
  [39.5, [MID + 2, 80, 196], [MID, 30, -40], 40],
  // step 3: a two-ear bracket in close-up, a one-ear bracket on the left wall, then the walls from the front
  [45, [PX + 7, 67.5, -D + 10], [PX, 64, -61], 40],
  [53, [PX + 5, 66.5, -D + 8.5], [PX, 64, -61], 40],
  [56.6, [PX + 30, 44, 32], [PX + 24, 41, -61], 52],
  [60.8, [MID - 40, 44, 32], [MID - 46, 41, -61], 52],
  [62.2, [15, 68, -9], [0.3, 64, -2.2], 40],
  [67.2, [13, 67, -8], [0.3, 64, -2.2], 40],
  [68, [RUN - 72, 42, -10], [RUN, 41, -4], 52],
  [70.2, [RUN - 70, 42, -10], [RUN, 41, -4], 52],
  // step 4: clips and L-brackets at the third pilaster, then the wall pilaster's single bracket
  [74.6, [P2 + 10, 11, 15], [P2 + 1, 0.6, -1.6], 40],
  [82.4, [P2 + 8.5, 10, 13], [P2 + 1, 0.6, -1.6], 40],
  [83, [150, 22, 46], [150, 0, -1.5], 40],
  [87.8, [24, 20, 42], [12, 0.5, -1.5], 40],
  // step 5: panels drop in
  [91, [RUN + 20, 150, 120], [MID - 6, 20, -36], 40],
  [99.5, [RUN + 8, 146, 110], [MID - 6, 20, -36], 40],
  // step 6: the raised pilaster's bracket from inside stall 2, out through the door opening to its foot, then wide
  [105, [PX - 15, 80, -16], [PX - 0.5, 75.5, -1.5], 40],
  [111.6, [PX - 12, 79, -13], [PX - 0.5, 75.5, -1.5], 40],
  [112.6, [72, 62, 10], [P2, 40, -1], 40],
  [113.8, [P2 + 16, 21, 30], [P2, 14, -0.4], 40],
  [119.4, [P2 + 13, 19, 25], [P2, 15, -0.4], 40],
  [120.6, [MID + 30, 64, 300], [MID, 40, -14], 40],
  [123.6, [MID + 22, 64, 286], [MID, 40, -14], 40],
  // step 7: both ends, the wall pilaster from the front, its one-ear brackets from inside stall 1, its L-bracket
  [125.2, [MID + 10, 70, 270], [MID, 40, -10], 40],
  [129.4, [46, 62, 110], [4, 42, -6], 40],
  [135, [40, 60, 100], [4, 44, -6], 40],
  [136.4, [15, 69, -11], [0.9, 64, -1.6], 40],
  [140, [14, 68, -10], [0.9, 64, -1.6], 40],
  [140.8, [13, 10, -12], [2.5, 1.5, -1.6], 40],
  [143.4, [12, 9.5, -11], [2.5, 1.5, -1.6], 40],
  // step 8: level, plumb, openings; screws through the bracket into the panel from both sides; the alcove clips; the
  // floor bracket from behind; wide
  [145, [RUN * 0.66, 50, 178], [RUN * 0.6, 60, -4], 40],
  [148.6, [RUN * 0.6, 52, 184], [RUN * 0.55, 76, -4], 40],
  [153, [MID + 6, 58, 214], [MID, 50, -4], 40],
  [158, [MID + 2, 58, 208], [MID, 50, -4], 40],
  [159.4, [PX - 12, 68, -14], [PX - 0.4, 64, -1.85], 40],
  [162.6, [PX - 10, 67, -12], [PX - 0.4, 64, -1.85], 40],
  [163.4, [PX, 80, -12], [PX, 64, -1.85], 40],
  [164.2, [PX + 10, 67, -12], [PX + 0.4, 64, -1.85], 40],
  [165.4, [PX + 9, 66.5, -11], [PX + 0.4, 64, -1.85], 40],
  [167.4, [128, 80, -12], [150, 66, -6], 40],
  [169.6, [150, 70, -14], [FP.x0 - 0.25, 63, -1.3], 40],
  [173.4, [151, 69, -13], [FP.x0 - 0.25, 63, -1.3], 40],
  [174.2, [128, 78, -12], [108, 10, -4], 40],
  [175, [105, 8, -5.5], [95.1, 1.5, -1.6], 40],
  [177.6, [104, 7.5, -5], [95.1, 1.5, -1.6], 40],
  [178.3, [MID + 30, 92, 100], [MID - 6, 34, -40], 44],
  [180.2, [MID + 22, 88, 96], [MID - 10, 34, -40], 44],
  // step 9: wall to wall, a bracket on the right wall, the rail lowered, a screw into the back of a pilaster, the wall end
  [184.6, [MID, 82, 220], [MID, 76, -6], 40],
  [188, [MID, 82, 214], [MID, 76, -6], 40],
  [189, [RUN - 16, 88, 24], [RUN - 1, 81, -0.6], 40],
  [192.6, [RUN - 14, 88, 22], [RUN - 1, 81, -0.6], 40],
  [193.6, [RUN * 0.36, 92, 160], [MID, 78, -10], 40],
  [196, [RUN * 0.4, 92, 156], [MID, 78, -10], 40],
  [197, [P2 - 12, 90, -16], [P2, 81, -1.4], 40],
  [200, [P2 - 10, 89, -14], [P2, 81, -1.4], 40],
  [201, [RUN - 16, 87, 24], [RUN - 0.8, 81.6, 0.4], 40],
  [205.6, [RUN - 13, 86, 21], [RUN - 0.8, 81.6, 0.4], 40],
  // step 10: shoes down, one over its clip
  [207, [RUN * 0.66, 48, 178], [RUN * 0.6, 22, -4], 40],
  [208.6, [P2 + 18, 14, 28], [P2 + 2, 3, 0], 40],
  [213.5, [P2 + 16, 13, 25], [P2 + 2, 3, 0], 40],
  // step 11: hinge halves on the wall pilaster, the door, its wrap-around halves; latch and keeper from inside; the pull;
  // the swing
  [219.6, [16, 66, 26], [2.8, 61, 0], 40],
  [223.6, [15, 64, 30], [3.6, 56, 0], 40],
  [225, [20, 62, 34], [5, 58, -0.5], 40],
  [230, [19, 61, 32], [5, 56, -0.5], 40],
  [232, [RUN * 0.3, 70, 120], [RUN * 0.2, 50, -2], 40],
  [233.2, [24, 93, 6], [32, 52, -12], 40],
  [234.4, [30, 47, -13], [37.5, 42, -1.2], 40],
  [236.2, [31, 47, -12], [37.5, 42, -1.2], 40],
  [237.6, [33, 46, -12], [39.5, 41, -1.3], 40],
  [238.8, [29, 61, -16], [21.5, 63, -1.2], 40],
  [240.4, [28, 61, -15], [21.5, 63, -1.2], 40],
  [241.3, [30, 93, 4], [32, 56, -6], 40],
  [242.5, [44, 50, 32], [31, 41, 0], 40],
  [244.6, [45, 51, 35], [31, 41, 0], 40],
  [245.5, [46, 62, 96], [16, 46, 6], 40],
  [249, [44, 62, 92], [16, 46, 6], 40],
  [252, [RUN * 0.34, 58, 160], [RUN * 0.22, 44, -2], 40],
  [257.5, [RUN * 0.4, 58, 170], [RUN * 0.26, 44, -2], 40],
  // step 12: the latch from outside, the scratch touched up, then the whole alcove
  [260.5, [62, 50, 76], [32, 40, 0], 40],
  [262.4, [60, 50, 72], [32, 40, 0], 40],
  [263.4, [63, 52, 20], [71.6, 46.8, -0.1], 40],
  [269, [64, 51.5, 19], [71.6, 46.8, -0.1], 40],
  [270.6, [MID + 30, 64, 310], [MID, 46, -14], 40],
  [274, [MID + 16, 62, 290], [MID, 48, -14], 40],
  [284, [MID - 8, 62, 262], [MID, 48, -14], 40],
]

// pilasters stand in this order: the wall pilaster first (step 7), the rest in step 8
const PIL_IN = [S[7] + 2, S[8] + 0.5, S[8] + 0.95, S[8] + 1.4, S[8] + 1.85]
// when each other scene part goes in: [start, stagger per idx]; how long it glows as "this step"
const IN = { panel: [S[5] + 2.5, 0.5], fpanel: [S[5] + 4.5, 0], shoe: [S[6] + 17.4, 0.3], rail: [S[9] + 13.4, 0], door: [S[11] + 10, 0.6], grab: [S[12] + 13, 0] }
const DOOR0_IN = S[11] + 10 // the accessible door; the others follow at S[11] + 16
const GLOW = { panel: [S[5] + 2.5, S[5] + 8], fpanel: [S[5] + 4.5, S[5] + 10], rail: [S[9] + 13.4, S[9] + 16.4], shoe: [S[10] + 0.5, S[11] - 0.3], door: [S[11] + 10, S[11] + 13] }
const SHOE_UP = 7, SHOE_DOWN = [S[10] + 1.5, 0.4]
const SWING = [S[11] + 31.5, S[11] + 34]
const SCRATCH = { x0: 69.8, x1: 73.4, y0: 46.2, y1: 47.4, fade: [S[12] + 7.2, S[12] + 8.6] }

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

// ---------- powder coated steel ----------
const faceMat = () => new THREE.MeshPhysicalMaterial({ color: FACE, roughness: 0.48, clearcoat: 0.22, clearcoatRoughness: 0.45, envMapIntensity: 0.9 })
const seamMat = () => new THREE.MeshStandardMaterial({ color: SEAM, roughness: 0.55, transparent: true })
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m }
// the formed edge of a steel shell: a seam line down the middle of each of the four edges (the parts' edges are rounded,
// so the shell reads as formed sheet, not a solid slab). thinAxis: 'x' for panels, 'z' for pilasters and doors.
function addSeams(o, sz, thinAxis) {
  const m = seamMat(), w = 0.09, e = 0.004
  const B = (a, b, c) => new THREE.BoxGeometry(a, b, c)
  if (thinAxis === 'z') {
    for (const s of [-1, 1]) {
      o.add(mesh(B(0.02, sz.y - 0.5, w), m, s * (sz.x / 2 + e), 0, 0))
      o.add(mesh(B(sz.x - 0.5, 0.02, w), m, 0, s * (sz.y / 2 + e), 0))
    }
  } else {
    for (const s of [-1, 1]) {
      o.add(mesh(B(w, sz.y - 0.5, 0.02), m, 0, 0, s * (sz.z / 2 + e)))
      o.add(mesh(B(w, 0.02, sz.z - 0.5), m, 0, s * (sz.y / 2 + e), 0))
    }
  }
  for (const c of o.children) c.castShadow = false
}
// a honeycomb core seen end on: hexagonal cells in kraft paper
let hexTex
function honeycomb() {
  if (hexTex) return hexTex
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#a88452'; g.fillRect(0, 0, 256, 256)
  g.strokeStyle = CORE; g.lineWidth = 5
  const r = 21, w = r * Math.sqrt(3)
  for (let row = -1; row < 9; row++) for (let col = -1; col < 8; col++) {
    const cx = col * w + (row % 2 ? w / 2 : 0), cy = row * r * 1.5
    g.beginPath()
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * Math.PI) / 3; g[k ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)) }
    g.closePath(); g.stroke()
  }
  hexTex = new THREE.CanvasTexture(c); hexTex.colorSpace = THREE.SRGBColorSpace; hexTex.wrapS = hexTex.wrapT = THREE.RepeatWrapping
  hexTex.repeat.set(2.2, 2.2)
  return hexTex
}
// a sample for the material card, 5" x 7", thickness t along z. 'closed': a finished sample with formed side edges and
// the core showing at the cut top; 'open': the front face sheet lifted away from the core; 'plate': cut open at the top
// with a reinforcing plate inside along one edge
function steelSample(t, kind) {
  const g = new THREE.Group(), s = 0.05, W = 5, H = 7
  const face = faceMat(), core = new THREE.MeshStandardMaterial({ map: honeycomb(), roughness: 0.9 }), edgeCore = new THREE.MeshStandardMaterial({ color: CORE, roughness: 0.9 })
  const B = (a, b, c) => new THREE.BoxGeometry(a, b, c)
  // core: hex cells on the two big faces, plain kraft on the edges
  g.add(mesh(B(W - 2 * s, H - 0.02, t - 2 * s), [edgeCore, edgeCore, edgeCore, edgeCore, core, core]))
  // back sheet and the formed side edges always; the front sheet depends on the kind
  g.add(mesh(B(W, H, s), face, 0, 0, -t / 2 + s / 2))
  for (const x of [-1, 1]) g.add(mesh(new RoundedBoxGeometry(s * 2, H, t, 2, s * 0.9), face, x * (W / 2 - s), 0, 0))
  if (kind === 'closed') g.add(mesh(B(W, H - 1.6, s), face, 0, -0.8, t / 2 - s / 2))
  if (kind === 'open') { const f = mesh(B(W, H, s), face, 0, 0, t / 2 + 1.6); f.rotation.y = -0.35; f.position.x = 1.2; g.add(f) }
  if (kind === 'plate') {
    g.add(mesh(B(W, H - 3.2, s), face, 0, -1.6, t / 2 - s / 2))
    g.add(mesh(B(1.4, 3.1, t - 2 * s - 0.02), HW.MAT.steel, -W / 2 + 0.85, 1.85, 0))
  }
  return g
}
// alcove clip: a small joggled strap across the back of the joint between the alcove pilaster and the in-line panel
// (the panel's back face sits a little in front of the pilaster's). Origin at the joint on the pilaster's back face, +y
// out of it; local +x runs towards the pilaster once placed with n = BACK.
function alcoveClip() {
  const g = new THREE.Group(), m = HW.MAT.chrome, k = 0.1, j = (T - PT) / 2
  g.add(mesh(new THREE.BoxGeometry(1.6, k, 1.6), m, 0.9, k / 2, 0))
  g.add(mesh(new THREE.BoxGeometry(1.6, k, 1.6), m, -0.9, k / 2 - j, 0))
  g.add(mesh(new THREE.BoxGeometry(0.22, k + j, 1.6), m, 0, k / 2 - j / 2, 0))
  return g
}
// a short length of headrail (the same profile as the scene's) for the kit card
function railPiece() {
  const w = 1.75, s = new THREE.Shape()
  s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, 1.65); s.lineTo(0.22, 1.9); s.lineTo(0.18, 2); s.lineTo(0, 2); s.closePath()
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 9, bevelEnabled: false }), new THREE.MeshPhysicalMaterial({ color: '#cfd2d4', metalness: 0.9, roughness: 0.4 }))
  m.castShadow = true
  return new THREE.Group().add(m)
}
// headrail wall bracket: a saddle on the side wall that the rail drops into (cheeks either side of the rail, a seat
// under it). Origin on the wall at the rail's middle height and centre line; +y out of the wall, local z = world down.
const RAIL_W = 1.75, RAIL_ZC = -T / 2 // the rail is centred on the pilaster
function railWallBracket() {
  // a plate on the wall (two screw holes) with a formed saddle standing out from it: a seat under the rail, cheeks
  // either side
  const m = HW.MAT.zinc, k = 0.12, half = RAIL_W / 2, x = half + k / 2
  const wall = new THREE.Mesh(HW.plate(-(RAIL_W + 2 * k + 0.6) / 2, (RAIL_W + 2 * k + 0.6) / 2, -0.95, 1.25, k, 0.18, [[-(half + 0.3 + k / 2), 0.15, 0.1], [half + 0.3 + k / 2, 0.15, 0.1]]), m)
  const sg = HW.formed([[-x, -0.35], [-x, 1 + k / 2], [x, 1 + k / 2], [x, -0.35]], { t: k, w: 1.6, r: 0.08 })
  sg.rotateX(Math.PI / 2); sg.translate(0, 0.8 + k, 0)
  const g = new THREE.Group(), u = new THREE.Mesh(sg, m)
  for (const o of [wall, u]) { o.castShadow = true; g.add(o) }
  return g
}
function hingeSet() { const g = new THREE.Group(), a = HW.hingeLeaf(1.4), b = HW.wrapLeaf(1, 1.8), k = HW.knuckle(); a.position.x = -1.65; b.rotation.z = -Math.PI / 2; b.position.set(0.4, 0, 0.5); k.rotation.x = Math.PI / 2; g.add(a, b, k); return g }
// an angle bracket mirrored so its outward leg points along world `side` once placed with normal n
function sidedAngle(a, b, h, n, side) {
  const g = new THREE.Group(), inner = HW.angle(a, b, h); g.add(inner)
  HW.orient(g, n); const xw = V(1, 0, 0).applyQuaternion(g.quaternion)
  if (xw.dot(side) < 0) inner.scale.x = -1
  return g
}
// a part slid in along `travel` while its own +y points along n: a holder whose +y is `travel`, the part turned inside it
function slideOn(obj, n, travel) {
  const h = new THREE.Group(); h.add(obj)
  HW.orient(h, travel)
  const q = HW.orient(new THREE.Object3D(), n).quaternion
  obj.quaternion.copy(h.quaternion.clone().invert().multiply(q))
  return h
}

// ---------- 3D ----------
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, ops, kits, fpanel, scratch
const tagged = [], marks = [], wallMarks = [], supports = [], backing = [], pg = []
const CANVAS = document.getElementById('gl')
function alcoveSpec(s0) {
  // the shared row, with its right end turned into an alcove pilaster and an in-line front panel to the right wall
  const s = structuredClone(s0)
  s.run = RUN
  s.pilasters[4] = { x: 156.5, w: AP_W }
  s.stalls[3] = [s.stalls[3][0], RUN]
  s.toilets[3] = 160 // the door is offset from the toilet in an alcove's end stall
  return s
}
function setup({ specs, width, height, gl = 1 }) {
  P = { width, height, gl }
  spec = alcoveSpec(specs[STYLE])
  spec.panel.t = PT; spec.pil.t = T; spec.door.t = PT
  renderer = new THREE.WebGLRenderer({ canvas: CANVAS, antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(width * gl, height * gl, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 3000)
  scene = buildScene({ spec, finish: 'cream', renderer, view: 'angle', ret: RET })
  const d0 = spec.doors[0], pl = spec.pull
  scene.traverse((o) => {
    if (!o.isMesh || !o.userData.part) return
    const b = new THREE.Box3().setFromObject(o), c = new THREE.Vector3(); b.getCenter(c)
    const sz = new THREE.Vector3(); b.getSize(sz)
    // the scene's flat panel brackets are replaced by the hardware below; so are the headrail's end plates
    if (o.userData.part === 'panel' && sz.x < 0.3) o.userData.part = 'hidden'
    if (o.userData.part === 'rail' && sz.x < 0.3) o.userData.part = 'hidden'
    // the accessible door's hinges and pull are replaced by parts that go on one at a time
    if (o.userData.part === 'door' && o.userData.idx === 0) {
      const h = b.max.y - b.min.y
      if (c.x < d0.x + 6 && h > 3 && h < 5) o.userData.part = 'hidden'
      if (c.x > d0.x + d0.w - pl.fromEdge - 1 && c.x < d0.x + d0.w - pl.fromEdge + pl.w + 1 && c.y > pl.top - pl.h - 1 && c.z > 0.2) o.userData.part = 'hidden'
    }
    // steel shells: powder coat on every face, formed (rounded) edges with a seam
    if (['panel', 'pilaster', 'door'].includes(o.userData.part) && o.material.color?.getHexString() === 'e6dcb6') {
      o.geometry = new RoundedBoxGeometry(sz.x, sz.y, sz.z, 3, Math.min(0.2, sz.x / 2, sz.z / 2) * 0.9)
      o.material = faceMat()
      addSeams(o, sz, sz.x < sz.z ? 'x' : 'z')
    } else o.material = o.material.clone()
    for (const m of mats(o)) m.transparent = true
    o.userData.p0 = o.position.clone(); tagged.push(o)
  })
  addFrontPanel()
  hingeDoor()
  addMarks(); addSupports(); addBacking(); addScratch()
  // each pilaster's own frame: what is fixed to it before it stands (leveling bolt, brackets) drops with it
  spec.pilasters.forEach(() => { const g = new THREE.Group(); scene.add(g); pg.push(g) })
  ops = new HW.Ops(scene)
  buildOps()
  kits = new HW.Kits(width, height); kits.setEnv(renderer, RoomEnvironment)
  for (const [a, b, title, items] of KITS) kits.card(a, b, title, items.map(([name, make, size, spin]) => ({ name, make, size, spin })))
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
// the in-line front panel: in the pilaster plane, from just past the alcove pilaster to just short of the right wall
function addFrontPanel() {
  const sz = V(FP.x1 - FP.x0, FP.y1 - FP.y0, PT)
  fpanel = mesh(new RoundedBoxGeometry(sz.x, sz.y, sz.z, 3, 0.18), faceMat(), (FP.x0 + FP.x1) / 2, (FP.y0 + FP.y1) / 2, -T / 2)
  addSeams(fpanel, sz, 'z')
  fpanel.material.transparent = true
  fpanel.userData = { part: 'fpanel', idx: 0, p0: fpanel.position.clone() }
  scene.add(fpanel); tagged.push(fpanel)
}
function hingeDoor() {
  const d = spec.doors[0], hx = d.x + spec.door.gap / 2, hz = 0.14
  door0 = new THREE.Group(); door0.position.set(hx, 0, hz); scene.add(door0)
  for (const o of tagged.filter((o) => o.userData.part === 'door' && o.userData.idx === 0)) {
    scene.remove(o); door0.add(o); o.position.sub(door0.position); o.userData.p0 = o.position.clone()
  }
}
// orange chalk lines: the pilaster line wall to wall, each panel line to the back wall, each pilaster's footprint; panel
// lines up the back wall and the pilaster line up both side walls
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
  const up = (px, side, order) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.renderOrder = 4
    if (side) s.rotation.y = side * Math.PI / 2
    s.userData = { px, side, order }; scene.add(s); wallMarks.push(s)
  }
  spec.panels.forEach((px, i) => up(px, 0, 7.6 + i * 0.4))
  up(0, 1, 8.8); up(spec.run, -1, 9.1)
}
function addSupports() {
  const { y0, front, backGap } = spec.panel
  const at = []
  for (const px of spec.panels) for (const z of [-front - 6, -spec.depth + backGap + 6]) at.push([px, z])
  // the front panel rests on one block in the middle
  at.push([(FP.x0 + FP.x1) / 2, -T / 2])
  for (const [x, z] of at) {
    const b = HW.block(3.5, y0); b.position.set(x, 0, z); b.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true } })
    scene.add(b); supports.push(b)
  }
}
function addBacking() {
  const fill = new THREE.MeshBasicMaterial({ color: '#fe7802', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide })
  const line = new THREE.LineBasicMaterial({ color: '#fe7802', transparent: true })
  const rect = (w, h, pos, rotY, group) => {
    const g = new THREE.PlaneGeometry(w, h), m = new THREE.Mesh(g, fill.clone()), l = new THREE.LineSegments(new THREE.EdgesGeometry(g), line.clone())
    for (const o of [m, l]) { o.position.set(...pos); o.rotation.y = rotY; o.renderOrder = 5; o.userData.group = group; scene.add(o); backing.push(o) }
  }
  for (const px of spec.panels) rect(10, 62, [px, 41, -spec.depth + 0.08], 0, 'wall')
  rect(8, 62, [0.08, 41, -T - 1], Math.PI / 2, 'wall')
  rect(8, 62, [spec.run - 0.08, 41, -T / 2], -Math.PI / 2, 'wall')
  rect(6, 10, [0.08, spec.rail - 1, RAIL_ZC], Math.PI / 2, 'rail')
  rect(6, 10, [spec.run - 0.08, spec.rail - 1, RAIL_ZC], -Math.PI / 2, 'rail')
}
// a small scratch on the second door's outside face, touched up in step 12
function addScratch() {
  const d = spec.doors[1], z = -T / 2 + PT / 2 + 0.03
  const geo = new THREE.PlaneGeometry(SCRATCH.x1 - SCRATCH.x0, 0.12)
  scratch = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#c9ccc9', transparent: true, polygonOffset: true, polygonOffsetFactor: -4 }))
  scratch.position.set((SCRATCH.x0 + SCRATCH.x1) / 2, (SCRATCH.y0 + SCRATCH.y1) / 2, z); scratch.rotation.z = Math.atan2(SCRATCH.y1 - SCRATCH.y0, SCRATCH.x1 - SCRATCH.x0)
  scratch.renderOrder = 6; scene.add(scratch)
  if (!(SCRATCH.x0 > d.x && SCRATCH.x1 < d.x + d.w)) throw new Error('scratch is off the door')
}

// pulsing rings that mark parts going on in a medium shot (drawn in the overlay): [time, [x, y, z]]
const PINGS = []

// where things sit
const BR_Y = [18, 64]
const EAR = PT / 2 + 0.12 // outer face of a U-bracket's ear, from the panel centre
const HOLE = PT / 2 + 0.12 + 0.42 // screw holes in a U-bracket's base, either side of the opening
// floor L-brackets: two on a wide pilaster; one on a narrow one, on the side away from a wall
const floorAt = (p, i) => (p.w > 6 ? [p.x + 1.4, p.x + p.w - 1.4] : [i === 0 ? p.x + p.w - 1.2 : p.x + p.w / 2])
const boltsAt = (p) => (p.w > 16 ? [p.x + 2, p.x + p.w - 2] : [p.x + p.w / 2])
const pilOf = (px) => spec.pilasters.findIndex((p) => px > p.x && px < p.x + p.w)
const LEG_A = 1.1, PLUG_Z = -T - 0.7, BOLT_Y = 1.7, LY = 0.05
const CLIP_Y = [63, 17] // alcove clips, near the front panel's top and bottom (the upper one in close-up)

// every fastening, in time order
function buildOps() {
  const wallZ = -D + 0.06 // the tiles sit 0.05 in front of the wall line
  // --- step 3: two-ear brackets on the back wall (close-up at PX), one-ear brackets on the side walls (close-up on the
  // left wall, for the wall pilaster), then the rest quickly ---
  const wallBracket = (px, y, t, detailed) => {
    const holes = [[px - HOLE, y + 0.6], [px + HOLE, y - 0.6]]
    if (detailed) {
      holes.forEach(([hx, hy], i) => HW.drillPlug(ops, V(hx, hy, wallZ), FRONT, t + i * 1.9))
      ops.add(HW.channel(PT, 1.5, 2.4), V(px, y, wallZ), FRONT, t + 4, { dist: 4, dur: 0.6 })
      holes.forEach(([hx, hy], i) => HW.driveScrew(ops, V(hx, hy, wallZ + 0.12), FRONT, t + 4.9 + i * 1.6))
    } else {
      ops.add(HW.channel(PT, 1.5, 2.4), V(px, y, wallZ), FRONT, t, { dist: 5, dur: 0.5 })
      holes.forEach(([hx, hy]) => ops.add(HW.screw(1), V(hx, hy, wallZ + 0.12), FRONT, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  }
  wallBracket(PX, 64, S[3] + 5.2, true)
  // the rest go on right to left, each marked by a ring, while the camera pans along the back wall straight on
  let k = 0
  for (const px of [...spec.panels].reverse()) for (const y of [64, 18]) if (!(px === PX && y === 64)) {
    const t = S[3] + 17.2 + (k++) * 0.7
    wallBracket(px, y, t, false)
    PINGS.push([t + 0.45, [px, y, wallZ + 1]])
  }
  // one-ear brackets on the side walls: the base on the wall behind the part, the ear standing out along its back face
  // (left wall: the wall pilaster; right wall: the front panel)
  const oneEar = (side, y, t, detailed) => {
    const n = side < 0 ? RIGHT : LEFT, x = side < 0 ? 0.06 : spec.run - 0.06
    const zEar = side < 0 ? -T : -T / 2 - PT / 2, zPlug = zEar - 0.85
    const holes = [[y + 0.6], [y - 0.6]].map(([hy]) => V(x, hy, zPlug))
    if (detailed) {
      holes.forEach((h, i) => HW.drillPlug(ops, h, n, t + i * 1.9, { down: DOWN }))
      ops.add(sidedAngle(1.5, 1.5, 2.4, n, BACK), V(x, y, zEar), n, t + 4, { dist: 4, dur: 0.6 })
      holes.forEach((h, i) => HW.driveScrew(ops, h.clone().addScaledVector(n, 0.12), n, t + 4.9 + i * 1.6))
    } else {
      ops.add(sidedAngle(1.5, 1.5, 2.4, n, BACK), V(x, y, zEar), n, t, { dist: 5, dur: 0.5 })
      holes.forEach((h) => ops.add(HW.screw(1), h.clone().addScaledVector(n, 0.12), n, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  }
  oneEar(-1, 64, S[3] + 21.4, true)
  oneEar(-1, 18, S[3] + 27.2, false)
  ;[64, 18].forEach((y, i) => { oneEar(1, y, S[3] + 28 + i * 0.5, false); PINGS.push([S[3] + 28.45 + i * 0.5, [spec.run - 0.8, y, -T / 2 - PT / 2 - 0.6]]) })
  // --- step 4: a shoe clip then an L-bracket on each floor plug, screwed loosely. Close-up at the third pilaster ---
  const t4 = S[4] + 4.6
  spec.pilasters.forEach((p, i) => floorAt(p, i).forEach((x, j) => {
    const L = () => HW.angle(LEG_A, 2.2, 2), pos = V(x, LY, -T), hole = V(x, 0, PLUG_Z), clip = V(x, 0, -T - 0.6)
    if (i === 2) {
      HW.drillPlug(ops, hole, UP, t4 + j * 2, { down: V(0, 0, 1) })
      ops.add(HW.shoeClipSprung(3, 0.9), clip, UP, t4 + 4 + j * 0.4, { dist: 3, dur: 0.6, down: RIGHT })
      ops.add(L(), pos, UP, t4 + 4.8 + j * 0.4, { dist: 3, dur: 0.6, down: RIGHT })
      HW.driveScrew(ops, V(x, 0.17, PLUG_Z), UP, t4 + 6 + j * 1.5, { down: V(0, 0, 1) })
    } else {
      // the rest go on right to left, each marked by a ring, while the camera pans along the front line
      const t = S[4] + { 4: 13, 3: 14, 1: 15.4, 0: 16.8 }[i] + j * 0.3
      ops.add(HW.shoeClipSprung(3, 0.9), clip, UP, t, { dist: 3, dur: 0.4, down: RIGHT })
      ops.add(L(), pos, UP, t + 0.3, { dist: 3, dur: 0.5, down: RIGHT })
      if (j === 0) PINGS.push([t + 0.6, [p.x + p.w / 2, 1, -T - 0.6]])
      ops.add(HW.screw(1), V(x, 0.17, PLUG_Z), UP, t + 0.6, { dist: 1.2, dur: 0.4, spin: 2 })
    }
  }))
  // --- step 6: on each raised pilaster, the U-brackets on its back (pilot holes first), the leveling bolt in the foot ---
  const pilZ = -T
  const pilBracket = (px, y, t, detailed) => {
    const i = pilOf(px), par = pg[i], holes = [[px - HOLE, y + 0.6], [px + HOLE, y - 0.6]]
    ops.add(HW.channel(PT, 1.5, 2.4), V(px, y, pilZ), BACK, t, { dist: detailed ? 3 : 4, dur: 0.5, parent: par })
    holes.forEach(([hx, hy], j) => {
      const at = V(hx, hy, pilZ - 0.12)
      if (detailed) {
        // a short pilot hole through the back face only, then the screw
        ops.add(HW.drill(), at, BACK, t + 0.8 + j * 2.3, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.15, parent: par })
        HW.driveScrew(ops, at, BACK, t + 1.9 + j * 2.3, { len: 0.5, parent: par })
      } else ops.add(HW.screw(0.5), at, BACK, t + 0.3, { dist: 1, dur: 0.4, spin: 2, parent: par })
    })
  }
  pilBracket(PX, 64, S[6] + 5.2, true)
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) pilBracket(px, y, S[6] + 11.2 + (k++) * 0.12, false)
  const y0 = spec.pil.y0
  spec.pilasters.forEach((p, i) => boltsAt(p).forEach((x, j) => {
    const pos = V(x, y0, -T / 2)
    if (i === 2) ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 13.8, { dist: 1.3, dur: 1.6, spin: 5, parent: pg[i] })
    else ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 15.6 + i * 0.2 + j * 0.1, { dist: 1.3, dur: 0.6, spin: 2, parent: pg[i] })
  }))
  // --- step 7: the wall pilaster screwed to its one-ear brackets (pilot holes through the ear into its back face), then
  // to its L-bracket from behind ---
  const earX = 0.06 + 0.9
  BR_Y.forEach((y, n) => [0.6, -0.6].forEach((dy, j) => {
    const at = V(earX, y + dy, -T - 0.12)
    if (y === 64) {
      ops.add(HW.drill(), at, BACK, S[7] + 12.6 + j * 2, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.15 })
      HW.driveScrew(ops, at, BACK, S[7] + 13.6 + j * 2, { len: 0.5 })
    } else ops.add(HW.screw(0.5), at, BACK, S[7] + 16.4 + j * 0.2, { dist: 1, dur: 0.4, spin: 2 })
  }))
  const lScrew = (i, t, detailed) => floorAt(spec.pilasters[i], i).forEach((x, j) => {
    const pos = V(x, BOLT_Y, -T - 0.12)
    if (detailed && j === floorAt(spec.pilasters[i], i).length - 1) HW.driveScrew(ops, pos, BACK, t, { len: 0.6 })
    else ops.add(HW.screw(0.6), pos, BACK, t + 0.2 + j * 0.15, { dist: 1.2, dur: 0.4, spin: 2 })
  })
  lScrew(0, S[7] + 17, true)
  // --- step 8: panel to pilaster brackets: pilot holes through the ears into one face of the panel, a sheet-metal screw
  // from each side. Close-up at PX ---
  const bz = pilZ - 1.1, tb = S[8] + 15
  ops.add(HW.drill(), V(PX - EAR, 64, bz), LEFT, tb, { kind: 'tool', dur: 0.35, hold: 0.7, dist: 3.5, depth: 0.25 })
  ops.hole(V(PX - EAR, 64, bz), LEFT, tb + 0.6, 0.09, tb + 1.8)
  HW.driveScrew(ops, V(PX - EAR, 64, bz), LEFT, tb + 1.7, { len: 0.6, down: DOWN })
  HW.driveScrew(ops, V(PX + EAR, 64, bz), RIGHT, tb + 5.6, { len: 0.6, down: DOWN })
  const panelScrews = (px, y, z, t) => {
    ops.add(HW.screw(0.6), V(px - EAR, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 })
    ops.add(HW.screw(0.6), V(px + EAR, y, z), RIGHT, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  }
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) panelScrews(px, y, bz, S[8] + 21 + (k++) * 0.15)
  // alcove clips: on the back, one leg on the alcove pilaster's back face, the other on the front panel's back face
  const ap = spec.pilasters[4], cx = (ap.x + ap.w + FP.x0) / 2
  CLIP_Y.forEach((y, n) => {
    const t = S[8] + 25.8 + n * 2.2
    ops.add(alcoveClip(), V(cx, y, -T), BACK, t, { dist: 3, dur: 0.5 })
    ;[[ap.x + ap.w - 0.8, -T - 0.12], [FP.x0 + 0.8, -T / 2 - PT / 2 - 0.1]].forEach(([x, z], j) => {
      if (n === 0) HW.driveScrew(ops, V(x, y, z), BACK, t + 0.8 + j * 1.1, { len: 0.5, tool: j === 0 })
      else ops.add(HW.screw(0.5), V(x, y, z), BACK, t + 0.6 + j * 0.2, { dist: 1, dur: 0.4, spin: 2 })
    })
  })
  // the other pilasters to their L-brackets from behind (close-up at the third)
  ;[1, 2, 3, 4].forEach((i) => lScrew(i, i === 2 ? S[8] + 31.4 : S[8] + 32.4 + i * 0.2, i === 2))
  // panels to the back wall brackets; the front panel to its one-ear brackets on the right wall
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) panelScrews(px, y, wallZ + 1.1, S[8] + 33 + (k++) * 0.15)
  BR_Y.forEach((y, j) => [0.6, -0.6].forEach((dy, m) => ops.add(HW.screw(0.5), V(spec.run - 0.96, y + dy, -T / 2 - PT / 2 - 0.12), BACK, S[8] + 33.6 + j * 0.3 + m * 0.1, { dist: 1, dur: 0.4, spin: 2 })))
  // --- step 9: a headrail bracket on each side wall (close-up on the right), rail screws into each pilaster's back, the
  // rail screwed to both brackets ---
  const railTop = spec.rail + 2 / spec.frame.S, ry = railTop - 1
  const t9 = S[9] + 8.6
  ;[[spec.run - 0.06, LEFT, true], [0.06, RIGHT, false]].forEach(([x, n, detailed]) => {
    const holes = [0.5, -0.5].map((dz) => V(x, ry - 0.2, RAIL_ZC + dz * 1.4))
    const t = detailed ? t9 : t9 + 3.8
    if (detailed) holes.forEach((h, i) => HW.drillPlug(ops, h, n, t + i * 1.2, { down: DOWN }))
    else holes.forEach((h) => ops.add(HW.plug(), h, n, t, { dist: 1.4, dur: 0.4 }))
    ops.add(railWallBracket(), V(x, ry, RAIL_ZC), n, detailed ? t + 2.8 : t + 0.3, { dist: 3, dur: 0.5 })
    holes.forEach((h, i) => ops.add(HW.screw(1), h.clone().addScaledVector(n, 0.12), n, (detailed ? t + 3.4 : t + 0.7) + i * 0.25, { dist: 1.2, dur: 0.35, spin: 2 }))
  })
  const railBack = RAIL_ZC - RAIL_W / 2
  spec.pilasters.forEach((p, i) => {
    const cx = p.x + p.w / 2, pos = V(cx, ry, railBack)
    if (i === 2) HW.driveScrew(ops, pos, BACK, S[9] + 17, { len: 0.6 })
    else ops.add(HW.screw(0.6), pos, BACK, S[9] + 18.6 + i * 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  })
  const railFront = RAIL_ZC + RAIL_W / 2 + 0.12
  HW.driveScrew(ops, V(spec.run - 0.9, ry, railFront), FRONT, S[9] + 20.8, { len: 0.6 })
  ops.add(HW.screw(0.6), V(0.9, ry, railFront), FRONT, S[9] + 22.2, { dist: 1.2, dur: 0.4, spin: 2 })
  // --- step 11: hinge halves bolted through the wall pilaster, the wrap-around halves on the door's edge, latch, keeper,
  // coat hook, pull ---
  const d0 = spec.doors[0], hx = d0.x + spec.door.gap / 2, { h, tops } = spec.hinge
  const dz1 = -T / 2 + spec.door.t / 2, dz0 = dz1 - spec.door.t, dzc = -T / 2
  const t11 = S[11] + 5.5
  tops.forEach((top, i) => {
    const y = top - h / 2, t = i === 0 ? t11 : t11 + 4.1
    const pl = HW.hingeLeaf(1.3, h); pl.rotation.y = Math.PI // pilaster half: leaf extends to -x from the knuckle
    const plg = new THREE.Group(); plg.add(pl)
    ops.add(plg, V(hx - 0.1, y, 0), FRONT, t, { dist: 3, dur: 0.5 })
    ops.add(HW.knuckle(h), V(hx, y, 0.14), UP, t, { kind: 'show', dur: 0.2 })
    for (const [j, dy] of [-h / 3, 0, h / 3].entries()) {
      if (i === 0) HW.driveScrew(ops, V(hx - 0.85, y + dy, 0.14), FRONT, t + 0.6 + j * 1.25, { len: 0.7 })
      else ops.add(HW.screw(0.7), V(hx - 0.85, y + dy, 0.14), FRONT, t + 0.4 + j * 0.2, { dist: 1, dur: 0.35, spin: 2 })
      ops.add(HW.barrelNut(0.4), V(hx - 0.85, y + dy, -T), BACK, t + 0.8 + j * 0.3, { dist: 1, dur: 0.35 })
    }
  })
  // the wrap-around halves ride on the door (parent door0), so they swing with it: they slide on from the front and are
  // screwed through their front cheek
  const x0 = d0.x + spec.door.gap, td = S[11] + 12.5
  tops.forEach((top, i) => {
    const y = top - h / 2, t = i === 0 ? td : td + 4
    ops.add(slideOn(HW.wrapLeaf(spec.door.t, 1.8, h), LEFT, FRONT), V(x0, y, dzc), FRONT, t, { dist: 2.5, dur: 0.5, parent: door0 })
    for (const [j, dy] of [-h / 3, 0, h / 3].entries()) {
      const at = V(x0 + 0.95, y + dy, dz1 + 0.12)
      if (i === 0) HW.driveScrew(ops, at, FRONT, t + 0.6 + j * 1.2, { len: 0.5, parent: door0 })
      else ops.add(HW.screw(0.5), at, FRONT, t + 0.3 + j * 0.2, { dist: 1, dur: 0.35, spin: 2, parent: door0 })
    }
  })
  // latch screwed into pilot holes on the inside face; keeper bolted through the next pilaster (nuts show in front);
  // coat hook inside; pull outside, bolted through (nuts inside)
  const lx = d0.x + d0.w - 2.6, ly = spec.latch.y, tl = S[11] + 20
  ops.add(HW.slideLatch(), V(lx, ly, dz0), BACK, tl, { dist: 3, dur: 0.5, parent: door0, down: DOWN })
  ;[-0.9, 0.9].forEach((dx, j) => ops.add(HW.screw(0.5), V(lx + dx - 0.4, ly, dz0 - 0.36), BACK, tl + 0.8 + j * 0.5, { dist: 1, dur: 0.4, spin: 2, parent: door0 }))
  const kx = spec.pilasters[1].x + 0.55, tk = S[11] + 22.3
  ops.add(HW.keeper(), V(kx, ly, -T), BACK, tk, { dist: 3, dur: 0.5 })
  ;[0.6, -0.6].forEach((dy, j) => {
    ops.add(HW.screw(0.6), V(kx, ly + dy, -T - 0.3), BACK, tk + 0.7 + j * 0.4, { dist: 1, dur: 0.4, spin: 2 })
    ops.add(HW.barrelNut(0.4), V(kx, ly + dy, 0), FRONT, tk + 0.9 + j * 0.4, { dist: 1, dur: 0.35 })
  })
  ops.add(HW.coatHook(), V(d0.x + d0.w / 2, 64, dz0), BACK, S[11] + 24.6, { dist: 3, dur: 0.6, parent: door0 })
  const pl = spec.pull, px0 = d0.x + d0.w - pl.fromEdge + pl.w / 2, tp = S[11] + 28.3
  ops.add(HW.pull(), V(px0, pl.top - pl.h / 2, dz1), FRONT, tp, { dist: 3, dur: 0.6, parent: door0 })
  ;[pl.top - 0.6, pl.top - pl.h + 0.6].forEach((y) => ops.add(HW.barrelNut(0.4), V(px0, y, dz0), BACK, tp + 0.3, { dist: 1, dur: 0.35, parent: door0 }))
  // --- step 12: the touch-up pen comes in at an angle and holds on the scratch ---
  const sc = V((SCRATCH.x0 + SCRATCH.x1) / 2, (SCRATCH.y0 + SCRATCH.y1) / 2, -T / 2 + PT / 2 + 0.05)
  ops.add(HW.touchUp(FACE), sc, V(0.45, 0.35, 1), S[12] + 6.4, { kind: 'tool', dur: 0.5, hold: 2.4, dist: 5, swing: 0.25 })
}

let lastPose = ''
function pilDy(idx, t) { return (1 - ease((t - PIL_IN[idx]) / 1.6)) * DROP }
function glowOf(part, idx, t) {
  if (part === 'pilaster') return win(t, PIL_IN[idx], PIL_IN[idx] + 4, 0.5, 0.6)
  const g = GLOW[part]
  return g ? win(t, g[0], g[1], 0.5, 0.6) : 0
}
function pose(t) {
  let moving = false
  for (const o of tagged) {
    const { part, idx } = o.userData, ms = mats(o)
    if (part === 'hidden') { o.visible = false; continue }
    let k = 1, dx = 0, dy = 0
    if (IN[part]) { const [s, st] = IN[part]; k = clamp((t - s - idx * st) / 0.75); dy = (1 - easeOut(k)) * 22 }
    if (part === 'door') { const s = idx === 0 ? DOOR0_IN : S[11] + 16 + (idx - 1) * 0.5; k = clamp((t - s) / 0.75); dy = (1 - easeOut(k)) * 10 }
    if (part === 'pilaster' || part === 'shoe') {
      dy = pilDy(idx, t)
      // the shoe goes on at the foot and slides up out of the way; it comes down in step 10
      if (part === 'shoe') { const s = IN.shoe[0] + idx * IN.shoe[1]; k = clamp((t - s) / 0.5); dy += SHOE_UP * ease((t - s - 0.4) / 1.2) * (1 - ease((t - SHOE_DOWN[0] - idx * SHOE_DOWN[1]) / 0.8)) }
      else k = clamp((t - S[6] - 4.6 - idx * 0.15) / 0.6)
    }
    // the headrail is lowered over the pilaster tops (an alcove has no open end to slide it in from)
    if (part === 'rail') { const r = ease((t - IN.rail[0]) / 1.8); dy = (1 - r) * 14; k = clamp((t - IN.rail[0] + 0.4) / 0.4) }
    if (part === 'contact') { ms[0].opacity = 0.7 * clamp((t - SHOE_DOWN[0] - idx * SHOE_DOWN[1] - 0.6) / 0.4); o.visible = ms[0].opacity > 0.01; continue }
    if (part === 'ceiling' || part === 'downlight') {
      const c = clamp((104 - camera.position.y) / 8)
      if (part === 'ceiling') { ms[0].opacity = c; ms[0].depthWrite = c > 0.99; o.visible = c > 0.01 } else o.visible = c > 0.5
      continue
    }
    const op = clamp(k * 1.4)
    o.visible = op > 0.01
    o.position.set(o.userData.p0.x + dx, o.userData.p0.y + dy, o.userData.p0.z)
    if (dx || (dy && o.visible)) moving = true
    const gi = glowOf(part, idx, t) * 0.85
    for (const m of ms) {
      m.opacity = op
      if (!m.emissive) continue
      const u = (m.userData.base ??= { e: m.emissive.clone(), c: m.color.clone() })
      m.emissive.copy(u.e).lerp(ORANGE_E, Math.min(1, gi * 1.2)); m.color.copy(u.c).lerp(ORANGE, Math.min(1, gi * 1.3)); m.emissiveIntensity = 1
    }
    for (const c of o.children) if (c.material) c.material.opacity = op
  }
  spec.pilasters.forEach((_, i) => { pg[i].position.y = pilDy(i, t) })
  // the accessible door swings out, then closes on its own
  const a = ease((t - SWING[0]) / 1.8) * (1 - ease((t - SWING[1]) / 2.0))
  if (door0.rotation.y !== -a * 0.95) moving = true
  door0.rotation.y = -a * 0.95
  // chalk lines draw on during step 2 and fade once the stalls are complete
  const mo = 1 - clamp((t - S[12]) / 1.5)
  for (const s of marks) {
    const { x0, x1, z0, z1, along, order } = s.userData
    const r = ease((t - S[2] - 0.6 - order) / 1.6)
    const X1 = along === 'x' ? x0 + (x1 - x0) * r : x1, Z1 = along === 'z' ? z0 + (z1 - z0) * r : z1
    s.visible = r > 0.001 && mo > 0.01; s.material.opacity = mo
    s.scale.set(Math.max(0.01, Math.abs(X1 - x0)), Math.max(0.01, Math.abs(Z1 - z0)), 1)
    s.position.set((x0 + X1) / 2, 0.06, (z0 + Z1) / 2)
  }
  // lines carried up the walls: they grow upwards, and fade once the panels are in
  const wm = 1 - clamp((t - S[5] - 8) / 1.5)
  for (const s of wallMarks) {
    const { px, side, order } = s.userData, r = ease((t - S[2] - 0.6 - order) / 1.4), hgt = 74 * r
    s.visible = r > 0.001 && wm > 0.01; s.material.opacity = wm
    s.scale.set(0.5, Math.max(0.01, hgt), 1)
    if (side) s.position.set(px + side * 0.07, hgt / 2, -T / 2); else s.position.set(px, hgt / 2, -spec.depth + 0.06)
  }
  // blocks go in just before the panels and come out once everything is fixed
  supports.forEach((b, i) => {
    const v = clamp((t - IN.panel[0] + 1 - Math.floor(i / 2) * 0.5) / 0.5) * (1 - clamp((t - S[8] - 34.6) / 0.8))
    b.traverse((m) => { if (m.isMesh) m.material.opacity = v }); b.visible = v > 0.01
  })
  // wall backing in step 1 and while the wall brackets go up; the headrail's wall ends in step 9
  const bk = win(t, S[1] + 8, S[2], 1, 1) + win(t, S[3] + 4.8, S[3] + 26, 0.6, 1)
  const bk2 = win(t, S[9] + 7.6, S[9] + 13, 0.6, 1)
  backing.forEach((o) => {
    const v = (o.userData.group === 'rail' ? bk2 : bk) * (0.8 + 0.2 * Math.sin(t * 3))
    o.material.opacity = (o.isLineSegments ? 1 : 0.3) * v; o.visible = v > 0.01
  })
  // the scratch: seen from step 11 on, gone once the paint is on
  scratch.visible = t > S[11] + 30 && t < SCRATCH.fade[1]
  scratch.material.opacity = 1 - clamp((t - SCRATCH.fade[0]) / (SCRATCH.fade[1] - SCRATCH.fade[0]))
  if (ops.update(t)) moving = true
  const key = tagged.map((o) => (o.visible ? o.position.y.toFixed(2) + o.position.x.toFixed(1) : 'h')).join() + supports.map((b) => b.visible).join()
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
  [S[1] + 4.6, S[1] + 8, () => [MID, 46, 2], 'Wall to wall, at three heights', 80, -150],
  [S[1] + 8.6, S[1] + 11.4, () => [0.1, 50, -T - 1], 'Solid backing in the side walls too', 120, -140],
  [S[2] + 8.6, S[3] - 0.2, () => [0.1, 60, -T / 2], 'Pilaster line up the side wall', 110, -110],
  [S[3] + 6.6, S[3] + 9.2, () => [PX + HOLE, 63.4, -spec.depth], 'Wall plug in the backing', 90, -150],
  [S[3] + 10.2, S[3] + 13.2, () => [PX + HOLE + 0.3, 65, -spec.depth + 0.2], 'Two-ear bracket', 120, -140],
  [S[3] + 13.6, S[3] + 16.4, () => [PX, 64.6, -spec.depth + 1.2], 'The panel goes between the ears', -120, -150],
  [S[3] + 25.8, S[3] + 27.6, () => [0.9, 65, -T - 0.06], 'One-ear bracket for the wall pilaster', 90, -150],
  [S[3] + 28.6, S[3] + 30.4, () => [spec.run - 0.9, 64, -T / 2 - PT / 2 - 0.1], 'Front panel brackets', -90, -130],
  [S[4] + 6.4, S[4] + 8.4, () => [pil(2).x + 1.4, 0.1, PLUG_Z], 'Floor plug', -70, -120],
  [S[4] + 8.8, S[4] + 11, () => [pil(2).x + pil(2).w - 1.4 + 1.5, 0.6, -T - 0.6], 'Shoe clip', 80, -120],
  [S[4] + 11.2, S[4] + 13, () => [pil(2).x + pil(2).w - 1.4, 1.8, -T - 0.06], 'L-bracket, loose for now', 70, -120],
  [S[4] + 17.2, S[4] + 18.8, () => [pil(0).x + pil(0).w - 1.2, 1.8, -T - 0.06], 'One bracket, away from the wall', 80, -130],
  [S[5] + 4, S[5] + 8.5, () => [spec.panels[1], spec.panel.y0 * 0.5, -spec.panel.front - 6], 'Block holds the height', 90, -120],
  [S[5] + 7.2, S[5] + 11.4, () => [(FP.x0 + FP.x1) / 2, FP.y1, -T / 2], 'Fixed front panel, in line', -60, -110],
  [S[6] + 6.4, S[6] + 8.6, () => [PX + HOLE, 64.6 + DROP, -T - 0.12], 'U-bracket', 80, -140],
  [S[6] + 9, S[6] + 11.4, () => [PX - HOLE, 64.6 + DROP, -T - 0.12], 'Pilot hole: back face only', -80, -150],
  [S[6] + 14.6, S[6] + 16.8, () => [P2, spec.pil.y0 + DROP - 0.5, -T / 2], 'Leveling bolt in the reinforced foot', 80, -90],
  [S[6] + 18.2, S[6] + 20.2, () => [P2 - 3, spec.pil.y0 + DROP + SHOE_UP + 2, spec.shoeOver], 'Shoe taped up for now', 70, -110],
  [S[7] + 8.6, S[7] + 11.8, () => [pil(0).x + pil(0).w, 46, 0.2], 'Plumb, gap to the wall as drawn', 80, -100],
  [S[7] + 13.8, S[7] + 16.4, () => [earX(), 64.6, -T - 0.12], 'Screwed into the back face', 90, -140],
  [S[7] + 17.6, S[7] + 19.8, () => [pil(0).x + pil(0).w - 1.2, BOLT_Y, -T - 0.12], 'Screwed to the L-bracket', 80, -120],
  [S[8] + 5.4, S[8] + 8.6, () => [pil(3).x + pil(3).w / 2, spec.pil.y1, 0], 'Tops level with each other', 60, 110],
  [S[8] + 9.8, S[8] + 14.2, () => [(pil(3).x + pil(3).w + pil(4).x) / 2, 76, 0], 'Last opening: check it at the far wall', -60, -110],
  [S[8] + 10.4, S[8] + 14.2, () => [(FP.x0 + FP.x1) / 2, 50, 0], 'Fixed front panel', 40, 110],
  [S[8] + 15.8, S[8] + 17.8, () => [PX - EAR, 64, -T - 1.1], 'Pilot hole into one face', -60, -140],
  [S[8] + 19.4, S[8] + 21.2, () => [PX + EAR + 0.1, 64, -T - 1.1], 'A screw from each side', 60, -140],
  [S[8] + 27.6, S[8] + 29.4, () => [(pil(4).x + pil(4).w + FP.x0) / 2, 63, -T - 0.2], 'Alcove clip', 70, -110],
  [S[8] + 31.8, S[8] + 33.6, () => [95.1, BOLT_Y, -T - 0.12], 'Screwed to the L-bracket', -70, -120],
  [S[9] + 5.2, S[9] + 8.2, () => [MID, spec.rail + 1, 0.5], 'Cut to fit wall to wall', 60, -120],
  [S[9] + 11.6, S[9] + 13.2, () => [spec.run - 0.3, spec.rail - 1, RAIL_ZC + 1], 'Headrail bracket on the side wall', -320, -110],
  [S[9] + 17.6, S[9] + 20, () => [P2, spec.rail, RAIL_ZC - RAIL_W / 2], 'Into the back of every pilaster', 60, -110],
  [S[9] + 21.6, S[9] + 25.6, () => [spec.run - 0.9, spec.rail + 0.6, RAIL_ZC + RAIL_W / 2 + 0.1], 'Fixed to both walls, no end cap', -340, -110],
  [S[10] + 4.2, S[11] - 0.4, () => [pil(2).x + 3, 2, spec.shoeOver], 'Shoe snapped onto its clip', 70, -120],
  [S[11] + 6.2, S[11] + 9.8, () => [spec.doors[0].x - 0.7, spec.hinge.tops[0] - 2, 0.2], 'Bolted through, reinforced inside', 80, -100],
  [S[11] + 13.2, S[11] + 16.4, () => [spec.doors[0].x + 1.2, spec.hinge.tops[0] - 2, 0], 'Wraps around the door edge', 90, -110],
  [S[11] + 20.6, S[11] + 22.2, () => [spec.doors[0].x + spec.doors[0].w - 2.6, spec.latch.y, -1.4], 'Latch', -60, -120],
  [S[11] + 22.8, S[11] + 24.4, () => [spec.pilasters[1].x + 0.55, spec.latch.y, -T - 0.5], 'Keeper', 70, -120],
  [S[11] + 25.2, S[11] + 27, () => [spec.doors[0].x + spec.doors[0].w / 2, 65, -1.7], 'Coat hook', 70, -100],
  [S[11] + 28.9, S[11] + 31, () => [spec.doors[0].x + spec.doors[0].w - spec.pull.fromEdge + spec.pull.w / 2, spec.pull.top - 1, 1.4], 'Pull', 70, -100],
  [S[11] + 31.2, S[11] + 35, () => [spec.doors[0].x, spec.hinge.tops[0] - 2, 0.4], 'Hinges set the resting position', 70, -80],
  [S[11] + 36.6, S[12] - 0.3, () => [pil(2).x - 0.15, 46, 0.3], 'Even gaps', 70, -110],
  [S[12] + 1, S[12] + 4, () => [spec.doors[0].x + spec.doors[0].w - spec.latch.fromEdge, spec.latch.y, 0.6], 'Opens from outside in an emergency', 60, -110],
  [S[12] + 12.8, S[12] + 15.8, () => [(FP.x0 + FP.x1) / 2, 50, 0], 'Fixed front panel', -40, -130],
  [S[12] + 5.6, S[12] + 6.8, () => [SCRATCH.x0 + 0.6, SCRATCH.y0 + 0.2, -0.1], 'Small scratch', -60, -120],
  [S[12] + 7.4, S[12] + 10, () => [SCRATCH.x0 + 0.6, SCRATCH.y0 + 0.2, -0.1], 'Thin coat of matching paint', -60, -120],
]
function earX() { return 0.06 + 0.9 }
function label(slot, [a, b, at, text, dx, dy], t) {
  const el = document.getElementById('l' + slot)
  const r = win(t, a, b)
  const [x, y] = project(at())
  el.textContent = text; el.style.opacity = r
  const w = el.offsetWidth, h = el.offsetHeight, bx = x + dx, by = y + dy
  const left = Math.max(30, Math.min(P.width - w - 30, bx - (dx < 0 ? w : 0)))
  el.style.left = left + 'px'; el.style.top = by - h / 2 + 'px'
  const ex = Math.max(left, Math.min(left + w, x)), ey = by + (y > by ? h / 2 : -h / 2)
  return `<g opacity="${r}"><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#fe7802" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${18 * r}" fill="none" stroke="#fe7802" stroke-width="5"/></g>`
}
const dashed = (p0, p1, r, d = 1) => {
  const [x0, y0] = project(p0), [x1, y1] = project(p1)
  return `<line x1="${x0}" y1="${y0}" x2="${x0 + (x1 - x0) * d}" y2="${y0 + (y1 - y0) * d}" stroke="#fe7802" stroke-width="5" stroke-dasharray="18 12" opacity="${r}"/>`
}
// a dimension: a line between two points with an end tick at each
const dim = (p0, p1, r, d = 1) => {
  const [x0, y0] = project(p0), [x1, y1] = project(p1), xe = x0 + (x1 - x0) * d, ye = y0 + (y1 - y0) * d
  return `<g opacity="${r}" stroke="#fe7802" stroke-width="5"><line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}"/>` +
    `<line x1="${x0}" y1="${y0 - 22}" x2="${x0}" y2="${y0 + 22}"/>${d > 0.99 ? `<line x1="${x1}" y1="${y1 - 22}" x2="${x1}" y2="${y1 + 22}"/>` : ''}</g>`
}
function pings(t) {
  return PINGS.map(([a, p]) => {
    const u = (t - a) / 2.2
    if (u < 0 || u > 1) return ''
    const [x, y] = project(p), r = 16 + 46 * easeOut(u * 1.6), o = clamp(1 - u * 1.6), h = clamp(u * 8) * clamp((1 - u) * 4)
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fe7802" stroke-width="4" opacity="${o}"/><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#fe7802" stroke-width="5" opacity="${h}"/>`
  }).join('')
}
function guides(t) {
  let s = ''
  const y1 = spec.pil.y1 + 0.4, pn = pil(spec.pilasters.length - 1)
  // step 1: wall to wall near the top, the middle and the floor
  ;[86, 46, 6].forEach((y, i) => {
    const r = win(t, S[1] + 4.2 + i * 0.5, S[1] + 8.4, 0.5, 0.5)
    if (r > 0) s += dim([0.2, y, 1], [spec.run - 0.2, y, 1], r, ease((t - S[1] - 4.2 - i * 0.5) / 1))
  })
  // step 7: the wall pilaster plumb
  let r = win(t, S[7] + 8.4, S[7] + 12, 0.5, 0.4)
  if (r > 0) s += dashed([pil(0).x + pil(0).w + 0.2, y1, 0.2], [pil(0).x + pil(0).w + 0.2, 0.5, 0.2], r, ease((t - S[7] - 8.4) / 1.2))
  // step 8: level line across the tops, plumb, every door opening
  r = win(t, S[8] + 5, S[8] + 8.6, 0.6, 0.4)
  if (r > 0) s += dashed([pil(0).x, y1, 0], [pn.x + pn.w, y1, 0], r, ease((t - S[8] - 5) / 1.4))
  r = win(t, S[8] + 7, S[8] + 9.6, 0.5, 0.4)
  if (r > 0) s += dashed([pil(2).x + pil(2).w + 0.2, y1, 0.2], [pil(2).x + pil(2).w + 0.2, 0.5, 0.2], r, ease((t - S[8] - 7) / 1.2))
  spec.doors.forEach((d, i) => {
    const r = win(t, S[8] + 9.6 + i * 0.6, S[8] + 14.4, 0.5, 0.3)
    if (r > 0) s += dim([d.x, 76, 0.3], [d.x + d.w, 76, 0.3], r)
  })
  // step 9: the rail cut to the wall-to-wall length
  r = win(t, S[9] + 4.8, S[9] + 8.4, 0.5, 0.4)
  if (r > 0) s += dim([0.2, spec.rail + 4, 0.5], [spec.run - 0.2, spec.rail + 4, 0.5], r, ease((t - S[9] - 4.8) / 1.2))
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
