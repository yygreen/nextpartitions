// Installation video, ceiling hung powder-coated steel partitions in an in-corner layout (about 4:28). Three finished
// videos combined:
//   ceiling hung  (install-chd.js, research/install-guides/video-ceiling-hung-plan.md) the pilasters hang from threaded
//                 rods out of structural steel above the ceiling: a top nut and a support nut on each rod, a slotted
//                 hanging bar inside the pilaster top slid between them, the support nut turned to level, the top nut
//                 tightened, a sway check, the trim sleeves raised and screwed; nothing at the floor.
//   corner        (install-lcd.js, in-corner-check.md, ceiling-hung-corner-check.md) a side wall on the left only. The
//                 wall pilaster has angle brackets on the side wall, is hung first, leveled, plumbed and screwed to
//                 them; the other pilasters and door openings follow out to the open end. The end panel sits in from
//                 the end pilaster's outer edge, its brackets on the stall side at the back wall and at the end
//                 pilaster. The steel runs along the pilaster line from the side wall; a ghosted brace ends in a cap.
//   steel         (install-psd.js, steel-check.md) two thin steel faces over a honeycomb core, formed edges, one
//                 powder-coat colour; doors and panels the same thickness, pilasters thicker; U-brackets with two
//                 diagonal sheet-metal screws into pilot holes through the near face only; the end panel screwed from
//                 the stall side so nothing shows outside; latch through a factory-punched hole, keeper and pull
//                 bolted through, coat hook screwed through one face.
// Hardware and tools are generic (hardware.js). The plan is research/install-guides/video-ceiling-hung-corner-plan.md.
// render.mjs calls window.frameAt(t) for every frame. Units: inches.
import * as THREE from 'three'
import { buildScene } from '/design/render3d/scene.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as HW from './hardware.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const clamp = (x) => Math.max(0, Math.min(1, x))
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3)
const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
const win = (t, a, b, fi = 0.4, fo = 0.3) => clamp((t - a) / fi) * clamp((b - t) / fo)
const ORANGE = new THREE.Color('#fe7802'), ORANGE_E = new THREE.Color('#a84800')
const STYLE = 'ceiling-hung'
const RUN = 168.5, MID = RUN / 2
const UP = V(0, 1, 0), DOWN = V(0, -1, 0), FRONT = V(0, 0, 1), BACK = V(0, 0, -1), LEFT = V(-1, 0, 0), RIGHT = V(1, 0, 0)
// steel proportions (no figures on screen): doors and panels the same thickness, pilasters thicker
const PT = 1, T = 1.25
const EDGE = 0.16
const COAT = '#6f6a62', SWATCHES = [COAT, '#5b7085', '#9a3d36', '#d9d3c3'], STEEL_LBL = '#3d3a36'
const EP = 166.75 // the end panel's line: set in from the end pilaster's outer edge (168.5), from the layout sheet
const STEEL_END = RUN + 24 // the steel along the pilaster line, from the side wall to past the last rods (drawings)

