// Installation video, floor mounted (no headrail) powder coated steel partitions in an alcove (about 4:31): the detailed
// floor mounted build (install-fmd.js) and the steel alcove build (install-sad.js) put together. What it shows
// (research/install-guides/floor-mounted-alcove-check.md):
//   floor   every pilaster stands on threaded anchors set in the concrete: a shoe clip, washer and nut clamp each anchor
//           down, a leveling nut and washer are brought to one level line from the highest point of the floor, the
//           pilaster's leveling bracket sits on them and a washer and top nut go on finger tight until it is plumb.
//           No headrail: each pilaster stands on its own anchors. A narrow pilaster takes one anchor, centred.
//   steel   hollow shells over a honeycomb core, reinforced where hardware fixes; two-ear brackets for panels, one-ear
//           brackets at the side walls, U-brackets on the pilasters, sheet-metal screws into pilot holes through one
//           face only; wrap-around hinges through-bolted to the pilaster; touch-up paint.
//   alcove  walls on three sides. The wall pilaster (on its anchor, screwed to one-ear brackets on the left wall) goes
//           up first and the door openings are set from it; at the right end an alcove pilaster is joined in line to a
//           fixed front panel by two alcove brackets, and the panel goes into one-ear brackets on the right wall.
// Floor anchors are drawn threaded only up close; from further away they are plain rods, so their fine threads
// don't shimmer in wide shots. Hardware and tools stay generic (hardware.js). render.mjs calls window.frameAt(t) for
// every frame. Units are inches.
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
const STYLE = 'floor-mounted'
const UP = V(0, 1, 0), DOWN = V(0, -1, 0), FRONT = V(0, 0, 1), BACK = V(0, 0, -1), LEFT = V(-1, 0, 0), RIGHT = V(1, 0, 0)
// steel for the model: panels and doors 1", pilasters 1-1/4"; a satin powder coat
const PT = 1, T = 1.25
const FACE = '#64788c', SEAM = '#34404b', CORE = '#c9a46c'
// the alcove: its side walls return this far in front of the pilaster faces
const RET = 20
// the right end of the front: an alcove pilaster this wide, then an in-line front panel to the right wall
const AP_W = 5, FP_LEN = 30, FP_GAP = 0.5, FP_WALL = 1
const RUN = 156.5 + AP_W + FP_GAP + FP_LEN + FP_WALL, MID = RUN / 2
const FP = { x0: 156.5 + AP_W + FP_GAP, x1: RUN - FP_WALL, y0: 12, y1: 70 }

