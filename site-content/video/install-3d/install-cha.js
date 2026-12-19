// Installation video, ceiling hung powder coated steel partitions in an alcove (about 4:32): the detailed ceiling hung
// build (install-chd.js) and the steel alcove builds (install-sad.js, install-fma.js) put together. What it shows
// (research/install-guides/ceiling-hung-alcove-check.md):
//   ceiling  every pilaster hangs from threaded rods that come down through the ceiling from structural steel (put in
//            by others). A top nut and a support nut run onto each rod with a gap between them; the slotted hanging
//            bar in the pilaster top slides into the gap and rests on the support nut, which then levels the pilaster
//            (bottoms in line with the panels). Nothing at the floor and no headrail; a trim sleeve, taped down on the
//            pilaster top while it is hung, is pushed up to the ceiling and screwed last. A narrow pilaster hangs from
//            one rod, centred; the others from two, about an inch in from each edge.
//   steel    hollow shells over a honeycomb core, reinforced where hardware fixes; two-ear brackets for panels, one-ear
//            brackets at the side walls, U-brackets on the pilasters, sheet-metal screws into pilot holes through one
//            face only; wrap-around hinges through-bolted to the pilaster; touch-up paint.
//   alcove   walls on three sides. The wall pilaster is hung first, onto its rod and into its one-ear brackets on the
//            left wall in the same move, and the door openings are set from it; at the right end an alcove pilaster is
//            joined in line to a fixed front panel by two alcove brackets, and the panel goes into one-ear brackets on
//            the right wall.
// The steel above the ceiling shows as an x-ray (the ceiling cut away along the pilaster line), and the hardware in a
// pilaster top shows by turning that pilaster see-through. Hardware and tools stay generic (hardware.js). render.mjs
// calls window.frameAt(t) for every frame. Units are inches.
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
const STYLE = 'ceiling-hung'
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
  [6, 'Check the alcove and the steel', [[0.3, 'First, check the alcove against the approved drawings.'], [4.1, 'Measure wall to wall near the top, middle and floor.'], [8.2, 'All three walls need solid backing.'], [10.7, 'Every pilaster hangs from steel above the ceiling, put in by others.'], [15.4, 'Never hang from the ceiling grid or tiles. No steel? Stop.'], [19.7, 'Steel shells over a honeycomb core, reinforced where hardware fixes.']]],
  [30, 'Lay out from the rods', [[0.3, 'Check each rod comes through where the drawings show.'], [4, 'Plumb down from each rod, and mark the pilaster line wall to wall,'], [9.1, 'then carry the lines up all three walls.']]],
  [43, 'Fix the wall brackets', [[0.3, 'Wall bracket kit: two-ear and one-ear brackets, screws and wall plugs.'], [5.2, 'Drill into the backing and push in a wall plug.'], [9.4, 'Screw a two-ear bracket to the back wall.'], [12.8, 'The panel slides in between its ears.'], [15.8, 'Repeat on every panel line, at each height.'], [19.2, 'One-ear brackets on the side walls hold the wall pilaster and the front panel.']]],
  [69, 'Set the panels in place', [[0.3, 'Rest each panel on blocks at the height on the drawings.'], [4.6, 'Carry steel parts flat and set them down gently.'], [8.2, 'Slide each panel into its brackets, the front panel too.']]],
  [81, 'Prepare the pilasters', [[0.3, 'Pilaster kit: U-brackets, sheet-metal screws and the trim sleeve.'], [4.8, 'Screw the U-brackets on through pilot holes,'], [7.8, 'drilled through the back face only.'], [10.6, 'Slide the trim sleeve onto the top and tape it down for now.'], [15.8, 'The wall pilaster has no U-brackets.']]],
  [101, 'Hang the wall pilaster first', [[0.3, 'Hanging hardware: slotted hanging bars and nuts.'], [3.5, 'Run a top nut and a support nut onto each rod, with a gap between them.'], [9.6, 'In an alcove, the pilaster at the wall goes up first.'], [14, 'Lift it so its hanging bar slides into the gap, and into its wall brackets.'], [19.9, 'It rests on the support nut. The top nut stays loose.'], [24.2, 'Plumb it, and screw it to the one-ear brackets through pilot holes.']]],
  [131, 'Hang the other pilasters', [[0.3, 'Run the nuts onto the other rods and hang the other pilasters,'], [5, 'each panel between its U-brackets.'], [7.3, 'Leave the top nuts loose for now.']]],
  [143, 'Level, plumb and set the openings', [[0.3, 'Turn the support nuts to raise or lower each pilaster,'], [4.3, 'until the bottoms line up with the panels, clear of the floor.'], [9, 'Plumb each pilaster both ways.'], [11.2, 'Set each door opening to the drawings, working out from the wall pilaster.']]],
  [160, 'Fasten to the panels', [[0.3, 'Drill through each U-bracket into one face of the panel,'], [4.3, 'and drive a sheet-metal screw from each side.'], [7.5, 'Do the same at every bracket height.'], [10.6, 'Alcove brackets join the end pilaster to the front panel, in line.'], [15.3, 'Then screw the front panel to its wall brackets.']]],
  [181, 'Tighten and check for sway', [[0.3, 'Tighten each top nut down onto its bar,'], [3.6, 'and check the nuts at the steel.'], [6.8, 'Fix the panels to the wall, and take the blocks out.'], [11.1, 'Wall brackets hold both ends; every pilaster hangs from the steel.'], [15.4, 'Push each pilaster bottom. It should feel firm.'], [18.7, 'Fit bracing where the system calls for it.']]],
  [203, 'Raise the sleeves', [[0.3, 'Push each trim sleeve up to the ceiling,'], [3.7, 'so it covers the hanging hardware,'], [6.3, 'and screw it on from inside the stall.']]],
  [214, 'Hang the doors', [[0.3, 'Door hardware: wrap-around hinges, latch, keeper, pull, coat hook and through-bolts.'], [5.5, 'Bolt the hinge halves through the pilaster, where it is reinforced,'], [10.5, 'hang the door,'], [12.5, 'and screw the wrap-around halves around its edge.'], [19.5, 'Screw the latch on through pilot holes, and bolt the keeper through.'], [24.5, 'Then the coat hook,'], [27, 'and the pull on the outside.'], [31, 'The accessible stall\'s door closes on its own.'], [34.4, 'Adjust each door until the gaps are even.']]],
  [252, 'Touch up, check and clean', [[0.3, 'Test every latch, including from outside.'], [3, 'Touch up small scratches with matching paint, where your specs allow it.'], [7.8, 'Clean with mild soap and water.']]],
]
const END0 = 262, DURATION = 272
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how ceiling hung steel partitions go together in an alcove.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Always follow the manufacturer\'s instructions for your order.'],
]
// kit cards: [start, end, title, items [name, make, size, spin]]
const KITS = [
  [S[1] + 19.4, S[1] + 23.8, 'Powder coated steel', [['Panel', () => steelSample(PT, 'closed'), 6, -0.06], ['Inside: honeycomb core', () => steelSample(PT, 'open'), 6, -0.06], ['Pilaster, reinforced inside', () => steelSample(T, 'plate'), 6, -0.06]]],
  [S[3] + 0.4, S[3] + 4.8, 'Wall bracket kit', [['Two-ear bracket', () => HW.channel(PT, 1.5, 2.4)], ['One-ear bracket', () => HW.angle(1.5, 1.5, 2.4)], ['Screws', () => HW.screw(1.1)], ['Wall plugs', () => HW.plug()]]],
  [S[5] + 0.4, S[5] + 4.4, 'Pilaster kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['Sheet-metal screws', () => HW.screw(0.6)], ['Trim sleeve', () => trimSleeve(12), 10]]],
  [S[6] + 0.4, S[6] + 3.4, 'Hanging hardware', [['Slotted hanging bar', () => hangBar(9, [-3.5, 3.5])], ['Nuts', () => HW.nut(), 3.2]]],
  [S[9] + 10.4, S[9] + 13, 'Alcove brackets', [['Alcove bracket', () => { const g = new THREE.Group(), b = alcoveBracket(); b.rotation.x = 1.2; g.add(b); return g }, 4.4], ['Sheet-metal screws', () => HW.screw(0.6), 3.6]]],
  [S[12] + 0.4, S[12] + 5.2, 'Door hardware', [['Wrap-around hinge', () => hingeSet()], ['Latch', () => HW.slideLatch()], ['Keeper', () => HW.keeper()], ['Pull', () => HW.pull()], ['Coat hook', () => HW.coatHook()], ['Barrel nuts', () => HW.barrelNut(), 3.6]]],
]

// ---------- hanging ----------
// The pilasters stand on the floor, DROP below their hung height and a little forward, while they are prepared. Each
// is lifted a little above its nuts, pushed back so the rods enter its bar's slots, lowered onto the support nuts, and
// stays off level until its support nuts are turned in step 8.
const DROP = 12, GAP = 0.4, FWD = 1.8
const RISE = { 0: S[6] + 13.4, 1: S[7] + 1.2, 2: S[7] + 3, 3: S[7] + 4.8, 4: S[7] + 6.6 }
const LEVEL = [0, -0.9, 0.8, 0.6, -0.5], LEVEL_T = { 0: 0, 2: S[8] + 1.2, 1: S[8] + 4.6, 3: S[8] + 5, 4: S[8] + 5.4 }
const PIL_SHOW = (i) => S[5] + 4.6 + i * 0.15
// trim sleeves: slid down over the top in step 5 (the close-up one first), taped SLEEVE_DOWN below the ceiling line;
// pushed up in step 11
const SLEEVE_DOWN = 8, SLEEVE_ON = { 2: S[5] + 11.6, 0: S[5] + 13.4, 1: S[5] + 13.7, 3: S[5] + 14, 4: S[5] + 14.3 }
const SLEEVE_ORDER = [2, 1, 3, 0, 4], SLEEVE_UP = [S[11] + 0.8, 0.45]

// ---------- camera ----------
// Pilasters run up to 95 and the ceiling is at 96: the camera never passes over the pilaster line. Into a stall it goes
// through a door opening (the doors go on in step 12), and it stays below the ceiling.
const P0 = 1.75 // centre of the wall pilaster (one rod)
const P2 = 90.5 // centre of the third pilaster, the one most close-ups use
const PX = 95.75 // the panel line the bracket close-ups use
const D = 61.25
const CAM = [
  [0, [MID + 30, 70, 340], [MID, 48, -20], 40],
  // step 1: the alcove, wall to wall, the backing, then low under the ceiling looking up at the steel
  [S[1], [MID + 10, 66, 300], [MID, 40, -24], 40],
  [S[1] + 4, [MID, 62, 250], [MID, 46, -10], 40],
  [S[1] + 8.2, [MID - 10, 66, 190], [MID - 6, 38, -34], 40],
  [S[1] + 10.2, [MID - 12, 64, 180], [MID - 6, 38, -34], 40],
  [S[1] + 12, [MID + 34, 40, 170], [MID - 4, 94, -6], 44],
  [S[1] + 19.2, [MID + 26, 38, 160], [MID - 8, 94, -6], 44],
  // step 2: a rod end at the ceiling, then back for the plumb lines and the chalk lines
  [S[2] + 0.4, [P2 + 26, 76, 50], [P2 - 4, 93, -1], 40],
  [S[2] + 3.8, [P2 + 22, 76, 46], [P2 - 4, 93, -1], 40],
  [S[2] + 6, [MID + 16, 72, 230], [MID, 36, -24], 40],
  [S[2] + 12.6, [MID + 6, 74, 214], [MID, 36, -30], 40],
  // step 3: a two-ear bracket in close-up, the back wall straight on, a one-ear bracket on the left wall, the right wall
  [S[3] + 4.8, [PX + 7, 67.5, -D + 10], [PX, 64, -61], 40],
  [S[3] + 13.2, [PX + 5, 66.5, -D + 8.5], [PX, 64, -61], 40],
  [S[3] + 14, [PX + 30, 44, 32], [PX + 24, 41, -61], 52],
  [S[3] + 17, [MID - 40, 44, 32], [MID - 46, 41, -61], 52],
  [S[3] + 17.8, [15, 68, -9], [0.3, 64, -2.2], 40],
  [S[3] + 24.4, [13, 67, -8], [0.3, 64, -2.2], 40],
  [S[3] + 25, [RUN - 34, 58, -10], [RUN, 52, -2], 52],
  [S[4], [RUN - 32, 58, -10], [RUN, 52, -2], 52],
  // step 4: panels drop in, from the front of the alcove under the ceiling
  [S[4] + 2.4, [RUN + 4, 86, 150], [MID - 6, 24, -36], 40],
  [S[4] + 11.5, [RUN - 6, 84, 140], [MID - 6, 24, -36], 40],
  // step 5 (the kit card covers the move): the standing pilaster's U-bracket from inside stall 2, out through the door
  // opening to its top for the sleeve, then the wall pilaster
  [S[5] + 4.6, [PX - 15, 56, -16], [PX - 0.5, 51.5, 0.3], 40],
  [S[5] + 10.2, [PX - 12, 55, -13], [PX - 0.5, 51.5, 0.3], 40],
  [S[5] + 10.9, [72, 66, 10], [P2, 70, 1], 40],
  [S[5] + 11.6, [P2 + 18, 80, 34], [P2, 76, 1], 40],
  [S[5] + 15.2, [P2 + 15, 80, 30], [P2, 76, 1], 40],
  [S[5] + 16.2, [42, 58, 96], [4, 44, 0], 40],
  [S[6], [40, 58, 92], [4, 44, 0], 40],
  // step 6: the nuts on the wall pilaster's rod; the lift; its top (see-through); plumb; its one-ear brackets from
  // inside stall 1
  [S[6] + 3.6, [P0 + 10, 88, 15], [P0 + 0.6, 92.8, -0.8], 40],
  [S[6] + 9.4, [P0 + 9, 88, 13.5], [P0 + 0.6, 92.8, -0.8], 40],
  [S[6] + 10.6, [46, 62, 116], [6, 52, -4], 40],
  [S[6] + 14.8, [44, 62, 112], [6, 54, -4], 40],
  [S[6] + 15.8, [P0 + 15, 87, 24], [P0 + 0.5, 93, -1], 40],
  [S[6] + 22.6, [P0 + 13, 87, 22], [P0 + 0.5, 93, -1], 40],
  [S[6] + 23.4, [44, 60, 106], [4, 46, -6], 40],
  [S[6] + 25.2, [42, 60, 102], [4, 46, -6], 40],
  [S[6] + 26, [15, 69, -11], [0.9, 64, -1.6], 40],
  [S[7], [14, 68, -10], [0.9, 64, -1.6], 40],
  // step 7: the tops, straight on, a ring at each as it goes up
  [S[7] + 0.9, [52, 74, 120], [52, 80, -2], 40],
  [S[7] + 9.6, [150, 74, 120], [150, 80, -2], 40],
  [S[8], [154, 74, 122], [154, 80, -2], 40],
  // step 8: the support nuts at the third pilaster (see-through), low along the bottoms, plumb, every door opening
  [S[8] + 0.5, [P2 + 14, 87, 24], [P2, 92.6, -1], 40],
  [S[8] + 4.2, [P2 + 12, 87, 22], [P2, 92.6, -1], 40],
  [S[8] + 5, [RUN + 10, 15, 60], [MID - 20, 12, -2], 40],
  [S[8] + 8.6, [RUN + 4, 15, 56], [MID - 24, 12, -2], 40],
  [S[8] + 9.4, [P2 + 22, 50, 140], [P2 - 4, 46, -4], 40],
  [S[8] + 11, [P2 + 14, 52, 146], [P2 - 8, 46, -4], 40],
  [S[8] + 11.8, [MID + 6, 58, 214], [MID, 50, -4], 40],
  [S[9], [MID + 2, 58, 208], [MID, 50, -4], 40],
  // step 9: in through stall 2's door opening, a screw through the bracket into the panel from each side; the alcove
  // brackets from inside the end stall (the card covers the move); the front panel's wall bracket
  [S[9] + 0.5, [76, 72, 4], [PX - 2, 64, -2], 40],
  [S[9] + 1.1, [PX - 12, 68, -14], [PX - 0.4, 64, -1.85], 40],
  [S[9] + 4.4, [PX - 10, 67, -12], [PX - 0.4, 64, -1.85], 40],
  [S[9] + 5.2, [PX, 80, -12], [PX, 64, -1.85], 40],
  [S[9] + 6, [PX + 10, 67, -12], [PX + 0.4, 64, -1.85], 40],
  [S[9] + 8.6, [PX + 9, 66.5, -11], [PX + 0.4, 64, -1.85], 40],
  [S[9] + 13, [150, 70, -14], [FP.x0 - 0.25, 63, -1.3], 40],
  [S[9] + 15.8, [151, 69, -13], [FP.x0 - 0.25, 63, -1.3], 40],
  [S[9] + 16.8, [RUN - 16, 70, -15], [RUN - 1, 63.5, -1.4], 40],
  [S[10], [RUN - 15, 69, -14], [RUN - 1, 63.5, -1.4], 40],
  // step 10: the top nuts (see-through), the nuts at the steel, the panels fixed and the blocks out, the whole run, the
  // push test, the bracing
  [S[10] + 0.5, [P2 + 14, 87, 24], [P2, 93, -1], 40],
  [S[10] + 3.2, [P2 + 12, 87, 22], [P2, 93, -1], 40],
  [S[10] + 4, [P2 + 36, 46, 76], [P2, 98, -1], 44],
  [S[10] + 6.4, [P2 + 30, 44, 70], [P2, 98, -1], 44],
  [S[10] + 7.4, [MID + 14, 58, 130], [MID - 6, 30, -40], 44],
  [S[10] + 10.4, [MID + 8, 58, 124], [MID - 10, 30, -40], 44],
  [S[10] + 11.3, [MID + 30, 66, 290], [MID, 46, -14], 40],
  [S[10] + 14.8, [MID + 16, 64, 270], [MID, 46, -14], 40],
  [S[10] + 15.6, [P2 + 40, 30, 92], [P2, 22, -2], 40],
  [S[10] + 18.2, [P2 + 34, 30, 86], [P2, 22, -2], 40],
  [S[10] + 19, [MID + 34, 62, 150], [MID, 82, -8], 40],
  [S[11], [MID + 26, 62, 142], [MID, 84, -8], 40],
  // step 11: the sleeves going up, then in through stall 2's door opening for the screw on the inside
  [S[11] + 0.6, [MID + 34, 70, 112], [MID - 4, 90, -4], 40],
  [S[11] + 3.6, [MID + 26, 70, 106], [MID - 8, 90, -4], 40],
  [S[11] + 4.4, [70, 72, 30], [78, 80, -4], 40],
  [S[11] + 5.5, [68, 84, -26], [88, 93, -1.6], 40],
  [S[11] + 10.4, [69, 84, -25], [88, 93, -1.6], 40],
  // step 12: hinge halves on the wall pilaster, the door, its wrap-around halves; latch and keeper from inside; the
  // pull; the swing (over the door, never over a pilaster)
  [S[12] + 0.2, [40, 70, 60], [20, 60, 0], 40],
  [S[12] + 5.6, [16, 66, 26], [2.8, 61, 0], 40],
  [S[12] + 9.6, [15, 64, 30], [3.6, 56, 0], 40],
  [S[12] + 11, [20, 62, 34], [5, 58, -0.5], 40],
  [S[12] + 16, [19, 61, 32], [5, 56, -0.5], 40],
  [S[12] + 18, [RUN * 0.3, 70, 120], [RUN * 0.2, 50, -2], 40],
  [S[12] + 19.2, [24, 88, 6], [32, 52, -12], 40],
  [S[12] + 20.4, [30, 47, -13], [37.5, 42, -1.2], 40],
  [S[12] + 22.2, [31, 47, -12], [37.5, 42, -1.2], 40],
  [S[12] + 23.6, [33, 46, -12], [39.5, 41, -1.3], 40],
  [S[12] + 24.8, [29, 61, -16], [21.5, 63, -1.2], 40],
  [S[12] + 26.4, [28, 61, -15], [21.5, 63, -1.2], 40],
  [S[12] + 27.3, [30, 88, 4], [32, 56, -6], 40],
  [S[12] + 28.5, [44, 50, 32], [31, 41, 0], 40],
  [S[12] + 30.6, [45, 51, 35], [31, 41, 0], 40],
  [S[12] + 31.5, [46, 62, 96], [16, 46, 6], 40],
  [S[12] + 34.2, [44, 62, 92], [16, 46, 6], 40],
  [S[12] + 35.2, [RUN * 0.34, 58, 160], [RUN * 0.22, 44, -2], 40],
  [S[12] + 37.6, [RUN * 0.38, 58, 168], [RUN * 0.25, 44, -2], 40],
  // step 13: the latch from outside, the scratch touched up, then the whole alcove
  [S[13] + 0.6, [62, 50, 76], [32, 40, 0], 40],
  [S[13] + 2.6, [60, 50, 72], [32, 40, 0], 40],
  [S[13] + 3.4, [63, 52, 20], [71.6, 46.8, -0.1], 40],
  [S[13] + 7.4, [64, 51.5, 19], [71.6, 46.8, -0.1], 40],
  [S[13] + 8.2, [MID + 30, 64, 310], [MID, 46, -14], 40],
  [END0, [MID + 16, 62, 290], [MID, 48, -14], 40],
  [DURATION, [MID - 8, 62, 262], [MID, 48, -14], 40],
]

// when each other scene part goes in: [start, stagger per idx]; how long it glows as "this step"
const IN = { panel: [S[4] + 2.5, 0.5], fpanel: [S[4] + 4.5, 0], door: [S[12] + 10, 0.6], grab: [S[13] + 8, 0] }
const DOOR0_IN = S[12] + 10 // the accessible door; the others follow at S[12] + 16
const GLOW = { steel: [S[1] + 11, S[2] - 0.4], rod: [S[2] + 0.3, S[2] + 4.6], panel: [S[4] + 2.5, S[4] + 8], fpanel: [S[4] + 4.5, S[4] + 10], sleeve: [S[11] + 0.6, S[11] + 4.6], door: [S[12] + 10, S[12] + 13] }
const GLOW_NUTS = [S[10] + 4.2, S[10] + 6.8] // the nuts at the steel, checked
const SWING = [S[12] + 31.2, S[12] + 33.4]
const SCRATCH = { x0: 69.8, x1: 73.4, y0: 46.2, y1: 47.4, fade: [S[13] + 4.6, S[13] + 6] }
// the ceiling turns see-through (cut away along the pilaster line) over the steel: [from, to]
const XRAY = [[S[1] + 10.4, S[2] + 0.2], [S[10] + 3.4, S[10] + 7]]
// a pilaster turns see-through while the camera is on its top, so the hanging hardware inside shows: [pilaster, from, to]
const SEE = [[0, S[6] + 15.4, S[6] + 23], [2, S[8] + 0.2, S[8] + 4.6], [2, S[10] + 0.2, S[10] + 3.6]]
const see = (idx, t) => Math.max(0, ...SEE.filter(([i]) => i === idx).map(([, a, b]) => win(t, a, b, 0.6, 0.6)))
const BRACE = [S[10] + 18.6, S[11] - 0.2]

// ---------- camera spline (Hermite, monotone tangents: no overshoot into walls, floor or ceiling) ----------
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
// slotted hanging bar: a flat steel bar with a slot open to the front at each rod (xs: rod positions from its centre)
function hangBar(len, xs, mat = HW.MAT.zinc) {
  const g = new THREE.Group(), d = 1.1, back = 0.3, sw = 0.6, th = 0.4
  const bx = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, th, z1 - z0), mat); m.position.set((x0 + x1) / 2, th / 2, (z0 + z1) / 2); m.castShadow = true; g.add(m) }
  bx(-len / 2, len / 2, -d / 2, -d / 2 + back - 0.05) // the solid back edge, behind the rods
  const cuts = [-len / 2, ...xs.flatMap((x) => [x - sw / 2, x + sw / 2]), len / 2]
  for (let i = 0; i < cuts.length; i += 2) bx(cuts[i], cuts[i + 1], -d / 2 + back - 0.05, d / 2)
  return g
}
// trim sleeve: a thin stainless shell, open top and bottom
function trimSleeve(w, h = 4, d = T + 0.625, mat = HW.MAT.chrome) {
  const g = new THREE.Group(), t = 0.08
  for (const [x, z, sx, sz] of [[0, d / 2, w, t], [0, -d / 2, w, t], [-w / 2, 0, t, d], [w / 2, 0, t, d]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, h, sz), mat); m.position.set(x, h / 2, z); m.castShadow = true; g.add(m)
  }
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