// ---------- timeline ----------
// [start, title, caption lines [t, text] relative to the step]
const STEPS = [
  [6, 'Check the steel and the parts', [[0.3, 'Ceiling hung pilasters hang from steel above the ceiling.'], [4.2, 'Never hang from the ceiling grid or drywall. No steel? Stop.'], [8.6, 'In a corner, the steel starts at the side wall, as the drawings show.'], [14, 'Both walls need solid backing for the brackets.'], [17.3, 'Powder-coated steel: two thin steel faces over a honeycomb core.']]],
  [27.5, 'Lay out from the rods', [[0.3, 'Check each rod comes through where the drawings show.'], [4.2, 'Plumb down from each rod to the floor,'], [7.8, 'then mark the pilaster line and every panel line.']]],
  [40, 'Fix the wall brackets', [[0.3, 'Wall bracket kit: U-brackets, angle brackets, screws and wall plugs.'], [4.4, 'Drill into the backing and push in a wall plug.'], [8.5, 'Screw a U-bracket to the back wall on each panel line.'], [12.9, 'Repeat at each bracket height, out to the end panel.'], [17, 'End panel brackets go on the stall side.'], [20.4, 'On the side wall, angle brackets hold the wall pilaster.']]],
  [64.5, 'Set the panels in place', [[0.3, 'Rest each panel on blocks at the height on the drawings.'], [4.6, 'Each one drops into its wall brackets, unfastened for now.'], [8.6, 'The end panel goes in at the open end.']]],
  [77, 'Prepare the pilasters', [[0.3, 'Pilaster kit: U-brackets, angle brackets and sheet-metal screws.'], [4, 'Drill a pilot hole through the near face only.'], [7.6, 'Drill gently: the steel face can dent.'], [10.6, 'Two screws, on the diagonal, hold each bracket.'], [14, 'The end pilaster\'s brackets go on the stall side.']]],
  [94.5, 'Hang the wall pilaster first', [[0.3, 'Hanging hardware: slotted hanging bars, nuts, trim sleeves and screws.'], [4.4, 'At the corner, the wall pilaster goes up first.'], [8, 'Run a top nut and a support nut onto its rod, a gap apart.'], [13.4, 'Slide the trim sleeve on and hold it down.'], [17, 'Lift the pilaster and slide its hanging bar into the gap.'], [21.3, 'It rests on the support nut. The top nut stays loose.']]],
  [120, 'Level, plumb and fix it', [[0.3, 'Turn the support nut to raise or lower it,'], [4, 'until its bottom lines up with the panels, clear of the floor.'], [8.6, 'Plumb it, with the gap to the wall as drawn,'], [12.7, 'then screw it to the angle brackets through one face.']]],
  [137, 'Hang the rest, out to the open end', [[0.3, 'Hang the other pilasters the same way, out to the open end.'], [7.2, 'Set each door opening from the wall pilaster.'], [10.8, 'Turn the support nuts until every bottom lines up,'], [14.4, 'all at one height, clear of the floor.']]],
  [155, 'Plumb, then screw in place', [[0.3, 'Get each pilaster plumb both ways.'], [3, 'Fixings into steel: short sheet-metal screws.'], [7.4, 'Drill through the bracket into the near face, then drive the screw.'], [12.2, 'Fix the other side of the panel the same way.'], [16.6, 'Screw the end panel from inside the last stall: nothing shows outside.'], [21.4, 'Tighten each top nut onto its bar; check the nuts at the steel.'], [26.4, 'Screw each panel to its wall brackets, then take out the blocks.']]],
  [186, 'Check for sway', [[0.3, 'Push the bottom of each pilaster. It should feel firm.'], [4.4, 'Check the end pilaster too. No wall stands beside it.'], [8.6, 'Fit bracing where the system calls for it.']]],
  [199, 'Raise the sleeves to the ceiling', [[0.3, 'Push each trim sleeve up to the ceiling,'], [3.6, 'so it covers the hanging hardware,'], [6.2, 'and screw it to the pilaster through one face.']]],
  [209.5, 'Hang the doors and fit the hardware', [[0.3, 'Door hardware: hinges, latch, keeper, pull, coat hook and screws.'], [5.5, 'Screw the hinge halves to the pilaster,'], [10.5, 'hang the door,'], [12.5, 'and screw the other halves to the door.'], [19.5, 'The latch goes through a factory-punched hole,'], [23, 'and the keeper bolts through the pilaster.'], [25.9, 'Screw on the coat hook, and bolt the pull through the door.'], [30.6, 'The accessible stall\'s door closes on its own.'], [34.2, 'Adjust each door until the gaps are even.']]],
  [247.5, 'Check and clean', [[0.3, 'Test every latch, including from outside.'], [3.4, 'Clean with mild soap and water, then wipe dry.'], [7.2, 'No abrasives or steel wool.']]],
]
const END0 = 258.5, DURATION = 268
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how ceiling hung steel partitions go together in a corner.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Always follow the manufacturer\'s instructions for your order.'],
]
// kit cards: [start, end, title, items [name, make, size], options: xs (x positions), dy (names lower, px), close (the
// sample rocks gently, filmed nearly straight on)]
const KITS = [
  [S[1] + 17.2, S[1] + 21.2, 'Powder-coated steel', [['Steel face, honeycomb core, steel face', () => cutaway(), 10], ['In a range of colours', () => swatches(), 11]], { xs: [-9, 10], close: true }],
  [S[3] + 0.4, S[3] + 4.2, 'Wall bracket kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['Angle bracket', () => HW.angle(1.5, 1.5, 2.4)], ['Screws', () => HW.screw(1.1)], ['Wall plugs', () => HW.plug()]]],
  [S[5] + 0.4, S[5] + 3.8, 'Pilaster kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['Angle bracket', () => HW.angle(0.75, 1.5, 2)], ['Sheet-metal screws', () => HW.screw(0.45)]]],
  [S[6] + 0.4, S[6] + 4.2, 'Hanging hardware', [['Slotted hanging bar', () => hangBar(9, [-3.5, 3.5])], ['Nuts', () => HW.nut(), 3.2], ['Trim sleeve', () => trimSleeve(12)], ['Screws', () => HW.screw(0.7), 4.2]]],
  [S[9] + 3.2, S[9] + 7.2, 'Screws into steel', [['Sheet-metal screw', () => HW.screw(0.45), 3.6], ['Through the near face only', () => section(), 10.5]], { xs: [-10, 6], close: true }],
  [S[12] + 0.4, S[12] + 5.2, 'Door hardware', [['Hinge', () => hingeSet()], ['Latch', () => HW.slideLatch()], ['Keeper', () => HW.keeper()], ['Pull', () => HW.pull()], ['Coat hook', () => HW.coatHook()], ['Screws', () => HW.screw(0.8)]]],
]

// ---------- camera ----------
const P2 = 90.5 // centre of the third pilaster
const P4 = 162.5 // centre of the end pilaster
const PX = 95.75 // the panel line the bracket close-ups use
const D = 61.25
const DROP = 12, GAP = 0.4, FWD = 1.8 // pilasters stand on the floor this far below their place, a little forward
const D12 = S[12] - 180 // the door step's camera keys follow the ceiling hung video's, shifted
const CAM = [
  [0, [MID + 60, 80, 330], [MID, 40, -20], 40],
  // step 1: under the ceiling looking up at the steel (x-ray), along it to the side wall, the backing, the material card
  [S[1], [MID + 30, 66, 280], [MID, 56, -24], 40],
  [S[1] + 3, [MID + 40, 36, 112], [MID - 4, 98, -4], 44],
  [S[1] + 7.6, [MID + 32, 34, 104], [MID - 8, 98, -4], 44],
  [S[1] + 9.8, [40, 38, 100], [12, 98, -4], 44],
  [S[1] + 13.2, [36, 38, 96], [10, 98, -4], 44],
  [S[1] + 14.6, [MID - 6, 72, 196], [MID - 22, 44, -34], 40],
  [S[1] + 17.1, [MID - 10, 72, 188], [MID - 22, 44, -34], 40],
  // step 2: a rod through the ceiling, then down to the floor marks
  [S[2] + 0.6, [P2 + 26, 76, 50], [P2 - 4, 93, -1], 40],
  [S[2] + 3.6, [P2 + 22, 76, 46], [P2 - 4, 93, -1], 40],
  [S[2] + 6.2, [MID + 16, 72, 206], [MID + 10, 42, -24], 40],
  [S[2] + 12.2, [MID + 8, 74, 198], [MID + 6, 40, -24], 40],
  // step 3: one U-bracket in close-up; the back wall straight on while the rest go on; the side wall's angle bracket
  [S[3] + 4.4, [PX + 11, 68.5, -D + 16], [PX, 64, -61], 40],
  [S[3] + 12.8, [PX + 9, 68, -D + 14], [PX, 64, -61], 40],
  [S[3] + 13.4, [92, 56, -D + 78], [90, 40, -D], 52],
  [S[3] + 15, [92, 56, -D + 78], [90, 40, -D], 52],
  [S[3] + 16.4, [124, 56, -D + 78], [122, 40, -D], 52],
  [S[3] + 19, [124, 56, -D + 78], [122, 40, -D], 52],
  [S[3] + 20.2, [15, 68, -9], [0.3, 64, -2.2], 40],
  [S[3] + 24.4, [13, 67, -8], [0.3, 64, -2.2], 40],
  // step 4: panels drop in, then the end panel from the open end
  [S[4] + 1, [RUN + 4, 66, 112], [MID, 26, -30], 40],
  [S[4] + 7.6, [RUN - 4, 64, 104], [MID, 26, -30], 40],
  [S[4] + 8.8, [RUN + 52, 70, 72], [EP - 12, 36, -30], 40],
  [S[4] + 12.2, [RUN + 46, 68, 66], [EP - 12, 36, -30], 40],
  // step 5: a U-bracket on the third pilaster (standing on the floor) from inside stall 2; the rest from behind, high;
  // the end pilaster's angle brackets
  [S[5] + 4, [PX - 15, 58, -14.4], [PX - 0.6, 51.6, -0.6], 40],
  [S[5] + 11.8, [PX - 12, 57, -11.6], [PX - 0.6, 51.6, -0.6], 40],
  [S[5] + 12.6, [MID + 4, 92, -58], [MID + 4, 22, 4], 50],
  [S[5] + 13.8, [MID + 10, 92, -58], [MID + 10, 22, 4], 50],
  [S[5] + 14.6, [EP - 15, 58, -16.2], [EP - 0.6, 52, -0.3], 40],
  [S[5] + 17.4, [EP - 12, 57, -13.4], [EP - 0.6, 52, -0.3], 40],
  // step 6: towards the corner, then the wall pilaster's top: nuts, the sleeve held down, the lift, the bar in the gap
  [S[6] + 4.4, [MID - 20, 64, 150], [20, 70, -10], 40],
  [S[6] + 7.6, [11.5, 88.5, 15], [1.75, 92.6, -1], 40],
  [S[6] + 12.8, [10.5, 88.5, 14], [1.75, 92.6, -1], 40],
  [S[6] + 14.6, [30, 66, 60], [3, 80, -1], 40],
  [S[6] + 18.2, [28, 70, 54], [3, 86, -1], 40],
  [S[6] + 19.4, [11.5, 89, 15], [1.75, 93, -1], 40],
  [S[6] + 25.4, [10.5, 89, 14], [1.75, 93, -1], 40],
  // step 7: the support nut turned, the bottom against the panels, plumb, the side wall's angle bracket from stall 1
  [S[7] + 0.6, [11.5, 89, 15], [1.75, 92.6, -1], 40],
  [S[7] + 3.6, [10.5, 89, 14], [1.75, 92.6, -1], 40],
  [S[7] + 4.6, [40, 24, 60], [24, 12, -8], 40],
  [S[7] + 8, [38, 23, 56], [24, 12, -8], 40],
  [S[7] + 8.8, [46, 62, 110], [4, 42, -6], 40],
  [S[7] + 12.2, [40, 60, 100], [4, 44, -6], 40],
  [S[7] + 13, [15, 69, -11], [0.9, 64, -1.8], 40],
  [S[7] + 16.8, [14, 68, -10], [0.9, 64, -1.8], 40],
  // step 8: the tops as the others are hung (a ring at each), the openings, low along the bottoms
  [S[8] + 0.6, [MID + 10, 74, 124], [MID + 10, 88, -1], 44],
  [S[8] + 6.6, [MID + 14, 74, 128], [MID + 14, 88, -1], 44],
  [S[8] + 7.6, [MID + 6, 58, 214], [MID, 50, -4], 40],
  [S[8] + 10.6, [MID + 2, 58, 208], [MID, 50, -4], 40],
  [S[8] + 11.4, [RUN + 16, 16, 64], [MID - 20, 12, -2], 40],
  [S[8] + 17.6, [RUN + 10, 15, 58], [MID - 24, 12, -2], 40],
  // step 9: plumb; a screw from each side at PX; the rest from behind; the end panel from the last stall; the top nuts
  // (see-through); the steel (x-ray); a panel to its wall bracket; wide
  [S[9] + 0.6, [P2 + 22, 50, 140], [P2 - 4, 46, -4], 40],
  [S[9] + 2.8, [P2 + 16, 51, 146], [P2 - 8, 46, -4], 40],
  [S[9] + 7.3, [PX - 17, 69, -17], [PX - 0.4, 64, -2.35], 40],
  [S[9] + 11.6, [PX - 14, 68, -15], [PX - 0.4, 64, -2.35], 40],
  [S[9] + 12.2, [PX, 80, -12], [PX, 64, -2.35], 40],
  [S[9] + 12.8, [PX + 10, 67, -12], [PX + 0.4, 64, -2.35], 40],
  [S[9] + 15.4, [PX + 9, 66.5, -11], [PX + 0.4, 64, -2.35], 40],
  [S[9] + 16.2, [MID + 4, 92, -58], [MID + 4, 30, 4], 50],
  [S[9] + 17.4, [MID + 10, 92, -58], [MID + 10, 30, 4], 50],
  [S[9] + 18, [EP - 14, 70, -14], [EP - 0.6, 64, -2.2], 40],
  [S[9] + 21, [EP - 12, 69, -12], [EP - 0.6, 64, -2.2], 40],
  [S[9] + 21.6, [P2 + 14, 87, 24], [P2, 93, -1], 40],
  [S[9] + 24.2, [P2 + 12, 87, 22], [P2, 93, -1], 40],
  [S[9] + 24.8, [P2 + 36, 46, 76], [P2, 98, -1], 44],
  [S[9] + 26.4, [P2 + 32, 45, 72], [P2, 98, -1], 44],
  [S[9] + 27, [PX + 13, 70, -D + 17], [PX + 0.6, 64, -D + 1.1], 40],
  [S[9] + 29, [PX + 11, 69, -D + 15], [PX + 0.6, 64, -D + 1.1], 40],
  [S[9] + 30, [MID + 30, 92, 100], [MID - 6, 34, -40], 44],
  [S[9] + 31, [MID + 26, 91, 98], [MID - 8, 34, -40], 44],
  // step 10: a push at a pilaster bottom, at the end pilaster, then the brace from the open end
  [S[10] + 0.6, [P2 + 40, 30, 92], [P2, 22, -2], 40],
  [S[10] + 3.6, [P2 + 34, 30, 86], [P2, 22, -2], 40],
  [S[10] + 4.4, [P4 + 36, 30, 86], [P4, 22, -2], 40],
  [S[10] + 8, [P4 + 30, 30, 80], [P4, 22, -2], 40],
  [S[10] + 8.8, [RUN + 50, 66, 110], [MID + 20, 84, -8], 40],
  [S[10] + 13, [RUN + 42, 66, 104], [MID + 20, 84, -8], 40],
  // step 11: the sleeves going up, then the screw at one sleeve
  [S[11] + 0.4, [MID + 34, 70, 112], [MID + 6, 90, -4], 40],
  [S[11] + 3.4, [MID + 26, 70, 106], [MID + 2, 90, -4], 40],
  [S[11] + 5.2, [P2 + 22, 82, 36], [P2, 92, 0], 40],
  [S[11] + 10.4, [P2 + 19, 82.5, 32], [P2, 92, 0], 40],
  // step 12: hinge halves on the pilaster, the door, its halves, latch and keeper from inside, the pull, the swing
  [186 + D12, [16, 66, 26], [3.6, 60, 0], 40],
  [190 + D12, [15, 64, 30], [4.6, 54, 0], 40],
  [192 + D12, [22, 60, 46], [8, 50, 0], 40],
  [196.5 + D12, [20, 60, 42], [8, 50, 0], 40],
  [198 + D12, [RUN * 0.3, 70, 120], [RUN * 0.2, 50, -2], 40],
  [199.6 + D12, [24, 90, 6], [32, 52, -12], 40],
  [200.6 + D12, [30, 47, -13], [37.5, 39, -1.2], 40],
  [202.2 + D12, [31, 47, -12], [37.5, 39, -1.2], 40],
  [203.6 + D12, [33, 46, -12], [39.5, 37.5, -1.3], 40],
  [204.8 + D12, [29, 61, -16], [21.5, 63, -1.2], 40],
  [206.4 + D12, [28, 61, -15], [21.5, 63, -1.2], 40],
  [207.3 + D12, [30, 90, 4], [32, 56, -6], 40],
  [208.5 + D12, [44, 50, 32], [31, 41, 0], 40],
  [210.2 + D12, [45, 51, 35], [31, 41, 0], 40],
  [210.8 + D12, [46, 62, 96], [16, 46, 6], 40],
  [214 + D12, [44, 62, 92], [16, 46, 6], 40],
  [215 + D12, [RUN * 0.34, 58, 150], [RUN * 0.22, 44, -2], 40],
  [218 + D12, [RUN * 0.38, 58, 156], [RUN * 0.24, 44, -2], 40],
  // step 13: the latch from outside, low across the clear floor, then the whole corner from the open end
  [S[13] + 0.4, [62, 50, 76], [32, 40, 0], 40],
  [S[13] + 3, [58, 50, 72], [32, 40, 0], 40],
  [S[13] + 3.6, [RUN + 14, 12, 74], [MID - 18, 8, -16], 40],
  [S[13] + 6.6, [RUN + 8, 12, 68], [MID - 22, 8, -16], 40],
  [S[13] + 7.6, [RUN + 100, 70, 250], [MID + 24, 44, -22], 40],
  [END0, [RUN + 80, 66, 236], [MID + 20, 46, -22], 40],
  [DURATION, [RUN + 60, 64, 226], [MID + 14, 46, -22], 40],
]

// when each scene part goes in: [start, stagger per idx]
const IN = { panel: [S[4] + 2.5, 0.5], door: [S[12] + 10, 0.6], grab: [S[12] + 34.8, 0] }
const DOOR0_IN = S[12] + 10
const GLOW = { panel: [S[4] + 2.5, S[4] + 8], sleeve: [S[11] + 0.6, S[12] - 0.3], door: [S[12] + 16, S[12] + 19], grab: [S[12] + 34.8, S[12] + 37.5] }
const GLOW_NUTS = [S[9] + 24.6, S[9] + 26.8] // the nuts at the steel, checked
const PREP = (idx) => S[5] + 3.4 + idx * 0.1 // pilasters stood up in front of their places
// pilasters: [idx] -> when it is lifted. The wall pilaster first, then out to the open end.
const RISE = { 0: S[6] + 16.6, 1: S[8] + 0.8, 2: S[8] + 1.8, 3: S[8] + 2.8, 4: S[8] + 3.8 }
const SLEEVE_DOWN = 8, SLEEVE_UP = [S[11] + 0.8, 0.45], SLEEVE_ORDER = [0, 1, 2, 3, 4]
const SLEEVE_ON = (idx) => (idx === 0 ? S[6] + 13.6 : RISE[idx] - 1.4)
const LEVEL = [0.7, -0.9, 0.8, 0.6, -0.5], LEVEL_T = { 0: S[7] + 1.2, 1: S[8] + 11, 2: S[8] + 11.4, 3: S[8] + 11.8, 4: S[8] + 12.2 }
const SEE = [[S[6] + 15.6, S[6] + 25.8, 0], [S[7] - 0.3, S[7] + 4.2, 0], [S[9] + 20.8, S[9] + 24.6, 2]] // see-through pilaster tops
const XRAY = [[S[1] + 0.8, S[1] + 14.2], [S[9] + 24, S[9] + 26.8]]
const BRACE = [S[10] + 8.6, S[11] - 0.4]
const SWING = [S[12] + 30.8, S[12] + 33.4]
const LATCH_T = S[12] + 21
const BLOCKS_OUT = S[9] + 30.2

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

// ---------- steel materials (as install-psd.js) ----------
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
const PEEL = canvasTex(256, 256, (g, w, h) => {
  const s = document.createElement('canvas'); s.width = s.height = 48
  const sg = s.getContext('2d')
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const v = 100 + rnd() * 56; sg.fillStyle = `rgb(${v},${v},${v})`; sg.fillRect(x, y, 1, 1) }
  g.imageSmoothingEnabled = true; g.drawImage(s, 0, 0, w, h)
  for (let i = 0; i < 9000; i++) { const v = rnd() * 255; g.fillStyle = `rgba(${v},${v},${v},0.12)`; g.fillRect(rnd() * w, rnd() * h, 1.2, 1.2) }
})
const coatMat = (color = COAT) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.58, metalness: 0.1, clearcoat: 0.06, clearcoatRoughness: 0.6, bumpMap: PEEL, bumpScale: 1.2, envMapIntensity: 0.95 })
const paperMat = new THREE.MeshStandardMaterial({ color: '#c8b38c', roughness: 0.95 }), coreMat = new THREE.MeshStandardMaterial({ color: '#d6c6a4', roughness: 0.95 })
const cutMat = new THREE.MeshPhysicalMaterial({ color: '#c4c7ca', metalness: 0.85, roughness: 0.3, envMapIntensity: 1.3 })
function inchUV(geo, per = 3) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
    const [u, v] = ax >= ay && ax >= az ? [p.getZ(i), p.getY(i)] : ay >= az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)]
    uv.setXY(i, u / per, v / per)
  }
  uv.needsUpdate = true
  return geo
}
const steelGeo = (w, h, d, r = EDGE) => inchUV(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, d / 2 - 0.01)))
const steelBox = (w, h, d, mat = coatMat(), r = EDGE) => { const m = new THREE.Mesh(steelGeo(w, h, d, r), mat); m.castShadow = m.receiveShadow = true; return m }
function honeycomb(w, h, d, r = 0.13, wall = 0.01) {
  const geos = [], seen = new Set(), dx = Math.sqrt(3) * r, dy = 1.5 * r
  for (let j = -1; j * dy < h + dy; j++) for (let i = -1; i * dx < w + dx; i++) {
    const cx = -w / 2 + i * dx + (j % 2 ? dx / 2 : 0), cy = -h / 2 + j * dy
    for (let k = 0; k < 6; k++) {
      const a0 = Math.PI / 6 + (k * Math.PI) / 3, a1 = a0 + Math.PI / 3
      const mx = cx + (r * (Math.cos(a0) + Math.cos(a1))) / 2, my = cy + (r * (Math.sin(a0) + Math.sin(a1))) / 2
      const key = `${mx.toFixed(3)},${my.toFixed(3)}`
      const ex = Math.abs(mx) + (r / 2) * Math.abs(Math.sin((a0 + a1) / 2)), ey = Math.abs(my) + (r / 2) * Math.abs(Math.cos((a0 + a1) / 2))
      if (seen.has(key) || ex > w / 2 - wall || ey > h / 2 - wall) continue
      seen.add(key)
      const b = new THREE.BoxGeometry(r, wall, d)
      b.rotateZ((a0 + a1) / 2 + Math.PI / 2); b.translate(mx, my, 0)
      geos.push(b)
    }
  }
  const m = new THREE.Mesh(mergeGeometries(geos), paperMat); m.castShadow = m.receiveShadow = true
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), coreMat); back.position.z = -d / 2 + 0.004
  const g = new THREE.Group(); g.add(back, m)
  return g
}
function skin(w, h, t) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), [cutMat, cutMat, cutMat, cutMat, coatMat(), coatMat()]); m.castShadow = m.receiveShadow = true; return m }
const place = (o, x, y, z) => { o.position.set(x, y, z); return o }
// the material card's door, pulled apart in three layers: back face, honeycomb core, front face
function cutaway(W = 5, H = 6.5, t = 1, sk = 0.06, gap = 2.2) {
  const g = new THREE.Group()
  g.add(place(skin(W, H, sk), 0, 0.8, -gap))
  g.add(place(honeycomb(W, H, t), 0, 0, 0))
  g.add(place(skin(W, H, sk), 0, -0.8, gap))
  return g
}
function swatches() {
  const g = new THREE.Group()
  SWATCHES.forEach((c, i) => { const m = steelBox(2.6, 3.8, 1, coatMat(c)); m.position.set((i - 1.5) * 3.3, 0, 0); g.add(m) })
  return g
}
// the screws card: a short length of panel cut open along the top, a bracket ear and a sheet-metal screw through it and
// the near face only, its tip in the honeycomb
function section(W = 4.4, H = 2.6, t = 1, sk = 0.03) {
  const g = new THREE.Group()
  for (const s of [-1, 1]) g.add(place(skin(W, H, sk), 0, 0, s * (t / 2 - sk / 2)))
  g.add(place(honeycomb(W, H, t - 2 * sk - 0.004), 0, 0, 0))
  const ear = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 0.12), HW.MAT.chrome); ear.castShadow = true
  g.add(place(ear, 0.6, 0.2, t / 2 + 0.06))
  const sc = HW.screw(0.42); sc.rotation.x = Math.PI / 2; g.add(place(sc, 0.6, H / 2 - 0.14, t / 2 + 0.12))
  return g
}

