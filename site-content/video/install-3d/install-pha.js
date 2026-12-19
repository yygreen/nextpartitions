// Installation video, phenolic partitions in an alcove, overhead braced (about 4:36): the detailed phenolic build
// (install-phd.js) and the steel alcove build (install-sad.js) put together. What it shows
// (research/install-guides/phenolic-alcove-check.md):
//   phenolic  thin solid parts with a dark core at every edge (panels thinner than pilasters and doors); U-brackets
//             whose opening fits the part; floor L-brackets on plugs and a leveling bolt in the pilaster foot; screws
//             into pilot holes that stop short of the far face; through-bolts (a barrel nut one side, a screw the
//             other) drilled on site with the bracket as the guide; through-bolted hinges and keeper; shoes screwed
//             to the pilasters last. No touch-up paint.
//   alcove    walls on three sides. The wall pilaster (one-ear brackets on the left wall, through-bolted) goes up
//             first and the door openings are set from it; at the right end an alcove pilaster is joined in line to a
//             fixed front panel by two alcove clips, bolted through, and the panel is bolted to one-ear brackets on
//             the right wall. The headrail is cut to fit wall to wall, lowered over the pilaster tops and fixed to a
//             bracket on each side wall, with no end cap.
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
// phenolic thicknesses for the model (no figures go on screen): panels thinner than pilasters and doors
const PT = 0.5, T = 0.75
const FACE = '#c4c9cc', CORE = '#1d1c1b'
// the alcove: its side walls return this far in front of the pilaster faces
const RET = 20
// the right end of the front: an alcove pilaster this wide, then an in-line front panel to the right wall
const AP_W = 5, FP_LEN = 30, FP_GAP = 0.5, FP_WALL = 1 // the panel is wide enough not to read as a door
const RUN = 156.5 + AP_W + FP_GAP + FP_LEN + FP_WALL, MID = RUN / 2
const FP = { x0: 156.5 + AP_W + FP_GAP, x1: RUN - FP_WALL, y0: 12, y1: 70 }

