// Installation video, stainless steel partitions in an in-corner layout, floor mounted (no headrail), about 4:32: the
// floor mounted steel build (install-fmd.js, install-fma.js) in the corner of install-lcd.js, in brushed stainless.
// What it shows (research/install-guides/stainless-corner-floor-check.md):
//   floor     every pilaster stands on threaded anchors set in the concrete: a shoe clip, washer and nut clamp each
//             anchor down, a leveling nut and washer are brought to one level line from the highest point of the floor,
//             the pilaster's leveling bracket sits on them and a washer and top nut go on finger tight until it is plumb.
//             No headrail. A narrow pilaster takes one anchor, centred.
//   corner    a side wall on the left only. The wall pilaster (on its anchor, screwed to one-ear brackets on the side
//             wall) goes up first and the door openings are set from it out to the open end. At the open end an end
//             panel runs from the back wall to the end pilaster on one-ear brackets on its stall side, so none show
//             outside; the end pilaster stands on two anchors like the others.
//   stainless the same build as powder coated steel (shells over a honeycomb core, reinforced where hardware fixes,
//             sheet-metal screws into pilot holes through one face, wrap-around hinges through-bolted to the pilaster),
//             in a brushed finish whose grain runs up and down: fingerprints are wiped off and a light scratch is
//             blended out along the grain with a fine pad; no paint, no steel wool.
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
// steel for the model: panels and doors 1", pilasters 1-1/4"; brushed stainless, the grain running up and down
const PT = 1, T = 1.25
const FACE = '#cfd4d9', SEAM = '#868c93', CORE = '#c9a46c'
const RUN = 168.5, MID = RUN / 2
const EP = 166.75 // the end panel's line: inside the end pilaster's outer edge, from the layout sheet
const EPF = EP - PT / 2 // the end panel's stall-side face, where its one-ear brackets sit