// ---------- ceiling hung parts (as install-chd.js) ----------
// slotted hanging bar: a flat steel bar with a slot open to the front at each rod (xs: rod positions from its centre)
function hangBar(len, xs, mat = HW.MAT.zinc) {
  const g = new THREE.Group(), d = 1.1, back = 0.3, sw = 0.6, th = 0.4
  const bx = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, th, z1 - z0), mat); m.position.set((x0 + x1) / 2, th / 2, (z0 + z1) / 2); m.castShadow = true; g.add(m) }
  bx(-len / 2, len / 2, -d / 2, -d / 2 + back - 0.05)
  const cuts = [-len / 2, ...xs.flatMap((x) => [x - sw / 2, x + sw / 2]), len / 2]
  for (let i = 0; i < cuts.length; i += 2) bx(cuts[i], cuts[i + 1], -d / 2 + back - 0.05, d / 2)
  return g
}
// trim sleeve: a thin stainless shell, open top and bottom
function trimSleeve(w, h = 4, d = 1.25 + 0.625, mat = HW.MAT.chrome) {
  const g = new THREE.Group(), t = 0.08
  for (const [x, z, sx, sz] of [[0, d / 2, w, t], [0, -d / 2, w, t], [-w / 2, 0, t, d], [w / 2, 0, t, d]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, h, sz), mat); m.position.set(x, h / 2, z); m.castShadow = true; g.add(m)
  }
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