// ---------- 3D ----------
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, ops, kits, fpanel, scratch
const tagged = [], marks = [], wallMarks = [], supports = [], backing = [], pg = [], xlines = [], cut = [], hangNuts = []
const rods = [] // [x, pilaster idx] of every hanging point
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
  // a narrow pilaster hangs from one rod, centred; the others from two, about an inch in from each edge
  spec.pilasters.forEach((p, i) => (p.w > 4 ? [p.x + 1.2, p.x + p.w - 1.2] : [p.x + p.w / 2]).forEach((x) => rods.push([x, i])))
  renderer = new THREE.WebGLRenderer({ canvas: CANVAS, antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(width * gl, height * gl, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 3000)
  scene = buildScene({ spec, finish: 'cream', renderer, view: 'angle', ret: RET })
  // the scene's own sleeve, steel and rods are replaced by the more detailed hanging hardware below
  const old = []
  scene.traverse((o) => { if (['sleeve', 'steel', 'rod'].includes(o.userData.part)) old.push(o) })
  for (const o of old) o.removeFromParent()
  addHardware()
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
  addMarks(); addSupports(); addBacking(); addScratch(); addCutCeiling()
  // each pilaster's own frame: what is fixed to it before it hangs (U-brackets) moves with it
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
// generic hanging hardware: a steel beam above the ceiling across the pilaster line, wall to wall, a threaded rod at
// each hanging point through the beam's lower flange (a nut and washer each side, put in with the steel) and down
// through the ceiling into the pilaster top. Inside the top, a slotted hanging bar sits between a support nut below it
// and a top nut above it. A stainless trim sleeve covers the pilaster top up to the ceiling.
const ROD_Y0 = 91.2, BAR = [92.6, 93.0], NUT_H = 0.42
function addHardware() {
  const galv = new THREE.MeshStandardMaterial({ color: '#9aa1a7', metalness: 0.65, roughness: 0.45 })
  const steelM = new THREE.MeshStandardMaterial({ color: '#7d858c', metalness: 0.6, roughness: 0.5 })
  const zc = -T / 2, c = spec.ceiling
  const add = (m, part, idx = 0) => { m.userData = { ...m.userData, part, idx }; m.traverse((x) => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.userData = { ...x.userData, part, idx } } }); scene.add(m); return m }
  const box = (mat, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m }
  const cyl = (mat, r, y0, y1, x, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, seg), mat); m.position.set(x, (y0 + y1) / 2, zc); return m }
  // the beam: an I-section from side wall to side wall
  const [s0] = spec.hanger.steel, fw = 3
  const beam = [box(steelM, 0.1, RUN - 0.1, s0, s0 + 0.4, zc - fw / 2, zc + fw / 2), box(steelM, 0.1, RUN - 0.1, s0 + 0.4, s0 + 3.6, zc - 0.18, zc + 0.18), box(steelM, 0.1, RUN - 0.1, s0 + 3.6, s0 + 4, zc - fw / 2, zc + fw / 2)]
  for (const b of beam) add(b, 'steel')
  // x-ray outline of the beam, drawn over everything while the ceiling is see-through
  const lm = new THREE.LineBasicMaterial({ color: '#fe7802', transparent: true, depthTest: false })
  for (const b of beam) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), lm.clone()); l.position.copy(b.position); l.renderOrder = 9; scene.add(l); xlines.push(l) }
  spec.pilasters.forEach((p, idx) => {
    const xs = rods.filter(([, i]) => i === idx).map(([x]) => x)
    for (const [j, x] of xs.entries()) {
      add(cyl(galv, 0.25, ROD_Y0, s0 + 1.6, x), 'rod', idx)
      // threads: fine rings down the exposed end
      for (let y = ROD_Y0 + 0.15; y < c; y += 0.2) add(cyl(galv, 0.27, y, y + 0.06, x, 12), 'rod', idx)
      // nuts and washers above and below the beam's lower flange
      add(cyl(galv, 0.7, s0 + 0.4, s0 + 0.5, x, 24), 'nutS', idx); add(cyl(galv, 0.48, s0 + 0.5, s0 + 0.9, x, 6), 'nutS', idx)
      add(cyl(galv, 0.7, s0 - 0.1, s0, x, 24), 'nutS', idx); add(cyl(galv, 0.48, s0 - 0.5, s0 - 0.1, x, 6), 'nutS', idx)
      // the support nut (under the bar) and the top nut (above it): run onto the rod when the pilaster is hung
      for (const kind of ['top', 'support']) {
        const n = HW.nut(0.48, NUT_H); n.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true } })
        scene.add(n); hangNuts.push({ n, x, idx, kind, j })
      }
    }
    // the slotted hanging bar inside the pilaster top; it rides with the pilaster
    const mid = (xs[0] + xs.at(-1)) / 2
    const bar = hangBar(xs.at(-1) - xs[0] + 1.8, xs.map((x) => x - mid), galv)
    bar.position.set(mid, BAR[0], zc)
    add(bar, 'bar', idx)
    // trim sleeve, slightly wider than the pilaster, 4" tall, open top and bottom
    const o = spec.shoeOver, x0 = Math.max(0, p.x - o), x1 = p.x + p.w + o
    const sl = trimSleeve(x1 - x0, 4, T + 2 * o, new THREE.MeshPhysicalMaterial({ color: '#d6d9dd', metalness: 1, roughness: 0.3, envMapIntensity: 1.6 }))
    sl.position.set((x0 + x1) / 2, c - 4.02, zc)
    add(sl, 'sleeve', idx)
    // two strips of tape hold the sleeve down while the pilaster is hung: from the sleeve's front face up onto the
    // pilaster's
    const tapeM = new THREE.MeshStandardMaterial({ color: '#d8c9a3', roughness: 0.8 })
    for (const dx of p.w > 4 ? [-p.w / 4, p.w / 4] : [0]) add(box(tapeM, p.x + p.w / 2 + dx - 0.6, p.x + p.w / 2 + dx + 0.6, c - 0.9, c + 1.6, o + 0.02, o + 0.06), 'tape', idx)
  })
  // a back rail along the pilaster tops, wall to wall: the bracing some systems call for (shown as a ghost)
  add(box(new THREE.MeshStandardMaterial({ color: '#fe7802', emissive: '#a84800', roughness: 0.6 }), 0, RUN, 86.5, 88, -T - 1.4, -T - 0.05), 'brace')
}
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
// orange chalk lines: a cross under every rod, the pilaster line wall to wall, each panel line to the back wall, each
// pilaster's footprint; panel lines up the back wall and the pilaster line up both side walls
function addMarks() {
  const m = new THREE.MeshBasicMaterial({ color: '#fe7802', transparent: true, polygonOffset: true, polygonOffsetFactor: -4 })
  const w = 0.6
  const strip = (x0, x1, z0, z1, along, order) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.rotation.x = -Math.PI / 2; s.renderOrder = 4
    s.userData = { x0, x1, z0, z1, along, order }; scene.add(s); marks.push(s)
  }
  rods.forEach(([x], i) => { strip(x - 1.1, x + 1.1, -T / 2 - 0.25, -T / 2 + 0.25, 'x', 4 + i * 0.1); strip(x - 0.25, x + 0.25, -T / 2 - 1.1, -T / 2 + 1.1, 'z', 4 + i * 0.1) })
  strip(0, spec.run, -T - w / 2, -T + w / 2, 'x', 5.4)
  strip(0, spec.run, -w / 2, w / 2, 'x', 5.4)
  spec.panels.forEach((px, i) => strip(px - w / 2, px + w / 2, -T, -spec.depth, 'z', 6.6 + i * 0.4))
  spec.pilasters.forEach((p, i) => { strip(p.x, p.x + w, -T, 0, 'z', 7.6 + i * 0.12); strip(p.x + p.w - w, p.x + p.w, -T, 0, 'z', 7.6 + i * 0.12) })
  const up = (px, side, order) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.renderOrder = 4
    if (side) s.rotation.y = side * Math.PI / 2
    s.userData = { px, side, order }; scene.add(s); wallMarks.push(s)
  }
  spec.panels.forEach((px, i) => up(px, 0, 8.8 + i * 0.3))
  up(0, 1, 9.6); up(spec.run, -1, 9.9)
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
// a small scratch on the second door's outside face, touched up in step 13
function addScratch() {
  const d = spec.doors[1], z = -T / 2 + PT / 2 + 0.03
  const geo = new THREE.PlaneGeometry(SCRATCH.x1 - SCRATCH.x0, 0.12)
  scratch = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#c9ccc9', transparent: true, polygonOffset: true, polygonOffsetFactor: -4 }))
  scratch.position.set((SCRATCH.x0 + SCRATCH.x1) / 2, (SCRATCH.y0 + SCRATCH.y1) / 2, z); scratch.rotation.z = Math.atan2(SCRATCH.y1 - SCRATCH.y0, SCRATCH.x1 - SCRATCH.x0)
  scratch.renderOrder = 6; scene.add(scratch)
  if (!(SCRATCH.x0 > d.x && SCRATCH.x1 < d.x + d.w)) throw new Error('scratch is off the door')
}
// the cut-away ceiling: the same ceiling with a slot along the pilaster line, so the steel shows through it; its cut
// edges traced in orange and the rest half see-through. It stands in for the whole ceiling while the x-ray is on.
function addCutCeiling() {
  const src = tagged.find((o) => o.userData.part === 'ceiling'), b = new THREE.Box3().setFromObject(src)
  const c = spec.ceiling, z0 = -T / 2 - 6, z1 = -T / 2 + 6
  const mat = src.material.clone(); mat.transparent = true; mat.depthWrite = false
  for (const [a, e] of [[b.min.z, z0], [z1, b.max.z]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(b.max.x - b.min.x, 2, e - a), mat)
    m.position.set((b.min.x + b.max.x) / 2, c + 1, (a + e) / 2); m.receiveShadow = true; scene.add(m); cut.push(m)
  }
  const lm = new THREE.LineBasicMaterial({ color: '#fe7802', transparent: true })
  const g = new THREE.BufferGeometry().setFromPoints([z0, z1].flatMap((z) => [c, c + 2].flatMap((y) => [V(0, y, z), V(spec.run, y, z)])))
  const l = new THREE.LineSegments(g, lm); scene.add(l); cut.push(l)
}