// ---------- timeline ----------
// [start, title, caption lines [t, text] relative to the step]. Captions are also the narration: about 2.8 words a
// second, each line done before the next starts (node voiceover/extract.mjs checks it).
const STEPS = [
  [6, 'Check the room and the parts', [[0.3, 'First, check the room against the approved drawings.'], [4.1, 'The walls need solid backing, and the floor sound concrete.'], [8.6, 'Stainless steel shells over a honeycomb core, reinforced where hardware fixes.'], [13.2, 'The brushed finish has a grain, and it shows fingerprints and scratches.'], [18.4, 'Leave the protective film on until handover, and lay parts flat.']]],
  [30, 'Lay out the stalls', [[0.3, 'Mark the pilaster line from the side wall,'], [3.6, 'each panel line back to the wall, the end panel too,'], [7.9, 'every anchor point,'], [9.4, 'and carry the lines up the walls.']]],
  [42, 'Set the floor anchors', [[0.3, 'Floor anchor kit: threaded anchors, shoe clips, nuts and washers.'], [4.6, 'Drill the concrete at each anchor mark'], [7.8, 'and set an anchor in each hole.'], [11, 'A shoe clip, a washer and a nut clamp it down.'], [15.4, 'Then a second nut and washer: the leveling nut.'], [19, 'Set the rest, then bring every leveling nut to one level line,'], [23.8, 'taken from the highest point of the floor.']]],
  [69, 'Fix the wall brackets', [[0.3, 'Wall bracket kit: two-ear and one-ear brackets, screws and wall plugs.'], [5.2, 'Drill into the backing and push in a wall plug.'], [9.4, 'Screw a two-ear bracket to the back wall. The panel slides between its ears.'], [15, 'Repeat on every panel line. The end panel gets one-ear brackets.'], [19.6, 'One-ear brackets on the side wall hold the wall pilaster.']]],
  [95, 'Set the panels in place', [[0.3, 'Rest each panel on blocks at the height on the drawings.'], [4.6, 'Carry stainless parts flat and set them down gently.'], [8.4, 'The end panel goes in at the open end.']]],
  [107, 'Prepare the pilasters', [[0.3, 'Pilaster kit: U-brackets, sheet-metal screws, a leveling bracket and the shoe.'], [5.2, 'Screw the U-brackets on through pilot holes,'], [8.6, 'drilled through the back face only.'], [12, 'Screw a leveling bracket to the reinforced foot.'], [15.6, 'Slide the shoe on and tape it up for now.'], [19.6, 'The end pilaster\'s brackets go on the stall side.']]],
  [130, 'Stand the wall pilaster first', [[0.3, 'At the corner, the side wall pilaster goes up first.'], [4.6, 'Lower it onto its anchor. Washer and top nut on, finger tight.'], [9.4, 'Plumb it, with the gap to the wall on the drawings,'], [13.8, 'then screw it to the one-ear brackets through pilot holes.']]],
  [149, 'Lower the other pilasters', [[0.3, 'Lower the other pilasters onto their anchors, each panel between its brackets.'], [5, 'Then a washer and top nut on each, finger tight.'], [9.2, 'Lay a level across the tops and turn the leveling nuts until they line up.'], [15.2, 'Plumb each pilaster both ways.'], [17.6, 'Set the door openings from the wall pilaster, out to the open end.'], [23.6, 'Drill through each bracket into one face of the panel,'], [27.8, 'and drive a sheet-metal screw from each side.'], [31.4, 'Screw the end panel to its brackets from inside the last stall.']]],
  [185, 'Tighten and test', [[0.3, 'Tighten the top nuts on every anchor,'], [3.6, 'fix each panel to its wall brackets, and take the blocks out.'], [8.4, 'No headrail: each pilaster stands on its own anchors.'], [12.8, 'Push each pilaster top, the end one too. No rocking.']]],
  [203, 'Lower the shoes', [[0.3, 'Lower each shoe until it snaps over its clip,'], [4.4, 'and check that it sits flat on the floor.']]],
  [211, 'Hang the doors', [[0.3, 'Door hardware: wrap-around hinges, latch, keeper, pull, coat hook and through-bolts.'], [5.5, 'Bolt the hinge halves through the pilaster, where it is reinforced,'], [10.5, 'hang the door,'], [12.5, 'and screw the wrap-around halves around its edge.'], [19.5, 'Screw the latch on through pilot holes, and bolt the keeper through.'], [24.5, 'Then the coat hook,'], [27, 'and the pull on the outside.'], [31, 'The accessible stall\'s door closes on its own.'], [34.4, 'Adjust each door until the gaps are even.']]],
  [249, 'Check and clean', [[0.3, 'Test every latch, including from outside.'], [3, 'Wipe fingerprints off with mild soap and water, along the grain.'], [7.6, 'Blend a light scratch out along the grain. No steel wool or bleach.']]],
]
const END0 = 262, DURATION = 272
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how stainless steel partitions go together in a corner, floor mounted.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Always follow the manufacturer\'s instructions for your order.'],
]
// kit cards: [start, end, title, items [name, make, size, spin]]
const KITS = [
  [S[1] + 8.6, S[1] + 17.2, 'Stainless steel', [['Brushed finish, grain up and down', () => steelSample(PT, 'closed'), 6, -0.06], ['Inside: honeycomb core', () => steelSample(PT, 'open'), 6, -0.06], ['Pilaster, reinforced inside', () => steelSample(T, 'plate'), 6, -0.06]]],
  [S[3] + 0.4, S[3] + 4.4, 'Floor anchor kit', [['Threaded anchor', () => HW.stud(3)], ['Shoe clip', () => HW.shoeClipSprung(), 3.6], ['Nuts', () => HW.nut(), 3.4], ['Washers', () => HW.washer(), 3.6]]],
  [S[4] + 0.4, S[4] + 4.8, 'Wall bracket kit', [['Two-ear bracket', () => HW.channel(PT, 1.5, 2.4)], ['One-ear bracket', () => HW.angle(1.5, 1.5, 2.4)], ['Screws', () => HW.screw(1.1)], ['Wall plugs', () => HW.plug()]]],
  [S[6] + 0.4, S[6] + 4.6, 'Pilaster kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['One-ear bracket', () => HW.angle(0.75, 1.5, 2)], ['Sheet-metal screws', () => HW.screw(0.6)], ['Leveling bracket', () => levelBracket(8)], ['Shoe', () => HW.shoe()]]],
  [S[11] + 0.4, S[11] + 5.2, 'Door hardware', [['Wrap-around hinge', () => hingeSet()], ['Latch', () => HW.slideLatch()], ['Keeper', () => HW.keeper()], ['Pull', () => HW.pull()], ['Coat hook', () => HW.coatHook()], ['Barrel nuts', () => HW.barrelNut(), 3.6]]],
]

// ---------- camera ----------
// Pilaster tops are at 70 and the ceiling at 96: moving into or out of a stall the camera goes through a door opening
// or over the line of pilasters above 80, never through a panel, door or pilaster.
const P2 = 90.5 // centre of the third pilaster, the one most close-ups use
const PX = 95.75 // the panel line the bracket close-ups use
const D = 61.25
const DROP = 12 // pilasters are prepared this far up, then lowered onto their anchors
// on the second door's outside face: fingerprints round the pull side, wiped off in step 12; a light scratch lower down,
// blended out along the grain
const PRINT = { x: 72, y: 46 }, SC = { x: 66.5, y: 30.5 }
const P4 = 162.5 // centre of the end pilaster
const CAM = [
  [0, [MID + 60, 80, 330], [MID, 40, -20], 40],
  // step 1: the corner, the backing and the floor; the material card; the room from the open side
  [S[1], [MID + 20, 86, 300], [MID, 24, -24], 40],
  [S[1] + 3.6, [MID - 6, 72, 196], [MID - 22, 40, -34], 40],
  [S[1] + 8.4, [MID - 10, 72, 188], [MID - 22, 40, -34], 40],
  [S[1] + 17.4, [RUN + 40, 84, 280], [MID + 6, 30, -22], 40],
  [S[1] + 23.6, [RUN + 26, 84, 270], [MID + 2, 26, -24], 40],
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
  [S[3] + 23.6, [RUN + 4, 9, 32], [MID - 24, 0.8, -1], 40],
  [S[3] + 26.6, [RUN, 9.5, 30], [MID - 28, 0.8, -1], 40],
  // step 4: a two-ear bracket in close-up, the back wall straight on (right to left, the end panel's one-ear brackets
  // first), then a one-ear bracket on the side wall
  [S[4] + 4.8, [PX + 7, 67.5, -D + 10], [PX, 64, -61], 40],
  [S[4] + 13, [PX + 5, 66.5, -D + 8.5], [PX, 64, -61], 40],
  [S[4] + 14.4, [RUN - 22, 44, 32], [RUN - 28, 41, -61], 52],
  [S[4] + 18.8, [MID - 40, 44, 32], [MID - 46, 41, -61], 52],
  [S[4] + 19.6, [15, 68, -9], [0.3, 64, -2.2], 40],
  [S[4] + 25.6, [13, 67, -8], [0.3, 64, -2.2], 40],
  // step 5: panels drop in, then the end panel from the open end
  [S[5] + 3, [RUN + 20, 150, 120], [MID - 6, 20, -36], 40],
  [S[5] + 7.4, [RUN + 8, 146, 110], [MID - 6, 20, -36], 40],
  [S[5] + 8.6, [RUN + 52, 90, 72], [EP - 12, 30, -30], 40],
  [S[5] + 11.8, [RUN + 46, 88, 66], [EP - 12, 30, -30], 40],
  // step 6: the raised pilaster's U-bracket from inside stall 2, out through the door opening to its foot, then over
  // the tops into the last stall for the end pilaster's one-ear brackets
  [S[6] + 4.8, [PX - 15, 80, -16], [PX - 0.5, 75.5, -1.5], 40],
  [S[6] + 11.2, [PX - 12, 79, -13], [PX - 0.5, 75.5, -1.5], 40],
  [S[6] + 11.9, [72, 62, 10], [P2, 30, -1], 40],
  [S[6] + 12.5, [P2 + 12, 19, 20], [P2, 13.6, 0], 40],
  [S[6] + 19.4, [P2 + 10, 18.5, 18], [P2, 13.6, 0], 40],
  [S[6] + 20.1, [138, 94, 22], [EP, 72, -8], 40],
  [S[6] + 20.9, [EP - 15, 86, -18], [EP - 0.6, 76, -1.5], 40],
  [S[6] + 22.6, [EP - 13, 85, -16], [EP - 0.6, 76, -1.5], 40],
  [S[6] + 23.3, [110, 96, 14], [60, 50, -6], 40],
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
  // the bracket into the panel from both sides; the end panel from inside the last stall, then out through its door
  // opening
  [S[8] + 0.4, [RUN * 0.66, 56, 200], [MID + 10, 40, -4], 40],
  [S[8] + 3.6, [RUN * 0.62, 56, 196], [MID + 10, 40, -4], 40],
  [S[8] + 4.4, [P2 + 7, 8, 12], [P2 + 0.6, 1.6, -0.6], 40],
  [S[8] + 8.6, [P2 + 6, 7.5, 11], [P2 + 0.6, 1.6, -0.6], 40],
  [S[8] + 9.4, [118, 52, 150], [108, 64, -4], 40],
  [S[8] + 14.6, [104, 54, 156], [100, 62, -4], 40],
  [S[8] + 15.4, [P2 + 22, 50, 140], [P2 - 4, 40, -4], 40],
  [S[8] + 17.2, [P2 + 14, 52, 146], [P2 - 8, 40, -4], 40],
  [S[8] + 18, [MID + 10, 58, 220], [MID + 4, 50, -4], 40],
  [S[8] + 22.6, [MID + 6, 58, 214], [MID + 4, 50, -4], 40],
  [S[8] + 23.3, [76, 72, 4], [PX - 2, 64, -2], 40],
  [S[8] + 23.9, [PX - 12, 68, -14], [PX - 0.4, 64, -1.85], 40],
  [S[8] + 27.4, [PX - 10, 67, -12], [PX - 0.4, 64, -1.85], 40],
  [S[8] + 28.2, [PX, 80, -12], [PX, 64, -1.85], 40],
  [S[8] + 29, [PX + 10, 67, -12], [PX + 0.4, 64, -1.85], 40],
  [S[8] + 31, [PX + 9, 66.5, -11], [PX + 0.4, 64, -1.85], 40],
  [S[8] + 31.7, [126, 86, -12], [EP, 64, -4], 40],
  [S[8] + 32.4, [EP - 9, 90, -9], [EP - 0.6, 64, -1.9], 40],
  [S[8] + 34, [EP - 8, 89, -8], [EP - 0.6, 64, -1.9], 40],
  [S[8] + 35.2, [P4 + 26, 70, 50], [P4, 30, 0], 40],
  // step 9: the end pilaster's top nuts tightened, the blocks out, the whole run from the open end, the push test on
  // the end pilaster
  [S[9] + 0.6, [P4 + 9, 6.5, 17], [P4 + 0.6, 1.8, -0.6], 40],
  [S[9] + 3.2, [P4 + 7.5, 6, 15], [P4 + 0.6, 1.8, -0.6], 40],
  [S[9] + 4, [MID + 30, 92, 100], [MID - 6, 34, -40], 44],
  [S[9] + 7.6, [MID + 22, 88, 96], [MID - 10, 34, -40], 44],
  [S[9] + 8.4, [RUN + 66, 68, 206], [MID + 20, 38, -22], 40],
  [S[9] + 12.2, [RUN + 58, 66, 196], [MID + 16, 38, -22], 40],
  [S[9] + 13, [RUN + 40, 66, 120], [P4 - 6, 44, -10], 40],
  [S[9] + 17.6, [RUN + 32, 64, 112], [P4 - 6, 44, -10], 40],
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
  // step 12: the latch from outside, fingerprints wiped along the grain, the scratch blended out along the grain, then
  // the whole corner from the open end
  [S[12] + 0.6, [62, 50, 76], [32, 40, 0], 40],
  [S[12] + 2.4, [60, 50, 72], [32, 40, 0], 40],
  [S[12] + 3.2, [PRINT.x - 2, PRINT.y + 2, 40], [PRINT.x - 2, PRINT.y - 1, -0.1], 40],
  [S[12] + 7.2, [PRINT.x - 2, PRINT.y + 1.6, 37], [PRINT.x - 2, PRINT.y - 1, -0.1], 40],
  [S[12] + 7.9, [SC.x + 2, SC.y + 3, 33], [SC.x + 2, SC.y + 1, -0.1], 40],
  [S[12] + 11.4, [SC.x + 1.6, SC.y + 2.6, 31], [SC.x + 2, SC.y + 1, -0.1], 40],
  [S[12] + 12.4, [RUN + 100, 70, 250], [MID + 24, 44, -22], 40],
  [END0, [RUN + 84, 66, 238], [MID + 20, 46, -22], 40],
  [DURATION, [RUN + 64, 64, 228], [MID + 14, 46, -22], 40],
]

// pilasters come down in this order: the wall pilaster first (step 7), the rest in step 8
const PIL_IN = [S[7] + 1.6, S[8] + 0.5, S[8] + 0.95, S[8] + 1.4, S[8] + 1.85]
// when each other scene part goes in: [start, stagger per idx]; how long it glows as "this step"
const IN = { panel: [S[5] + 2.5, 0.5], shoe: [S[6] + 16.4, 0.3], door: [S[11] + 10, 0.6], grab: [S[12] + 8, 0] }
const DOOR0_IN = S[11] + 10 // the accessible door; the others follow at S[11] + 16
const EP_IN = S[5] + 8.9 // the end panel goes in once the camera is at the open end
const GLOW = { panel: [S[5] + 2.5, S[5] + 8], shoe: [S[10] + 0.5, S[11] - 0.3], door: [S[11] + 10, S[11] + 13] }
const SHOE_UP = 7, SHOE_DOWN = [S[10] + 1.5, 0.4]
const SWING = [S[11] + 31.2, S[11] + 33.4]
// fingerprints and the scratch: seen once the doors are on; wiped (cloth) and blended out (pad) along the grain in step 12
const WIPE = [S[12] + 3.6, S[12] + 6.8], BUFF = [S[12] + 8.3, S[12] + 11]
// a pilaster turns see-through while the camera is on its foot, so the nuts inside it show: [pilaster, from, to]
const XRAYS = [[0, S[7] + 3.8, S[7] + 8.8], [2, S[8] + 4.2, S[8] + 8.8], [4, S[9] + 0.2, S[9] + 3.6]]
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

// ---------- brushed stainless ----------
// a No. 4 style brushed finish: fine streaks running up and down (along v), as a roughness map and a matching normal
// map. Parts get world-scale UVs (worldUV), so the streaks are the same size on a pilaster, a panel and a door.
let brush
function brushMaps() {
  if (brush) return brush
  const N = 512, hgt = new Float32Array(N * N)
  let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647)
  for (let k = 0; k < 2600; k++) {
    const x = Math.floor(rnd() * N), y0 = rnd() * N, len = 60 + rnd() * 380, a = (rnd() - 0.5) * 2
    for (let i = 0; i < len; i++) { const y = Math.floor(y0 + i) % N; hgt[y * N + x] += a * Math.sin((i / len) * Math.PI) }
  }
  const tex = (fill) => {
    const c = document.createElement('canvas'); c.width = c.height = N
    const g = c.getContext('2d'), im = g.createImageData(N, N)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) im.data.set(fill(x, y), (y * N + x) * 4)
    g.putImageData(im, 0, 0)
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
    return t
  }
  const rough = tex((x, y) => { const v = Math.max(0, Math.min(255, 150 + hgt[y * N + x] * 14)); return [v, v, v, 255] })
  const normal = tex((x, y) => {
    const dx = hgt[y * N + (x + 1) % N] - hgt[y * N + (x + N - 1) % N], nx = -dx * 0.12, l = Math.hypot(nx, 1)
    return [128 + (nx / l) * 127, 128, 128 + (1 / l) * 127, 255]
  })
  return (brush = { rough, normal })
}
// world-scale UVs on a box-like geometry: each face takes the two axes it spans, v always up (y) on the upright faces
function worldUV(geo, tile = 5) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
    if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile)
    else if (ax >= az) uv.setXY(i, p.getZ(i) / tile, p.getY(i) / tile)
    else uv.setXY(i, p.getX(i) / tile, p.getY(i) / tile)
  }
  uv.needsUpdate = true
  return geo
}
const faceMat = () => {
  const { rough, normal } = brushMaps()
  return new THREE.MeshPhysicalMaterial({ color: FACE, metalness: 1, roughness: 0.42, roughnessMap: rough, normalMap: normal, normalScale: new THREE.Vector2(0.15, 0.15), envMapIntensity: 1.3 })
}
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
  const B = (a, b, c) => worldUV(new THREE.BoxGeometry(a, b, c), 3)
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
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, ops, kits, prints, scratch, cloth, pad, now = 0
const tagged = [], marks = [], wallMarks = [], supports = [], backing = [], pg = []
const anchors = [] // [x, z, pilaster index] of every anchor
const CANVAS = document.getElementById('gl')
function cornerSpec(s0) {
  // the shared row, with an end panel at the free end: it runs from the back wall to the end pilaster, set back from
  // the pilaster's outer edge
  const s = structuredClone(s0)
  s.panels = [...s.panels, EP]
  return s
}
function setup({ specs, width, height, gl = 1 }) {
  P = { width, height, gl }
  spec = cornerSpec(specs[STYLE])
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
  scene = buildScene({ spec, finish: 'cream', renderer, view: 'angle', layout: 'corner' })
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
    // stainless shells: brushed on every face, the grain up and down; formed (rounded) edges with a seam
    if (['panel', 'pilaster', 'door'].includes(o.userData.part) && o.material.color?.getHexString() === 'e6dcb6') {
      o.geometry = worldUV(new RoundedBoxGeometry(sz.x, sz.y, sz.z, 3, Math.min(0.2, sz.x / 2, sz.z / 2) * 0.9))
      o.material = faceMat()
      addSeams(o, sz, sz.x < sz.z ? 'x' : 'z')
    } else o.material = o.material.clone()
    for (const m of mats(o)) m.transparent = true
    o.userData.p0 = o.position.clone(); tagged.push(o)
  })
  hingeDoor()
  addMarks(); addSupports(); addBacking(); addStains()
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
function hingeDoor() {
  const d = spec.doors[0], hx = d.x + spec.door.gap / 2, hz = 0.14
  door0 = new THREE.Group(); door0.position.set(hx, 0, hz); scene.add(door0)
  for (const o of tagged.filter((o) => o.userData.part === 'door' && o.userData.idx === 0)) {
    scene.remove(o); door0.add(o); o.position.sub(door0.position); o.userData.p0 = o.position.clone()
  }
}
// orange chalk lines: the pilaster line out from the side wall, each panel line (the end panel's too) to the back wall,
// each pilaster's footprint, a cross at every anchor point; panel lines up the back wall and the pilaster line up the
// side wall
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
  up(0, 1, 9.4)
}
function addSupports() {
  const { y0, front, backGap } = spec.panel
  const at = []
  for (const px of spec.panels) for (const z of [-front - 6, -spec.depth + backGap + 6]) at.push([px, z])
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
}
// on the second door's outside face: a few fingerprints round the pull side and a light scratch lower down (both
// decals just proud of the face), and the cloth and the fine pad that take them off along the grain in step 12
function printTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')
  let sd = 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647)
  for (const [x, y, a, r] of [[70, 80, 0.3, 1], [150, 60, -0.2, 0.95], [196, 120, 0.5, 0.9], [110, 170, -0.1, 1.05], [60, 190, 0.2, 0.85]]) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(r, r * 1.3)
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(70,74,78,0.32)'); gr.addColorStop(1, 'rgba(70,74,78,0)')
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 30, 0, Math.PI * 2); g.fill()
    g.strokeStyle = 'rgba(58,62,66,0.5)'; g.lineWidth = 1.6
    for (let k = 3; k < 26; k += 3.2) { g.beginPath(); g.ellipse(0, 2 * rnd(), k, k * 0.9, 0, Math.PI * (0.9 + rnd() * 0.2), Math.PI * (2.1 + rnd() * 0.3)); g.stroke() }
    g.restore()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}