// ---------- 3D ----------
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, ops, kits
const tagged = [], marks = [], wallMarks = [], supports = [], backing = [], xlines = [], cut = [], hangNuts = [], pg = [], timed = []
const CANVAS = document.getElementById('gl')
const mats = (o) => (Array.isArray(o.material) ? o.material : [o.material])
function cornerSpec(s0) {
  const s = structuredClone(s0)
  s.panels = [...s.panels, EP]
  s.panel.t = PT; s.pil.t = T; s.door.t = PT
  return s
}
function setup({ specs, width, height, gl = 1 }) {
  P = { width, height, gl }
  spec = cornerSpec(specs[STYLE])
  renderer = new THREE.WebGLRenderer({ canvas: CANVAS, antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(width * gl, height * gl, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 3000)
  scene = buildScene({ spec, finish: 'cream', renderer, view: 'angle', layout: 'corner' })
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
    if (o.userData.part === 'panel' && sz.x < 0.5) o.userData.part = 'hidden'
    if (o.userData.part === 'door' && o.userData.idx === 0) {
      if (c.x < d0.x + 6 && sz.y > 3 && sz.y < 5) o.userData.part = 'hidden'
      if (c.x > d0.x + d0.w - pl.fromEdge - 1 && c.x < d0.x + d0.w - pl.fromEdge + pl.w + 1 && c.y > pl.top - pl.h - 1 && c.z > 0.2) o.userData.part = 'hidden'
    }
    // formed steel: one powder-coat finish on every face, rounded edges, no core showing
    if (['panel', 'pilaster', 'door'].includes(o.userData.part) && o.material.color?.getHexString() === 'e6dcb6') {
      o.geometry = steelGeo(sz.x, sz.y, sz.z)
      o.material = coatMat()
    } else o.material = o.material.clone()
    for (const m of mats(o)) m.transparent = true
    o.userData.p0 = o.position.clone(); tagged.push(o)
  })
  hingeDoor()
  addMarks(); addSupports(); addBacking(); addCutCeiling(); addHousings()
  spec.pilasters.forEach(() => { const g = new THREE.Group(); scene.add(g); pg.push(g) })
  ops = new HW.Ops(scene)
  buildOps()
  kits = new HW.Kits(width, height); kits.setEnv(renderer, RoomEnvironment)
  for (const [a, b, title, items, o = {}] of KITS) {
    kits.card(a, b, title, items.map(([name, make, size]) => ({ name, make, size })))
    const c = kits.cards.at(-1); c.opt = o
    if (o.xs) c.placed.forEach((p, i) => { p.holder.position.x = o.xs[i] })
  }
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
// generic hanging hardware: a steel beam above the ceiling along the pilaster line, from the side wall to past the last
// rods; a threaded rod at each hanging point through the beam's lower flange (nuts and washers either side) and down into
// the pilaster top, where a slotted hanging bar sits between a support nut and a top nut; a stainless trim sleeve
const rods = [] // [x, pilaster idx]
const ROD_Y0 = 91.2, BAR = [92.6, 93.0], NUT_H = 0.42
function addHardware() {
  const galv = new THREE.MeshStandardMaterial({ color: '#9aa1a7', metalness: 0.65, roughness: 0.45 })
  const steelM = new THREE.MeshStandardMaterial({ color: '#7d858c', metalness: 0.6, roughness: 0.5 })
  const zc = -T / 2, c = spec.ceiling
  const add = (m, part, idx = 0) => { m.userData = { ...m.userData, part, idx }; m.traverse((x) => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.userData = { ...x.userData, part, idx } } }); scene.add(m); return m }
  const box = (mat, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m }
  const cyl = (mat, r, y0, y1, x, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, seg), mat); m.position.set(x, (y0 + y1) / 2, zc); return m }
  const [s0] = spec.hanger.steel, fw = 3
  const beam = [box(steelM, -6, STEEL_END, s0, s0 + 0.4, zc - fw / 2, zc + fw / 2), box(steelM, -6, STEEL_END, s0 + 0.4, s0 + 3.6, zc - 0.18, zc + 0.18), box(steelM, -6, STEEL_END, s0 + 3.6, s0 + 4, zc - fw / 2, zc + fw / 2)]
  for (const b of beam) add(b, 'steel')
  const lm = new THREE.LineBasicMaterial({ color: '#fe7802', transparent: true, depthTest: false })
  for (const b of beam) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), lm.clone()); l.position.copy(b.position); l.renderOrder = 9; scene.add(l); xlines.push(l) }
  spec.pilasters.forEach((p, idx) => {
    const xs = p.w > 4 ? [p.x + 2, p.x + p.w - 2] : [p.x + p.w / 2]
    for (const x of xs) {
      rods.push([x, idx])
      add(cyl(galv, 0.25, ROD_Y0, s0 + 1.6, x), 'rod', idx)
      for (let y = ROD_Y0 + 0.15; y < c; y += 0.2) add(cyl(galv, 0.27, y, y + 0.06, x, 12), 'rod', idx)
      add(cyl(galv, 0.7, s0 + 0.4, s0 + 0.5, x, 24), 'nutS', idx); add(cyl(galv, 0.48, s0 + 0.5, s0 + 0.9, x, 6), 'nutS', idx)
      add(cyl(galv, 0.7, s0 - 0.1, s0, x, 24), 'nutS', idx); add(cyl(galv, 0.48, s0 - 0.5, s0 - 0.1, x, 6), 'nutS', idx)
      for (const kind of ['top', 'support']) {
        const n = HW.nut(0.48, NUT_H); n.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true } })
        scene.add(n); hangNuts.push({ n, x, idx, kind, j: xs.indexOf(x) })
      }
    }
    const bar = hangBar(xs.at(-1) - xs[0] + 2.4, xs.map((x) => x - (xs[0] + xs.at(-1)) / 2), galv)
    bar.position.set((xs[0] + xs.at(-1)) / 2, BAR[0], zc)
    add(bar, 'bar', idx)
    // trim sleeve, slightly wider than the pilaster; the wall pilaster's stops at the side wall
    const o = spec.shoeOver, x0 = Math.max(0, p.x - o), x1 = p.x + p.w + o
    const sl = trimSleeve(x1 - x0, 4, T + 2 * o, new THREE.MeshPhysicalMaterial({ color: '#d6d9dd', metalness: 1, roughness: 0.3, envMapIntensity: 1.6 }))
    sl.position.set((x0 + x1) / 2, c - 4.02, zc)
    add(sl, 'sleeve', idx)
  })
  // a brace along the back of the pilaster tops from the side wall, capped at the end pilaster: the bracing some systems
  // call for (shown as a ghost)
  const bm = new THREE.MeshStandardMaterial({ color: '#fe7802', emissive: '#a84800', roughness: 0.6, transparent: true })
  add(box(bm, 0, RUN, 86.5, 88, -T - 1.4, -T - 0.05), 'brace')
  add(box(bm.clone(), RUN - 0.05, RUN + 0.2, 86.3, 88.2, -T - 1.5, -T + 0.05), 'brace')
}
function hingeDoor() {
  const d = spec.doors[0], hx = d.x + spec.door.gap / 2, hz = 0.14
  door0 = new THREE.Group(); door0.position.set(hx, 0, hz); scene.add(door0)
  for (const o of tagged.filter((o) => o.userData.part === 'door' && o.userData.idx === 0)) {
    scene.remove(o); door0.add(o); o.position.sub(door0.position); o.userData.p0 = o.position.clone()
  }
}
// the latch hole punched at the factory, on both faces of the accessible door until the latch fills it
const latchX = () => spec.doors[0].x + spec.doors[0].w - 2.6
function addHousings() {
  const ly = spec.latch.y, dz1 = -T / 2 + PT / 2, dz0 = dz1 - PT
  for (const [z, ry, until] of [[dz0 - 0.012, Math.PI, LATCH_T + 0.3], [dz1 + 0.012, 0, LATCH_T + 0.6]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), HW.MAT.hole); m.rotation.y = ry
    m.position.set(latchX() - 0.4 - door0.position.x, ly, z - door0.position.z); door0.add(m); timed.push({ o: m, a: DOOR0_IN, b: until })
  }
}
// orange chalk lines: a cross under every rod, the pilaster line, each panel line (the end panel's too) to the back wall,
// each pilaster's footprint; panel lines up the back wall and the pilaster line up the side wall
function addMarks() {
  const m = new THREE.MeshBasicMaterial({ color: '#fe7802', transparent: true, polygonOffset: true, polygonOffsetFactor: -4 })
  const w = 0.6
  const strip = (x0, x1, z0, z1, along, order) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.rotation.x = -Math.PI / 2; s.renderOrder = 4
    s.userData = { x0, x1, z0, z1, along, order }; scene.add(s); marks.push(s)
  }
  rods.forEach(([x], i) => { strip(x - 1.1, x + 1.1, -T / 2 - 0.3, -T / 2 + 0.3, 'x', 2 + i * 0.1); strip(x - 0.3, x + 0.3, -T / 2 - 1.1, -T / 2 + 1.1, 'z', 2 + i * 0.1) })
  strip(0, spec.run, -T - w / 2, -T + w / 2, 'x', 4.4)
  strip(0, spec.run, -w / 2, w / 2, 'x', 4.4)
  spec.panels.forEach((px, i) => strip(px - w / 2, px + w / 2, -T, -spec.depth, 'z', 5.8 + i * 0.4))
  spec.pilasters.forEach((p, i) => { strip(p.x, p.x + w, -T, 0, 'z', 7 + i * 0.12); strip(p.x + p.w - w, p.x + p.w, -T, 0, 'z', 7 + i * 0.12) })
  const up = (px, side, order) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.renderOrder = 4
    if (side) s.rotation.y = side * Math.PI / 2
    s.userData = { px, side, order }; scene.add(s); wallMarks.push(s)
  }
  spec.panels.forEach((px, i) => up(px, 0, 8 + i * 0.4))
  up(0, 1, 8.6)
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
  rect(8, 62, [0.08, 41, -T - 1], Math.PI / 2)
}
// the cut-away ceiling: a slot along the pilaster line, so the steel shows through; its cut edges traced in orange
function addCutCeiling() {
  const src = tagged.find((o) => o.userData.part === 'ceiling'), b = new THREE.Box3().setFromObject(src)
  const c = spec.ceiling, z0 = -T / 2 - 6, z1 = -T / 2 + 6
  const mat = src.material.clone(); mat.transparent = true; mat.depthWrite = false
  for (const [a, e] of [[b.min.z, z0], [z1, b.max.z]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(b.max.x - b.min.x, 2, e - a), mat)
    m.position.set((b.min.x + b.max.x) / 2, c + 1, (a + e) / 2); m.receiveShadow = true; scene.add(m); cut.push(m)
  }
  // the slot past the end of the steel stays closed
  const m = new THREE.Mesh(new THREE.BoxGeometry(b.max.x - STEEL_END, 2, z1 - z0), mat)
  m.position.set((STEEL_END + b.max.x) / 2, c + 1, (z0 + z1) / 2); scene.add(m); cut.push(m)
  const lm = new THREE.LineBasicMaterial({ color: '#fe7802', transparent: true })
  const g = new THREE.BufferGeometry().setFromPoints([z0, z1].flatMap((z) => [c, c + 2].flatMap((y) => [new THREE.Vector3(0, y, z), new THREE.Vector3(STEEL_END, y, z)])))
  const l = new THREE.LineSegments(g, lm); scene.add(l); cut.push(l)
}