// ---------- timeline ----------
// [start, title, caption lines [t, text] relative to the step]. Captions are also the narration (about 2.8 words a
// second): each line fits before the next one starts (node voiceover/extract.mjs checks it).
const STEPS = [
  [6, 'Check the alcove and the parts', [[0.3, 'First, check the alcove against the approved drawings.'], [4.2, 'Measure wall to wall at the top, middle and floor.'], [8.6, 'Every bracket needs solid backing, in the side walls too.'], [12.6, 'Phenolic is solid all through, with a dark core at the edges.'], [17.6, 'Panels are thinner than pilasters and doors.']]],
  [26.5, 'Lay out the stalls', [[0.3, 'Mark the pilaster line from wall to wall,'], [4, 'each panel line back to the wall,'], [7.5, 'and carry the lines up all three walls.']]],
  [38, 'Fix the wall brackets', [[0.3, 'Wall bracket kit: U-brackets, one-ear brackets, screws and wall plugs.'], [5.2, 'Drill into the backing and push in a wall plug.'], [9.5, 'Screw a U-bracket on each panel line.'], [13.4, 'Its opening fits the panel.'], [16.2, 'Repeat at each bracket height.'], [18.6, 'On the side walls, one-ear brackets hold the wall pilaster and the front panel.']]],
  [68, 'Fix the floor brackets', [[0.3, 'Floor brackets: L-brackets, screws and floor plugs.'], [4.4, 'Drill and plug the floor on the pilaster line.'], [8, 'Screw each L-bracket down.'], [10.6, 'A narrow pilaster takes one bracket, on the side away from the wall.']]],
  [84, 'Set the panels in place', [[0.3, 'Set each panel on blocks at the drawn height.'], [4.4, 'Phenolic is heavy: lift each panel with two people.'], [8, 'Each panel drops into its wall brackets, unfastened. So does the front panel.']]],
  [97, 'Prepare the pilasters', [[0.3, 'Pilaster kit: U-brackets, screws, a leveling bolt and the shoe.'], [5, 'Slide the shoe on and hold it up.'], [8.4, 'Thread the leveling bolt into the foot.'], [12, 'Screw the U-brackets on through pilot holes.'], [15.4, 'Pilot holes stop short of the other face.'], [18.6, 'The wall pilaster has no U-brackets: it fixes to the wall.']]],
  [120, 'Stand the wall pilaster first', [[0.3, 'In an alcove, the wall pilaster goes up first.'], [4.2, 'Stand it on its floor bracket and level it.'], [7.8, 'Plumb it, with the wall gap shown on the drawings,'], [12.2, 'then bolt it through to its one-ear brackets.'], [16, 'Bolt it to its floor bracket.']]],
  [140, 'Stand and bolt the pilasters', [[0.3, 'Stand the other pilasters, each panel between its brackets.'], [4.6, 'Level the tops with the leveling bolts, and plumb each pilaster both ways.'], [9.6, 'Set the door openings from the wall pilaster, out to the far wall.'], [14.6, 'Through-bolts: barrel nuts and screws.'], [18.2, 'Drill through the panel, guided by the bracket,'], [21.8, 'then a barrel nut from one side, a screw from the other.'], [26.6, 'Alcove clips join the end pilaster to the front panel, bolted through the same way.'], [32.4, 'Bolt each pilaster to its floor brackets,'], [35.8, 'and each panel to its wall brackets. Then remove the blocks.']]],
  [180, 'Fit the headrail wall to wall', [[0.3, 'Headrail kit: the headrail, two wall brackets, screws and wall plugs.'], [4.8, 'Cut the headrail to fit between the side walls.'], [8.6, 'Screw a headrail bracket to each side wall,'], [13.4, 'lower the rail over the pilaster tops,'], [16.4, 'and screw it into the back of every pilaster'], [20, 'and to the brackets on both walls.'], [23.2, 'The walls close both ends: no end cap.']]],
  [206.5, 'Lower and fix the shoes', [[0.3, 'Lower each shoe to the floor,'], [4.5, 'and screw it to the pilaster.']]],
  [216.5, 'Hang the doors', [[0.3, 'Door hardware: hinges, latch, keeper, pull, coat hook and through-bolts.'], [5.5, 'Bolt the hinge halves through the pilaster,'], [10.5, 'hang the door,'], [12.5, 'and bolt the other halves through the door.'], [19.5, 'Screw the latch on through pilot holes, then bolt the keeper through.'], [24.5, 'Then the coat hook,'], [27, 'and the pull on the outside.'], [30.6, 'The accessible stall\'s door closes on its own.'], [34.6, 'Adjust each door until the gaps are even.']]],
  [254.5, 'Check and clean', [[0.3, 'Test every latch, including from outside.'], [5, 'Check every fixing one last time.'], [9.5, 'Clean with mild soap and water, then wipe dry.']]],
]
const END0 = 267.5, DURATION = 276
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how phenolic partitions go together in an alcove.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Always follow the manufacturer\'s instructions for your order.'],
]
// kit cards: [start, end, title, items [name, model, size, spin]]
const KITS = [
  [S[1] + 12.4, S[1] + 17.2, 'Solid phenolic', [['Solid all the way through, dark core at every edge', () => sample(T), 6.4]]],
  [S[1] + 17.4, S[1] + 20.2, 'Panels are the thinner part', [['Panel', () => flatSample(PT)], ['Pilaster', () => flatSample(T)], ['Door', () => flatSample(T)]]],
  [S[3] + 0.4, S[3] + 4.8, 'Wall bracket kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['One-ear bracket', () => HW.angle(1.5, 1.5, 2.4)], ['Screws', () => HW.screw(1.1)], ['Wall plugs', () => HW.plug()]]],
  [S[4] + 0.4, S[4] + 4.2, 'Floor brackets', [['L-bracket', () => HW.angle(1.1, 2.2, 2)], ['Screws', () => HW.screw(1.1)], ['Floor plugs', () => HW.plug()]]],
  [S[6] + 0.4, S[6] + 4.6, 'Pilaster kit', [['U-bracket', () => HW.channel(T, 1.5, 2.4)], ['Screws', () => HW.screw(0.5)], ['Leveling bolt', () => HW.levelBolt(), 4.6], ['Shoe', () => HW.shoe()]]],
  [S[8] + 14.4, S[8] + 17.8, 'Through-bolts', [['Barrel nut', () => HW.barrelNut(), 3.6], ['Screw', () => HW.screw(0.7), 3.6]]],
  [S[8] + 26.4, S[8] + 28.8, 'Alcove clips', [['Alcove clip', () => { const g = new THREE.Group(), c = alcoveClip(); c.rotation.x = Math.PI / 2; g.add(c); return g }, 4.4], ['Barrel nuts', () => HW.barrelNut(), 3.6], ['Screws', () => HW.screw(0.6), 3.6]]],
  [S[9] + 0.4, S[9] + 4.4, 'Headrail kit', [['Headrail', () => railPiece()], ['Wall brackets', () => railWallBracket()], ['Screws', () => HW.screw(0.6)], ['Wall plugs', () => HW.plug()]]],
  [S[11] + 0.4, S[11] + 5.2, 'Door hardware', [['Hinge', () => hingeSet()], ['Latch', () => HW.slideLatch()], ['Keeper', () => HW.keeper()], ['Pull', () => HW.pull()], ['Coat hook', () => HW.coatHook()], ['Barrel nuts', () => HW.barrelNut(), 3.6]]],
]

// ---------- camera ----------
const P2 = 90.5 // centre of the third pilaster, the one most close-ups use
const PX = 95.75 // the panel line the bracket close-ups use
const D = 61.25
const DROP = 12 // pilasters are prepared this far up, then lowered onto the floor brackets
const at = (k, o) => S[k] + o
const CAM = [
  [0, [MID + 30, 80, 340], [MID, 40, -20], 40],
  // step 1: the alcove, wall to wall, the backing (the material cards cover the end of the step)
  [at(1, 0), [MID + 10, 86, 300], [MID, 24, -24], 40],
  [at(1, 4), [MID, 66, 250], [MID, 46, -10], 40],
  [at(1, 8), [MID - 10, 74, 190], [MID - 6, 40, -34], 40],
  [at(1, 12), [MID - 12, 72, 180], [MID - 6, 40, -34], 40],
  [at(1, 20), [MID + 20, 90, 240], [MID, 20, -24], 40],
  // step 2
  [at(2, 0.5), [MID + 10, 86, 262], [MID, 0, -24], 40],
  [at(2, 6), [MID + 6, 84, 210], [MID, 20, -40], 40],
  [at(2, 11.5), [MID + 2, 80, 196], [MID, 30, -40], 40],
  // step 3: a U-bracket in close-up, the rest pinged along the back wall straight on, a one-ear bracket on the left
  // wall, then the right wall's pair
  [at(3, 5), [PX + 7, 67.5, -D + 10], [PX, 64, -61], 40],
  [at(3, 14.4), [PX + 5, 66.5, -D + 8.5], [PX, 64, -61], 40],
  [at(3, 16), [PX + 30, 44, 32], [PX + 24, 41, -61], 52],
  [at(3, 18.6), [MID - 40, 44, 32], [MID - 46, 41, -61], 52],
  [at(3, 19.8), [15, 68, -9], [0.3, 64, -2.2], 40],
  [at(3, 27.2), [13, 67, -8], [0.3, 64, -2.2], 40],
  [at(3, 28), [RUN - 72, 42, -10], [RUN, 41, -4], 52],
  [at(3, 30.2), [RUN - 70, 42, -10], [RUN, 41, -4], 52],
  // step 4: the L-brackets at the third pilaster, then low along the front line to the wall pilaster's single bracket
  [at(4, 4.4), [P2 + 10, 11, 15], [P2 + 1, 0.6, -1.3], 40],
  [at(4, 12), [P2 + 8.5, 10, 13], [P2 + 1, 0.6, -1.3], 40],
  [at(4, 12.8), [150, 22, 46], [150, 0, -1], 40],
  [at(4, 15.4), [24, 20, 42], [12, 0.5, -1], 40],
  [at(4, 16.6), [22, 19, 40], [12, 0.5, -1], 40],
  // step 5: panels drop in
  [at(5, 3), [RUN + 20, 150, 120], [MID - 6, 20, -36], 40],
  [at(5, 12), [RUN + 8, 146, 110], [MID - 6, 20, -36], 40],
  // step 6: the raised pilaster's foot (shoe, leveling bolt), through the door opening to its bracket, then the wall
  // pilaster
  [at(6, 4.8), [P2 + 16, 21, 30], [P2, 14, -0.4], 40],
  [at(6, 10.6), [P2 + 13, 19, 25], [P2, 13.5, -0.4], 40],
  [at(6, 11.6), [72, 62, 16], [PX - 2, 70, -4], 40],
  [at(6, 12.8), [PX - 15, 80, -16], [PX - 0.5, 75.5, -1.2], 40],
  [at(6, 18), [PX - 12, 79, -13], [PX - 0.5, 75.5, -1.2], 40],
  [at(6, 19.2), [52, 66, 118], [6, 46, -6], 40],
  [at(6, 22.8), [48, 64, 112], [6, 46, -6], 40],
  // step 7: both ends, the wall pilaster from the front, its one-ear brackets from inside stall 1, its floor bracket
  // from the front
  [at(7, 1.2), [MID + 10, 70, 270], [MID, 40, -10], 40],
  [at(7, 5.4), [46, 62, 110], [4, 42, -6], 40],
  [at(7, 11), [40, 60, 100], [4, 44, -6], 40],
  [at(7, 12.2), [15, 69, -11], [0.9, 64, -1.1], 40],
  [at(7, 15.6), [14, 68, -10], [0.9, 64, -1.1], 40],
  [at(7, 16.3), [14, 10, 14], [2.3, 1.5, 0], 40],
  [at(7, 19.6), [13, 9.5, 13], [2.3, 1.5, 0], 40],
  // step 8: level, plumb, openings; the through-bolt from both sides of the panel; the alcove clips from behind; the
  // floor bracket bolts from the front; wide
  [at(8, 1), [RUN * 0.66, 50, 178], [RUN * 0.6, 60, -4], 40],
  [at(8, 4.6), [RUN * 0.6, 52, 184], [RUN * 0.55, 76, -4], 40],
  [at(8, 9), [MID + 6, 58, 214], [MID, 50, -4], 40],
  [at(8, 14.2), [MID + 2, 58, 208], [MID, 50, -4], 40],
  [at(8, 17.9), [PX - 12, 68, -14], [PX - 0.4, 64, -1.85], 40],
  [at(8, 23.2), [PX - 10, 67, -12], [PX - 0.4, 64, -1.85], 40],
  [at(8, 24), [PX, 80, -12], [PX, 64, -1.85], 40],
  [at(8, 24.8), [PX + 10, 67, -12], [PX + 0.4, 64, -1.85], 40],
  [at(8, 26.3), [PX + 9, 66.5, -11], [PX + 0.4, 64, -1.85], 40],
  [at(8, 28.9), [150, 70, -14], [FP.x0 - 0.25, 63, -0.9], 40],
  [at(8, 31.6), [151, 69, -13], [FP.x0 - 0.25, 63, -0.9], 40],
  [at(8, 32.6), [P2 + 10, 8, 14], [P2 + 2, 1.5, 0], 40],
  [at(8, 35.6), [P2 + 9, 8, 13], [P2 + 2, 1.5, 0], 40],
  [at(8, 36.6), [MID + 30, 92, 100], [MID - 6, 34, -40], 44],
  [at(8, 40), [MID + 22, 88, 96], [MID - 10, 34, -40], 44],
  // step 9: wall to wall, a bracket on the right wall, the rail lowered, a screw into the back of a pilaster, the wall end
  [at(9, 4.6), [MID, 82, 220], [MID, 76, -6], 40],
  [at(9, 8), [MID, 82, 214], [MID, 76, -6], 40],
  [at(9, 9), [RUN - 16, 88, 24], [RUN - 1, 81, -0.4], 40],
  [at(9, 12.6), [RUN - 14, 88, 22], [RUN - 1, 81, -0.4], 40],
  [at(9, 13.6), [RUN * 0.36, 92, 160], [MID, 78, -10], 40],
  [at(9, 16), [RUN * 0.4, 92, 156], [MID, 78, -10], 40],
  [at(9, 17), [P2 - 12, 90, -16], [P2, 81, -0.9], 40],
  [at(9, 20), [P2 - 10, 89, -14], [P2, 81, -0.9], 40],
  [at(9, 21), [RUN - 16, 87, 24], [RUN - 0.8, 81.6, 0.4], 40],
  [at(9, 26), [RUN - 13, 86, 21], [RUN - 0.8, 81.6, 0.4], 40],
  // step 10: shoes down, one screwed on
  [at(10, 1), [RUN * 0.66, 48, 178], [RUN * 0.6, 22, -4], 40],
  [at(10, 3.6), [P2 + 10, 9, 15], [P2 + 3, 2, 0.3], 40],
  [at(10, 9.4), [P2 + 8.5, 8.5, 13], [P2 + 3, 2, 0.3], 40],
  // step 11: hinge halves on the wall pilaster, the door, its halves; latch and keeper from inside; the pull; the swing
  [at(11, 6), [16, 66, 26], [3.6, 60, 0], 40],
  [at(11, 10), [15, 64, 30], [4.6, 54, 0], 40],
  [at(11, 12), [22, 60, 46], [8, 50, 0], 40],
  [at(11, 16.5), [20, 60, 42], [8, 50, 0], 40],
  [at(11, 18), [RUN * 0.3, 70, 120], [RUN * 0.2, 50, -2], 40],
  [at(11, 19.2), [24, 93, 6], [32, 52, -12], 40],
  [at(11, 20.4), [30, 47, -13], [37.5, 42, -0.9], 40],
  [at(11, 22.2), [31, 47, -12], [37.5, 42, -0.9], 40],
  [at(11, 23.6), [33, 46, -12], [39.5, 41, -0.9], 40],
  [at(11, 24.4), [33, 46, -12], [39.5, 41, -0.9], 40],
  [at(11, 25.4), [29, 61, -16], [21.5, 63, -0.9], 40],
  [at(11, 26.6), [28, 61, -15], [21.5, 63, -0.9], 40],
  [at(11, 27.3), [30, 93, 4], [32, 56, -6], 40],
  [at(11, 28.5), [44, 50, 32], [31, 41, 0], 40],
  [at(11, 30.2), [45, 51, 35], [31, 41, 0], 40],
  [at(11, 31), [46, 62, 96], [16, 46, 6], 40],
  [at(11, 34), [44, 62, 92], [16, 46, 6], 40],
  [at(11, 35.4), [RUN * 0.34, 58, 160], [RUN * 0.22, 44, -2], 40],
  [at(11, 38), [RUN * 0.38, 58, 166], [RUN * 0.24, 44, -2], 40],
  // step 12: the latch from outside, then the whole alcove
  [at(12, 2.5), [62, 50, 76], [32, 40, 0], 40],
  [at(12, 6), [58, 50, 72], [32, 40, 0], 40],
  [at(12, 9.5), [MID + 30, 64, 310], [MID, 46, -14], 40],
  [END0, [MID + 16, 62, 290], [MID, 48, -14], 40],
  [DURATION, [MID - 8, 62, 262], [MID, 48, -14], 40],
]

// pilasters stand in this order: the wall pilaster first (step 7), the rest in step 8
const PIL_IN = [S[7] + 2, S[8] + 0.5, S[8] + 0.95, S[8] + 1.4, S[8] + 1.85]
// when each other scene part goes in: [start, stagger per idx]; how long it glows as "this step"
const IN = { panel: [S[5] + 2.5, 0.5], fpanel: [S[5] + 4.5, 0], shoe: [S[6] + 5, 0.3], rail: [S[9] + 13.4, 0], door: [S[11] + 10, 0.6] }
const DOOR0_IN = S[11] + 10 // the accessible door; the others follow at S[11] + 16
const GLOW = { panel: [S[5] + 2.5, S[5] + 8], fpanel: [S[5] + 4.5, S[5] + 10], rail: [S[9] + 13.4, S[9] + 16.4], shoe: [S[10] + 0.5, S[11] - 0.3], door: [S[11] + 10, S[11] + 13] }
const SHOE_UP = 7, SHOE_DOWN = [S[10] + 1.5, 0.4]
const SWING = [S[11] + 31.1, S[11] + 33.6]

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

// ---------- phenolic material ----------
const faceMat = () => new THREE.MeshPhysicalMaterial({ color: FACE, roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.9 })
const coreMat = (c = CORE) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 })
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m }
// box face order: +x, -x, +y, -y, +z, -z. The two big faces take the finish; the four edges show the core.
const slabMats = (thinAxis, core = CORE) => {
  const f = faceMat(), c = coreMat(core)
  return thinAxis === 'x' ? [f, f, c, c, c, c] : [c, c, c, c, f, f]
}
// a cut sample for the material card: w x h, thickness t along z, edges barely eased
function sample(t, core = CORE, w = 5, h = 7) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, t, 2, 0.03), slabMats('z', core))
  m.castShadow = true
  return m
}
// a small square-ish piece lying flat, so its edge (and its thickness) stays in view as the card turns
function flatSample(t) { const g = new THREE.Group(), m = sample(t, CORE, 3.2, 2.6); m.rotation.x = -Math.PI / 2; g.add(m); return g }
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
function hingeSet() { const g = new THREE.Group(), a = HW.hingeLeaf(1.4), b = HW.hingeLeaf(1.8), k = HW.knuckle(); a.position.x = -1.65; b.position.x = 0.25; k.rotation.x = Math.PI / 2; g.add(a, b, k); return g }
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
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, ops, kits, fpanel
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
  spec.panel.t = PT; spec.pil.t = T; spec.door.t = T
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
    // solid phenolic: the finish on the faces, the dark core on every edge, edges barely eased
    if (['panel', 'pilaster', 'door'].includes(o.userData.part) && o.material.color?.getHexString() === 'e6dcb6') {
      o.geometry = new RoundedBoxGeometry(sz.x, sz.y, sz.z, 2, 0.03)
      o.material = slabMats(sz.x < sz.z ? 'x' : 'z')
    } else o.material = o.material.clone()
    for (const m of mats(o)) m.transparent = true
    o.userData.p0 = o.position.clone(); tagged.push(o)
  })
  addFrontPanel()
  hingeDoor()
  addMarks(); addSupports(); addBacking()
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
  fpanel = mesh(new RoundedBoxGeometry(sz.x, sz.y, sz.z, 2, 0.03), slabMats('z'), (FP.x0 + FP.x1) / 2, (FP.y0 + FP.y1) / 2, -T / 2)
  for (const m of fpanel.material) m.transparent = true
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
const LEG_A = 1.1, PLUG_Z = -T - 0.7, BOLT_Y = 1.7
const CLIP_Y = [63, 17] // alcove clips, near the front panel's top and bottom (the upper one in close-up)
const EAR_X = 0.06 + 0.9 // the one-ear brackets' bolt line on the left wall pilaster