// ---------- timeline ----------
// [start, title, caption lines [t, text] relative to the step]. Captions are also the narration: about 2.8 words a
// second, each line done before the next starts (node voiceover/extract.mjs checks it).
const STEPS = [
  [6, 'Check the alcove and the parts', [[0.3, 'First, check the alcove against the approved drawings.'], [4.1, 'Measure wall to wall near the top, middle and floor.'], [8.1, 'The walls need solid backing, and the floor sound concrete.'], [12.2, 'Steel shells over a honeycomb core, reinforced where hardware fixes.'], [18.3, 'Keep the steel wrapped and flat: it dents and scratches.']]],
  [28, 'Lay out the stalls', [[0.3, 'Mark the pilaster line from wall to wall,'], [3.8, 'each panel line back to the wall,'], [6.8, 'every anchor point,'], [8.8, 'and carry the lines up all three walls.']]],
  [40, 'Set the floor anchors', [[0.3, 'Floor anchor kit: threaded anchors, shoe clips, nuts and washers.'], [4.6, 'Drill the concrete at each anchor mark'], [7.8, 'and set an anchor in each hole.'], [11, 'A shoe clip, a washer and a nut clamp it down.'], [15.4, 'Then a second nut and washer: the leveling nut.'], [19, 'Set the rest the same way.'], [22, 'Bring every leveling nut to one level line,'], [25.6, 'taken from the highest point of the floor.']]],
  [69, 'Fix the wall brackets', [[0.3, 'Wall bracket kit: two-ear and one-ear brackets, screws and wall plugs.'], [5.2, 'Drill into the backing and push in a wall plug.'], [9.4, 'Screw a two-ear bracket to the back wall.'], [12.8, 'The panel slides in between its ears.'], [15.8, 'Repeat on every panel line, at each height.'], [19.2, 'One-ear brackets on the side walls hold the wall pilaster and the front panel.']]],
  [97, 'Set the panels in place', [[0.3, 'Rest each panel on blocks at the height on the drawings.'], [4.6, 'Carry steel parts flat and set them down gently.'], [8.2, 'Slide each panel into its brackets, the front panel too.']]],
  [109, 'Prepare the pilasters', [[0.3, 'Pilaster kit: U-brackets, sheet-metal screws, a leveling bracket and the shoe.'], [5.2, 'Screw the U-brackets on through pilot holes,'], [8.6, 'drilled through the back face only.'], [12, 'Screw a leveling bracket to the reinforced foot.'], [15.6, 'Slide the shoe on and tape it up for now.'], [19.8, 'The wall pilaster has no U-brackets.']]],
  [132, 'Stand the wall pilaster first', [[0.3, 'In an alcove, the pilaster at the wall goes up first.'], [4.6, 'Lower it onto its anchor. Washer and top nut on, finger tight.'], [9.4, 'Plumb it, with the gap to the wall on the drawings,'], [13.8, 'then screw it to the one-ear brackets through pilot holes.']]],
  [151, 'Lower the other pilasters', [[0.3, 'Lower the other pilasters onto their anchors, each panel between its brackets.'], [5, 'Then a washer and top nut on each, finger tight.'], [9.2, 'Lay a level across the tops and turn the leveling nuts until they line up.'], [15.2, 'Plumb each pilaster both ways.'], [17.6, 'Set each door opening to the drawings, working out from the wall pilaster.'], [23.6, 'Drill through each bracket into one face of the panel,'], [27.8, 'and drive a sheet-metal screw from each side.'], [31.4, 'Alcove brackets join the end pilaster to the front panel, in line.']]],
  [188, 'Tighten and test', [[0.3, 'Tighten the top nuts on every anchor,'], [3.6, 'fix each panel to its wall brackets, and take the blocks out.'], [8.4, 'No headrail: each pilaster stands on its own anchors.'], [12.8, 'Push each pilaster top. It should feel firm, with no rocking.']]],
  [205, 'Lower the shoes', [[0.3, 'Lower each shoe until it snaps over its clip,'], [4.4, 'and check that it sits flat on the floor.']]],
  [213, 'Hang the doors', [[0.3, 'Door hardware: wrap-around hinges, latch, keeper, pull, coat hook and through-bolts.'], [5.5, 'Bolt the hinge halves through the pilaster, where it is reinforced,'], [10.5, 'hang the door,'], [12.5, 'and screw the wrap-around halves around its edge.'], [19.5, 'Screw the latch on through pilot holes, and bolt the keeper through.'], [24.5, 'Then the coat hook,'], [27, 'and the pull on the outside.'], [31, 'The accessible stall\'s door closes on its own.'], [34.4, 'Adjust each door until the gaps are even.']]],
  [251, 'Touch up, check and clean', [[0.3, 'Test every latch, including from outside.'], [3, 'Touch up small scratches with matching paint, where your specs allow it.'], [7.8, 'Clean with mild soap and water.']]],
]
const END0 = 261, DURATION = 271
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how floor mounted steel partitions go together in an alcove.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Always follow the manufacturer\'s instructions for your order.'],
]
// kit cards: [start, end, title, items [name, make, size, spin]]
const KITS = [
  [S[1] + 12, S[1] + 18.2, 'Powder coated steel', [['Panel', () => steelSample(PT, 'closed'), 6, -0.06], ['Inside: honeycomb core', () => steelSample(PT, 'open'), 6, -0.06], ['Pilaster, reinforced inside', () => steelSample(T, 'plate'), 6, -0.06]]],
  [S[3] + 0.4, S[3] + 4.4, 'Floor anchor kit', [['Threaded anchor', () => HW.stud(3)], ['Shoe clip', () => HW.shoeClipSprung(), 3.6], ['Nuts', () => HW.nut(), 3.4], ['Washers', () => HW.washer(), 3.6]]],
  [S[4] + 0.4, S[4] + 4.8, 'Wall bracket kit', [['Two-ear bracket', () => HW.channel(PT, 1.5, 2.4)], ['One-ear bracket', () => HW.angle(1.5, 1.5, 2.4)], ['Screws', () => HW.screw(1.1)], ['Wall plugs', () => HW.plug()]]],
  [S[6] + 0.4, S[6] + 4.6, 'Pilaster kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['Sheet-metal screws', () => HW.screw(0.6)], ['Leveling bracket', () => levelBracket(8)], ['Shoe', () => HW.shoe()]]],
  [S[8] + 31.2, S[8] + 33.8, 'Alcove brackets', [['Alcove bracket', () => { const g = new THREE.Group(), b = alcoveBracket(); b.rotation.x = 1.2; g.add(b); return g }, 4.4], ['Sheet-metal screws', () => HW.screw(0.6), 3.6]]],
  [S[11] + 0.4, S[11] + 5.2, 'Door hardware', [['Wrap-around hinge', () => hingeSet()], ['Latch', () => HW.slideLatch()], ['Keeper', () => HW.keeper()], ['Pull', () => HW.pull()], ['Coat hook', () => HW.coatHook()], ['Barrel nuts', () => HW.barrelNut(), 3.6]]],
]

// ---------- camera ----------
// Pilaster tops are at 70 and the ceiling at 96: moving into or out of a stall the camera goes through a door opening
// or over the line of pilasters above 80, never through a panel, door or pilaster.
const P2 = 90.5 // centre of the third pilaster, the one most close-ups use
const PX = 95.75 // the panel line the bracket close-ups use
const D = 61.25
const DROP = 12 // pilasters are prepared this far up, then lowered onto their anchors
const CAM = [
  [0, [MID + 30, 80, 340], [MID, 40, -20], 40],
  // step 1: the alcove, wall to wall, the backing and the floor
  [S[1], [MID + 10, 86, 300], [MID, 24, -24], 40],
  [S[1] + 4, [MID, 66, 250], [MID, 46, -10], 40],
  [S[1] + 8, [MID - 10, 74, 190], [MID - 6, 34, -34], 40],
  [S[1] + 11.4, [MID - 12, 72, 180], [MID - 6, 34, -34], 40],
  [S[1] + 18.6, [MID + 20, 90, 240], [MID, 20, -24], 40],
  // step 2
  [S[2] + 0.5, [MID + 10, 86, 262], [MID, 0, -24], 40],
  [S[2] + 6, [MID + 6, 84, 210], [MID, 20, -40], 40],
  [S[2] + 11.5, [MID + 2, 80, 196], [MID, 30, -40], 40],
  // step 3: the third pilaster's two anchors in close-up; the rest along the front line, straight on; then low along
  // the front for the level line
  [S[3] + 4.6, [P2 + 7, 7.5, 12], [P2 + 0.6, 1.4, -0.6], 40],
  [S[3] + 17.4, [P2 + 6, 7, 11], [P2 + 0.6, 1.4, -0.6], 40],
  [S[3] + 19.4, [26, 14, 34], [26, 0.5, -1.5], 40],
  [S[3] + 22.6, [150, 14, 34], [150, 0.5, -1.5], 40],
  [S[3] + 23.6, [RUN - 8, 9, 32], [MID - 30, 0.8, -1], 40],
  [S[3] + 28.6, [RUN - 12, 9.5, 30], [MID - 34, 0.8, -1], 40],
  // step 4: a two-ear bracket in close-up, the back wall straight on, a one-ear bracket on the left wall, the right wall
  [S[4] + 4.8, [PX + 7, 67.5, -D + 10], [PX, 64, -61], 40],
  [S[4] + 13, [PX + 5, 66.5, -D + 8.5], [PX, 64, -61], 40],
  [S[4] + 14.4, [PX + 30, 44, 32], [PX + 24, 41, -61], 52],
  [S[4] + 18.6, [MID - 40, 44, 32], [MID - 46, 41, -61], 52],
  [S[4] + 19.6, [15, 68, -9], [0.3, 64, -2.2], 40],
  [S[4] + 26.4, [13, 67, -8], [0.3, 64, -2.2], 40],
  [S[4] + 27, [RUN - 72, 42, -10], [RUN, 41, -4], 52],
  [S[4] + 28.8, [RUN - 70, 42, -10], [RUN, 41, -4], 52],
  // step 5: panels drop in
  [S[5] + 3, [RUN + 20, 150, 120], [MID - 6, 20, -36], 40],
  [S[5] + 11.5, [RUN + 8, 146, 110], [MID - 6, 20, -36], 40],
  // step 6: the raised pilaster's U-bracket from inside stall 2, out through the door opening to its foot, then wide
  [S[6] + 4.8, [PX - 15, 80, -16], [PX - 0.5, 75.5, -1.5], 40],
  [S[6] + 11.2, [PX - 12, 79, -13], [PX - 0.5, 75.5, -1.5], 40],
  [S[6] + 11.9, [72, 62, 10], [P2, 30, -1], 40],
  [S[6] + 12.5, [P2 + 12, 19, 20], [P2, 13.6, 0], 40],
  [S[6] + 19.6, [P2 + 10, 18.5, 18], [P2, 13.6, 0], 40],
  [S[6] + 20.4, [MID + 30, 64, 300], [MID, 40, -14], 40],
  [S[6] + 23, [MID + 22, 64, 286], [MID, 40, -14], 40],
  // step 7: the wall pilaster comes down, its foot, plumb, its one-ear brackets from inside stall 1
  [S[7] + 0.6, [46, 62, 110], [4, 40, -6], 40],
  [S[7] + 3, [44, 60, 104], [4, 38, -6], 40],
  [S[7] + 4, [16, 9, 17], [1.9, 1.3, -0.6], 40],
  [S[7] + 8.6, [15, 8.5, 16], [1.9, 1.3, -0.6], 40],
  [S[7] + 9.4, [46, 62, 110], [4, 42, -6], 40],
  [S[7] + 12.6, [40, 60, 100], [4, 44, -6], 40],
  [S[7] + 13.4, [15, 69, -11], [0.9, 64, -1.6], 40],
  [S[7] + 19, [14, 68, -10], [0.9, 64, -1.6], 40],
  // step 8: the pilasters come down, top nuts at the third, level across the tops, plumb, openings; screws through
  // the bracket into the panel from both sides; the alcove brackets from inside the end stall
  [S[8] + 0.4, [RUN * 0.62, 56, 200], [MID + 10, 40, -4], 40],
  [S[8] + 3.6, [RUN * 0.6, 56, 196], [MID + 10, 40, -4], 40],
  [S[8] + 4.4, [P2 + 7, 8, 12], [P2 + 0.6, 1.6, -0.6], 40],
  [S[8] + 8.6, [P2 + 6, 7.5, 11], [P2 + 0.6, 1.6, -0.6], 40],
  [S[8] + 9.4, [118, 52, 150], [108, 64, -4], 40],
  [S[8] + 14.6, [104, 54, 156], [100, 62, -4], 40],
  [S[8] + 15.4, [P2 + 22, 50, 140], [P2 - 4, 40, -4], 40],
  [S[8] + 17.2, [P2 + 14, 52, 146], [P2 - 8, 40, -4], 40],
  [S[8] + 18, [MID + 6, 58, 214], [MID, 50, -4], 40],
  [S[8] + 22.6, [MID + 2, 58, 208], [MID, 50, -4], 40],
  [S[8] + 23.3, [76, 72, 4], [PX - 2, 64, -2], 40],
  [S[8] + 23.9, [PX - 12, 68, -14], [PX - 0.4, 64, -1.85], 40],
  [S[8] + 27.4, [PX - 10, 67, -12], [PX - 0.4, 64, -1.85], 40],
  [S[8] + 28.2, [PX, 80, -12], [PX, 64, -1.85], 40],
  [S[8] + 29, [PX + 10, 67, -12], [PX + 0.4, 64, -1.85], 40],
  [S[8] + 31, [PX + 9, 66.5, -11], [PX + 0.4, 64, -1.85], 40],
  [S[8] + 33.9, [150, 70, -14], [FP.x0 - 0.25, 63, -1.3], 40],
  [S[8] + 37, [151, 69, -13], [FP.x0 - 0.25, 63, -1.3], 40],
  // step 9: the top nuts tightened, the blocks out, the whole run, the push test
  [S[9] + 0.2, [P2 + 9, 6.5, 17], [P2 + 0.6, 1.8, -0.6], 40],
  [S[9] + 3.2, [P2 + 7.5, 6, 15], [P2 + 0.6, 1.8, -0.6], 40],
  [S[9] + 4, [MID + 30, 92, 100], [MID - 6, 34, -40], 44],
  [S[9] + 7.6, [MID + 22, 88, 96], [MID - 10, 34, -40], 44],
  [S[9] + 8.4, [MID + 30, 64, 290], [MID, 40, -14], 40],
  [S[9] + 12.2, [MID + 16, 62, 270], [MID, 40, -14], 40],
  [S[9] + 13, [P2 + 44, 66, 130], [P2, 44, -4], 40],
  [S[9] + 16.8, [P2 + 34, 64, 120], [P2, 44, -4], 40],
  // step 10: shoes down, one over its clip
  [S[10] + 0.4, [RUN * 0.66, 48, 178], [RUN * 0.6, 22, -4], 40],
  [S[10] + 1.6, [P2 + 18, 14, 28], [P2 + 2, 3, 0], 40],
  [S[10] + 7.8, [P2 + 16, 13, 25], [P2 + 2, 3, 0], 40],
  // step 11: hinge halves on the wall pilaster, the door, its wrap-around halves; latch and keeper from inside; the
  // pull; the swing
  [S[11] + 5.6, [16, 66, 26], [2.8, 61, 0], 40],
  [S[11] + 9.6, [15, 64, 30], [3.6, 56, 0], 40],
  [S[11] + 11, [20, 62, 34], [5, 58, -0.5], 40],
  [S[11] + 16, [19, 61, 32], [5, 56, -0.5], 40],
  [S[11] + 18, [RUN * 0.3, 70, 120], [RUN * 0.2, 50, -2], 40],
  [S[11] + 19.2, [24, 88, 6], [32, 52, -12], 40],
  [S[11] + 20.4, [30, 47, -13], [37.5, 42, -1.2], 40],
  [S[11] + 22.2, [31, 47, -12], [37.5, 42, -1.2], 40],
  [S[11] + 23.6, [33, 46, -12], [39.5, 41, -1.3], 40],
  [S[11] + 24.8, [29, 61, -16], [21.5, 63, -1.2], 40],
  [S[11] + 26.4, [28, 61, -15], [21.5, 63, -1.2], 40],
  [S[11] + 27.3, [30, 88, 4], [32, 56, -6], 40],
  [S[11] + 28.5, [44, 50, 32], [31, 41, 0], 40],
  [S[11] + 30.6, [45, 51, 35], [31, 41, 0], 40],
  [S[11] + 31.5, [46, 62, 96], [16, 46, 6], 40],
  [S[11] + 34.2, [44, 62, 92], [16, 46, 6], 40],
  [S[11] + 35.2, [RUN * 0.34, 58, 160], [RUN * 0.22, 44, -2], 40],
  [S[11] + 37.6, [RUN * 0.38, 58, 168], [RUN * 0.25, 44, -2], 40],
  // step 12: the latch from outside, the scratch touched up, then the whole alcove
  [S[12] + 0.6, [62, 50, 76], [32, 40, 0], 40],
  [S[12] + 2.6, [60, 50, 72], [32, 40, 0], 40],
  [S[12] + 3.4, [63, 52, 20], [71.6, 46.8, -0.1], 40],
  [S[12] + 7.4, [64, 51.5, 19], [71.6, 46.8, -0.1], 40],
  [S[12] + 8.2, [MID + 30, 64, 310], [MID, 46, -14], 40],
  [END0, [MID + 16, 62, 290], [MID, 48, -14], 40],
  [DURATION, [MID - 8, 62, 262], [MID, 48, -14], 40],
]

// pilasters come down in this order: the wall pilaster first (step 7), the rest in step 8
const PIL_IN = [S[7] + 1.6, S[8] + 0.5, S[8] + 0.95, S[8] + 1.4, S[8] + 1.85]
// when each other scene part goes in: [start, stagger per idx]; how long it glows as "this step"
const IN = { panel: [S[5] + 2.5, 0.5], fpanel: [S[5] + 4.5, 0], shoe: [S[6] + 16.4, 0.3], door: [S[11] + 10, 0.6], grab: [S[12] + 8, 0] }
const DOOR0_IN = S[11] + 10 // the accessible door; the others follow at S[11] + 16
const GLOW = { panel: [S[5] + 2.5, S[5] + 8], fpanel: [S[5] + 4.5, S[5] + 10], shoe: [S[10] + 0.5, S[11] - 0.3], door: [S[11] + 10, S[11] + 13] }
const SHOE_UP = 7, SHOE_DOWN = [S[10] + 1.5, 0.4]
const SWING = [S[11] + 31.2, S[11] + 33.4]
const SCRATCH = { x0: 69.8, x1: 73.4, y0: 46.2, y1: 47.4, fade: [S[12] + 4.6, S[12] + 6] }
// a pilaster turns see-through while the camera is on its foot, so the nuts inside it show: [pilaster, from, to]
const XRAYS = [[0, S[7] + 3.8, S[7] + 8.8], [2, S[8] + 4.2, S[8] + 8.8], [2, S[9] - 0.4, S[9] + 3.6]]
const xray = (idx, t) => Math.max(0, ...XRAYS.filter(([i]) => i === idx).map(([, a, b]) => win(t, a, b, 0.6, 0.6)))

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
// the formed edge of a steel shell: a seam line down the middle of each of the four edges. thinAxis: 'x' for panels,
// 'z' for pilasters and doors.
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
// a sample for the material card, 5" x 7", thickness t along z. 'closed': finished, the core showing at the cut top;
// 'open': the front face sheet lifted away from the core; 'plate': cut open with a reinforcing plate inside
function steelSample(t, kind) {
  const g = new THREE.Group(), s = 0.05, W = 5, H = 7
  const face = faceMat(), core = new THREE.MeshStandardMaterial({ map: honeycomb(), roughness: 0.9 }), edgeCore = new THREE.MeshStandardMaterial({ color: CORE, roughness: 0.9 })
  const B = (a, b, c) => new THREE.BoxGeometry(a, b, c)
  g.add(mesh(B(W - 2 * s, H - 0.02, t - 2 * s), [edgeCore, edgeCore, edgeCore, edgeCore, core, core]))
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
// alcove bracket: a small joggled strap across the back of the joint between the alcove pilaster and the in-line panel
// (the panel's back face sits a little in front of the pilaster's). Origin at the joint on the pilaster's back face, +y
// out of it; local +x runs towards the pilaster once placed with n = BACK.
function alcoveBracket() {
  const g = new THREE.Group(), m = HW.MAT.zinc, k = 0.1, j = (T - PT) / 2
  g.add(mesh(new THREE.BoxGeometry(1.6, k, 1.8), m, 0.9, k / 2, 0))
  g.add(mesh(new THREE.BoxGeometry(1.6, k, 1.8), m, -0.9, k / 2 - j, 0))
  g.add(mesh(new THREE.BoxGeometry(0.22, k + j, 1.8), m, 0, k / 2 - j / 2, 0))
  return g
}
// leveling bracket for the pilaster's foot: a formed angle, base under the foot (slots for the anchors), tab up its
// front face. With `screws` (the kit card) its two screws are in place.
const LB = (w) => HW.levelBracket(w, T, { tab: 1.4, side: 1, t: 0.12, tabZ: T / 2 + 0.06, far: T / 2 + 0.25, holeY: 0.9 })
const lbW = (p) => Math.max(2.4, p.w - 0.6)
const lbScrewX = (w) => [-w / 2 + 1.2, w / 2 - 1.2]
function levelBracket(w) {
  const g = LB(w)
  for (const x of lbScrewX(w)) { const s = HW.screw(0.6); s.rotation.x = Math.PI / 2; s.position.set(x, 0.9, T / 2 + 0.12); g.add(s) }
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
// a floor anchor: the threaded stud up close, a plain rod (the same size) from further away, where fine threads shimmer
const studs = []
function anchorStud() {
  const g = new THREE.Group(), th = HW.stud(2), r = 0.25
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.92, 2.05, 20), HW.MAT.zinc)
  rod.position.y = 2.05 / 2 - 0.05; rod.castShadow = true
  g.add(th, rod); studs.push({ g, th, rod })
  return g
}

// ---------- 3D ----------
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, ops, kits, fpanel, scratch, now = 0
const tagged = [], marks = [], wallMarks = [], supports = [], backing = [], pg = []
const anchors = [] // [x, z, pilaster index] of every anchor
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
  // two anchors about an inch in from each edge; a narrow pilaster takes one, centred
  spec.pilasters.forEach((p, i) => (p.w > 4 ? [p.x + 1.4, p.x + p.w - 1.4] : [p.x + p.w / 2]).forEach((x) => anchors.push([x, -T / 2, i])))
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
    // the scene's flat panel brackets are replaced by the hardware below
    if (o.userData.part === 'panel' && sz.x < 0.3) o.userData.part = 'hidden'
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
  // each pilaster's own frame: what is fixed to it before it stands (U-brackets, leveling bracket) comes down with it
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
// orange chalk lines: the pilaster line wall to wall, each panel line to the back wall, each pilaster's footprint, a
// cross at every anchor point; panel lines up the back wall and the pilaster line up both side walls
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
  anchors.forEach(([x, z], i) => { strip(x - 1.1, x + 1.1, z - 0.25, z + 0.25, 'x', 6.6 + i * 0.12); strip(x - 0.25, x + 0.25, z - 1.1, z + 1.1, 'z', 6.6 + i * 0.12) })
  const up = (px, side, order) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.renderOrder = 4
    if (side) s.rotation.y = side * Math.PI / 2
    s.userData = { px, side, order }; scene.add(s); wallMarks.push(s)
  }
  spec.panels.forEach((px, i) => up(px, 0, 8.4 + i * 0.3))
  up(0, 1, 9.4); up(spec.run, -1, 9.7)
}
function addSupports() {
  const { y0, front, backGap } = spec.panel
  const at = []
  for (const px of spec.panels) for (const z of [-front - 6, -spec.depth + backGap + 6]) at.push([px, z])
  at.push([(FP.x0 + FP.x1) / 2, -T / 2]) // the front panel rests on one block in the middle
  for (const [x, z] of at) {
    const b = HW.block(3.5, y0); b.position.set(x, 0, z); b.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true } })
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
  rect(8, 62, [0.08, 41, -T - 1], Math.PI / 2)
  rect(8, 62, [spec.run - 0.08, 41, -T / 2], -Math.PI / 2)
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
const pilOf = (px) => spec.pilasters.findIndex((p) => px > p.x && px < p.x + p.w)
const CLIP_Y = [63, 17] // alcove brackets, near the front panel's top and bottom (the upper one in close-up)
// the stack on each anchor, bottom to top: shoe clip, washer and nut clamping the anchor down; leveling nut and
// washer; the pilaster's leveling bracket; washer and top nut
const Y = { clip: 0, clampW: 0.05, clampN: 0.12, levN: 0.5, levW: 0.8, topW: 1.0, topN: 1.07 }
const earX = 0.06 + 0.9