// where things sit
const BR_Y = [18, 64]
const EAR = PT / 2 + 0.12 // outer face of a U-bracket's ear, from the panel centre
const HOLE = PT / 2 + 0.12 + 0.42 // screw holes in a U-bracket's base, either side of the opening
const EPF = EP - PT / 2 // the end panel's stall-side face, where its angle brackets sit
const pilOf = (px) => spec.pilasters.findIndex((p) => px > p.x && px < p.x + p.w)
const rodsOf = (idx) => rods.filter(([, i]) => i === idx).map(([x]) => x)
// where a point on a pilaster is while it stands on the floor waiting to be hung
const held = (x, y, z) => [x, y - DROP, z + FWD]
// [t, point]: a pulsing ring marks a part that has just gone on in a wider shot
const PINGS = []

// every fastening, in time order
function buildOps() {
  const wallZ = -D + 0.06, pilZ = -T
  // --- step 3: U-brackets on the back wall (close-up at PX), angle brackets on the stall side of the end panel line,
  // angle brackets on the side wall for the wall pilaster ---
  const wallBracket = (px, y, t, detailed) => {
    if (px === EP) {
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
  wallBracket(PX, 64, S[3] + 4.6, true)
  const [L1, , L3] = spec.panels
  ;[[PX, 18, 13.6], [L1, 64, 14.1], [L1, 18, 14.6], [L3, 64, 16.2], [L3, 18, 16.7], [EP, 64, 17.3], [EP, 18, 17.8]].forEach(([px, y, dt]) => {
    const t = S[3] + dt
    wallBracket(px, y, t, false)
    PINGS.push([t + 0.45, [px === EP ? EPF - 0.6 : px, y, wallZ + 1]])
  })
  // angle brackets on the side wall: the leg on the wall behind the wall pilaster, the ear along its back face
  const sideBracket = (y, t, detailed) => {
    const x = 0.06, zEar = -T, zPlug = zEar - 0.85
    const holes = [y + 0.6, y - 0.6].map((hy) => V(x, hy, zPlug))
    if (detailed) {
      holes.forEach((h, i) => HW.drillPlug(ops, h, RIGHT, t + i * 1.2, { down: DOWN }))
      ops.add(sidedAngle(1.5, 1.5, 2.4, RIGHT, BACK), V(x, y, zEar), RIGHT, t + 2.5, { dist: 4, dur: 0.6 })
      holes.forEach((h, i) => HW.driveScrew(ops, h.clone().addScaledVector(RIGHT, 0.12), RIGHT, t + 3.1 + i * 0.8, { tool: i === 0 }))
    } else {
      ops.add(sidedAngle(1.5, 1.5, 2.4, RIGHT, BACK), V(x, y, zEar), RIGHT, t, { dist: 5, dur: 0.5 })
      holes.forEach((h) => ops.add(HW.screw(1), h.clone().addScaledVector(RIGHT, 0.12), RIGHT, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  }
  sideBracket(64, S[3] + 19.6, true)
  sideBracket(18, S[3] + 23.6, false)
  // --- step 5: on each pilaster, standing on the floor in front of its place: U-brackets on its back (pilot hole through
  // the near face, two diagonal screws), the end pilaster's angle brackets on the stall side of the end panel line ---
  const pilBracket = (px, y, t, detailed) => {
    const i = pilOf(px), par = pg[i]
    if (px === EP) {
      ops.add(sidedAngle(0.75, 1.5, 2, BACK, LEFT), V(EPF, y, pilZ), BACK, t, { dist: 4, dur: 0.5, parent: par })
      ;[y + 0.5, y - 0.5].forEach((hy, j) => ops.add(HW.screw(0.45), V(EPF - 0.45, hy, pilZ - 0.12), BACK, t + 0.4 + j * 0.3, { dist: 1, dur: 0.4, spin: 2, parent: par }))
      return
    }
    const holes = [[px - HOLE, y + 0.6], [px + HOLE, y - 0.6]]
    ops.add(HW.channel(PT, 1.5, 2.4), V(px, y, pilZ), BACK, t, { dist: detailed ? 3 : 4, dur: 0.5, parent: par })
    holes.forEach(([hx, hy], j) => {
      const at = V(hx, hy, pilZ - 0.12)
      if (detailed) {
        ops.add(HW.drill(), at, BACK, t + 0.8 + j * 3.15, { kind: 'tool', dur: 0.35, hold: 1.1, dist: 3.5, depth: 0.16, parent: par })
        HW.driveScrew(ops, at, BACK, t + 2.65 + j * 3.15, { len: 0.45, parent: par })
      } else ops.add(HW.screw(0.45), at, BACK, t + 0.3, { dist: 1, dur: 0.4, spin: 2, parent: par })
    })
  }
  pilBracket(PX, 64, S[5] + 4.2, true)
  let k = 0
  for (const px of spec.panels) for (const y of BR_Y) {
    if ((px === PX && y === 64) || px === EP) continue
    const t = S[5] + 12.6 + (k++) * 0.18
    pilBracket(px, y, t, false)
    PINGS.push([t + 0.4, held(px, y, pilZ - 0.8)])
  }
  BR_Y.forEach((y, j) => { pilBracket(EP, y, S[5] + 14.8 + j * 0.9, false); PINGS.push([S[5] + 15.2 + j * 0.9, held(EPF - 0.6, y, pilZ - 0.8)]) })
  // --- step 6: nuts on the rods (see pose), sleeve, lift. Step 7: the wall pilaster's support nut turned, then screwed to
  // the side wall's angle brackets through its back face ---
  const x0 = rodsOf(0)[0]
  ops.add(HW.wrench(5), V(x0, BAR[0] - NUT_H / 2 + LEVEL[0], -T / 2), UP, S[7] + 0.8, { kind: 'tool', dur: 0.3, hold: 1.4, dist: 0.8, swing: 0.7, down: V(0.5, 0, 1) })
  const earX = 0.06 + 0.9
  BR_Y.forEach((y) => [0.6, -0.6].forEach((dy, j) => {
    const at = V(earX, y + dy, -T - 0.12)
    if (y === 64 && j === 0) {
      ops.add(HW.drill(), at, BACK, S[7] + 13.2, { kind: 'tool', dur: 0.35, hold: 0.9, dist: 3.5, depth: 0.16 })
      HW.driveScrew(ops, at, BACK, S[7] + 14.8, { len: 0.45 })
    } else ops.add(HW.screw(0.45), at, BACK, (y === 64 ? S[7] + 16 : S[7] + 16.4) + j * 0.2, { dist: 1, dur: 0.4, spin: 2 })
  }))
  // --- step 9: panel to pilaster: a pilot hole through each U-bracket ear into the panel's near face, a screw from each
  // side (close-up at PX), the rest; the end panel from inside the last stall; top nuts; panels to the wall brackets ---
  const bz = pilZ - 1.1, tb = S[9] + 7.6
  ops.add(HW.drill(), V(PX - EAR, 64, bz), LEFT, tb, { kind: 'tool', dur: 0.35, hold: 1, dist: 3.5, depth: 0.2 })
  HW.driveScrew(ops, V(PX - EAR, 64, bz), LEFT, tb + 1.7, { len: 0.42, down: DOWN })
  ops.add(HW.drill(), V(PX + EAR, 64, bz), RIGHT, tb + 4.8, { kind: 'tool', dur: 0.35, hold: 0.8, dist: 3.5, depth: 0.2, down: DOWN })
  HW.driveScrew(ops, V(PX + EAR, 64, bz), RIGHT, tb + 6.3, { len: 0.42, down: DOWN })
  const sideScrews = (px, y, z, t) => {
    if (px === EP) { ops.add(HW.screw(0.42), V(EPF - 0.12, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 }); return }
    ops.add(HW.screw(0.42), V(px - EAR, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 })
    ops.add(HW.screw(0.42), V(px + EAR, y, z), RIGHT, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  }
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) {
    if ((px === PX && y === 64) || px === EP) continue
    const t = S[9] + 16.4 + (k++) * 0.15
    sideScrews(px, y, bz, t); PINGS.push([t + 0.3, [px, y, bz]])
  }
  const te = S[9] + 18.2, ez = pilZ - 0.9
  ops.add(HW.drill(), V(EPF - 0.12, 64, ez), LEFT, te, { kind: 'tool', dur: 0.35, hold: 0.7, dist: 3.5, depth: 0.2 })
  HW.driveScrew(ops, V(EPF - 0.12, 64, ez), LEFT, te + 1.4, { len: 0.42, down: DOWN })
  sideScrews(EP, 18, ez, te + 2.6)
  rodsOf(2).forEach((x, j) => ops.add(HW.wrench(5), V(x, BAR[1] + NUT_H / 2, -T / 2), UP, S[9] + 21.8 + j * 1.3, { kind: 'tool', dur: 0.3, hold: 0.9, dist: 0.8, swing: 0.7, down: V(0.5, 0, 1) }))
  HW.driveScrew(ops, V(PX + EAR, 64, wallZ + 1.1), RIGHT, S[9] + 27.3, { len: 0.42, down: DOWN })
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) sideScrews(px, y, px === EP ? wallZ + 0.9 : wallZ + 1.1, S[9] + 28.6 + (k++) * 0.1)
  // --- step 11: a screw through each sleeve into its pilaster's near face ---
  const sy = spec.ceiling - 2, sz = spec.shoeOver
  SLEEVE_ORDER.forEach((idx, i) => {
    const p = spec.pilasters[idx], x = p.x + p.w / 2
    if (idx === 2) HW.driveScrew(ops, V(x, sy, sz), FRONT, S[11] + 6.4, { len: 0.45 })
    else ops.add(HW.screw(0.45), V(x, sy, sz), FRONT, S[11] + 8.4 + i * 0.25, { dist: 1, dur: 0.4, spin: 2 })
  })
  // --- step 12: hinge halves, door halves, latch (pushed through its punched hole), keeper and pull bolted through,
  // coat hook screwed through one face ---
  const d0 = spec.doors[0], hx = d0.x + spec.door.gap / 2, { h, tops } = spec.hinge
  const dz1 = -T / 2 + PT / 2, dz0 = dz1 - PT
  const t12 = S[12] + 5.5
  tops.forEach((top, i) => {
    const y = top - h / 2, t = i === 0 ? t12 : t12 + 4.1
    const pl = HW.hingeLeaf(1.3, h); pl.rotation.y = Math.PI
    const plg = new THREE.Group(); plg.add(pl)
    ops.add(plg, V(hx - 0.1, y, 0), FRONT, t, { dist: 3, dur: 0.5 })
    ops.add(HW.knuckle(h), V(hx, y, 0.14), UP, t, { kind: 'show', dur: 0.2 })
    for (const [j, dy] of [-h / 3, 0, h / 3].entries()) {
      if (i === 0) HW.driveScrew(ops, V(hx - 0.85, y + dy, 0.14), FRONT, t + 0.6 + j * 1.25, { len: 0.45 })
      else ops.add(HW.screw(0.45), V(hx - 0.85, y + dy, 0.14), FRONT, t + 0.4 + j * 0.2, { dist: 1, dur: 0.35, spin: 2 })
    }
  })
  const td = S[12] + 12.5
  tops.forEach((top, i) => {
    const y = top - h / 2, t = i === 0 ? td : td + 4
    ops.add(HW.hingeLeaf(1.8, h), V(hx + 0.2, y, dz1), FRONT, t, { dist: 2.5, dur: 0.5, parent: door0 })
    for (const [j, dy] of [-h / 3, 0, h / 3].entries()) {
      if (i === 0) HW.driveScrew(ops, V(hx + 1.3, y + dy, dz1 + 0.14), FRONT, t + 0.5 + j * 1.2, { len: 0.45, parent: door0 })
      else ops.add(HW.screw(0.45), V(hx + 1.3, y + dy, dz1 + 0.14), FRONT, t + 0.3 + j * 0.2, { dist: 1, dur: 0.35, spin: 2, parent: door0 })
    }
  })
  const lx = latchX(), ly = spec.latch.y
  ops.add(HW.slideLatch(), V(lx, ly, dz0), BACK, LATCH_T, { dist: 2.5, dur: 0.6, parent: door0, down: DOWN })
  const kx = spec.pilasters[1].x + 0.55, tk = S[12] + 22.3
  ops.add(HW.keeper(), V(kx, ly, -T), BACK, tk, { dist: 3, dur: 0.5 })
  ;[0.6, -0.6].forEach((dy, j) => {
    ops.add(HW.screw(0.6), V(kx, ly + dy, -T - 0.3), BACK, tk + 0.6 + j * 0.3, { dist: 1, dur: 0.4, spin: 2 })
    ops.add(HW.barrelNut(0.4), V(kx, ly + dy, 0), FRONT, tk + 0.8 + j * 0.3, { dist: 1, dur: 0.35 })
  })
  const hkx = d0.x + d0.w / 2, th = S[12] + 24.6
  ops.add(HW.coatHook(), V(hkx, 64, dz0), BACK, th, { dist: 3, dur: 0.6, parent: door0 })
  ;[-0.36, 0.36].forEach((dx, j) => ops.add(HW.screw(0.35, 0.05), V(hkx + dx, 64 - 0.3, dz0 - 0.2), BACK, th + 0.7 + j * 0.35, { dist: 1, dur: 0.35, spin: 2, parent: door0 }))
  const pl = spec.pull, px0 = d0.x + d0.w - pl.fromEdge + pl.w / 2, tp = S[12] + 28.3
  ops.add(HW.pull(), V(px0, pl.top - pl.h / 2, dz1), FRONT, tp, { dist: 3, dur: 0.6, parent: door0 })
  ;[pl.top - 0.6, pl.top - pl.h + 0.6].forEach((y) => ops.add(HW.barrelNut(0.4), V(px0, y, dz0), BACK, tp + 0.3, { dist: 1, dur: 0.35, parent: door0 }))
}

// a pilaster's offset at time t: [dy, dz]. Standing on the floor 12" low and a little forward; lifted a little above its
// nuts, pushed back so the rods enter its bar's slots, lowered onto the support nuts; off level until its nuts are turned
const lev = (t, idx) => LEVEL[idx] * (1 - ease((t - LEVEL_T[idx]) / 1.4))
function hang(t, idx) {
  const r = RISE[idx], a = ease((t - r) / 1.8), b = ease((t - r - 2) / 0.8), c = ease((t - r - 3) / 0.6)
  return [-DROP * (1 - a) + GAP * a * (1 - c) + lev(t, idx) * c, FWD * (1 - b)]
}
function nutIn(n) {
  if (n.idx === 0) return S[6] + 8.4 + (n.kind === 'top' ? 0 : 1.8)
  return RISE[n.idx] - 1.6 + (n.kind === 'top' ? 0 : 0.4) + n.j * 0.2
}
const xray = (t) => Math.max(...XRAY.map(([a, b]) => win(t, a, b, 0.8, 0.8)))
const see = (t, idx) => Math.max(0, ...SEE.filter(([, , i]) => i === idx).map(([a, b]) => win(t, a, b, 0.7, 0.7)))
let lastPose = ''
function pose(t) {
  let moving = false
  const xr = xray(t)
  for (const o of tagged) {
    const { part, idx } = o.userData, ms = mats(o)
    if (part === 'hidden') { o.visible = false; continue }
    let k = 1, dx = 0, dy = 0, dz = 0
    if (IN[part]) { const [s, st] = IN[part]; k = clamp((t - s - idx * st) / 0.75); dy = (1 - easeOut(k)) * 22 }
    if (part === 'door') { const s = idx === 0 ? DOOR0_IN : S[12] + 16 + (idx - 1) * 0.5; k = clamp((t - s) / 0.75); dy = (1 - easeOut(k)) * 10 }
    if (part === 'pilaster' || part === 'bar' || part === 'sleeve') {
      ;[dy, dz] = hang(t, idx)
      k = clamp((t - PREP(idx)) / 0.6)
      if (part === 'sleeve') {
        const on = SLEEVE_ON(idx), si = SLEEVE_ORDER.indexOf(idx)
        k = clamp((t - on) / 0.4)
        dy += 10 * (1 - easeOut((t - on) / 0.9)) - SLEEVE_DOWN * (1 - ease((t - SLEEVE_UP[0] - si * SLEEVE_UP[1]) / 1.2))
      }
    }
    if (part === 'brace') { const b = win(t, BRACE[0], BRACE[1], 1, 1); for (const m of ms) { m.opacity = 0.75 * b; m.depthWrite = false } o.visible = b > 0.01; continue }
    if (part === 'ceiling' || part === 'downlight') {
      const c = 1 - xr
      if (part === 'ceiling') { ms[0].opacity = c; ms[0].depthWrite = c > 0.99 }
      o.visible = true
      continue
    }
    const op = clamp(k * 1.4)
    let opv = op
    if (part === 'pilaster') { const s = see(t, idx); opv = op * (1 - 0.75 * s); for (const m of ms) m.depthWrite = s < 0.01 }
    o.visible = opv > 0.01
    o.position.set(o.userData.p0.x + dx, o.userData.p0.y + dy, o.userData.p0.z + dz)
    if ((dx || dy || dz) && o.visible) moving = true
    const g = GLOW[part]
    let gi = g ? win(t, g[0], g[1], 0.5, 0.6) * 0.85 : 0
    if (part === 'pilaster') gi = Math.max(gi, win(t, RISE[idx], RISE[idx] + 4.2, 0.5, 0.6) * 0.85)
    if (part === 'bar' && idx === 0) gi = Math.max(gi, win(t, RISE[0] + 2, RISE[0] + 4.6, 0.4, 0.6) * 0.85)
    if (part === 'nutS' || (part === 'rod' && t > S[9])) gi = Math.max(gi, win(t, GLOW_NUTS[0], GLOW_NUTS[1], 0.5, 0.6) * 0.85)
    if (part === 'steel' || part === 'nutS' || (part === 'rod' && t < S[3])) gi = Math.max(gi, (t < S[3] ? xr : 0) * 0.85)
    for (const m of new Set(ms)) {
      m.opacity = opv
      if (!m.emissive) continue
      const u = (m.userData.base ??= { e: m.emissive.clone(), c: m.color.clone() })
      m.emissive.copy(u.e).lerp(ORANGE_E, Math.min(1, gi * 1.2)); m.color.copy(u.c).lerp(ORANGE, Math.min(1, gi * 1.3)); m.emissiveIntensity = 1
    }
  }
  // what is fixed to each pilaster before it is hung (its brackets) moves with it
  spec.pilasters.forEach((_, i) => { const [dy, dz] = hang(t, i); pg[i].position.set(0, dy, dz) })
  for (const { o, a, b } of timed) o.visible = t >= a && t < b
  // nuts on the rods: spun up from the rod end to their place; the support nut sets the pilaster's height
  for (const hn of hangNuts) {
    const t0 = nutIn(hn), dur = hn.idx === 0 ? 1.1 : 0.5, u = easeOut((t - t0) / dur)
    const y1 = (hn.kind === 'top' ? BAR[1] + 0.8 * (1 - ease((t - RISE[hn.idx] - 3.7) / 0.8)) : BAR[0] - NUT_H) + lev(t, hn.idx)
    hn.n.visible = t >= t0
    hn.n.position.set(hn.x, ROD_Y0 + (y1 - ROD_Y0) * u, -T / 2); hn.n.rotation.y = (1 - u) * Math.PI * 8
    if (hn.n.visible && u < 1) moving = true
    let gi = 0
    if (hn.idx === 0) gi = Math.max(win(t, t0, t0 + 3, 0.3, 0.6), win(t, S[7] + 0.8, S[7] + 4, 0.4, 0.6) * (hn.kind === 'support' ? 1 : 0), win(t, RISE[0] + 3.6, RISE[0] + 8.6, 0.4, 0.6)) * 0.85
    if (hn.idx === 2) gi = win(t, S[9] + 21.8, S[9] + 24.4, 0.4, 0.6) * (hn.kind === 'top' ? 0.85 : 0)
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
  const wm = 1 - clamp((t - S[4] - 8) / 1.5)
  for (const s of wallMarks) {
    const { px, side, order } = s.userData, r = ease((t - S[2] - 0.6 - order) / 1.4), hgt = 74 * r
    s.visible = r > 0.001 && wm > 0.01; s.material.opacity = wm
    s.scale.set(0.5, Math.max(0.01, hgt), 1)
    if (side) s.position.set(px + side * 0.07, hgt / 2, -T / 2); else s.position.set(px, hgt / 2, -spec.depth + 0.06)
  }
  // blocks go in just before the panels and come out once everything is screwed in place
  supports.forEach((b, i) => {
    const v = clamp((t - IN.panel[0] + 1 - Math.floor(i / 2) * 0.5) / 0.5) * (1 - clamp((t - BLOCKS_OUT) / 0.8))
    b.traverse((m) => { if (m.isMesh) m.material.opacity = v }); b.visible = v > 0.01
  })
  const bk = win(t, S[1] + 14.2, S[1] + 17.2, 0.8, 0.4) + win(t, S[3] + 4.4, S[3] + 24.4, 0.6, 1) * (0.8 + 0.2 * Math.sin(t * 3))
  for (const o of backing) { o.material.opacity = (o.isLineSegments ? 1 : 0.3) * bk; o.visible = bk > 0.01 }
  if (ops.update(t)) moving = true
  const key = tagged.map((o) => (o.visible ? o.position.y.toFixed(2) + o.position.z.toFixed(2) : 'h')).join() + supports.map((b) => b.visible).join() + (xr > 0.01) + hangNuts.map((h) => h.n.visible && h.n.position.y.toFixed(2)).join() + timed.map((x) => x.o.visible).join()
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
const R0 = () => rodsOf(0)[0]
// [from, to, point, text, dx, dy, steel (the dark "only with steel" label)]
const LABELS = [
  [S[1] + 1.4, S[1] + 4.6, () => [MID - 30, spec.hanger.steel[0], -0.6], 'Structural steel above the ceiling', -60, 120],
  [S[1] + 4.8, S[1] + 8.4, () => [MID + 14, spec.ceiling, 44], 'The ceiling carries nothing', 60, 450],
  [S[1] + 9.8, S[1] + 13.8, () => [4, spec.hanger.steel[0], -0.6], 'Steel from the side wall, to the drawings', 60, 140],
  [S[1] + 14.8, S[1] + 17, () => [0.1, 50, -T - 1], 'Solid backing in the side wall', 120, -140],
  [S[1] + 14.8, S[1] + 17, () => [spec.panels[2], 56, -spec.depth], 'and in the back wall', 90, -120],
  [S[2] + 2.2, S[2] + 5.6, () => [rodsOf(2)[1], 94, -0.6], 'Hanging rod through the ceiling', 70, 110],
  [S[2] + 6.4, S[2] + 9.2, () => [rodsOf(2)[1], 0.1, -0.6], 'Plumb down from each rod', 70, -120],
  [S[2] + 9.4, S[3] - 0.2, () => [EP, 0.1, -30], 'End panel line, from the drawings', -60, -120],
  [S[2] + 9.8, S[3] - 0.2, () => [0.1, 60, -T / 2], 'Pilaster line up the side wall', 110, -110],
  [S[3] + 5.6, S[3] + 8.4, () => [PX + HOLE, 63.4, -spec.depth], 'Wall plug in the backing', 90, -150],
  [S[3] + 9.2, S[3] + 10.8, () => [PX + HOLE + 0.3, 65, -spec.depth + 0.2], 'U-bracket', 120, -140],
  [S[3] + 10.8, S[3] + 12.6, () => [PX, 64.6, -spec.depth + 1.2], 'Opening sized to the panel', -120, -150],
  [S[3] + 17.4, S[3] + 19.4, () => [EPF - 0.6, 64, -spec.depth + 1], 'End panel: bracket on the stall side', -60, -120],
  [S[3] + 22.4, S[3] + 24.4, () => [0.9, 65, -T - 0.06], 'Angle bracket for the wall pilaster', 90, -150],
  [S[4] + 4, S[4] + 8.4, () => [spec.panels[1], spec.panel.y0 * 0.5, -spec.panel.front - 6], 'Block holds the height', 90, -120],
  [S[4] + 9.2, S[5] - 0.3, () => [EP + 0.5, spec.panel.y1, -20], 'End panel, at the open end', 60, -110],
  [S[5] + 5, S[5] + 7.4, () => held(PX - HOLE, 64.6, -T - 0.12), 'Pilot hole: near face only', -80, -150, 1],
  [S[5] + 7.8, S[5] + 10.4, () => held(PX + HOLE, 63.4, -T - 0.12), 'Drill gently: the face can dent', -80, -150, 1],
  [S[5] + 10.6, S[5] + 12.2, () => held(PX + HOLE, 63.4, -T - 0.12), 'Two screws, on the diagonal', 90, -130],
  [S[5] + 15.2, S[5] + 17.4, () => held(EPF - 0.6, 64, -T - 0.8), 'Angle bracket on the stall side', -80, -130],
  [S[6] + 8.8, S[6] + 12.6, () => [R0(), BAR[1] + 0.7, -0.4], 'Top nut', 90, -110],
  [S[6] + 10.6, S[6] + 12.6, () => [R0(), BAR[0] - 0.3, -0.4], 'Support nut', 90, 120],
  [S[6] + 14.2, S[6] + 16.4, () => [3.4, spec.ceiling - 2 - SLEEVE_DOWN - DROP, 0.3], 'Trim sleeve, held down for now', 70, -90],
  [S[6] + 18.8, S[6] + 21.2, () => [R0() + 0.9, BAR[0] + 0.2, -0.2], 'Slotted hanging bar', 110, 130],
  [S[6] + 21.4, S[6] + 25.4, () => [R0(), BAR[0] - 0.2, -0.3], 'Resting on the support nut', 90, 150],
  [S[6] + 22.2, S[6] + 25.4, () => [R0(), BAR[1] + 0.3, -0.3], 'Top nut, loose for now', 90, -130],
  [S[7] + 1, S[7] + 4, () => [R0(), BAR[0] - 0.2, -0.3], 'Turn the support nut to raise or lower', 90, 150],
  [S[7] + 4.8, S[7] + 8.2, () => [2, spec.pil.y0, 0.3], 'Bottom in line with the panels', 60, -130],
  [S[7] + 9.2, S[7] + 12.4, () => [pil(0).x + pil(0).w, 46, 0.2], 'Plumb, gap to the wall as drawn', 80, -100],
  [S[7] + 14.4, S[7] + 16.8, () => [earX(), 64.6, -T - 0.12], 'Screwed through the angle bracket', 90, -140],
  [S[8] + 7.8, S[8] + 11, () => [pil(0).x + pil(0).w, 60, 0.3], 'Openings set from the wall pilaster', 40, -110],
  [S[8] + 12.6, S[9] - 0.3, () => [P2, spec.pil.y0, 0.3], 'Bottoms in line, clear of the floor', 50, -130],
  [S[9] + 0.6, S[9] + 3, () => [pil(2).x + pil(2).w, 44, 0], 'Plumb both ways', 80, -100],
  [S[9] + 8, S[9] + 9.6, () => [PX - EAR, 64, -T - 1.1], 'Pilot hole through one face', -60, -140, 1],
  [S[9] + 9.9, S[9] + 11.6, () => [PX - EAR - 0.1, 64, -T - 1.1], 'Sheet-metal screw', -60, -140],
  [S[9] + 13.6, S[9] + 15.4, () => [PX + EAR + 0.1, 64, -T - 1.1], 'Same on the other face', 60, -140],
  [S[9] + 18.6, S[9] + 21.2, () => [EPF - 0.12, 64, -T - 0.9], 'One face only: nothing shows outside', -60, -130, 1],
  [S[9] + 19.2, S[9] + 21.2, () => [EP, spec.panel.y1, -T - 6], 'Set in from the pilaster\'s edge', -60, -110],
  [S[9] + 22, S[9] + 24.2, () => [rodsOf(2)[0], BAR[1] + 0.3, -0.3], 'Top nut tightened onto the bar', -90, -130],
  [S[9] + 25, S[9] + 26.6, () => [rodsOf(2)[0], spec.hanger.steel[0] - 0.3, -0.6], 'Nuts at the steel, checked tight', 70, 120],
  [S[9] + 27.8, S[9] + 29.4, () => [PX + EAR, 64, -spec.depth + 1.1], 'Screwed to the wall bracket', 70, -130],
  [S[10] + 1.2, S[10] + 4, () => [P2, 16, 0.6], 'Firm at the bottom, no sway', 70, -120],
  [S[10] + 5, S[10] + 8.4, () => [P4, 16, 0.6], 'The end pilaster too', -80, -120],
  [S[10] + 9.4, S[11] - 0.4, () => [MID + 18, 87.2, -2.6], 'Bracing, where the system calls for it', -40, 200],
  [S[10] + 10, S[11] - 0.4, () => [RUN + 0.1, 87.2, -2], 'Capped at the end pilaster', 60, -120],
  [S[11] + 2.6, S[11] + 5.8, () => [P2 + 6.3, spec.ceiling - 1.5, 0.3], 'Sleeve meets the ceiling', 70, 110],
  [S[11] + 7.2, S[12] - 0.4, () => [P2, spec.ceiling - 2, 0.35], 'Screwed through one face', 90, 120],
  [S[12] + 6.2, S[12] + 9.8, () => [spec.doors[0].x - 0.7, spec.hinge.tops[0] - 2, 0.2], 'Hinge half on the pilaster', 80, -100],
  [S[12] + 13.2, S[12] + 16.4, () => [spec.doors[0].x + 1.3, spec.hinge.tops[0] - 2, 0.2], 'Other half on the door', 90, -110],
  [S[12] + 20.4, S[12] + 21.2, () => [latchX() - 0.4, spec.latch.y, -T / 2 - PT / 2], 'Hole punched at the factory', -60, -120, 1],
  [S[12] + 21.4, S[12] + 22.2, () => [latchX(), spec.latch.y, -1.4], 'Latch, pushed through', -60, -120],
  [S[12] + 22.8, S[12] + 24.4, () => [spec.pilasters[1].x + 0.55, spec.latch.y, -T - 0.5], 'Keeper, bolted through', 70, -120],
  [S[12] + 25.2, S[12] + 26.8, () => [spec.doors[0].x + spec.doors[0].w / 2, 64.6, -1.6], 'Coat hook: screws through one face', 70, -100],
  [S[12] + 28.9, S[12] + 30.6, () => [spec.doors[0].x + spec.doors[0].w - spec.pull.fromEdge + spec.pull.w / 2, spec.pull.top - 1, 1.3], 'Pull, bolted through', 70, -100],
  [S[12] + 31, S[12] + 34, () => [spec.doors[0].x, spec.hinge.tops[0] - 2, 0.4], 'Hinges set the resting position', 70, -80],
  [S[12] + 34.6, S[13] - 0.3, () => [pil(2).x - 0.15, 46, 0.3], 'Even gaps', 70, -110],
  [S[13] + 0.6, S[13] + 3.2, () => [spec.doors[0].x + spec.doors[0].w - spec.latch.fromEdge, spec.latch.y, 0.6], 'Opens from outside in an emergency', 60, -110],
  [S[13] + 4.2, S[13] + 7.2, () => [MID - 30, 0.1, -10], 'Clear floor, easy to clean', 60, -110],
  [S[13] + 8, END0 - 0.2, () => [EP + 0.5, 50, -20], 'Mild soap and water; no abrasives', 60, -140],
]
function earX() { return 0.06 + 0.9 }
function pings(t) {
  return PINGS.map(([a, p]) => {
    const u = (t - a) / 2.2
    if (u < 0 || u > 1) return ''
    const [x, y] = project(p), r = 16 + 46 * easeOut(u * 1.6), o = clamp(1 - u * 1.6), h = clamp(u * 8) * clamp((1 - u) * 4)
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fe7802" stroke-width="4" opacity="${o}"/><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#fe7802" stroke-width="5" opacity="${h}"/>`
  }).join('')
}
// a label kept inside the frame (clear of the brand line at the top and the captions at the bottom)
function label(slot, [a, b, at, text, dx, dy, steel], t) {
  const el = document.getElementById('l' + slot)
  const r = win(t, a, b), col = steel ? STEEL_LBL : '#fe7802'
  const [x, y] = project(at())
  el.innerHTML = steel ? `<span class="only">ONLY WITH STEEL</span>${text}` : text; el.className = steel ? 'lbl steel' : 'lbl'; el.style.opacity = r
  const w = el.offsetWidth, h = el.offsetHeight, bx = x + dx, by = y + dy
  const left = Math.max(30, Math.min(P.width - w - 30, bx - (dx < 0 ? w : 0)))
  const top = Math.max(120, Math.min(P.height - 160 - h, by - h / 2))
  el.style.left = left + 'px'; el.style.top = top + 'px'
  const ex = Math.max(left, Math.min(left + w, x)), ey = y > top + h / 2 ? top + h : top
  return `<g opacity="${r}"><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${18 * r}" fill="none" stroke="${col}" stroke-width="5"/></g>`
}
const dashed = (p0, p1, r, d = 1) => {
  const [x0, y0] = project(p0), [x1, y1] = project(p1)
  return `<line x1="${x0}" y1="${y0}" x2="${x0 + (x1 - x0) * d}" y2="${y0 + (y1 - y0) * d}" stroke="#fe7802" stroke-width="5" stroke-dasharray="18 12" opacity="${r}"/>`
}
const dim = (p0, p1, r) => {
  const [x0, y0] = project(p0), [x1, y1] = project(p1)
  return `<g opacity="${r}" stroke="#fe7802" stroke-width="5"><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/>` +
    `<line x1="${x0}" y1="${y0 - 22}" x2="${x0}" y2="${y0 + 22}"/><line x1="${x1}" y1="${y1 - 22}" x2="${x1}" y2="${y1 + 22}"/></g>`
}
const push = (t, t0, at) => {
  const r = win(t, t0, t0 + 3.6, 0.5, 0.4)
  if (r <= 0) return ''
  const [x, y] = project(at), p = Math.abs(Math.sin((t - t0) * Math.PI / 1.4)) * 18
  const x0 = x + 150 - p, x1 = x + 34 - p
  return `<g opacity="${r}" stroke="#fe7802" stroke-width="10" stroke-linecap="round" fill="#fe7802"><line x1="${x0}" y1="${y}" x2="${x1 + 16}" y2="${y}"/>` +
    `<path d="M${x1} ${y} l28 -20 v40 z" stroke-width="4"/></g>`
}
function guides(t) {
  let s = ''
  const y0 = spec.pil.y0 - 0.3, pn = pil(spec.pilasters.length - 1)
  // step 2: plumb lines down from every rod
  let r = win(t, S[2] + 4.4, S[3] - 0.2, 0.5, 0.4)
  if (r > 0) rods.forEach(([x], i) => { s += dashed([x, ROD_Y0, -0.6], [x, 0.1, -0.6], r, ease((t - S[2] - 4.4 - i * 0.12) / 1.4)) })
  // step 7: the wall pilaster's bottom against the first panel's; its plumb line
  r = win(t, S[7] + 4.4, S[7] + 8.2, 0.5, 0.4)
  if (r > 0) s += dashed([0.2, y0, 0.2], [spec.panels[0], y0, -1.5], r, ease((t - S[7] - 4.4) / 1.2))
  r = win(t, S[7] + 8.8, S[7] + 12.6, 0.5, 0.4)
  if (r > 0) s += dashed([pil(0).x + pil(0).w + 0.2, spec.pil.y1, 0.2], [pil(0).x + pil(0).w + 0.2, y0, 0.2], r, ease((t - S[7] - 8.8) / 1.2))
  // step 8: every door opening, from the wall pilaster out; the bottoms in a line
  spec.doors.forEach((d, i) => {
    const r = win(t, S[8] + 7.6 + i * 0.6, S[8] + 11, 0.5, 0.3)
    if (r > 0) s += dim([d.x, 60, 0.3], [d.x + d.w, 60, 0.3], r)
  })
  r = win(t, S[8] + 12.2, S[9] - 0.3, 0.6, 0.4)
  if (r > 0) s += dashed([pil(0).x, y0, 0.2], [pn.x + pn.w, y0, 0.2], r, ease((t - S[8] - 12.2) / 1.4))
  // step 9: plumb on the third pilaster
  r = win(t, S[9] + 0.4, S[9] + 3, 0.5, 0.4)
  if (r > 0) s += dashed([pil(2).x + pil(2).w + 0.2, spec.pil.y1, 0.2], [pil(2).x + pil(2).w + 0.2, spec.pil.y0, 0.2], r, ease((t - S[9] - 0.4) / 1.2))
  // step 10: a push at a pilaster bottom, then at the end pilaster
  s += push(t, S[10] + 0.6, [P2, 16, 0.6]) + push(t, S[10] + 4.6, [P4, 16, 0.6])
  // step 13: the clear floor under the run
  r = win(t, S[13] + 3.6, S[13] + 7.2, 0.6, 0.4)
  if (r > 0) s += dashed([pil(0).x, y0, 0.2], [pn.x + pn.w, y0, 0.2], r, ease((t - S[13] - 3.6) / 1.4))
  return s
}

window.frameAt = function (t) {
  const kc = kits.update(t)
  if (kc) {
    // the cut-open samples rock gently instead of turning round, so their insides stay in view
    if (kc.opt.close) for (const p of kc.placed) {
      if (/honeycomb/.test(p.name)) p.inner.rotation.set(0.2, -0.75 + 0.12 * Math.sin((t - kc.t0) * 0.8), 0)
      if (/range of colours/.test(p.name)) p.inner.rotation.set(0.15, -0.3 + 0.1 * Math.sin((t - kc.t0) * 0.8), 0)
      if (/near face/.test(p.name)) p.inner.rotation.set(0.55, -0.25 + 0.12 * Math.sin((t - kc.t0) * 0.8), 0)
    }
    renderPass.scene = kits.scene; renderPass.camera = kits.camera; ao.enabled = false
    composer.render()
    renderPass.scene = scene; renderPass.camera = camera; ao.enabled = true
  } else { aim(t); pose(t); composer.render() }
  if (kc) {
    kitEl.style.opacity = 1
    kitEl.querySelector('h2').textContent = kc.title
    kitEl.querySelector('.names').innerHTML = kits.labels(kc, P.width, P.height).map((l, i) =>
      `<b style="left:${l.x}px;top:${l.y + (kc.opt.dy ?? 0)}px;opacity:${easeOut((t - kc.t0 - 0.4 - i * 0.12) / 0.5)}">${l.name}</b>`).join('')
  } else kitEl.style.opacity = 0
  flash.style.opacity = 0 // straight cuts in and out of the kit cards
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
  $('#mat').style.opacity = inStep ? 1 : 0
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