function addStains() {
  const d = spec.doors[1], z = -T / 2 + PT / 2 + 0.03
  prints = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: printTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }))
  prints.position.set(PRINT.x, PRINT.y, z); prints.renderOrder = 6; scene.add(prints)
  scratch = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.1), new THREE.MeshBasicMaterial({ color: '#f4f6f8', transparent: true, polygonOffset: true, polygonOffsetFactor: -4 }))
  scratch.position.set(SC.x, SC.y, z); scratch.rotation.z = 0.35; scratch.renderOrder = 6; scene.add(scratch)
  if (!(PRINT.x - 3.5 > d.x && PRINT.x + 3.5 < d.x + d.w && SC.x - 2 > d.x && SC.x + 2 < d.x + d.w)) throw new Error('stains are off the door')
  // a folded microfibre cloth and a fine non-woven pad, flat against the door face
  cloth = mesh(new RoundedBoxGeometry(3.6, 4.4, 0.7, 3, 0.25), new THREE.MeshStandardMaterial({ color: '#5f9bd1', roughness: 1, transparent: true }))
  pad = mesh(new RoundedBoxGeometry(2.2, 3.2, 0.45, 3, 0.12), new THREE.MeshStandardMaterial({ color: '#8b2f3a', roughness: 1, transparent: true }))
  scene.add(cloth, pad)
}