// every fastening, in time order
function buildOps() {
  const wallZ = -D + 0.06 // the tiles sit 0.05 in front of the wall line
  const y0 = spec.pil.y0
  // --- step 3: anchors. Close-up at the third pilaster's two, then the rest while the camera pans along the front ---
  const clip = () => { const c = HW.shoeClipSprung(1.5, 1.1); c.scale.y = 0.8; return c }
  const t3 = S[3] + 5
  anchors.forEach(([x, z, i]) => {
    const pos = V(x, 0, z), at = (y) => V(x, y, z)
    if (i === 2) {
      const a = anchors.filter((n) => n[2] === 2).findIndex((n) => n[0] === x), t = t3 + a * 2.4
      ops.add(HW.drill(), pos, UP, t, { kind: 'tool', dur: 0.35, hold: 0.6, dist: 4, depth: 0.6, down: V(0, 0, 1) })
      ops.hole(pos, UP, t + 0.5, 0.26, t + 1.7)
      ops.add(anchorStud(), pos, UP, t + 1.4, { dist: 3, dur: 0.8 })
      ops.add(clip(), at(Y.clip), UP, S[3] + 11.2 + a * 0.4, { dist: 2.4, dur: 0.5, down: RIGHT })
      ops.add(HW.washer(0.6, 0.07), at(Y.clampW), UP, S[3] + 11.9 + a * 0.4, { dist: 2.4, dur: 0.5 })
      ops.add(HW.nut(0.42, 0.3), at(Y.clampN), UP, S[3] + 12.4 + a * 1.0, { dist: 2.4, dur: 0.9, spin: 3 })
      ops.add(HW.nut(0.42, 0.3), at(Y.levN), UP, S[3] + 15.6 + a * 0.6, { dist: 2.2, dur: 1, spin: 4 })
      ops.add(HW.washer(0.6, 0.06), at(Y.levW), UP, S[3] + 16.4 + a * 0.6, { dist: 1.8, dur: 0.6 })
    } else {
      // left of the close-up as the camera settles on the left end, right of it as the pan passes
      const t = x < P2 ? S[3] + 19 + x / 60 * 0.6 : S[3] + 19.6 + (x - 40) / 108 * 2.6
      ops.add(anchorStud(), pos, UP, t, { dist: 3, dur: 0.4 })
      ops.add(clip(), at(Y.clip), UP, t + 0.2, { dist: 2, dur: 0.3, down: RIGHT })
      ops.add(HW.washer(0.6, 0.07), at(Y.clampW), UP, t + 0.3, { dist: 2, dur: 0.3 })
      ops.add(HW.nut(0.42, 0.3), at(Y.clampN), UP, t + 0.4, { dist: 2, dur: 0.4, spin: 2 })
      ops.add(HW.nut(0.42, 0.3), at(Y.levN), UP, t + 0.55, { dist: 2, dur: 0.4, spin: 2 })
      ops.add(HW.washer(0.6, 0.06), at(Y.levW), UP, t + 0.7, { dist: 1.6, dur: 0.3 })
      PINGS.push([t + 0.5, [x, 0.6, z]])
    }
  })
  // --- step 4: two-ear brackets on the back wall (close-up at PX), one-ear brackets on the side walls (close-up on the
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
  wallBracket(PX, 64, S[4] + 5.2, true)
  // the rest go on right to left, each marked by a ring, while the camera pans along the back wall straight on
  let k = 0
  for (const px of [...spec.panels].reverse()) for (const y of [64, 18]) if (!(px === PX && y === 64)) {
    const t = S[4] + 15 + (k++) * 0.6
    wallBracket(px, y, t, false)
    PINGS.push([t + 0.45, [px, y, wallZ + 1]])
  }
  // one-ear brackets on the side walls: the base on the wall behind the part, the ear standing out along its back face
  // (left wall: the wall pilaster; right wall: the front panel)
  const oneEar = (side, y, t, detailed) => {
    const n = side < 0 ? RIGHT : LEFT, x = side < 0 ? 0.06 : spec.run - 0.06
    const zEar = side < 0 ? -T : -T / 2 - PT / 2, zPlug = zEar - 0.85
    const holes = [y + 0.6, y - 0.6].map((hy) => V(x, hy, zPlug))
    if (detailed) {
      holes.forEach((h, i) => HW.drillPlug(ops, h, n, t + i * 1.9, { down: DOWN }))
      ops.add(sidedAngle(1.5, 1.5, 2.4, n, BACK), V(x, y, zEar), n, t + 4, { dist: 4, dur: 0.6 })
      holes.forEach((h, i) => HW.driveScrew(ops, h.clone().addScaledVector(n, 0.12), n, t + 4.9 + i * 1.6))
    } else {
      ops.add(sidedAngle(1.5, 1.5, 2.4, n, BACK), V(x, y, zEar), n, t, { dist: 5, dur: 0.5 })
      holes.forEach((h) => ops.add(HW.screw(1), h.clone().addScaledVector(n, 0.12), n, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  }
  oneEar(-1, 64, S[4] + 19.6, true)
  oneEar(-1, 18, S[4] + 26.5, false)
  ;[64, 18].forEach((y, i) => { oneEar(1, y, S[4] + 27.3 + i * 0.5, false); PINGS.push([S[4] + 27.75 + i * 0.5, [spec.run - 0.8, y, -T / 2 - PT / 2 - 0.6]]) })
  // --- step 6: on each raised pilaster, the U-brackets on its back (pilot holes first), the leveling bracket on its
  // foot. Close-ups on the third pilaster ---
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
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) pilBracket(px, y, S[6] + 11 + (k++) * 0.12, false)
  spec.pilasters.forEach((p, i) => {
    const w = lbW(p), cx = p.x + p.w / 2, t = i === 2 ? S[6] + 12.6 : S[6] + 16 + i * 0.15
    // it comes up under the foot from below
    ops.add(slideOn(LB(w), UP, DOWN), V(cx, y0 - 0.07, -T / 2), DOWN, t, { dist: 3, dur: 0.6, parent: pg[i] })
    lbScrewX(w).forEach((dx, j) => {
      const at = V(cx + dx, y0 - 0.07 + 0.9, 0.12)
      if (i === 2) HW.driveScrew(ops, at, FRONT, t + 0.8 + j * 1.5, { len: 0.6, parent: pg[i] })
      else ops.add(HW.screw(0.6), at, FRONT, t + 0.3, { dist: 1, dur: 0.3, spin: 2, parent: pg[i] })
    })
  })
  // --- step 7: the wall pilaster's washer and top nut, then its one-ear brackets (pilot holes through the ear into its
  // back face) ---
  const topNut = (x, z, t, detailed) => {
    ops.add(HW.washer(0.6, 0.07), V(x, Y.topW, z), UP, t, { dist: 2, dur: 0.5 })
    ops.add(HW.nut(0.42, 0.3), V(x, Y.topN, z), UP, t + 0.4, { dist: 2, dur: detailed ? 0.9 : 0.5, spin: detailed ? 3 : 2 })
  }
  anchors.filter((n) => n[2] === 0).forEach(([x, z]) => topNut(x, z, S[7] + 4.8, true))
  BR_Y.forEach((y) => [0.6, -0.6].forEach((dy, j) => {
    const at = V(earX, y + dy, -T - 0.12)
    if (y === 64) {
      ops.add(HW.drill(), at, BACK, S[7] + 14 + j * 2.4, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.15 })
      HW.driveScrew(ops, at, BACK, S[7] + 15 + j * 2.4, { len: 0.5 })
    } else ops.add(HW.screw(0.5), at, BACK, S[7] + 18.6 + j * 0.2, { dist: 1, dur: 0.4, spin: 2 })
  }))
  // --- step 8: top nuts on the other anchors (close-up at the third), a level across two tops, a level upright, then
  // the panel to pilaster brackets: pilot holes through the ears into one face of the panel, a sheet-metal screw from
  // each side (close-up at PX); the alcove brackets ---
  k = 0
  anchors.forEach(([x, z, i]) => {
    if (i === 0) return
    const a = anchors.filter((n) => n[2] === i).findIndex((n) => n[0] === x)
    if (i === 2) topNut(x, z, S[8] + 5.2 + a * 1.4, true)
    else topNut(x, z, S[8] + 6.6 + (k++) * 0.1, false)
  })
  const p2 = spec.pilasters[2], p3 = spec.pilasters[3], y1 = spec.pil.y1
  ops.add(HW.level(44), V((p2.x + p2.w / 2 + p3.x + p3.w / 2) / 2, y1, -T / 2), UP, S[8] + 9.6, { dist: 5, dur: 0.7, until: S[8] + 14.8 })
  ops.add(HW.level(30), V(p2.x + p2.w - 1.6, 36, 0), FRONT, S[8] + 15.4, { dist: 5, dur: 0.6, down: V(1, 0, 0), until: S[8] + 17.8 })
  const bz = pilZ - 1.1, tb = S[8] + 24
  ops.add(HW.drill(), V(PX - EAR, 64, bz), LEFT, tb, { kind: 'tool', dur: 0.35, hold: 0.7, dist: 3.5, depth: 0.25 })
  ops.hole(V(PX - EAR, 64, bz), LEFT, tb + 0.6, 0.09, tb + 1.8)
  HW.driveScrew(ops, V(PX - EAR, 64, bz), LEFT, tb + 1.7, { len: 0.6, down: DOWN })
  HW.driveScrew(ops, V(PX + EAR, 64, bz), RIGHT, tb + 5.4, { len: 0.6, down: DOWN })
  const panelScrews = (px, y, z, t) => {
    ops.add(HW.screw(0.6), V(px - EAR, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 })
    ops.add(HW.screw(0.6), V(px + EAR, y, z), RIGHT, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  }
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) panelScrews(px, y, bz, S[8] + 30.4 + (k++) * 0.15)
  // alcove brackets: on the back, one leg on the alcove pilaster's back face, the other on the front panel's back face
  const ap = spec.pilasters[4], cx = (ap.x + ap.w + FP.x0) / 2
  CLIP_Y.forEach((y, n) => {
    const t = S[8] + 34 + n * 2.3
    ops.add(alcoveBracket(), V(cx, y, -T), BACK, t, { dist: 3, dur: 0.5 })
    ;[[ap.x + ap.w - 0.8, -T - 0.12], [FP.x0 + 0.8, -T / 2 - PT / 2 - 0.1]].forEach(([x, z], j) => {
      if (n === 0) HW.driveScrew(ops, V(x, y, z), BACK, t + 0.8 + j * 1.1, { len: 0.5, tool: j === 0 })
      else ops.add(HW.screw(0.5), V(x, y, z), BACK, t + 0.6 + j * 0.2, { dist: 1, dur: 0.4, spin: 2 })
    })
  })
  // --- step 9: a wrench on the third pilaster's top nuts; panels to the back wall brackets; the front panel to its
  // one-ear brackets on the right wall ---
  anchors.filter((n) => n[2] === 2).forEach(([x, z], j) => ops.add(HW.wrench(), V(x, Y.topN + 0.15, z), UP, S[9] + 0.6 + j * 1.4, { kind: 'tool', dur: 0.3, hold: 0.8, dist: 2.5, swing: 0.7, down: V(1, 0, 0.6) }))
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) panelScrews(px, y, wallZ + 1.1, S[9] + 4.2 + (k++) * 0.15)
  BR_Y.forEach((y, j) => [0.6, -0.6].forEach((dy, m) => ops.add(HW.screw(0.5), V(spec.run - 0.96, y + dy, -T / 2 - PT / 2 - 0.12), BACK, S[9] + 4.8 + j * 0.3 + m * 0.1, { dist: 1, dur: 0.4, spin: 2 })))
  // --- step 11: hinge halves bolted through the wall pilaster, the wrap-around halves on the door's edge, latch,
  // keeper, coat hook, pull ---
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
  // the wrap-around halves ride on the door (parent door0), so they swing with it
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
  // latch into pilot holes on the inside face; keeper bolted through the next pilaster; coat hook; pull bolted through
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
  ops.add(HW.touchUp(FACE), sc, V(0.45, 0.35, 1), S[12] + 3.8, { kind: 'tool', dur: 0.5, hold: 2.2, dist: 5, swing: 0.25 })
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
    if (part === 'contact') { ms[0].opacity = 0.7 * clamp((t - SHOE_DOWN[0] - idx * SHOE_DOWN[1] - 0.6) / 0.4); o.visible = ms[0].opacity > 0.01; continue }
    if (part === 'ceiling' || part === 'downlight') {
      const c = clamp((104 - camera.position.y) / 8)
      if (part === 'ceiling') { ms[0].opacity = c; ms[0].depthWrite = c > 0.99; o.visible = c > 0.01 } else o.visible = c > 0.5
      continue
    }
    let op = clamp(k * 1.4)
    // a pilaster turns see-through while the camera is on its foot
    const xr = part === 'pilaster' ? xray(idx, t) : 0
    op *= 1 - 0.72 * xr
    o.visible = op > 0.01
    o.position.set(o.userData.p0.x + dx, o.userData.p0.y + dy, o.userData.p0.z)
    if (dx || (dy && o.visible)) moving = true
    const gi = glowOf(part, idx, t) * 0.85
    for (const m of ms) {
      m.opacity = op
      if (part === 'pilaster') m.depthWrite = xr < 0.01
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
    const v = clamp((t - IN.panel[0] + 1 - Math.floor(i / 2) * 0.5) / 0.5) * (1 - clamp((t - S[9] - 5.6) / 0.8))
    b.traverse((m) => { if (m.isMesh) m.material.opacity = v }); b.visible = v > 0.01
  })
  // wall backing in step 1 and while the wall brackets go up
  const bk = win(t, S[1] + 8, S[2], 1, 1) + win(t, S[4] + 4.8, S[4] + 26, 0.6, 1)
  backing.forEach((o) => {
    const v = bk * (0.8 + 0.2 * Math.sin(t * 3))
    o.material.opacity = (o.isLineSegments ? 1 : 0.3) * v; o.visible = v > 0.01
  })
  // the scratch: seen from step 11 on, gone once the paint is on
  scratch.visible = t > S[11] + 30 && t < SCRATCH.fade[1]
  scratch.material.opacity = 1 - clamp((t - SCRATCH.fade[0]) / (SCRATCH.fade[1] - SCRATCH.fade[0]))
  if (ops.update(t)) moving = true
  // floor anchors: threaded up close, a plain rod from further away
  const w = new THREE.Vector3()
  for (const s of studs) { s.g.getWorldPosition(w); const near = camera.position.distanceTo(w) < 30; s.th.visible = near; s.rod.visible = !near }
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
const AN = (j, i = 2) => anchors.filter((n) => n[2] === i)[j]
const LABELS = [
  [S[1] + 4.6, S[1] + 8, () => [MID, 46, 2], 'Wall to wall, at three heights', 80, -150],
  [S[1] + 8.6, S[1] + 11.6, () => [0.1, 50, -T - 1], 'Solid backing in the side walls too', 120, -140],
  [S[1] + 9.4, S[1] + 11.6, () => [MID + 20, 0.1, -40], 'Sound concrete floor', 60, -110],
  [S[2] + 7.4, S[2] + 11.6, () => [AN(0)[0], 0.1, AN(0)[1]], 'Anchor point', 70, -110],
  [S[2] + 9.6, S[3] - 0.2, () => [0.1, 60, -T / 2], 'Pilaster line up the side wall', 110, -110],
  [S[3] + 8.6, S[3] + 11, () => [AN(0)[0], 1.6, AN(0)[1]], 'Threaded anchor in the concrete', 70, -130],
  [S[3] + 11.6, S[3] + 12.8, () => [AN(0)[0] + 0.3, 0.4, AN(0)[1] + 0.7], 'Shoe clip', -70, -120],
  [S[3] + 13.2, S[3] + 15.4, () => [AN(0)[0] + 0.3, 0.3, AN(0)[1] + 0.4], 'Clamped to the floor', 70, -120],
  [S[3] + 16.6, S[3] + 18.4, () => [AN(1)[0] - 0.3, 0.68, AN(1)[1] + 0.4], 'Leveling nut', -80, -120],
  [S[3] + 24.2, S[4] - 0.3, () => [anchors[2][0], 0.85, anchors[2][1]], 'Leveling nuts on one level line', 40, -120],
  [S[4] + 6.6, S[4] + 9.2, () => [PX + HOLE, 63.4, -spec.depth], 'Wall plug in the backing', 90, -150],
  [S[4] + 10, S[4] + 12.6, () => [PX + HOLE + 0.3, 65, -spec.depth + 0.2], 'Two-ear bracket', 120, -140],
  [S[4] + 12.8, S[4] + 14.2, () => [PX, 64.6, -spec.depth + 1.2], 'The panel goes between the ears', -120, -150],
  [S[4] + 24.8, S[4] + 26.4, () => [0.9, 65, -T - 0.06], 'One-ear bracket for the wall pilaster', 90, -150],
  [S[4] + 27.8, S[5] - 0.2, () => [spec.run - 0.9, 64, -T / 2 - PT / 2 - 0.1], 'Front panel brackets', -90, -130],
  [S[5] + 4, S[5] + 8.5, () => [spec.panels[1], spec.panel.y0 * 0.5, -spec.panel.front - 6], 'Block holds the height', 90, -120],
  [S[5] + 7.2, S[5] + 11.4, () => [(FP.x0 + FP.x1) / 2, FP.y1, -T / 2], 'Fixed front panel, in line', -60, -110],
  [S[6] + 6.2, S[6] + 8.4, () => [PX + HOLE, 64.6 + DROP, -T - 0.12], 'U-bracket', 80, -140],
  [S[6] + 8.8, S[6] + 11, () => [PX - HOLE, 64.6 + DROP, -T - 0.12], 'Pilot hole: back face only', -80, -150],
  [S[6] + 13.2, S[6] + 15.8, () => [P2 + 3, spec.pil.y0 + DROP + 0.3, 0.2], 'Leveling bracket on the reinforced foot', 70, -110],
  [S[6] + 17.8, S[6] + 19.8, () => [P2 - 3, spec.pil.y0 + DROP + SHOE_UP + 2, spec.shoeOver], 'Shoe taped up for now', 70, -110],
  [S[7] + 6, S[7] + 8.6, () => [AN(0, 0)[0], Y.topN + 0.2, AN(0, 0)[1] + 0.3], 'Washer and top nut, finger tight', 70, -120],
  [S[7] + 9.8, S[7] + 13, () => [pil(0).x + pil(0).w, 46, 0.2], 'Plumb, gap to the wall as drawn', 80, -100],
  [S[7] + 15.4, S[7] + 18.6, () => [earX, 64.6, -T - 0.12], 'Screwed into the back face', 90, -140],
  [S[8] + 6, S[8] + 8.6, () => [AN(0)[0], Y.topN + 0.2, AN(0)[1] + 0.3], 'Top nut, finger tight', 70, -120],
  [S[8] + 10.4, S[8] + 14.6, () => [pil(3).x + pil(3).w / 2, spec.pil.y1 + 1.4, 0], 'Tops level with each other', 60, -110],
  [S[8] + 15.8, S[8] + 17.6, () => [pil(2).x + pil(2).w, 44, 0], 'Plumb both ways', 80, -100],
  [S[8] + 18.4, S[8] + 22.8, () => [(pil(1).x + pil(1).w + pil(2).x) / 2, 74, 0], 'Door openings to the drawings', -60, -110],
  [S[8] + 18.8, S[8] + 22.8, () => [(FP.x0 + FP.x1) / 2, 50, 0], 'Fixed front panel', 40, 110],
  [S[8] + 24.8, S[8] + 26.8, () => [PX - EAR, 64, -T - 1.1], 'Pilot hole into one face', -60, -140],
  [S[8] + 29.4, S[8] + 31, () => [PX + EAR + 0.1, 64, -T - 1.1], 'A screw from each side', 60, -140],
  [S[8] + 35.2, S[9] - 0.2, () => [(pil(4).x + pil(4).w + FP.x0) / 2, 63, -T - 0.2], 'Alcove bracket', 70, -110],
  [S[9] + 1.2, S[9] + 3.4, () => [AN(0)[0], Y.topN + 0.2, AN(0)[1] + 0.3], 'Tightened', 70, -120],
  [S[9] + 8.8, S[9] + 12.6, () => [P2, 4, 0.3], 'No headrail: each pilaster stands on its anchors', 60, -150],
  [S[9] + 13.8, S[10] - 0.3, () => [P2, spec.pil.y1 - 2, 0.6], 'Firm, no rocking at the floor', 70, -100],
  [S[10] + 4, S[11] - 0.4, () => [pil(2).x + 3, 2, spec.shoeOver], 'Shoe snapped onto its clip', 70, -120],
  [S[11] + 6.2, S[11] + 9.8, () => [spec.doors[0].x - 0.7, spec.hinge.tops[0] - 2, 0.2], 'Bolted through, reinforced inside', 80, -100],
  [S[11] + 13.2, S[11] + 16.4, () => [spec.doors[0].x + 1.2, spec.hinge.tops[0] - 2, 0], 'Wraps around the door edge', 90, -110],
  [S[11] + 20.6, S[11] + 22.2, () => [spec.doors[0].x + spec.doors[0].w - 2.6, spec.latch.y, -1.4], 'Latch', -60, -120],
  [S[11] + 22.8, S[11] + 24.4, () => [spec.pilasters[1].x + 0.55, spec.latch.y, -T - 0.5], 'Keeper', 70, -120],
  [S[11] + 25.2, S[11] + 27, () => [spec.doors[0].x + spec.doors[0].w / 2, 65, -1.7], 'Coat hook', 70, -100],
  [S[11] + 28.9, S[11] + 30.8, () => [spec.doors[0].x + spec.doors[0].w - spec.pull.fromEdge + spec.pull.w / 2, spec.pull.top - 1, 1.4], 'Pull', 70, -100],
  [S[11] + 31.2, S[11] + 34.2, () => [spec.doors[0].x, spec.hinge.tops[0] - 2, 0.4], 'Hinges set the resting position', 70, -80],
  [S[11] + 35.6, S[12] - 0.3, () => [pil(2).x - 0.15, 46, 0.3], 'Even gaps', 70, -110],
  [S[12] + 0.8, S[12] + 2.9, () => [spec.doors[0].x + spec.doors[0].w - spec.latch.fromEdge, spec.latch.y, 0.6], 'Opens from outside in an emergency', 60, -110],
  [S[12] + 3.4, S[12] + 4.4, () => [SCRATCH.x0 + 0.6, SCRATCH.y0 + 0.2, -0.1], 'Small scratch', -60, -120],
  [S[12] + 4.8, S[12] + 7.3, () => [SCRATCH.x0 + 0.6, SCRATCH.y0 + 0.2, -0.1], 'Thin coat of matching paint', -60, -120],
  [S[12] + 8.8, END0 - 0.2, () => [(FP.x0 + FP.x1) / 2, 50, 0], 'Fixed front panel', -40, -130],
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
  const y1 = spec.pil.y1 + 0.4
  // step 1: wall to wall near the top, the middle and the floor
  ;[86, 46, 6].forEach((y, i) => {
    const r = win(t, S[1] + 4.2 + i * 0.5, S[1] + 8.4, 0.5, 0.5)
    if (r > 0) s += dim([0.2, y, 1], [spec.run - 0.2, y, 1], r, ease((t - S[1] - 4.2 - i * 0.5) / 1))
  })
  // step 3: the level line across the leveling nuts
  let r = win(t, S[3] + 23.6, S[4] - 0.3, 0.6, 0.4)
  if (r > 0) { const a = anchors[0], b = anchors[anchors.length - 1]; s += dashed([a[0] - 1, Y.levW + 0.06, a[1]], [b[0] + 3, Y.levW + 0.06, b[1]], r, ease((t - S[3] - 23.6) / 2)) }
  // step 7: the wall pilaster plumb
  r = win(t, S[7] + 9.4, S[7] + 13, 0.5, 0.4)
  if (r > 0) s += dashed([pil(0).x + pil(0).w + 0.2, y1, 0.2], [pil(0).x + pil(0).w + 0.2, 0.5, 0.2], r, ease((t - S[7] - 9.4) / 1.2))
  // step 8: plumb, then every door opening
  r = win(t, S[8] + 15.4, S[8] + 17.8, 0.5, 0.4)
  if (r > 0) s += dashed([pil(2).x + pil(2).w + 0.2, y1, 0.2], [pil(2).x + pil(2).w + 0.2, 0.5, 0.2], r, ease((t - S[8] - 15.4) / 1.2))
  spec.doors.forEach((d, i) => {
    const r = win(t, S[8] + 18 + i * 0.6, S[8] + 23, 0.5, 0.3)
    if (r > 0) s += dim([d.x, 74, 0.3], [d.x + d.w, 74, 0.3], r)
  })
  // step 9: a push arrow towards a pilaster top, pulsing
  r = win(t, S[9] + 13.2, S[10] - 0.2, 0.5, 0.4)
  if (r > 0) {
    const [x, y] = project([P2, spec.pil.y1 - 2, 0.6]), p = Math.abs(Math.sin((t - S[9] - 13.2) * Math.PI / 1.4)) * 18
    const x0 = x + 150 - p, x1 = x + 34 - p
    s += `<g opacity="${r}" stroke="#fe7802" stroke-width="10" stroke-linecap="round" fill="#fe7802"><line x1="${x0}" y1="${y}" x2="${x1 + 16}" y2="${y}"/>` +
      `<path d="M${x1} ${y} l28 -20 v40 z" stroke-width="4"/></g>`
  }
  return s
}

window.frameAt = function (t) {
  now = t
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