// pulsing rings that mark parts going on in a medium shot (drawn in the overlay): [time, [x, y, z]]
const PINGS = []

// where things sit
const BR_Y = [18, 64]
const EAR = PT / 2 + 0.12 // outer face of a U-bracket's ear, from the panel centre
const HOLE = PT / 2 + 0.12 + 0.42 // screw holes in a U-bracket's base, either side of the opening
const pilOf = (px) => spec.pilasters.findIndex((p) => px > p.x && px < p.x + p.w)
const CLIP_Y = [63, 17] // alcove brackets, near the front panel's top and bottom (the upper one in close-up)
const earX = 0.06 + 0.9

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
    const t = S[3] + 14.2 + (k++) * 0.55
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
      holes.forEach((h, i) => HW.drillPlug(ops, h, n, t + i * 1.7, { down: DOWN }))
      ops.add(sidedAngle(1.5, 1.5, 2.4, n, BACK), V(x, y, zEar), n, t + 3.6, { dist: 4, dur: 0.6 })
      holes.forEach((h, i) => HW.driveScrew(ops, h.clone().addScaledVector(n, 0.12), n, t + 4.4 + i * 1.3))
    } else {
      ops.add(sidedAngle(1.5, 1.5, 2.4, n, BACK), V(x, y, zEar), n, t, { dist: 5, dur: 0.5 })
      holes.forEach((h) => ops.add(HW.screw(1), h.clone().addScaledVector(n, 0.12), n, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  }
  oneEar(-1, 64, S[3] + 17.8, true)
  oneEar(-1, 18, S[3] + 23.6, false)
  ;[64, 18].forEach((y, i) => { oneEar(1, y, S[3] + 25 + i * 0.4, false); PINGS.push([S[3] + 25.45 + i * 0.4, [spec.run - 0.8, y, -T / 2 - PT / 2 - 0.6]]) })
  // --- step 5: on each standing pilaster, the U-brackets on its back, pilot holes first. Close-up at PX's upper one ---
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
  pilBracket(PX, 64, S[5] + 5, true)
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) pilBracket(px, y, S[5] + 10.4 + (k++) * 0.12, false)
  // --- step 6: the wall pilaster screwed to its one-ear brackets (pilot holes through the ear into its back face) ---
  BR_Y.forEach((y) => [0.6, -0.6].forEach((dy, j) => {
    const at = V(earX, y + dy, -T - 0.12)
    if (y === 64) {
      ops.add(HW.drill(), at, BACK, S[6] + 26.2 + j * 1.6, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.15 })
      HW.driveScrew(ops, at, BACK, S[6] + 26.9 + j * 1.6, { len: 0.5 })
    } else ops.add(HW.screw(0.5), at, BACK, S[6] + 29.4 + j * 0.2, { dist: 1, dur: 0.4, spin: 2 })
  }))
  // --- step 8: a wrench on the close-up pilaster's support nuts ---
  rods.filter(([, i]) => i === 2).forEach(([x], j) => ops.add(HW.wrench(5), V(x, BAR[0] - NUT_H / 2 + LEVEL[2], -T / 2), UP, S[8] + 0.9 + j * 1.6, { kind: 'tool', dur: 0.3, hold: 1, dist: 0.8, swing: 0.7, down: V(0.5, 0, 1) }))
  // --- step 9: pilot holes through the U-bracket ears into one face of the panel, a sheet-metal screw from each side
  // (close-up at PX); the alcove brackets; the front panel to its one-ear brackets on the right wall ---
  const bz = pilZ - 1.1, tb = S[9] + 1.1
  ops.add(HW.drill(), V(PX - EAR, 64, bz), LEFT, tb, { kind: 'tool', dur: 0.35, hold: 0.7, dist: 3.5, depth: 0.25 })
  ops.hole(V(PX - EAR, 64, bz), LEFT, tb + 0.6, 0.09, tb + 1.8)
  HW.driveScrew(ops, V(PX - EAR, 64, bz), LEFT, tb + 1.7, { len: 0.6, down: DOWN })
  HW.driveScrew(ops, V(PX + EAR, 64, bz), RIGHT, S[9] + 6.4, { len: 0.6, down: DOWN })
  const panelScrews = (px, y, z, t) => {
    ops.add(HW.screw(0.6), V(px - EAR, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 })
    ops.add(HW.screw(0.6), V(px + EAR, y, z), RIGHT, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  }
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) panelScrews(px, y, bz, S[9] + 8 + (k++) * 0.15)
  // alcove brackets: on the back, one leg on the alcove pilaster's back face, the other on the front panel's back face
  const ap = spec.pilasters[4], cx = (ap.x + ap.w + FP.x0) / 2
  CLIP_Y.forEach((y, n) => {
    const t = S[9] + 13.2 + n * 2.3
    ops.add(alcoveBracket(), V(cx, y, -T), BACK, t, { dist: 3, dur: 0.5 })
    ;[[ap.x + ap.w - 0.8, -T - 0.12], [FP.x0 + 0.8, -T / 2 - PT / 2 - 0.1]].forEach(([x, z], j) => {
      if (n === 0) HW.driveScrew(ops, V(x, y, z), BACK, t + 0.8 + j * 1.1, { len: 0.5, tool: j === 0 })
      else ops.add(HW.screw(0.5), V(x, y, z), BACK, t + 0.6 + j * 0.2, { dist: 1, dur: 0.4, spin: 2 })
    })
  })
  BR_Y.forEach((y, j) => [0.6, -0.6].forEach((dy, m) => {
    const at = V(spec.run - 0.96, y + dy, -T / 2 - PT / 2 - 0.12)
    if (y === 64 && m === 0) { ops.add(HW.drill(), at, BACK, S[9] + 17.2, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.15 }); HW.driveScrew(ops, at, BACK, S[9] + 17.9, { len: 0.5 }) }
    else ops.add(HW.screw(0.5), at, BACK, S[9] + 19 + j * 0.3 + m * 0.1, { dist: 1, dur: 0.4, spin: 2 })
  }))
  // --- step 10: a wrench on the close-up pilaster's top nuts; panels to the back wall brackets ---
  rods.filter(([, i]) => i === 2).forEach(([x], j) => ops.add(HW.wrench(5), V(x, BAR[1] + NUT_H / 2, -T / 2), UP, S[10] + 0.7 + j * 1.4, { kind: 'tool', dur: 0.3, hold: 0.9, dist: 0.8, swing: 0.7, down: V(0.5, 0, 1) }))
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) panelScrews(px, y, wallZ + 1.1, S[10] + 7.4 + (k++) * 0.15)
  // --- step 11: a screw through each sleeve into its pilaster, from inside the stall ---
  const sy = spec.ceiling - 2, sz = -T - spec.shoeOver - 0.1
  SLEEVE_ORDER.forEach((idx, i) => {
    const p = spec.pilasters[idx], x = idx === 2 ? 88 : p.x + Math.min(2, p.w / 2)
    if (idx === 2) HW.driveScrew(ops, V(x, sy, sz), BACK, S[11] + 6.6, { len: 0.7 })
    else ops.add(HW.screw(0.7), V(x, sy, sz), BACK, S[11] + 8.8 + i * 0.25, { dist: 1, dur: 0.4, spin: 2 })
  })
  // --- step 12: hinge halves bolted through the wall pilaster, the wrap-around halves on the door's edge, latch,
  // keeper, coat hook, pull ---
  const d0 = spec.doors[0], hx = d0.x + spec.door.gap / 2, { h, tops } = spec.hinge
  const dz1 = -T / 2 + spec.door.t / 2, dz0 = dz1 - spec.door.t, dzc = -T / 2
  const t12 = S[12] + 5.5
  tops.forEach((top, i) => {
    const y = top - h / 2, t = i === 0 ? t12 : t12 + 4.1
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
  const x0 = d0.x + spec.door.gap, td = S[12] + 12.5
  const slideOn = (obj, n, travel) => {
    const g = new THREE.Group(); g.add(obj); HW.orient(g, travel)
    obj.quaternion.copy(g.quaternion.clone().invert().multiply(HW.orient(new THREE.Object3D(), n).quaternion))
    return g
  }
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
  const lx = d0.x + d0.w - 2.6, ly = spec.latch.y, tl = S[12] + 20
  ops.add(HW.slideLatch(), V(lx, ly, dz0), BACK, tl, { dist: 3, dur: 0.5, parent: door0, down: DOWN })
  ;[-0.9, 0.9].forEach((dx, j) => ops.add(HW.screw(0.5), V(lx + dx - 0.4, ly, dz0 - 0.36), BACK, tl + 0.8 + j * 0.5, { dist: 1, dur: 0.4, spin: 2, parent: door0 }))
  const kx = spec.pilasters[1].x + 0.55, tk = S[12] + 22.3
  ops.add(HW.keeper(), V(kx, ly, -T), BACK, tk, { dist: 3, dur: 0.5 })
  ;[0.6, -0.6].forEach((dy, j) => {
    ops.add(HW.screw(0.6), V(kx, ly + dy, -T - 0.3), BACK, tk + 0.7 + j * 0.4, { dist: 1, dur: 0.4, spin: 2 })
    ops.add(HW.barrelNut(0.4), V(kx, ly + dy, 0), FRONT, tk + 0.9 + j * 0.4, { dist: 1, dur: 0.35 })
  })
  ops.add(HW.coatHook(), V(d0.x + d0.w / 2, 64, dz0), BACK, S[12] + 24.6, { dist: 3, dur: 0.6, parent: door0 })
  const pl = spec.pull, px0 = d0.x + d0.w - pl.fromEdge + pl.w / 2, tp = S[12] + 28.3
  ops.add(HW.pull(), V(px0, pl.top - pl.h / 2, dz1), FRONT, tp, { dist: 3, dur: 0.6, parent: door0 })
  ;[pl.top - 0.6, pl.top - pl.h + 0.6].forEach((y) => ops.add(HW.barrelNut(0.4), V(px0, y, dz0), BACK, tp + 0.3, { dist: 1, dur: 0.35, parent: door0 }))
  // --- step 13: the touch-up pen comes in at an angle and holds on the scratch ---
  const sc = V((SCRATCH.x0 + SCRATCH.x1) / 2, (SCRATCH.y0 + SCRATCH.y1) / 2, -T / 2 + PT / 2 + 0.05)
  ops.add(HW.touchUp(FACE), sc, V(0.45, 0.35, 1), S[13] + 3.8, { kind: 'tool', dur: 0.5, hold: 2.2, dist: 5, swing: 0.25 })
  // rings at each pilaster top as it goes up in step 7
  for (const i of [1, 2, 3, 4]) { const p = spec.pilasters[i]; PINGS.push([RISE[i] + 3.2, [p.x + p.w / 2, 93, 0.8]]) }
}

// a pilaster's offset at time t: [dy, dz]. Standing DROP low and a little forward, lifted a little above its nuts,
// pushed back so the rod enters its bar's slots, lowered onto the support nuts; off level until its nuts are turned.
function level(t, idx) { return LEVEL[idx] * (1 - ease((t - LEVEL_T[idx]) / 1.4)) }
function hang(t, idx) {
  const r = RISE[idx], a = ease((t - r) / 1.8), b = ease((t - r - 2) / 0.8), c = ease((t - r - 3) / 0.6)
  return [-DROP * (1 - a) + GAP * a * (1 - c) + level(t, idx), FWD * (1 - b)]
}
// a sleeve's own offset from its hung place: slid down over the top from above, taped low, pushed up in step 11
function sleeveDy(t, idx) {
  const on = 14 * (1 - ease((t - SLEEVE_ON[idx] - 0.2) / 1.2)), si = SLEEVE_ORDER.indexOf(idx)
  return on - SLEEVE_DOWN * (1 - ease((t - SLEEVE_UP[0] - si * SLEEVE_UP[1]) / 1.2))
}
// when the nuts go on: the wall pilaster's in close-up, the others just before each is lifted
function nutIn(n) {
  if (n.idx === 0) return S[6] + 3.8 + (n.kind === 'top' ? 0 : 2)
  return RISE[n.idx] - 1.8 + (n.kind === 'top' ? 0 : 0.4) + n.j * 0.2
}
const xray = (t) => Math.max(...XRAY.map(([a, b]) => win(t, a, b, 0.8, 0.8)))
let lastPose = ''
function glowOf(part, idx, t) {
  if (part === 'pilaster') return win(t, RISE[idx], RISE[idx] + 4.2, 0.5, 0.6)
  const g = GLOW[part]
  return g ? win(t, g[0], g[1], 0.5, 0.6) : 0
}
function pose(t) {
  let moving = false
  const xr = xray(t)
  for (const o of tagged) {
    const { part, idx } = o.userData, ms = mats(o)
    if (part === 'hidden') { o.visible = false; continue }
    let k = 1, dy = 0, dz = 0
    if (IN[part]) { const [s, st] = IN[part]; k = clamp((t - s - idx * st) / 0.75); dy = (1 - easeOut(k)) * 22 }
    if (part === 'door') { const s = idx === 0 ? DOOR0_IN : S[12] + 16 + (idx - 1) * 0.5; k = clamp((t - s) / 0.75); dy = (1 - easeOut(k)) * 10 }
    if (part === 'pilaster' || part === 'bar' || part === 'sleeve') {
      ;[dy, dz] = hang(t, idx)
      k = clamp((t - PIL_SHOW(idx)) / 0.6)
      if (part === 'sleeve') { dy += sleeveDy(t, idx); k = clamp((t - SLEEVE_ON[idx]) / 0.4) }
    }
    if (part === 'tape') {
      const [hy, hz] = hang(t, idx), v = clamp((t - SLEEVE_ON[idx] - 1.5) / 0.4) * (1 - clamp((t - SLEEVE_UP[0] - SLEEVE_ORDER.indexOf(idx) * SLEEVE_UP[1] + 0.3) / 0.3))
      o.position.set(o.userData.p0.x, o.userData.p0.y + hy - SLEEVE_DOWN, o.userData.p0.z + hz); ms[0].opacity = v; o.visible = v > 0.01; continue
    }
    if (part === 'brace') { const b = win(t, BRACE[0], BRACE[1], 1, 1); ms[0].opacity = 0.75 * b; ms[0].depthWrite = false; o.visible = b > 0.01; continue }
    if (part === 'ceiling' || part === 'downlight') {
      const c = 1 - xr
      if (part === 'ceiling') { ms[0].opacity = c; ms[0].depthWrite = c > 0.99; o.visible = c > 0.01 } else o.visible = c > 0.5
      continue
    }
    let op = clamp(k * 1.4)
    // a pilaster turns see-through while the camera is on its top
    const sv = part === 'pilaster' ? see(idx, t) : 0
    op *= 1 - 0.75 * sv
    o.visible = op > 0.01
    o.position.set(o.userData.p0.x, o.userData.p0.y + dy, o.userData.p0.z + dz)
    if ((dy || dz) && o.visible) moving = true
    let gi = glowOf(part, idx, t) * 0.85
    if (part === 'bar' && idx === 0) gi = Math.max(gi, win(t, S[6] + 16.2, S[6] + 19.6, 0.4, 0.6) * 0.85)
    if (part === 'nutS' || (part === 'rod' && t > S[9])) gi = Math.max(gi, win(t, GLOW_NUTS[0], GLOW_NUTS[1], 0.5, 0.6) * 0.85)
    // in step 1 the steel, rods and the nuts at the steel glow while the ceiling is see-through
    if (part === 'steel' || part === 'nutS' || (part === 'rod' && t < S[3])) gi = Math.max(gi, (t < S[3] ? xr : 0) * 0.85)
    for (const m of ms) {
      m.opacity = op
      if (part === 'pilaster') m.depthWrite = sv < 0.01
      if (!m.emissive) continue
      const u = (m.userData.base ??= { e: m.emissive.clone(), c: m.color.clone() })
      m.emissive.copy(u.e).lerp(ORANGE_E, Math.min(1, gi * 1.2)); m.color.copy(u.c).lerp(ORANGE, Math.min(1, gi * 1.3)); m.emissiveIntensity = 1
    }
    for (const c of o.children) if (c.material) c.material.opacity = op
  }
  spec.pilasters.forEach((_, i) => { const [dy, dz] = hang(t, i); pg[i].position.set(0, dy, dz) })
  // nuts on the rods: spun up from the rod end to their place; the support nut sets the pilaster's height
  for (const hn of hangNuts) {
    const t0 = nutIn(hn), dur = hn.idx === 0 ? 1.1 : 0.5, u = easeOut((t - t0) / dur)
    // the top nut waits a little high until the bar is in, then runs down onto it
    const y1 = (hn.kind === 'top' ? BAR[1] + 0.8 * (1 - ease((t - RISE[hn.idx] - 3.7) / 0.8)) : BAR[0] - NUT_H) + level(t, hn.idx)
    hn.n.visible = t >= t0
    hn.n.position.set(hn.x, ROD_Y0 + (y1 - ROD_Y0) * u, -T / 2); hn.n.rotation.y = (1 - u) * Math.PI * 8
    if (hn.n.visible && u < 1) moving = true
    let gi = 0
    if (hn.idx === 0) gi = Math.max(win(t, t0, t0 + 3.2, 0.3, 0.6), win(t, S[6] + 19.9, S[6] + 22.8, 0.4, 0.6))
    if (hn.idx === 2) gi = Math.max(win(t, S[8] + 0.8, S[8] + 4.4, 0.4, 0.6) * (hn.kind === 'support' ? 1 : 0), win(t, S[10] + 0.6, S[10] + 3.4, 0.4, 0.6) * (hn.kind === 'top' ? 1 : 0))
    gi *= 0.85
    hn.n.traverse((m) => { if (m.isMesh && m.material.emissive) { m.userData.c0 ??= m.material.color.clone(); m.material.color.copy(m.userData.c0).lerp(ORANGE, gi); m.material.emissive.set(ORANGE_E).multiplyScalar(gi) } })
  }
  for (const l of xlines) { l.material.opacity = xr; l.visible = xr > 0.01 }
  for (const o of cut) { o.visible = xr > 0.01; o.material.opacity = o.isLineSegments ? xr : 1 - 0.5 * xr }
  // the accessible door swings out, then closes on its own
  const a = ease((t - SWING[0]) / 1.8) * (1 - ease((t - SWING[1]) / 2.0))
  if (door0.rotation.y !== -a * 0.95) moving = true
  door0.rotation.y = -a * 0.95
  // chalk lines draw on during step 2 and fade once the doors go on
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
  const wm = 1 - clamp((t - S[4] - 8) / 1.5)
  for (const s of wallMarks) {
    const { px, side, order } = s.userData, r = ease((t - S[2] - 0.6 - order) / 1.4), hgt = 74 * r
    s.visible = r > 0.001 && wm > 0.01; s.material.opacity = wm
    s.scale.set(0.5, Math.max(0.01, hgt), 1)
    if (side) s.position.set(px + side * 0.07, hgt / 2, -T / 2); else s.position.set(px, hgt / 2, -spec.depth + 0.06)
  }
  // blocks go in just before the panels and come out once the panels are fixed
  supports.forEach((b, i) => {
    const v = clamp((t - IN.panel[0] + 1 - Math.floor(i / 2) * 0.5) / 0.5) * (1 - clamp((t - S[10] - 9.4) / 0.8))
    b.traverse((m) => { if (m.isMesh) m.material.opacity = v }); b.visible = v > 0.01
  })
  // wall backing in step 1 and while the wall brackets go up
  const bk = win(t, S[1] + 8, S[1] + 11, 1, 1) + win(t, S[3] + 4.8, S[3] + 25, 0.6, 1)
  backing.forEach((o) => {
    const v = bk * (0.8 + 0.2 * Math.sin(t * 3))
    o.material.opacity = (o.isLineSegments ? 1 : 0.3) * v; o.visible = v > 0.01
  })
  // the scratch: seen from step 12 on, gone once the paint is on
  scratch.visible = t > S[12] + 30 && t < SCRATCH.fade[1]
  scratch.material.opacity = 1 - clamp((t - SCRATCH.fade[0]) / (SCRATCH.fade[1] - SCRATCH.fade[0]))
  if (ops.update(t)) moving = true
  const key = tagged.map((o) => (o.visible ? o.position.y.toFixed(2) + o.position.z.toFixed(2) : 'h')).join() + supports.map((b) => b.visible).join() + (xr > 0.01) + hangNuts.map((h) => h.n.visible && h.n.position.y.toFixed(2)).join()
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
const ROD = (i = 2, j = 0) => rods.filter(([, n]) => n === i)[j][0]
const LABELS = [
  [S[1] + 4.6, S[1] + 8, () => [MID, 46, 2], 'Wall to wall, at three heights', 80, -150],
  [S[1] + 8.6, S[1] + 10.4, () => [0.1, 50, -T - 1], 'Solid backing in all three walls', 120, -140],
  [S[1] + 12.4, S[1] + 19.2, () => [MID - 30, spec.hanger.steel[0], -0.6], 'Structural steel above the ceiling', -60, 120],
  [S[1] + 15.6, S[1] + 19.2, () => [MID + 14, spec.ceiling, 44], 'The ceiling carries nothing', 60, 330],
  [S[2] + 1, S[2] + 3.8, () => [ROD(2, 1), 94, -0.6], 'Hanging rod through the ceiling', 70, 110],
  [S[2] + 6.2, S[2] + 9.4, () => [ROD(2, 0), 0.1, -0.6], 'Plumb down from each rod', 70, -120],
  [S[2] + 9.8, S[3] - 0.2, () => [0.1, 60, -T / 2], 'Pilaster line up the side wall', 110, -110],
  [S[3] + 6.6, S[3] + 9.2, () => [PX + HOLE, 63.4, -spec.depth], 'Wall plug in the backing', 90, -150],
  [S[3] + 10, S[3] + 12.6, () => [PX + HOLE + 0.3, 65, -spec.depth + 0.2], 'Two-ear bracket', 120, -140],
  [S[3] + 12.8, S[3] + 13.6, () => [PX, 64.6, -spec.depth + 1.2], 'The panel goes between the ears', -120, -150],
  [S[3] + 22.4, S[3] + 24.4, () => [0.9, 65, -T - 0.06], 'One-ear bracket for the wall pilaster', 90, -150],
  [S[3] + 25.6, S[4] - 0.2, () => [spec.run - 0.9, 64, -T / 2 - PT / 2 - 0.1], 'Front panel brackets', -90, -130],
  [S[4] + 4, S[4] + 8.5, () => [spec.panels[1], spec.panel.y0 * 0.5, -spec.panel.front - 6], 'Block holds the height', 90, -120],
  [S[4] + 7.2, S[4] + 11.4, () => [(FP.x0 + FP.x1) / 2, FP.y1, -T / 2], 'Fixed front panel, in line', -60, -110],
  [S[5] + 6, S[5] + 8.2, () => [PX + HOLE, 64.6 - DROP, -T - 0.12 + FWD], 'U-bracket', 80, -140],
  [S[5] + 8.6, S[5] + 10.2, () => [PX - HOLE, 64.6 - DROP, -T - 0.12 + FWD], 'Pilot hole: back face only', -80, -150],
  [S[5] + 13, S[5] + 15.2, () => [P2 + 6.3, spec.ceiling - 4 - SLEEVE_DOWN - DROP + 2, FWD + 0.3], 'Trim sleeve, taped down for now', 70, -110],
  [S[5] + 16.4, S[6] - 0.2, () => [pil(0).x + pil(0).w, 40 - DROP, FWD], 'No U-brackets on the wall pilaster', 80, -120],
  [S[6] + 4.4, S[6] + 9.4, () => [ROD(0), BAR[1] + 0.7, -0.4], 'Top nut', 90, -110],
  [S[6] + 6.4, S[6] + 9.4, () => [ROD(0), BAR[0] - 0.3, -0.4], 'Support nut', 90, 120],
  [S[6] + 14.2, S[6] + 15.4, () => [0.9, 64, -T], 'Into its wall brackets', 80, -120],
  [S[6] + 16.4, S[6] + 19.6, () => [ROD(0) + 1.2, BAR[0] + 0.2, -0.2], 'Slotted hanging bar', 110, 130],
  [S[6] + 19.9, S[6] + 22.6, () => [ROD(0), BAR[0] - 0.2, -0.3], 'Resting on the support nut', 90, 150],
  [S[6] + 20.4, S[6] + 22.6, () => [ROD(0), BAR[1] + 0.3, -0.3], 'Top nut, loose for now', 90, -130],
  [S[6] + 23.6, S[6] + 25.2, () => [pil(0).x + pil(0).w, 46, 0.2], 'Plumb, gap to the wall as drawn', 80, -100],
  [S[6] + 27.4, S[7] - 0.2, () => [earX, 64.6, -T - 0.12], 'Screwed into the back face', 90, -140],
  [S[7] + 7.6, S[8] - 0.3, () => [pil(3).x + pil(3).w / 2, 93, 0.6], 'Top nuts loose for now', 60, 150],
  [S[8] + 1.4, S[8] + 4.4, () => [ROD(2, 0), BAR[0] - 0.2, -0.3], 'Turn the support nut to raise or lower', -90, 150],
  [S[8] + 5.4, S[8] + 8.8, () => [P2, spec.pil.y0, 0.3], 'Bottoms in line, clear of the floor', 50, -130],
  [S[8] + 9.6, S[8] + 11, () => [pil(2).x + pil(2).w, 44, 0], 'Plumb both ways', 80, -100],
  [S[8] + 12, S[9] - 0.2, () => [(pil(1).x + pil(1).w + pil(2).x) / 2, 74, 0], 'Door openings to the drawings', -60, -110],
  [S[8] + 12.4, S[9] - 0.2, () => [(FP.x0 + FP.x1) / 2, 50, 0], 'Fixed front panel', 40, 110],
  [S[9] + 1.8, S[9] + 3.8, () => [PX - EAR, 64, -T - 1.1], 'Pilot hole into one face', -60, -140],
  [S[9] + 6.8, S[9] + 8.6, () => [PX + EAR + 0.1, 64, -T - 1.1], 'A screw from each side', 60, -140],
  [S[9] + 14.4, S[9] + 15.8, () => [(pil(4).x + pil(4).w + FP.x0) / 2, 63, -T - 0.2], 'Alcove bracket', 70, -110],
  [S[9] + 18.4, S[10] - 0.2, () => [spec.run - 0.96, 64.6, -T / 2 - PT / 2 - 0.12], 'Screwed to its wall bracket', -90, -130],
  [S[10] + 1.2, S[10] + 3.4, () => [ROD(2, 0), BAR[1] + 0.3, -0.3], 'Top nut tightened onto the bar', -90, -130],
  [S[10] + 4.4, S[10] + 6.6, () => [ROD(2, 0), spec.hanger.steel[0] - 0.3, -0.6], 'Nuts at the steel, checked tight', 70, 120],
  [S[10] + 11.6, S[10] + 14.8, () => [0.1, 44, -T], 'Held at the wall', 70, -110],
  [S[10] + 11.8, S[10] + 14.8, () => [spec.run - 0.1, 44, -T / 2], 'Held at the wall', -70, -110],
  [S[10] + 16.2, S[10] + 18.4, () => [P2, 16, 0.6], 'Firm at the bottom, no sway', 70, -120],
  [S[10] + 19.4, S[11] - 0.4, () => [MID + 18, 87.2, -2.6], 'Bracing, where the system calls for it', 40, 230],
  [S[11] + 2.2, S[11] + 4.2, () => [P2 + 6.3, spec.ceiling - 1.5, 0.3], 'Sleeve meets the ceiling', 70, 110],
  [S[11] + 7.4, S[11] + 10.6, () => [88, spec.ceiling - 2, -T - spec.shoeOver - 0.1], 'Screwed on from inside the stall', -90, 130],
  [S[12] + 6.2, S[12] + 9.8, () => [spec.doors[0].x - 0.7, spec.hinge.tops[0] - 2, 0.2], 'Bolted through, reinforced inside', 80, -100],
  [S[12] + 13.2, S[12] + 16.4, () => [spec.doors[0].x + 1.2, spec.hinge.tops[0] - 2, 0], 'Wraps around the door edge', 90, -110],
  [S[12] + 20.6, S[12] + 22.2, () => [spec.doors[0].x + spec.doors[0].w - 2.6, spec.latch.y, -1.4], 'Latch', -60, -120],
  [S[12] + 22.8, S[12] + 24.4, () => [spec.pilasters[1].x + 0.55, spec.latch.y, -T - 0.5], 'Keeper', 70, -120],
  [S[12] + 25.2, S[12] + 27, () => [spec.doors[0].x + spec.doors[0].w / 2, 65, -1.7], 'Coat hook', 70, -100],
  [S[12] + 28.9, S[12] + 30.8, () => [spec.doors[0].x + spec.doors[0].w - spec.pull.fromEdge + spec.pull.w / 2, spec.pull.top - 1, 1.4], 'Pull', 70, -100],
  [S[12] + 31.2, S[12] + 34.2, () => [spec.doors[0].x, spec.hinge.tops[0] - 2, 0.4], 'Hinges set the resting position', 70, -80],
  [S[12] + 35.6, S[13] - 0.3, () => [pil(2).x - 0.15, 46, 0.3], 'Even gaps', 70, -110],
  [S[13] + 0.8, S[13] + 2.9, () => [spec.doors[0].x + spec.doors[0].w - spec.latch.fromEdge, spec.latch.y, 0.6], 'Opens from outside in an emergency', 60, -110],
  [S[13] + 3.4, S[13] + 4.4, () => [SCRATCH.x0 + 0.6, SCRATCH.y0 + 0.2, -0.1], 'Small scratch', -60, -120],
  [S[13] + 4.8, S[13] + 7.3, () => [SCRATCH.x0 + 0.6, SCRATCH.y0 + 0.2, -0.1], 'Thin coat of matching paint', -60, -120],
  [S[13] + 8.8, END0 - 0.2, () => [MID - 30, 0.1, -10], 'Clear floor, easy to clean', 60, -110],
]
// a label with a leader line; the box is kept inside the frame (clear of the caption at the bottom)
function label(slot, [a, b, at, text, dx, dy], t) {
  const el = document.getElementById('l' + slot)
  const r = win(t, a, b)
  const [x, y] = project(at())
  el.textContent = text; el.style.opacity = r
  const w = el.offsetWidth, h = el.offsetHeight, bx = x + dx
  const by = Math.max(40 + h / 2, Math.min(P.height - 190 - h / 2, y + dy))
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
  const y1 = spec.pil.y1 - 0.4, y0 = spec.pil.y0 - 0.3, pn = pil(spec.pilasters.length - 1)
  // step 1: wall to wall near the top, the middle and the floor
  ;[86, 46, 6].forEach((y, i) => {
    const r = win(t, S[1] + 4.2 + i * 0.5, S[1] + 8.4, 0.5, 0.5)
    if (r > 0) s += dim([0.2, y, 1], [spec.run - 0.2, y, 1], r, ease((t - S[1] - 4.2 - i * 0.5) / 1))
  })
  // step 2: plumb down from every rod
  let r = win(t, S[2] + 4.2, S[3] - 0.2, 0.5, 0.4)
  if (r > 0) rods.forEach(([x], i) => { s += dashed([x, ROD_Y0, -T / 2], [x, 0.1, -T / 2], r, ease((t - S[2] - 4.2 - i * 0.12) / 1.4)) })
  // step 6: the wall pilaster plumb
  r = win(t, S[6] + 23.4, S[6] + 25.4, 0.5, 0.4)
  if (r > 0) s += dashed([pil(0).x + pil(0).w + 0.2, y1, 0.2], [pil(0).x + pil(0).w + 0.2, y0, 0.2], r, ease((t - S[6] - 23.4) / 1.2))
  // step 8: the bottoms in line, plumb, then every door opening
  r = win(t, S[8] + 5, S[8] + 9, 0.6, 0.4)
  if (r > 0) s += dashed([pil(0).x, y0, 0.2], [pn.x + pn.w, y0, 0.2], r, ease((t - S[8] - 5) / 1.4))
  r = win(t, S[8] + 9.4, S[8] + 11.2, 0.5, 0.4)
  if (r > 0) s += dashed([pil(2).x + pil(2).w + 0.2, y1, 0.2], [pil(2).x + pil(2).w + 0.2, y0, 0.2], r, ease((t - S[8] - 9.4) / 1.2))
  spec.doors.forEach((d, i) => {
    const r = win(t, S[8] + 11.8 + i * 0.6, S[9] - 0.2, 0.5, 0.3)
    if (r > 0) s += dim([d.x, 74, 0.3], [d.x + d.w, 74, 0.3], r)
  })
  // step 10: a push arrow towards a pilaster bottom, pulsing
  r = win(t, S[10] + 15.8, S[10] + 18.6, 0.5, 0.4)
  if (r > 0) {
    const [x, y] = project([P2, 16, 0.6]), p = Math.abs(Math.sin((t - S[10] - 15.8) * Math.PI / 1.4)) * 18
    const x0 = x + 150 - p, x1 = x + 34 - p
    s += `<g opacity="${r}" stroke="#fe7802" stroke-width="10" stroke-linecap="round" fill="#fe7802"><line x1="${x0}" y1="${y}" x2="${x1 + 16}" y2="${y}"/>` +
      `<path d="M${x1} ${y} l28 -20 v40 z" stroke-width="4"/></g>`
  }
  // step 13: the clear floor under the bottoms
  r = win(t, S[13] + 8.8, END0 - 0.2, 0.6, 0.4)
  if (r > 0) s += dashed([pil(0).x, y0, 0.2], [pn.x + pn.w, y0, 0.2], r, ease((t - S[13] - 8.8) / 1.4))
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