// pulsing rings that mark parts going on in a medium shot (drawn in the overlay): [time, [x, y, z]]
const PINGS = []

// where things sit
const BR_Y = [18, 64]
const EAR = PT / 2 + 0.12 // outer face of a U-bracket's ear, from the panel centre
const HOLE = PT / 2 + 0.12 + 0.42 // screw holes in a U-bracket's base, either side of the opening
const pilOf = (px) => spec.pilasters.findIndex((p) => px > p.x && px < p.x + p.w)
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
    if (px === EP) {
      // the end panel: a one-ear bracket on its stall side, the base on the wall pointing into the stall
      ops.add(sidedAngle(1.5, 1.5, 2.4, FRONT, LEFT), V(EPF, y, wallZ), FRONT, t, { dist: 5, dur: 0.5 })
      ;[y + 0.5, y - 0.5].forEach((hy) => ops.add(HW.screw(1), V(EPF - 0.95, hy, wallZ + 0.12), FRONT, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
      return
    }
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
    const t = S[4] + 14.8 + (k++) * 0.45
    wallBracket(px, y, t, false)
    PINGS.push([t + 0.45, [px === EP ? EPF - 0.6 : px, y, wallZ + 1]])
  }
  // one-ear brackets on the side wall: the base on the wall behind the wall pilaster, the ear along its back face
  const oneEar = (side, y, t, detailed) => {
    const n = side < 0 ? RIGHT : LEFT, x = side < 0 ? 0.06 : spec.run - 0.06
    const zEar = side < 0 ? -T : -T / 2 - PT / 2, zPlug = zEar - 0.85
    const holes = [y + 0.6, y - 0.6].map((hy) => V(x, hy, zPlug))
    if (detailed) {
      holes.forEach((h, i) => HW.drillPlug(ops, h, n, t + i * 1.5, { down: DOWN }))
      ops.add(sidedAngle(1.5, 1.5, 2.4, n, BACK), V(x, y, zEar), n, t + 3.2, { dist: 4, dur: 0.6 })
      holes.forEach((h, i) => HW.driveScrew(ops, h.clone().addScaledVector(n, 0.12), n, t + 3.9 + i * 1.2))
    } else {
      ops.add(sidedAngle(1.5, 1.5, 2.4, n, BACK), V(x, y, zEar), n, t, { dist: 5, dur: 0.5 })
      holes.forEach((h) => ops.add(HW.screw(1), h.clone().addScaledVector(n, 0.12), n, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  }
  oneEar(-1, 64, S[4] + 19.4, true)
  oneEar(-1, 18, S[4] + 25.4, false)
  // --- step 6: on each raised pilaster, the U-brackets on its back (pilot holes first), the leveling bracket on its
  // foot. Close-ups on the third pilaster ---
  const pilZ = -T
  const pilBracket = (px, y, t, detailed) => {
    const i = pilOf(px), par = pg[i], holes = [[px - HOLE, y + 0.6], [px + HOLE, y - 0.6]]
    if (px === EP) {
      // the end pilaster: a one-ear bracket on the stall side of the end panel line
      ops.add(sidedAngle(0.75, 1.5, 2, BACK, LEFT), V(EPF, y, pilZ), BACK, t, { dist: 4, dur: 0.5, parent: par })
      ;[y + 0.5, y - 0.5].forEach((hy, j) => ops.add(HW.screw(0.5), V(EPF - 0.45, hy, pilZ - 0.12), BACK, t + 0.5 + j * 0.3, { dist: 1, dur: 0.4, spin: 2, parent: par }))
      return
    }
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
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64) && px !== EP) pilBracket(px, y, S[6] + 11 + (k++) * 0.12, false)
  BR_Y.forEach((y, j) => { pilBracket(EP, y, S[6] + 21.1 + j * 0.6, false); PINGS.push([S[6] + 21.5 + j * 0.6, [EPF - 0.6, y + DROP, pilZ - 0.8]]) })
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
    if (px === EP) { ops.add(HW.screw(0.6), V(EPF - 0.12, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 }); return }
    ops.add(HW.screw(0.6), V(px - EAR, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 })
    ops.add(HW.screw(0.6), V(px + EAR, y, z), RIGHT, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  }
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64) && px !== EP) panelScrews(px, y, bz, S[8] + 30.4 + (k++) * 0.12)
  // the end panel: drilled and screwed through its one-ear brackets from inside the last stall
  const te = S[8] + 32.3, ez = pilZ - 0.9
  ops.add(HW.drill(), V(EPF - 0.12, 64, ez), LEFT, te, { kind: 'tool', dur: 0.35, hold: 0.6, dist: 3.5, depth: 0.25 })
  HW.driveScrew(ops, V(EPF - 0.12, 64, ez), LEFT, te + 1.2, { len: 0.6, down: DOWN })
  panelScrews(EP, 18, ez, te + 2.3)
  // --- step 9: a wrench on the end pilaster's top nuts; panels to the back wall brackets ---
  anchors.filter((n) => n[2] === 4).forEach(([x, z], j) => ops.add(HW.wrench(), V(x, Y.topN + 0.15, z), UP, S[9] + 0.9 + j * 1.2, { kind: 'tool', dur: 0.3, hold: 0.8, dist: 2.5, swing: 0.7, down: V(1, 0, 0.6) }))
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) panelScrews(px, y, px === EP ? wallZ + 0.9 : wallZ + 1.1, S[9] + 4.2 + (k++) * 0.15)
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
    if (IN[part]) { const [s, st] = IN[part], s0 = part === 'panel' && idx === 4 ? EP_IN : s + idx * st; k = clamp((t - s0) / 0.75); dy = (1 - easeOut(k)) * 22 }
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
  const bk = win(t, S[1] + 3.6, S[1] + 8.6, 1, 0.4) + win(t, S[4] + 4.8, S[4] + 25.6, 0.6, 1)
  backing.forEach((o) => {
    const v = bk * (0.8 + 0.2 * Math.sin(t * 3))
    o.material.opacity = (o.isLineSegments ? 1 : 0.3) * v; o.visible = v > 0.01
  })
  // fingerprints and the scratch: seen once the doors are on; the cloth wipes up and down over the prints, the pad
  // rubs up and down over the scratch, and each fades as it goes
  const on = t > S[11] + 16.5
  prints.visible = on && t < WIPE[1]; prints.material.opacity = 1 - clamp((t - WIPE[0] - 0.6) / (WIPE[1] - WIPE[0] - 0.9))
  scratch.visible = on && t < BUFF[1]; scratch.material.opacity = 1 - 0.9 * clamp((t - BUFF[0] - 0.6) / (BUFF[1] - BUFF[0] - 0.9))
  const rub = (o, [a, b], c, amp, out) => {
    const v = win(t, a, b, 0.4, 0.4); o.visible = v > 0.01; if (!o.visible) return
    o.material.opacity = v
    const u = clamp((t - a - 0.4) / (b - a - 0.8)), z = -T / 2 + PT / 2 + out
    o.position.set(c.x + Math.sin(u * Math.PI * 1.5) * amp * 0.25, c.y + Math.sin(u * Math.PI * 6) * amp, z + (1 - v) * 3)
    moving = true
  }
  rub(cloth, WIPE, PRINT, 2.4, 0.4)
  rub(pad, BUFF, SC, 1.4, 0.28)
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
  [S[1] + 4.4, S[1] + 8.4, () => [0.1, 50, -T - 1], 'Solid backing in the side wall too', 120, -140],
  [S[1] + 5.2, S[1] + 8.4, () => [MID + 20, 0.1, -40], 'Sound concrete floor', 60, -110],
  [S[1] + 18.6, S[2] - 0.2, () => [MID, 40, -20], 'Film stays on until handover', 60, -120],
  [S[2] + 4.4, S[2] + 8.4, () => [EP, 0.1, -30], 'End panel line, from the drawings', -60, -120],
  [S[2] + 7.4, S[2] + 11.6, () => [AN(0)[0], 0.1, AN(0)[1]], 'Anchor point', 70, -110],
  [S[2] + 9.6, S[3] - 0.2, () => [0.1, 60, -T / 2], 'Pilaster line up the side wall', 110, -110],
  [S[3] + 8.6, S[3] + 11, () => [AN(0)[0], 1.6, AN(0)[1]], 'Threaded anchor in the concrete', 70, -130],
  [S[3] + 11.6, S[3] + 12.8, () => [AN(0)[0] + 0.3, 0.4, AN(0)[1] + 0.7], 'Shoe clip', -70, -120],
  [S[3] + 13.2, S[3] + 15.4, () => [AN(0)[0] + 0.3, 0.3, AN(0)[1] + 0.4], 'Clamped to the floor', 70, -120],
  [S[3] + 16.6, S[3] + 18.4, () => [AN(1)[0] - 0.3, 0.68, AN(1)[1] + 0.4], 'Leveling nut', -80, -120],
  [S[3] + 23.8, S[4] - 0.3, () => [anchors[2][0], 0.85, anchors[2][1]], 'Leveling nuts on one level line', 40, -120],
  [S[4] + 6.6, S[4] + 9.2, () => [PX + HOLE, 63.4, -spec.depth], 'Wall plug in the backing', 90, -150],
  [S[4] + 10, S[4] + 12.6, () => [PX + HOLE + 0.3, 65, -spec.depth + 0.2], 'Two-ear bracket', 120, -140],
  [S[4] + 12.8, S[4] + 14.2, () => [PX, 64.6, -spec.depth + 1.2], 'The panel goes between the ears', -120, -150],
  [S[4] + 15.4, S[4] + 18, () => [EPF - 0.9, 64, -spec.depth + 0.6], 'End panel: one-ear brackets', -60, -130],
  [S[4] + 23.6, S[5] - 0.2, () => [0.9, 65, -T - 0.06], 'One-ear bracket for the wall pilaster', 90, -150],
  [S[5] + 4, S[5] + 8.5, () => [spec.panels[1], spec.panel.y0 * 0.5, -spec.panel.front - 6], 'Block holds the height', 90, -120],
  [S[5] + 9.6, S[6] - 0.2, () => [EP + 0.5, spec.panel.y1, -20], 'End panel, at the open end', 60, -110],
  [S[6] + 6.2, S[6] + 8.4, () => [PX + HOLE, 64.6 + DROP, -T - 0.12], 'U-bracket', 80, -140],
  [S[6] + 8.8, S[6] + 11, () => [PX - HOLE, 64.6 + DROP, -T - 0.12], 'Pilot hole: back face only', -80, -150],
  [S[6] + 13.2, S[6] + 15.8, () => [P2 + 3, spec.pil.y0 + DROP + 0.3, 0.2], 'Leveling bracket on the reinforced foot', 70, -110],
  [S[6] + 17.8, S[6] + 19.8, () => [P2 - 3, spec.pil.y0 + DROP + SHOE_UP + 2, spec.shoeOver], 'Shoe taped up for now', 70, -110],
  [S[7] + 6, S[7] + 8.6, () => [AN(0, 0)[0], Y.topN + 0.2, AN(0, 0)[1] + 0.3], 'Washer and top nut, finger tight', 70, -120],
  [S[6] + 21.4, S[6] + 23, () => [EPF - 0.6, 64 + DROP, -T - 0.8], 'One-ear brackets on the stall side', -60, -130],
  [S[7] + 9.8, S[7] + 13, () => [pil(0).x + pil(0).w, 46, 0.2], 'Plumb, gap to the wall as drawn', 80, -100],
  [S[7] + 15.4, S[7] + 18.6, () => [earX, 64.6, -T - 0.12], 'Screwed into the back face', 90, -140],
  [S[8] + 6, S[8] + 8.6, () => [AN(0)[0], Y.topN + 0.2, AN(0)[1] + 0.3], 'Top nut, finger tight', 70, -120],
  [S[8] + 10.4, S[8] + 14.6, () => [pil(3).x + pil(3).w / 2, spec.pil.y1 + 1.4, 0], 'Tops level with each other', 60, -110],
  [S[8] + 15.8, S[8] + 17.6, () => [pil(2).x + pil(2).w, 44, 0], 'Plumb both ways', 80, -100],
  [S[8] + 18.4, S[8] + 22.8, () => [(pil(1).x + pil(1).w + pil(2).x) / 2, 74, 0], 'Door openings to the drawings', -60, -110],

  [S[8] + 24.8, S[8] + 26.8, () => [PX - EAR, 64, -T - 1.1], 'Pilot hole into one face', -60, -140],
  [S[8] + 29.4, S[8] + 31, () => [PX + EAR + 0.1, 64, -T - 1.1], 'A screw from each side', 60, -140],
  [S[8] + 32.8, S[8] + 34, () => [EPF - 0.12, 64, -T - 0.9], 'Screwed from the stall side', -60, -130],
  [S[9] + 1.6, S[9] + 3.6, () => [AN(0, 4)[0], Y.topN + 0.2, AN(0, 4)[1] + 0.3], 'Tightened', -70, -120],
  [S[9] + 8.8, S[9] + 12.4, () => [MID, 4, 0.3], 'No headrail: each pilaster stands on its anchors', -40, -150],
  [S[9] + 13.8, S[10] - 0.3, () => [P4, spec.pil.y1 - 2, 0.6], 'End pilaster: firm, no rocking', -60, -110],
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
  [S[12] + 3.4, S[12] + 6.8, () => [PRINT.x - 2.5, PRINT.y + 2.6, -0.1], 'Wipe along the grain', -60, -110],
  [S[12] + 8.1, S[12] + 11, () => [SC.x - 1.4, SC.y - 0.4, -0.1], 'Fine pad, along the grain', -60, -110],
  [S[12] + 12.8, END0 - 0.2, () => [EP + 0.5, 50, -20], 'End panel, set back from the pilaster edge', -60, -150],
]
function label(slot, [a, b, at, text, dx, dy], t) {
  const el = document.getElementById('l' + slot)
  const r = win(t, a, b)
  const [x, y] = project(at())
  el.textContent = text; el.style.opacity = r
  const w = el.offsetWidth, h = el.offsetHeight, bx = x + dx, by = y + dy
  const left = Math.max(30, Math.min(P.width - w - 30, bx - (dx < 0 ? w : 0)))
  const top = Math.max(110, Math.min(P.height - h - 150, by - h / 2))
  el.style.left = left + 'px'; el.style.top = top + 'px'
  const ex = Math.max(left, Math.min(left + w, x)), ey = y > top + h / 2 ? top + h : top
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
  let r
  // step 3: the level line across the leveling nuts
  r = win(t, S[3] + 23.6, S[4] - 0.3, 0.6, 0.4)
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
  // step 9: a push arrow towards the end pilaster's top, from the open side, pulsing
  r = win(t, S[9] + 13.2, S[10] - 0.2, 0.5, 0.4)
  if (r > 0) {
    const [x, y] = project([P4 + 6, spec.pil.y1 - 2, 0.6]), p = Math.abs(Math.sin((t - S[9] - 13.2) * Math.PI / 1.4)) * 18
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