// every fastening, in time order
function buildOps() {
  const wallZ = -D + 0.06 // the tiles sit 0.05 in front of the wall line
  // --- step 3: U-brackets on the back wall (close-up at PX), one-ear brackets on the side walls (close-up on the left
  // wall, for the wall pilaster), the rest quickly ---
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
    const t = S[3] + 16 + (k++) * 0.55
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
  oneEar(-1, 64, S[3] + 19.8, true)
  oneEar(-1, 18, S[3] + 27.4, false)
  ;[64, 18].forEach((y, i) => { oneEar(1, y, S[3] + 28.2 + i * 0.5, false); PINGS.push([S[3] + 28.65 + i * 0.5, [spec.run - 0.8, y, -T / 2 - PT / 2 - 0.6]]) })
  // --- step 4: an L-bracket on each pair of floor plugs, screwed down. Close-up at the third pilaster ---
  const t4 = S[4] + 4.4
  spec.pilasters.forEach((p, i) => floorAt(p, i).forEach((x, j) => {
    const L = () => HW.angle(LEG_A, 2.2, 2), pos = V(x, 0, -T), hole = V(x, 0, PLUG_Z)
    if (i === 2) {
      HW.drillPlug(ops, hole, UP, t4 + j * 1.8, { down: V(0, 0, 1), lift: 0.02 })
      ops.add(L(), pos, UP, t4 + 3.8 + j * 0.4, { dist: 3, dur: 0.6, down: RIGHT })
      HW.driveScrew(ops, V(x, 0.12, PLUG_Z), UP, t4 + 4.6 + j * 1.4, { down: V(0, 0, 1) })
    } else {
      // the rest go on right to left, each marked by a ring, while the camera pans along the front line
      const t = S[4] + { 4: 12.6, 3: 13.2, 1: 14.2, 0: 15.2 }[i] + j * 0.3
      ops.add(L(), pos, UP, t, { dist: 3, dur: 0.5, down: RIGHT })
      if (j === 0) PINGS.push([t + 0.4, [p.x + p.w / 2, 1, -T - 0.6]])
      ops.add(HW.screw(1), V(x, 0.12, PLUG_Z), UP, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 })
    }
  }))
  // --- step 6: on each raised pilaster, the leveling bolt in the foot, then the U-brackets on its back (pilot holes
  // that stop short of the front face) ---
  const y0 = spec.pil.y0
  spec.pilasters.forEach((p, i) => boltsAt(p).forEach((x, j) => {
    const pos = V(x, y0, -T / 2)
    if (i === 2) ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 8.8, { dist: 1.3, dur: 1.6, spin: 5, parent: pg[i] })
    else ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 14 + i * 0.2 + j * 0.1, { dist: 1.3, dur: 0.6, spin: 2, parent: pg[i] })
  }))
  const pilZ = -T
  const pilBracket = (px, y, t, detailed) => {
    const i = pilOf(px), par = pg[i], holes = [[px - HOLE, y + 0.6], [px + HOLE, y - 0.6]]
    ops.add(HW.channel(PT, 1.5, 2.4), V(px, y, pilZ), BACK, t, { dist: detailed ? 3 : 4, dur: 0.5, parent: par })
    holes.forEach(([hx, hy], j) => {
      const at = V(hx, hy, pilZ - 0.12)
      if (detailed) {
        // a short pilot hole first (the drill only goes part way in), then the screw
        ops.add(HW.drill(), at, BACK, t + 0.8 + j * 2.3, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.3, parent: par })
        HW.driveScrew(ops, at, BACK, t + 1.9 + j * 2.3, { len: 0.5, parent: par })
      } else ops.add(HW.screw(0.5), at, BACK, t + 0.3, { dist: 1, dur: 0.4, spin: 2, parent: par })
    })
  }
  pilBracket(PX, 64, S[6] + 12.6, true)
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) pilBracket(px, y, S[6] + 17.6 + (k++) * 0.12, false)
  // a through-bolt: a screw from one side, a barrel nut from the other (each from the side its face looks to)
  const bolt = (screwAt, n, nutAt, t, o = {}) => {
    if (o.detailed) HW.driveScrew(ops, screwAt, n, t + 0.5, { len: o.len ?? 0.7, down: o.down })
    else ops.add(HW.screw(o.len ?? 0.7), screwAt, n, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
    ops.add(HW.barrelNut(), nutAt, n.clone().negate(), t, { dist: 1.4, dur: 0.4 })
  }
  // --- step 7: the wall pilaster bolted through its one-ear brackets (drilled from inside the stall through the ear,
  // nut on the front face), then bolted to its floor bracket from the front ---
  BR_Y.forEach((y) => {
    const back = V(EAR_X, y, -T - 0.12), front = V(EAR_X, y, 0)
    if (y === 64) {
      const t = S[7] + 12.6
      ops.add(HW.drill(), back, BACK, t, { kind: 'tool', dur: 0.3, hold: 0.7, dist: 3.5, depth: 0.5 })
      ops.hole(back, BACK, t + 0.6, 0.13, t + 2.2)
      bolt(back, BACK, front, t + 1.6, { detailed: true })
    } else bolt(back, BACK, front, S[7] + 15)
  })
  const floorBolts = (i, t, detailed) => floorAt(spec.pilasters[i], i).forEach((x, j) => {
    const pos = V(x, BOLT_Y, 0)
    if (detailed) HW.driveScrew(ops, pos, FRONT, t + j * 1.5, { len: 1 })
    else ops.add(HW.screw(1), pos, FRONT, t + j * 0.15, { dist: 1.2, dur: 0.4, spin: 2 })
  })
  floorBolts(0, S[7] + 16.6, true)
  // --- step 8: through-bolts at every pilaster bracket. Close-up at PX: drilled through from stall 2 with the bracket
  // as the guide, barrel nut in, screw from stall 3 ---
  const bz = pilZ - 1.1, tb = S[8] + 18.2
  ops.add(HW.drill(), V(PX - EAR, 64, bz), LEFT, tb, { kind: 'tool', dur: 0.35, hold: 0.9, dist: 3.5, depth: 0.7 })
  ops.hole(V(PX - EAR, 64, bz), LEFT, tb + 0.6, 0.13, tb + 3.6)
  ops.add(HW.barrelNut(), V(PX - EAR, 64, bz), LEFT, tb + 3.5, { dist: 1.6, dur: 0.6 })
  HW.driveScrew(ops, V(PX + EAR, 64, bz), RIGHT, tb + 6.8, { len: 0.7, down: DOWN })
  const throughBolt = (px, y, z, t) => {
    ops.add(HW.barrelNut(), V(px - EAR, y, z), LEFT, t, { dist: 1.4, dur: 0.4 })
    ops.add(HW.screw(0.7), V(px + EAR, y, z), RIGHT, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  }
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) throughBolt(px, y, bz, S[8] + 27 + (k++) * 0.15)
  // alcove clips across the back of the in-line joint, bolted through the pilaster and through the panel (barrel nuts
  // on the front faces)
  const ap = spec.pilasters[4], cx = (ap.x + ap.w + FP.x0) / 2
  CLIP_Y.forEach((y, n) => {
    const t = S[8] + 29 + n * 2.6
    ops.add(alcoveClip(), V(cx, y, -T), BACK, t, { dist: 3, dur: 0.5 })
    ;[[ap.x + ap.w - 0.8, -T - 0.12, 0], [FP.x0 + 0.8, -T / 2 - PT / 2 - 0.12, -T / 2 + PT / 2]].forEach(([x, z, zf], j) => {
      bolt(V(x, y, z), BACK, V(x, y, zf), t + 0.7 + j * (n === 0 ? 1.1 : 0.3), { detailed: n === 0, len: 0.6 })
    })
  })
  // the pilasters bolted to their floor brackets, from the front through the foot (close-up at the third)
  ;[1, 2, 3, 4].forEach((i) => floorBolts(i, i === 2 ? S[8] + 32.8 : S[8] + 35.8 + i * 0.2, i === 2))
  // panels through-bolted to the back wall brackets; the front panel to its one-ear brackets on the right wall
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) throughBolt(px, y, wallZ + 1.1, S[8] + 36.4 + (k++) * 0.2)
  BR_Y.forEach((y, j) => bolt(V(spec.run - 0.96, y, -T / 2 - PT / 2 - 0.12), BACK, V(spec.run - 0.96, y, -T / 2 + PT / 2), S[8] + 37.4 + j * 0.3))
  // --- step 9: a headrail bracket on each side wall (close-up on the right), rail screws into each pilaster's back
  // through pilot holes, the rail screwed to both brackets ---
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
    if (i === 2) {
      ops.add(HW.drill(), pos, BACK, S[9] + 16.6, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.3 })
      HW.driveScrew(ops, pos, BACK, S[9] + 17.8, { len: 0.6 })
    } else ops.add(HW.screw(0.6), pos, BACK, S[9] + 19 + i * 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  })
  const railFront = RAIL_ZC + RAIL_W / 2 + 0.12
  HW.driveScrew(ops, V(spec.run - 0.9, ry, railFront), FRONT, S[9] + 21, { len: 0.6 })
  ops.add(HW.screw(0.6), V(0.9, ry, railFront), FRONT, S[9] + 22.4, { dist: 1.2, dur: 0.4, spin: 2 })
  // --- step 10: each shoe screwed to its pilaster ---
  const shoeZ = spec.shoeOver + 0.01
  spec.pilasters.forEach((p, i) => {
    const pos = V(p.x + Math.min(3, p.w / 2), 2, shoeZ)
    if (i === 2) HW.driveScrew(ops, pos, FRONT, S[10] + 4.4, { len: 0.6 })
    else ops.add(HW.screw(0.6), pos, FRONT, S[10] + 6.2 + i * 0.2, { dist: 1, dur: 0.4, spin: 2 })
  })
  // --- step 11: hinge halves bolted through the wall pilaster, the door halves bolted through the door, latch, keeper,
  // coat hook, pull ---
  const d0 = spec.doors[0], hx = d0.x + spec.door.gap / 2, { h, tops } = spec.hinge
  const dz1 = -T / 2 + spec.door.t / 2, dz0 = dz1 - spec.door.t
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
  // the door halves ride on the door (parent door0), so they swing with it; their barrel nuts on the inside face
  const td = S[11] + 12.5
  tops.forEach((top, i) => {
    const y = top - h / 2, t = i === 0 ? td : td + 4
    ops.add(HW.hingeLeaf(1.8, h), V(hx + 0.2, y, dz1), FRONT, t, { dist: 2.5, dur: 0.5, parent: door0 })
    for (const [j, dy] of [-h / 3, 0, h / 3].entries()) {
      if (i === 0) HW.driveScrew(ops, V(hx + 1.3, y + dy, dz1 + 0.14), FRONT, t + 0.5 + j * 1.2, { len: 0.7, parent: door0 })
      else ops.add(HW.screw(0.7), V(hx + 1.3, y + dy, dz1 + 0.14), FRONT, t + 0.3 + j * 0.2, { dist: 1, dur: 0.35, spin: 2, parent: door0 })
      ops.add(HW.barrelNut(0.4), V(hx + 1.3, y + dy, dz0), BACK, t + 0.7 + j * 0.3, { dist: 1, dur: 0.35, parent: door0 })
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
    // a slab's two faces share one material, so its base colour is kept on the material, not per face
    for (const m of new Set(ms)) {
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
    const v = clamp((t - IN.panel[0] + 1 - Math.floor(i / 2) * 0.5) / 0.5) * (1 - clamp((t - S[8] - 38.4) / 0.8))
    b.traverse((m) => { if (m.isMesh) m.material.opacity = v }); b.visible = v > 0.01
  })
  // wall backing in step 1 and while the wall brackets go up; the headrail's wall ends in step 9
  const bk = win(t, S[1] + 8, S[2], 1, 1) + win(t, S[3] + 4.8, S[3] + 26, 0.6, 1)
  const bk2 = win(t, S[9] + 7.6, S[9] + 13, 0.6, 1)
  backing.forEach((o) => {
    const v = (o.userData.group === 'rail' ? bk2 : bk) * (0.8 + 0.2 * Math.sin(t * 3))
    o.material.opacity = (o.isLineSegments ? 1 : 0.3) * v; o.visible = v > 0.01
  })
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
  [S[1] + 4.4, S[1] + 8.2, () => [MID, 46, 2], 'Wall to wall, at three heights', 80, -150],
  [S[1] + 8.8, S[1] + 12, () => [0.1, 50, -T - 1], 'Solid backing in the side walls too', 120, -140],
  [S[2] + 8.6, S[3] - 0.2, () => [0.1, 60, -T / 2], 'Pilaster line up the side wall', 110, -110],
  [S[3] + 6.6, S[3] + 9.2, () => [PX + HOLE, 63.4, -spec.depth], 'Wall plug in the backing', 90, -150],
  [S[3] + 10.2, S[3] + 13, () => [PX + HOLE + 0.3, 65, -spec.depth + 0.2], 'U-bracket', 120, -140],
  [S[3] + 13.4, S[3] + 15.4, () => [PX, 64.6, -spec.depth + 1.2], 'Opening sized to the panel', -120, -150],
  [S[3] + 24.6, S[3] + 27.4, () => [0.9, 65, -T - 0.06], 'One-ear bracket for the wall pilaster', 90, -150],
  [S[3] + 28.6, S[4] - 0.1, () => [spec.run - 0.9, 64, -T / 2 - PT / 2 - 0.1], 'Front panel brackets', -90, -130],
  [S[4] + 6, S[4] + 8.4, () => [pil(2).x + 1.4, 0.1, PLUG_Z], 'Floor plug', -70, -120],
  [S[4] + 9, S[4] + 12, () => [pil(2).x + pil(2).w - 1.4, 1.8, -T - 0.06], 'L-bracket on the pilaster line', 70, -120],
  [S[4] + 15.6, S[5] - 0.1, () => [pil(0).x + pil(0).w - 1.2, 1.8, -T - 0.06], 'One bracket, away from the wall', 80, -130],
  [S[5] + 4, S[5] + 8.5, () => [spec.panels[1], spec.panel.y0 * 0.5, -spec.panel.front - 6], 'Block holds the height', 90, -120],
  [S[5] + 8.4, S[6] - 0.2, () => [(FP.x0 + FP.x1) / 2, FP.y1, -T / 2], 'Fixed front panel, in line', -60, -110],
  [S[6] + 6.8, S[6] + 8.6, () => [P2 - 3, spec.pil.y0 + DROP + SHOE_UP + 2, spec.shoeOver], 'Shoe held up for now', 70, -110],
  [S[6] + 9.6, S[6] + 11.2, () => [P2, spec.pil.y0 + DROP - 0.5, -T / 2], 'Leveling bolt in the foot', 80, -90],
  [S[6] + 13.6, S[6] + 15.2, () => [PX + HOLE, 64.6 + DROP, -T - 0.12], 'U-bracket', 80, -140],
  [S[6] + 15.6, S[6] + 18, () => [PX - HOLE, 64.6 + DROP, -T - 0.12], 'Pilot hole, stops short of the face', -80, -150],
  [S[6] + 19.4, S[7] - 0.2, () => [pil(0).x + pil(0).w, 50 + DROP, 0], 'Wall pilaster: no U-brackets', 80, -90],
  [S[7] + 8, S[7] + 11.8, () => [pil(0).x + pil(0).w, 46, 0.2], 'Plumb, gap to the wall as drawn', 80, -100],
  [S[7] + 13.4, S[7] + 15.6, () => [EAR_X, 64.6, -T - 0.12], 'Bolted through the one-ear bracket', 90, -140],
  [S[7] + 17.2, S[7] + 19.8, () => [pil(0).x + pil(0).w - 1.2, BOLT_Y, 0.1], 'Bolted to the floor bracket', 70, -120],
  [S[8] + 5.4, S[8] + 8.6, () => [pil(3).x + pil(3).w / 2, spec.pil.y1, 0], 'Tops level with each other', 60, 110],
  [S[8] + 9.8, S[8] + 14.2, () => [(pil(3).x + pil(3).w + pil(4).x) / 2, 76, 0], 'Last opening: check it at the far wall', -60, -110],
  [S[8] + 10.4, S[8] + 14.2, () => [(FP.x0 + FP.x1) / 2, 50, 0], 'Fixed front panel', 40, 110],
  [S[8] + 19, S[8] + 21.2, () => [PX - EAR, 64, -T - 1.1], 'Drilled through, bracket as the guide', -60, -140],
  [S[8] + 21.8, S[8] + 23.3, () => [PX - EAR - 0.1, 64, -T - 1.1], 'Barrel nut', -60, -140],
  [S[8] + 25.1, S[8] + 26.3, () => [PX + EAR + 0.1, 64, -T - 1.1], 'Screw from the other side', 60, -140],
  [S[8] + 29.6, S[8] + 32, () => [(pil(4).x + pil(4).w + FP.x0) / 2, 63, -T - 0.2], 'Alcove clip, bolted through', 70, -110],
  [S[8] + 33.2, S[8] + 35.8, () => [pil(2).x + 1.4, BOLT_Y, 0.1], 'Bolted to the floor bracket', 70, -110],
  [S[9] + 5.2, S[9] + 8.2, () => [MID, spec.rail + 1, 0.5], 'Cut to fit wall to wall', 60, -120],
  [S[9] + 11.4, S[9] + 12.8, () => [spec.run - 0.3, spec.rail - 1, RAIL_ZC + 1], 'Headrail bracket on the side wall', -320, -110],
  [S[9] + 17.6, S[9] + 20, () => [P2, spec.rail, RAIL_ZC - RAIL_W / 2], 'Into the back of every pilaster', 60, -110],
  [S[9] + 21.6, S[10] - 0.4, () => [spec.run - 0.9, spec.rail + 0.6, RAIL_ZC + RAIL_W / 2 + 0.1], 'Fixed to both walls, no end cap', -340, -110],
  [S[10] + 5, S[11] - 0.4, () => [pil(2).x + 3, 2, spec.shoeOver], 'Shoe screwed to the pilaster', 70, -120],
  [S[11] + 6.2, S[11] + 9.8, () => [spec.doors[0].x - 0.7, spec.hinge.tops[0] - 2, 0.2], 'Hinge half, bolted through', 80, -100],
  [S[11] + 13.2, S[11] + 16.4, () => [spec.doors[0].x + 1.3, spec.hinge.tops[0] - 2, 0.2], 'Other half on the door', 90, 110],
  [S[11] + 20.6, S[11] + 22.2, () => [spec.doors[0].x + spec.doors[0].w - 2.6, spec.latch.y, -T - 0.4], 'Latch', -60, -120],
  [S[11] + 22.8, S[11] + 24.4, () => [spec.pilasters[1].x + 0.55, spec.latch.y, -T - 0.5], 'Keeper', 70, -120],
  [S[11] + 25.2, S[11] + 27, () => [spec.doors[0].x + spec.doors[0].w / 2, 65, -T - 0.7], 'Coat hook', 70, -100],
  [S[11] + 28.9, S[11] + 30.6, () => [spec.doors[0].x + spec.doors[0].w - spec.pull.fromEdge + spec.pull.w / 2, spec.pull.top - 1, 1.4], 'Pull', 70, -100],
  [S[11] + 30.8, S[11] + 34.4, () => [spec.doors[0].x, spec.hinge.tops[0] - 2, 0.4], 'Hinges set the resting position', 70, -80],
  [S[11] + 35.6, S[12] - 0.3, () => [pil(2).x - 0.15, 46, 0.3], 'Even gaps', 70, -110],
  [S[12] + 2.4, S[12] + 6, () => [spec.doors[0].x + spec.doors[0].w - spec.latch.fromEdge, spec.latch.y, 0.6], 'Opens from outside in an emergency', 60, -110],
  [S[12] + 9, S[12] + 12.6, () => [(FP.x0 + FP.x1) / 2, 50, 0], 'Fixed front panel', -40, -130],
]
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
  let r = win(t, S[7] + 7.8, S[7] + 12, 0.5, 0.4)
  if (r > 0) s += dashed([pil(0).x + pil(0).w + 0.2, y1, 0.2], [pil(0).x + pil(0).w + 0.2, 0.5, 0.2], r, ease((t - S[7] - 7.8) / 1.2))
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
