// Installation video, powder-coated steel partitions, overhead braced (about 4:30): the phenolic build (install-phd.js)
// redone for steel. What changes (research/install-guides/steel-check.md, sections 5 and 6): hollow parts, two thin
// steel faces over a honeycomb core with formed, rounded edges and no core showing; doors and panels the same
// thickness, pilasters thicker; one flat powder-coat colour on every part and a brushed stainless shoe; short
// sheet-metal screws into pilot holes through the near face only (no through-bolts for brackets); a shoe clip under
// each floor L-bracket that the shoe later snaps down over; a gravity hinge whose door half is built in at the factory
// (only the pilaster brackets are bolted through); the latch pushed through a factory-punched hole. Hardware and tools
// stay generic (hardware.js). render.mjs calls window.frameAt(t) for every frame and screenshots the page. Inches.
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
const STYLE = 'overhead-braced'
const RUN = 168.5, MID = RUN / 2
const UP = V(0, 1, 0), DOWN = V(0, -1, 0), FRONT = V(0, 0, 1), BACK = V(0, 0, -1), LEFT = V(-1, 0, 0), RIGHT = V(1, 0, 0)
// steel proportions for the model (no figures go on screen): doors and panels the same thickness, pilasters thicker
const PT = 1, T = 1.25
const EDGE = 0.16 // radius of the formed edge
// the powder-coat colour of this video (a warm taupe), and the other colours on the material card; STEEL_LBL is the
// dark version of it that marks the labels for what only happens with steel
const COAT = '#6f6a62', SWATCHES = [COAT, '#5b7085', '#9a3d36', '#d9d3c3'], STEEL_LBL = '#3d3a36'

// ---------- timeline ----------
// [start, title, caption lines [t, text] relative to the step]
const STEPS = [
  [6, 'Check the room and the parts', [[0.3, 'First, check the room against the approved drawings.'], [4.3, 'Every bracket needs solid backing inside the wall.'], [8.4, 'Powder-coated steel: two thin steel faces over a honeycomb core.'], [13.2, 'It comes in a range of colours. Stainless steel goes together the same way.'], [17.6, 'Doors and panels are the same thickness; pilasters are thicker.'], [19.8, 'The edges are formed steel, so no core shows.'], [21.8, 'Check each pre-drilled pilaster goes in its drawn place.'], [24.4, 'Store parts flat, and keep faces from sliding against each other.']]],
  [33, 'Lay out the stalls', [[0.3, 'Mark the pilaster line across the front,'], [4, 'each panel line back to the wall,'], [7.5, 'and carry each panel line up the wall.']]],
  [45, 'Fix the wall brackets', [[0.3, 'Wall bracket kit: U-brackets, screws and wall plugs.'], [5.2, 'Drill into the backing and push in a wall plug.'], [9.5, 'Screw the bracket to the wall.'], [14, 'Its opening is sized to fit the panel.'], [18.5, 'Repeat at each bracket height on every panel line.']]],
  [73, 'Fix the floor brackets and clips', [[0.3, 'Floor kit: L-brackets, shoe clips, screws and floor plugs.'], [4.6, 'Drill the floor at each end of a pilaster and plug the holes.'], [8.6, 'Set a shoe clip on each plug, with the L-bracket over it.'], [12, 'Screw them down on the pilaster line, loose for now.'], [15.6, 'Repeat at every pilaster.']]],
  [93, 'Set the panels in place', [[0.3, 'Rest each panel on blocks at the height on the drawings.'], [4.2, 'Lift long panels with two people.'], [7.2, 'Each panel drops into its wall brackets, unfastened for now.']]],
  [104, 'Prepare and stand the pilasters', [[0.3, 'Pilaster kit: U-brackets, sheet-metal screws, a leveling bolt and the shoe.'], [5, 'Slide the shoe on and hold it up for now.'], [8.4, 'Thread the leveling bolt into the foot.'], [12, 'Drill a pilot hole through the near face only.'], [15, 'Drill gently: the steel face can dent.'], [18, 'Two screws, on the diagonal, hold each bracket.'], [21.5, 'Then stand each pilaster on its floor brackets,'], [25.5, 'with the panel between its brackets.']]],
  [134, 'Plumb, level, then screw in place', [[0.3, 'Level the pilaster tops with the leveling bolts.'], [4.5, 'Get each pilaster plumb both ways,'], [8, 'and set the door openings to the drawings.'], [11.8, 'Fixings into steel: short sheet-metal screws.'], [16, 'Drill through the bracket into the near face, then drive the screw.'], [19.8, 'Screws go through one face only.'], [22.4, 'Fix the other side of the panel the same way.'], [25, 'Screw each pilaster foot to its L-brackets and tighten them,'], [27.6, 'and each panel to its wall brackets.']]],
  [164, 'Fit the headrail', [[0.3, 'Headrail kit: pilaster brackets, screws, wall bracket and wall plugs.'], [4.6, 'Screw a bracket onto every pilaster top.'], [11, 'Slide the headrail over the brackets,'], [14, 'screw it to each one,'], [19, 'and fix its end to the wall.']]],
  [192, 'Snap the shoes down', [[0.3, 'Lower each shoe over its clips,'], [3.8, 'and press it down until it snaps on.'], [7.4, 'If a shoe springs open, squeeze it so it sits flat.']]],
  [203, 'Hang the doors and fit the hardware', [[0.3, 'Door hardware: hinge brackets, cam, top pin, latch, keeper, pull and coat hook.'], [5.5, 'Bolt the hinge brackets through the pilaster.'], [12, 'The door\'s half of the hinge is built in at the factory.'], [15, 'Fit the cam, and lower the door onto the pin.'], [18.4, 'Then fit the top bracket and push in the top pin.'], [22.4, 'The latch goes through a hole punched at the factory,'], [25.8, 'and the keeper bolts through the pilaster.'], [29, 'Screw the coat hook through one face,'], [32.2, 'and bolt the pull through the door.'], [35, 'The accessible stall\'s door closes on its own.'], [39.4, 'Adjust each door until the gaps are even.']]],
  [247, 'Check and clean', [[0.3, 'Test every latch, including from outside.'], [4.6, 'Check every fixing one last time.'], [8.4, 'Clean with mild soap and water, then wipe dry.'], [11.4, 'No abrasives or steel wool.']]],
]
const END0 = 261, DURATION = 270
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how powder-coated steel partitions go together.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Always follow the manufacturer\'s instructions for your order.'],
]
// kit cards: [start, end, title, items, options: xs (x positions, to spread wide samples), dy (names lower, px), close
// (the sample filmed nearly straight on instead of turning)]
const KITS = [
  [S[1] + 8.2, S[1] + 12.25, 'Inside a steel door', [['Steel face, honeycomb core, steel face', () => cutaway(), 12]], { xs: [2], dy: 120, close: true }],
  [S[1] + 12.95, S[1] + 16.6, 'Powder-coated steel', [['Powder-coated steel, in a range of colours', () => swatches(), 12], ['Stainless steel: same build, metal finish', () => stainlessSample(), 6.6]], { xs: [-9, 10], close: true }],
  [S[1] + 17.3, S[1] + 21.4, 'Doors, panels and pilasters', [['Door', () => sample(3.2, 7, PT), 7], ['Panel', () => sample(6.6, 7, PT), 7], ['Pilaster', () => sample(1.3, 9.6, T), 9.6]]],
  [S[4] + 0.4, S[4] + 4.2, 'Floor kit', [['L-bracket', () => HW.angle(1.1, 2.2, 2)], ['Shoe clip', () => HW.shoeClip(T + 0.24, 1.05)], ['Screws', () => HW.screw(1.1)], ['Floor plugs', () => HW.plug()]]],
  [S[3] + 0.4, S[3] + 4.8, 'Wall bracket kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['Screws', () => HW.screw(1.1)], ['Wall plugs', () => HW.plug()]]],
  [S[6] + 0.4, S[6] + 4.6, 'Pilaster kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['Sheet-metal screws', () => HW.screw(0.45)], ['Leveling bolt', () => HW.levelBolt(), 4.6], ['Shoe', () => HW.shoe()]]],
  [S[7] + 11.6, S[7] + 15.4, 'Screws into steel', [['Sheet-metal screw', () => HW.screw(0.45), 3.6], ['Through the near face only', () => section(), 10.5]], { xs: [-10, 6], close: true }],
  [S[8] + 0.4, S[8] + 4.4, 'Headrail kit', [['Headrail bracket', () => railBracket()], ['Screws', () => HW.screw(1.1)], ['Wall bracket', () => HW.angle(1.6, 1.6, 2.4)], ['Wall plugs', () => HW.plug()]]],
  [S[10] + 0.4, S[10] + 5.2, 'Door hardware', [['Hinge bracket', () => HW.gravityBracket(1), 4.6], ['Cam', () => HW.hingeCam(), 2.8], ['Top pin', () => HW.hingePin(), 3.2], ['Latch', () => HW.slideLatch(), 4.6], ['Keeper', () => HW.keeper(), 4], ['Pull', () => HW.pull(), 4.6], ['Coat hook', () => HW.coatHook(), 4.2]], { xs: [-18, -12, -6, 0, 6, 12, 18] }],
]

// ---------- camera ----------
const P2 = 90.5 // centre of the third pilaster, the one most close-ups use
const PX = 95.75 // the panel line the bracket close-ups use
const D = 61.25
const DROP = 12 // pilasters are prepared this far up, then lowered onto the floor brackets
const CAM = [
  [S[1] - 6, [MID + 40, 74, 300], [MID, 36, -22], 40],
  [S[1], [MID + 10, 86, 270], [MID, 0, -24], 40],
  [S[1] + 4.5, [MID - 6, 66, 150], [MID - 6, 40, -60], 40],
  [S[1] + 8.2, [MID - 8, 64, 140], [MID - 6, 40, -60], 40],
  [S[1] + 21, [MID + 14, 84, 236], [MID, 10, -28], 40],
  [S[1] + 26.5, [MID + 10, 86, 258], [MID, 2, -24], 40],
  // step 2
  [S[2] + 0.5, [MID + 10, 86, 262], [MID, 0, -24], 40],
  [S[2] + 6, [MID + 6, 84, 210], [MID, 20, -40], 40],
  [S[2] + 11.5, [MID + 2, 80, 180], [MID, 30, -50], 40],
  // step 3: one U-bracket in close-up, then along the top row to the right, down, back along the bottom row and up
  [S[3] + 5, [PX + 7, 67.5, -D + 10], [PX, 64, -61], 40],
  [S[3] + 16, [PX + 5, 66.5, -D + 8.5], [PX, 64, -61], 40],
  // then a straight-on medium shot of the back wall, both bracket heights in frame: hold on this panel line, pan along
  // the wall while the other brackets go on (each glows orange until the end of the step), then back to the room
  [S[3] + 17.5, [PX + 4, 42, -D + 73], [PX - 2, 41, -D], 52],
  [S[3] + 19, [PX + 4, 42, -D + 73], [PX - 2, 41, -D], 52],
  [S[3] + 25, [MID - 4, 42, -D + 75], [MID - 10, 41, -D], 52],
  [S[3] + 27.6, [MID + 18, 86, 92], [MID - 12, 34, -54], 44],
  // step 4: the plugs, clips and L-brackets at the third pilaster, then low along the front line
  [S[4] + 4.8, [P2 + 10, 11, 15], [P2 + 1, 0.6, -1.3], 40],
  [S[4] + 14.2, [P2 + 8.5, 10, 13], [P2 + 1, 0.6, -1.3], 40],
  [S[4] + 15.6, [RUN + 10, 26, 64], [MID - 18, 1, -1], 40],
  [S[4] + 19.6, [RUN + 4, 26, 58], [MID - 22, 1, -1], 40],
  // step 5: panels drop in
  [S[5] + 3, [RUN + 20, 150, 120], [MID - 6, 20, -36], 40],
  [S[5] + 10.8, [RUN + 8, 146, 110], [MID - 6, 20, -36], 40],
  // step 6: the raised pilaster's foot (shoe, leveling bolt), through the door opening to its bracket, then wide
  [S[6] + 4.8, [P2 + 16, 21, 30], [P2, 14, -0.4], 40],
  [S[6] + 10.6, [P2 + 13, 19, 25], [P2, 13.5, -0.4], 40],
  [S[6] + 11.6, [72, 62, 16], [PX - 2, 70, -4], 40],
  [S[6] + 12.6, [PX - 14, 79.5, -15], [PX - 0.5, 75.5, -1.5], 40],
  [S[6] + 17.4, [PX - 11, 78.5, -12.5], [PX - 0.5, 75.5, -1.5], 40],
  [S[6] + 18.4, [PX, 79.5, -12], [PX, 75.8, -1.3], 40], // straight behind, above the panel's top: both diagonal screws show
  [S[6] + 19.7, [PX - 0.3, 79.3, -11.5], [PX, 75.8, -1.3], 40],
  [S[6] + 20.5, [PX - 12, 79, -13], [PX - 2, 74, -2], 40],
  [S[6] + 21.2, [72, 74, 10], [MID, 50, -10], 40],
  [S[6] + 22.2, [MID + 30, 64, 290], [MID, 40, -14], 40],
  [S[6] + 29.5, [MID + 22, 64, 276], [MID, 40, -14], 40],
  // step 7: level line, plumb, opening; the screws from both sides of the panel; the foot screws from behind; the wall
  [S[7] + 3, [RUN * 0.66, 50, 178], [RUN * 0.6, 78, -4], 40],
  [S[7] + 4.5, [RUN * 0.6, 52, 184], [RUN * 0.55, 76, -4], 40],
  [S[7] + 5.5, [P2 + 22, 50, 140], [P2 - 4, 44, -4], 40],
  [S[7] + 11.4, [P2 + 12, 52, 150], [P2 - 10, 46, -4], 40],
  [S[7] + 15.6, [PX - 11, 67.5, -13], [PX - 0.4, 64, -2.35], 40],
  [S[7] + 20.2, [PX - 9, 66.5, -11], [PX - 0.4, 64, -2.35], 40],
  [S[7] + 21.2, [PX, 79, -12], [PX, 64, -2.35], 40],
  [S[7] + 22.2, [PX + 10, 67, -12], [PX + 0.4, 64, -2.35], 40],
  [S[7] + 24.4, [PX + 9, 66.5, -11], [PX + 0.4, 64, -2.35], 40],
  [S[7] + 25.2, [P2 - 1, 8, -13], [P2, 1.6, -T - 0.3], 40],
  [S[7] + 27.8, [P2 - 0.5, 7.5, -12], [P2, 1.6, -T - 0.3], 40],
  [S[7] + 28.6, [MID + 30, 92, 100], [MID - 6, 34, -54], 44],
  [S[7] + 31.5, [MID + 20, 87, 93], [MID - 12, 34, -54], 44],
  // step 8: a rail bracket on a pilaster top, the rail goes on, its screw, the wall end
  [S[8] + 5, [P2 + 14, 90, 22], [P2, 81, -0.6], 40],
  [S[8] + 9, [P2 + 11, 89, 19], [P2, 81, -0.6], 40],
  [S[8] + 12, [RUN * 0.28, 64, 205], [MID, 76, -10], 40],
  [S[8] + 14.5, [RUN * 0.33, 64, 212], [MID, 74, -10], 40],
  [S[8] + 16.5, [P2 + 14, 88, 22], [P2, 80, -0.6], 40],
  [S[8] + 19, [P2 + 11, 88, 19], [P2, 80, -0.6], 40],
  [S[8] + 21, [RUN - 16, 88, 24], [RUN - 1, 81, 0.6], 40],
  [S[8] + 27, [RUN - 13, 87, 21], [RUN - 1, 81, 0.6], 40],
  // step 9: shoes lowered over their clips, one snapped on in close-up
  [S[9] + 1, [RUN * 0.66, 48, 178], [RUN * 0.6, 22, -4], 40],
  [S[9] + 3.4, [P2 + 10, 9, 15], [P2 + 3, 2, 0.3], 40],
  [S[9] + 10.5, [P2 + 8.5, 8.5, 13], [P2 + 3, 2, 0.3], 40],
  // step 10: the bottom hinge bracket, its nuts from inside, the door's built-in hinge half from below, the top pin,
  // then latch and keeper from inside, the coat hook, the pull, the swing
  [S[10] + 5, [15, 17, 22], [4, 11.4, -0.3], 40],
  [S[10] + 7.9, [14, 16.5, 20], [4, 11.4, -0.3], 40],
  [S[10] + 9, [18, 17, -17], [2.4, 11.5, -T], 40],
  [S[10] + 10.8, [17, 16.5, -16], [2.4, 11.5, -T], 40],
  [S[10] + 12, [14, 7, 17], [4.8, 13, -0.6], 40],
  [S[10] + 17.6, [13, 7.5, 16], [4.8, 12.6, -0.6], 40],
  [S[10] + 18.4, [15, 77, 20], [4.6, 70.8, -0.6], 40],
  [S[10] + 21.6, [14, 76, 19], [4.6, 70.6, -0.6], 40],
  [S[10] + 22.4, [24, 93, 6], [32, 52, -12], 40],
  [S[10] + 23.4, [30, 47, -13], [37, 41.5, -1.2], 40],
  [S[10] + 25.4, [31, 47, -12], [37.5, 41.5, -1.2], 40],
  [S[10] + 26.4, [33, 46, -12], [39.5, 41, -1.3], 40],
  [S[10] + 28.3, [33.5, 45.5, -11.5], [39.5, 41, -1.3], 40],
  [S[10] + 29.2, [29, 61, -16], [21.5, 63, -1.2], 40],
  [S[10] + 31, [28, 61, -15], [21.5, 63, -1.2], 40],
  [S[10] + 31.7, [30, 93, 4], [32, 56, -6], 40],
  [S[10] + 32.6, [44, 50, 32], [31, 41, 0], 40],
  [S[10] + 34.6, [45, 51, 35], [31, 41, 0], 40],
  [S[10] + 35.4, [46, 62, 96], [16, 46, 6], 40],
  [S[10] + 38.8, [44, 62, 92], [16, 46, 6], 40],
  [S[10] + 40.6, [RUN * 0.34, 58, 150], [RUN * 0.22, 44, -2], 40],
  [S[10] + 43.8, [RUN * 0.4, 58, 160], [RUN * 0.26, 44, -2], 40],
  // step 11: the latch from outside, then the whole run
  [S[11] + 2.5, [62, 50, 76], [32, 40, 0], 40],
  [S[11] + 5.5, [58, 50, 72], [32, 40, 0], 40],
  [S[11] + 10, [MID + 30, 64, 290], [MID, 50, -14], 40],
  [END0, [MID + 12, 62, 264], [MID, 50, -14], 40],
  [DURATION, [MID - 8, 62, 246], [MID, 48, -14], 40],
]

// when each scene part goes in: [start, stagger per idx]; how long it glows as "this step"
const IN = { panel: [S[5] + 2.5, 0.5], pilaster: [S[6] + 21.5, 0.45], shoe: [S[6] + 5, 0.3], rail: [S[8] + 11, 0], grab: [S[11] + 7.5, 0] }
const DOOR0_IN = S[10] + 12.2, LOWER0 = S[10] + 16.8, DOORS_IN = S[10] + 20 // the accessible door; the others
const LIFT0 = 1.6 // the accessible door is held this far up while the cam goes in
const LATCH_T = S[10] + 24.4
const GLOW = { panel: [S[5] + 2.5, S[5] + 8], pilaster: [S[6] + 21.5, S[6] + 26.5], rail: [S[8] + 11, S[8] + 14], shoe: [S[9] + 0.5, S[9] + 3.2], door: [DOORS_IN, DOORS_IN + 3], grab: [S[11] + 7.5, S[11] + 11] }
const SHOE_UP = 7, SHOE_DOWN = [S[9] + 1.2, 0.35], SNAP2 = S[9] + 4.8, HOVER = 0.6
const snapAt = (idx) => (idx === 2 ? SNAP2 : SHOE_DOWN[0] + idx * SHOE_DOWN[1] + 1.3)
const SWING = [S[10] + 35.2, S[10] + 37.8]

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

// ---------- steel materials ----------
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
// orange peel: soft blobs (a coarse noise drawn up smoothly) with a fine grain over them, used as a bump map
const PEEL = canvasTex(256, 256, (g, w, h) => {
  const s = document.createElement('canvas'); s.width = s.height = 48
  const sg = s.getContext('2d')
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const v = 100 + rnd() * 56; sg.fillStyle = `rgb(${v},${v},${v})`; sg.fillRect(x, y, 1, 1) }
  g.imageSmoothingEnabled = true; g.drawImage(s, 0, 0, w, h)
  for (let i = 0; i < 9000; i++) { const v = rnd() * 255; g.fillStyle = `rgba(${v},${v},${v},0.12)`; g.fillRect(rnd() * w, rnd() * h, 1.2, 1.2) }
})
// brushed stainless (the material card's stainless sample): fine streaks along one direction
const BRUSH = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, w, h)
  for (let k = 0; k < 2600; k++) { const v = 100 + rnd() * 70; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(rnd() * w, rnd() * h - 200, 0.6 + rnd() * 1.2, 120 + rnd() * 380) }
})
// powder coat: one flat colour, a satin sheen, a little orange peel; low clearcoat so it reads as coated metal
const coatMat = (color = COAT) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.58, metalness: 0.1, clearcoat: 0.06, clearcoatRoughness: 0.6, bumpMap: PEEL, bumpScale: 1.2, envMapIntensity: 0.95 })
const stainlessMat = () => new THREE.MeshPhysicalMaterial({ color: '#cfd3d7', metalness: 1, roughness: 0.3, roughnessMap: BRUSH, envMapIntensity: 1.4 })
// the core: fine paper cell walls only slightly darker than the core seen through them
const paperMat = new THREE.MeshStandardMaterial({ color: '#c8b38c', roughness: 0.95 }), coreMat = new THREE.MeshStandardMaterial({ color: '#d6c6a4', roughness: 0.95 })
// a face sheet's cut edge: bare steel with a faint highlight
const cutMat = new THREE.MeshPhysicalMaterial({ color: '#c4c7ca', metalness: 0.85, roughness: 0.3, envMapIntensity: 1.3 })
// planar UVs in inches (one texture repeat per 3"), so the orange peel has the same grain on every part, whatever its size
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
// a formed steel part: rounded edges all round, the same finish on every face
const steelGeo = (w, h, d, r = EDGE) => inchUV(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, d / 2 - 0.01)))
const steelBox = (w, h, d, mat = coatMat(), r = EDGE) => { const m = new THREE.Mesh(steelGeo(w, h, d, r), mat); m.castShadow = m.receiveShadow = true; return m }

// honeycomb core: small hexagonal paper cells, their axes through the thickness (z), on a core-coloured backing; only
// walls lying wholly inside the w x h rectangle are kept, so nothing reaches past the steel faces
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
// a thin steel face sheet: the coat on its two faces, bare steel along its cut edges
function skin(w, h, t) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), [cutMat, cutMat, cutMat, cutMat, coatMat(), coatMat()]); m.castShadow = m.receiveShadow = true; return m }
const place = (o, x, y, z) => { o.position.set(x, y, z); return o }
// the material card's door, pulled apart in three layers so each reads on its own: the back steel face, the honeycomb
// core, the front steel face, spaced out front to back and each a step lower, like a fanned deck
function cutaway(W = 5, H = 6.5, t = 1, sk = 0.06, gap = 2.2) {
  const g = new THREE.Group()
  g.add(place(skin(W, H, sk), 0, 0.8, -gap))
  g.add(place(honeycomb(W, H, t), 0, 0, 0))
  g.add(place(skin(W, H, sk), 0, -0.8, gap))
  return g
}
// four powder-coated samples, side by side with clear gaps
function swatches() {
  const g = new THREE.Group()
  SWATCHES.forEach((c, i) => { const m = steelBox(2.6, 3.8, 1, coatMat(c)); m.position.set((i - 1.5) * 3.3, 0, 0); g.add(m) })
  return g
}
const stainlessSample = () => steelBox(3.6, 5, 1, stainlessMat())
// a part sample for the parts card: a formed steel piece in this video's colour, in the part's own proportions (a door
// narrower than a panel, a pilaster tall and narrow; thicknesses exaggerated so the difference shows)
const sample = (w, h, t) => steelBox(w, h, t)
// the screws card: a short length of panel cut open along the top, a bracket ear on the near face and a sheet-metal
// screw through the ear and that face only, its tip in the honeycomb
function section(W = 4.4, H = 2.6, t = 1, sk = 0.03) {
  const g = new THREE.Group()
  for (const s of [-1, 1]) g.add(place(skin(W, H, sk), 0, 0, s * (t / 2 - sk / 2)))
  g.add(place(honeycomb(W, H, t - 2 * sk - 0.004), 0, 0, 0))
  const ear = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 0.12), HW.MAT.chrome); ear.castShadow = true
  g.add(place(ear, 0.6, 0.2, t / 2 + 0.06))
  const sc = HW.screw(0.42); sc.rotation.x = Math.PI / 2; g.add(place(sc, 0.6, H / 2 - 0.14, t / 2 + 0.12))
  return g
}

// ---------- extra models for this build ----------
function railBracket() {
  // a formed saddle over the pilaster top: ears down both faces, a screw hole in each
  return HW.saddle({ gap: T, w: 2, drop: 1.25, t: 0.12, axis: 'x' })
}
// an angle bracket mirrored so its outward leg points along world `side` once placed with normal n
function sidedAngle(a, b, h, n, side) {
  const g = new THREE.Group(), inner = HW.angle(a, b, h); g.add(inner)
  HW.orient(g, n); const xw = V(1, 0, 0).applyQuaternion(g.quaternion)
  if (xw.dot(side) < 0) inner.scale.x = -1
  return inner.parent
}

// ---------- 3D ----------
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, ops, kits
const tagged = [], marks = [], wallMarks = [], supports = [], backing = [], pg = [], timed = []
const CANVAS = document.getElementById('gl')
let AX, AZ // the accessible door's hinge line
function setup({ specs, width, height, gl = 1 }) {
  P = { width, height, gl }
  spec = structuredClone(specs[STYLE])
  spec.panel.t = PT; spec.pil.t = T; spec.door.t = PT
  renderer = new THREE.WebGLRenderer({ canvas: CANVAS, antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1); renderer.setSize(width * gl, height * gl, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 3000)
  scene = buildScene({ spec, finish: 'cream', renderer, view: 'angle' })
  const d0 = spec.doors[0], pl = spec.pull, dz1 = -T / 2 + PT / 2
  AX = d0.x + spec.door.gap + 0.6; AZ = -T / 2
  scene.traverse((o) => {
    if (!o.isMesh || !o.userData.part) return
    const b = new THREE.Box3().setFromObject(o), c = new THREE.Vector3(); b.getCenter(c)
    const sz = new THREE.Vector3(); b.getSize(sz)
    // the scene's flat panel brackets are replaced by the hardware below
    if (o.userData.part === 'panel' && sz.x < 0.3) o.userData.part = 'hidden'
    if (o.userData.part === 'door') {
      const d = spec.doors[o.userData.idx]
      if (o.userData.idx === 0) {
        // the accessible door's surface hinges and pull are replaced by parts that go on one at a time; its latch
        // indicator (the outside half of the latch) goes in with the latch
        if (c.x < d0.x + 6 && sz.y > 3 && sz.y < 5) o.userData.part = 'hidden'
        if (c.x > d0.x + d0.w - pl.fromEdge - 1 && c.x < d0.x + d0.w - pl.fromEdge + pl.w + 1 && c.y > pl.top - pl.h - 1 && c.z > 0.2) o.userData.part = 'hidden'
        if (Math.abs(c.x - (d0.x + d0.w - spec.latch.fromEdge)) < 1.6 && Math.abs(c.y - spec.latch.y) < 1.6 && c.z > dz1 - 0.01) o.userData.latchOut = true
      } else if (sz.y > 3 && sz.y < 5 && c.x < d.x + 3) o.userData.part = 'hidden' // inswing doors' surface hinges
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
  addMarks(); addSupports(); addBacking(); addHousings()
  // each pilaster's own frame: what is fixed to it before it stands (leveling bolt, brackets) drops with it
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
const mats = (o) => (Array.isArray(o.material) ? o.material : [o.material])
// the accessible door turns on its gravity hinge line, inside the door's thickness near its hinge edge
function hingeDoor() {
  door0 = new THREE.Group(); door0.position.set(AX, 0, AZ); scene.add(door0)
  for (const o of tagged.filter((o) => o.userData.part === 'door' && o.userData.idx === 0)) {
    scene.remove(o); door0.add(o); o.position.sub(door0.position); o.userData.p0 = o.position.clone()
  }
}
// the door's half of the gravity hinge, built in at the factory: a metal insert in the door's bottom and top edges at
// the hinge line (the cam's recess below, the top pin's hole above); and the latch hole punched through the door
function addHousings() {
  const chrome = new THREE.MeshPhysicalMaterial({ color: '#e9ecef', metalness: 1, roughness: 0.22, envMapIntensity: 1.8 })
  const dark = HW.MAT.hole
  const insert = (parent, x, y, z, s, t0) => {
    const g = new THREE.Group()
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, PT - 0.12), chrome); plate.castShadow = true
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), dark); hole.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2; hole.position.set(0.2, -s * 0.041, 0)
    g.add(plate, hole); g.position.set(x, y - s * 0.03, z); (parent ?? scene).add(g)
    timed.push({ o: g, a: t0, b: Infinity })
  }
  const { y0, y1 } = spec.door
  // accessible door (on door0: positions relative to its hinge line)
  insert(door0, 0.25 - 0.2, y0, 0, 1, DOOR0_IN + 0.5); insert(door0, 0.25 - 0.2, y1, 0, -1, DOOR0_IN + 0.5)
  spec.doors.forEach((d, i) => {
    if (i === 0) return
    const t0 = DOORS_IN + (i - 1) * 0.5 + 0.75, x = d.x + spec.door.gap + 0.6 - 0.2
    insert(null, x + 0.25, y0, -T / 2, 1, t0); insert(null, x + 0.25, y1, -T / 2, -1, t0)
  })
  // the factory-punched latch hole, on both faces of the accessible door until the latch fills it
  const lx = d0x() + spec.doors[0].w - 3.2, ly = spec.latch.y
  for (const [z, ry, until] of [[-PT / 2 - 0.012, Math.PI, LATCH_T + 0.45], [PT / 2 + 0.012, 0, LATCH_T + 0.75]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), dark); m.rotation.y = ry
    m.position.set(lx - AX, ly, z); door0.add(m); timed.push({ o: m, a: DOOR0_IN + 0.5, b: until })
  }
}
const d0x = () => spec.doors[0].x
// orange chalk lines: the pilaster line, each panel line to the back wall, each pilaster's footprint; panel lines up the wall
function addMarks() {
  const m = new THREE.MeshBasicMaterial({ color: '#fe7802', transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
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
const BR_Y = [18, 64]
const EAR = PT / 2 + 0.12 // outer face of a U-bracket's ear, from the panel centre
const HOLE = PT / 2 + 0.12 + 0.42 // screw holes in a U-bracket's base, either side of the opening
// floor brackets near each end of a pilaster; leveling bolts kept clear of the shoe clips under the brackets
const floorAt = (p) => (p.w > 6 ? [p.x + 1.4, p.x + p.w - 1.4] : [p.x + 1.1])
const boltsAt = (p) => (p.w > 16 ? [p.x + 3.2, p.x + p.w - 3.2] : p.w > 6 ? [p.x + p.w / 2] : [p.x + p.w - 0.7])
const pilOf = (px) => spec.pilasters.findIndex((p) => px > p.x && px < p.x + p.w)
const LEG_A = 1.1, PLUG_Z = -T - 0.7, BOLT_Y = 1.7, CLIP_T = 0.05, CLIP_Y = 0.01

// [t, point]: a pulsing ring marks a part that has just gone on in a wider shot
const PINGS = []
// every fastening, in time order
function buildOps() {
  const wallZ = -D + 0.06 // the tiles sit 0.05 in front of the wall line
  // --- step 3: wall U-brackets. Close-up on the upper one at PX, then the rest quickly ---
  const wallBracket = (px, y, t, detailed, glow) => {
    const holes = [[px - HOLE, y + 0.6], [px + HOLE, y - 0.6]]
    if (detailed) {
      holes.forEach(([hx, hy], i) => HW.drillPlug(ops, V(hx, hy, wallZ), FRONT, t + i * 1.9))
      ops.add(HW.channel(PT, 1.5, 2.4), V(px, y, wallZ), FRONT, t + 4, { dist: 4, dur: 0.6 })
      holes.forEach(([hx, hy], i) => HW.driveScrew(ops, V(hx, hy, wallZ + 0.12), FRONT, t + 4.9 + i * 1.6))
    } else {
      ops.add(HW.channel(PT, 1.5, 2.4), V(px, y, wallZ), FRONT, t, { dist: 5, dur: 0.5, glow })
      holes.forEach(([hx, hy]) => ops.add(HW.screw(1), V(hx, hy, wallZ + 0.12), FRONT, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  }
  wallBracket(PX, 64, S[3] + 5.2, true)
  // the rest go on along the wall in the medium shot, each marked by a pulsing ring as it goes on
  const [L1, L2, L3] = spec.panels
  ;[[L2, 18], [L3, 64], [L3, 18], [L1, 64], [L1, 18]].forEach(([px, y], k) => { const t = S[3] + 19.3 + k * 0.9; wallBracket(px, y, t, false); PINGS.push([t + 0.45, [px, y, -D + 1]]) })
  // --- step 4: floor plugs, a shoe clip on each, the L-bracket over it. Close-up at the third pilaster ---
  const t4 = S[4] + 4.6
  spec.pilasters.forEach((p, i) => floorAt(p).forEach((x, j) => {
    const clip = () => HW.shoeClip(T + 0.24, 1.05), L = () => HW.angle(LEG_A, 2.2, 2)
    const cpos = V(x, CLIP_Y, -T), pos = V(x, CLIP_Y + CLIP_T, -T), hole = V(x, 0, PLUG_Z), sy = CLIP_Y + CLIP_T + 0.12
    if (i === 2) {
      HW.drillPlug(ops, hole, UP, t4 + j * 2, { down: V(0, 0, 1), lift: 0.02 })
      ops.add(clip(), cpos, UP, t4 + 4.2 + j * 0.4, { dist: 3, dur: 0.6, down: RIGHT })
      ops.add(L(), pos, UP, t4 + 5.2 + j * 0.4, { dist: 3, dur: 0.6, down: RIGHT })
      HW.driveScrew(ops, V(x, sy, PLUG_Z), UP, t4 + 6.4 + j * 1.5, { down: V(0, 0, 1) })
    } else {
      const t = S[4] + 14 + i * 0.35 + j * 0.15
      ops.add(clip(), cpos, UP, t, { dist: 3, dur: 0.5, down: RIGHT })
      ops.add(L(), pos, UP, t + 0.2, { dist: 3, dur: 0.5, down: RIGHT })
      ops.add(HW.screw(1), V(x, sy, PLUG_Z), UP, t + 0.5, { dist: 1.2, dur: 0.4, spin: 2 })
    }
  }))
  // --- step 6: on each raised pilaster, the leveling bolt in the foot and the U-brackets on its back ---
  const y0 = spec.pil.y0
  spec.pilasters.forEach((p, i) => boltsAt(p).forEach((x, j) => {
    const pos = V(x, y0, -T / 2)
    if (i === 2) ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 8.8, { dist: 1.3, dur: 1.6, spin: 5, parent: pg[i] })
    else ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 14 + i * 0.2 + j * 0.1, { dist: 1.3, dur: 0.6, spin: 2, parent: pg[i] })
  }))
  const pilZ = -T
  const pilBracket = (px, y, t, detailed) => {
    const i = pilOf(px), par = pg[i], holes = [[px - HOLE, y + 0.6], [px + HOLE, y - 0.6]] // two screws, on the diagonal
    ops.add(HW.channel(PT, 1.5, 2.4), V(px, y, pilZ), BACK, t, { dist: detailed ? 3 : 4, dur: 0.5, parent: par })
    holes.forEach(([hx, hy], j) => {
      const at = V(hx, hy, pilZ - 0.12)
      if (detailed) {
        // a pilot hole through the near face only: the drill goes in a short way, slowly; then the screw
        // (spaced so only one drill is ever in the shot)
        ops.add(HW.drill(), at, BACK, t + 0.8 + j * 3.15, { kind: 'tool', dur: 0.35, hold: 1.1, dist: 3.5, depth: 0.16, parent: par })
        HW.driveScrew(ops, at, BACK, t + 2.65 + j * 3.15, { len: 0.45, parent: par })
      } else ops.add(HW.screw(0.45), at, BACK, t + 0.3, { dist: 1, dur: 0.4, spin: 2, parent: par })
    })
  }
  pilBracket(PX, 64, S[6] + 12.4, true)
  let k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) pilBracket(px, y, S[6] + 19.4 + (k++) * 0.12, false)
  // --- step 7: the pilaster U-brackets screwed to the panel, one face from each side. Close-up at PX ---
  const bz = pilZ - 1.1, tb = S[7] + 16
  ops.add(HW.drill(), V(PX - EAR, 64, bz), LEFT, tb, { kind: 'tool', dur: 0.35, hold: 1, dist: 3.5, depth: 0.2 })
  HW.driveScrew(ops, V(PX - EAR, 64, bz), LEFT, tb + 1.7, { len: 0.42, down: DOWN })
  ops.add(HW.drill(), V(PX + EAR, 64, bz), RIGHT, tb + 5.4, { kind: 'tool', dur: 0.35, hold: 0.8, dist: 3.5, depth: 0.2, down: DOWN })
  HW.driveScrew(ops, V(PX + EAR, 64, bz), RIGHT, tb + 6.9, { len: 0.42, down: DOWN })
  const sideScrews = (px, y, z, t) => {
    ops.add(HW.screw(0.42), V(px - EAR, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 })
    ops.add(HW.screw(0.42), V(px + EAR, y, z), RIGHT, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  }
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) sideScrews(px, y, bz, S[7] + 24 + (k++) * 0.15)
  // each pilaster foot screwed to its L-brackets, from behind through the bracket's upright leg into the back face
  spec.pilasters.forEach((p, i) => floorAt(p).forEach((x, j) => {
    const pos = V(x, BOLT_Y, -T - 0.12)
    if (i === 2) HW.driveScrew(ops, pos, BACK, S[7] + 25.2 + j * 1.4, { len: 0.45 })
    else ops.add(HW.screw(0.45), pos, BACK, S[7] + 27.4 + i * 0.2 + j * 0.1, { dist: 1.2, dur: 0.4, spin: 2 })
  }))
  // panels to the wall brackets
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) sideScrews(px, y, wallZ + 1.1, S[7] + 28.2 + (k++) * 0.2)
  // --- step 8: headrail brackets, rail screws, the wall end ---
  const y1 = spec.pil.y1
  spec.pilasters.forEach((p, i) => {
    const cx = p.x + p.w / 2, t = i === 2 ? S[8] + 5 : S[8] + 8.6 + i * 0.25
    ops.add(railBracket(), V(cx, y1, -T / 2), UP, t, { dist: 3, dur: 0.5 })
    if (i === 2) HW.driveScrew(ops, V(cx, y1 - 0.6, 0.07), FRONT, t + 0.9, { len: 0.45 })
    else ops.add(HW.screw(0.45), V(cx, y1 - 0.6, 0.07), FRONT, t + 0.3, { dist: 1, dur: 0.4, spin: 2 })
  })
  const railTop = spec.rail + 2 / spec.frame.S, railFront = (1.75 - T) / 2
  spec.pilasters.forEach((p, i) => {
    // through the rail's front wall (it hangs down over the pilaster top), the bracket ear and into the pilaster's near
    // face; set beside the bracket's own screw, not on top of it
    const cx = p.x + p.w / 2 + 0.6, pos = V(cx, railTop - 1, railFront)
    if (i === 2) HW.driveScrew(ops, pos, FRONT, S[8] + 16.5, { len: 0.9 })
    else ops.add(HW.screw(0.9), pos, FRONT, S[8] + 18.2 + i * 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  })
  const WALL = V(-1, 0, 0), wx = spec.run - 0.06, wy = railTop - 1, wz = railFront + 1.05 // on the wall just in front of the end pilaster
  const t8w = S[8] + 21
  ;[0.5, -0.5].forEach((dy, i) => HW.drillPlug(ops, V(wx, wy + dy, wz), WALL, t8w + i * 1.7))
  ops.add(sidedAngle(1.6, 1.6, 2.4, WALL, V(0, 0, 1)), V(wx, wy, railFront), WALL, t8w + 3.6, { dist: 4, dur: 0.5 })
  ;[0.5, -0.5].forEach((dy, i) => HW.driveScrew(ops, V(wx - 0.12, wy + dy, wz), WALL, t8w + 4.3 + i * 1.2, { len: 1 }))
  // --- step 10: gravity hinge brackets bolted through the pilaster (nuts on its far face), the cam into the door's
  // built-in hinge half, the top bracket and pin; latch through the punched hole, keeper, coat hook, pull ---
  const d0 = spec.doors[0], { y0: dy0, y1: dy1 } = spec.door, pe = spec.pilasters[0].x + spec.pilasters[0].w
  const dz1 = -T / 2 + PT / 2, dz0 = dz1 - PT, axis = [AX - pe, AZ]
  const t10 = S[10] + 5.5
  ops.add(HW.gravityBracket(1, axis, T), V(pe, dy0, 0), FRONT, t10, { dist: 3, dur: 0.6 })
  ;[1.0, 2.2].forEach((dy, j) => {
    HW.driveScrew(ops, V(pe - 0.8, dy0 - dy, 0.11), FRONT, t10 + 0.7 + j * 1.1, { len: 0.7 })
    ops.add(HW.barrelNut(0.4), V(pe - 0.8, dy0 - dy, -T), BACK, t10 + 3.6 + j * 0.35, { dist: 1.2, dur: 0.4 })
  })
  ops.add(HW.hingeCam(), V(AX, dy0 - 0.05, AZ), DOWN, S[10] + 15, { dist: 2.4, dur: 0.8, parent: door0 })
  const tt = S[10] + 18.4
  ops.add(HW.gravityBracket(-1, axis, T), V(pe, dy1, 0), FRONT, tt, { dist: 3, dur: 0.5 })
  ;[1.0, 2.2].forEach((dy, j) => {
    ops.add(HW.screw(0.7), V(pe - 0.8, dy1 + dy, 0.11), FRONT, tt + 0.4 + j * 0.2, { dist: 1, dur: 0.35, spin: 2 })
    ops.add(HW.barrelNut(0.4), V(pe - 0.8, dy1 + dy, -T), BACK, tt + 0.5 + j * 0.2, { dist: 1, dur: 0.35 })
  })
  ops.add(HW.hingePin(1.4), V(AX, dy1 + 0.65, AZ), UP, S[10] + 19.8, { dist: 2.6, dur: 0.8 })
  // the inswing doors' hinge brackets, on the stall side, as each door goes in
  spec.doors.forEach((d, i) => {
    if (i === 0) return
    const t0 = DOORS_IN + (i - 1) * 0.5 + 0.75, ax = [spec.door.gap + 0.6, T / 2]
    ops.add(HW.gravityBracket(-1, ax, T), V(d.x, dy0, -T), BACK, t0, { kind: 'show', down: UP })
    ops.add(HW.gravityBracket(1, ax, T), V(d.x, dy1, -T), BACK, t0, { kind: 'show', down: UP })
  })
  // latch: the inside half pushed into the punched hole (the outside half, the indicator, comes in from the front:
  // see pose); keeper bolted through the next pilaster (nuts show in front); coat hook screwed through the inside face;
  // pull outside, bolted through (nuts inside)
  const lx = d0.x + d0.w - 3.2 + 0.7, ly = spec.latch.y
  ops.add(HW.slideLatch(), V(lx, ly, dz0), BACK, LATCH_T, { dist: 2.5, dur: 0.6, parent: door0, down: DOWN })
  const kx = spec.pilasters[1].x + 0.55, tk = S[10] + 26.4
  ops.add(HW.keeper(), V(kx, ly, -T), BACK, tk, { dist: 3, dur: 0.5 })
  ;[0.6, -0.6].forEach((dy, j) => {
    ops.add(HW.screw(0.6), V(kx, ly + dy, -T - 0.3), BACK, tk + 0.7 + j * 0.4, { dist: 1, dur: 0.4, spin: 2 })
    ops.add(HW.barrelNut(0.4), V(kx, ly + dy, 0), FRONT, tk + 0.9 + j * 0.4, { dist: 1, dur: 0.35 })
  })
  const hx = d0.x + d0.w / 2, th = S[10] + 29.4
  ops.add(HW.coatHook(), V(hx, 64, dz0), BACK, th, { dist: 3, dur: 0.6, parent: door0 })
  ;[-0.36, 0.36].forEach((dx, j) => ops.add(HW.screw(0.35, 0.05), V(hx + dx, 64 - 0.3, dz0 - 0.2), BACK, th + 0.8 + j * 0.45, { dist: 1, dur: 0.35, spin: 2, parent: door0 }))
  const pl = spec.pull, px0 = d0.x + d0.w - pl.fromEdge + pl.w / 2, tp = S[10] + 32.6
  ops.add(HW.pull(), V(px0, pl.top - pl.h / 2, dz1), FRONT, tp, { dist: 3, dur: 0.6, parent: door0 })
  ;[pl.top - 0.6, pl.top - pl.h + 0.6].forEach((y) => ops.add(HW.barrelNut(0.4), V(px0, y, dz0), BACK, tp + 0.3, { dist: 1, dur: 0.35, parent: door0 }))
}

let lastPose = ''
function pilDy(idx, t) { const [s, st] = IN.pilaster; return (1 - ease((t - s - idx * st) / 1.6)) * DROP }
// the shoe: slid on and held up, lowered to just above its clips, then snapped down over them with a small bounce
function shoeH(idx, t) {
  const s = IN.shoe[0] + idx * IN.shoe[1], up = SHOE_UP * ease((t - s - 0.4) / 1.2)
  const lower = ease((t - SHOE_DOWN[0] - idx * SHOE_DOWN[1]) / 0.9), snap = snapAt(idx)
  if (t < snap) return up * (1 - lower) + HOVER * lower
  return HOVER * (1 - clamp((t - snap) / 0.12)) + 0.05 * Math.sin(Math.PI * clamp((t - snap - 0.12) / 0.25))
}
function doorLift(t) {
  const drop = (1 - easeOut((t - DOOR0_IN) / 0.75)) * 8
  const swing = ease((t - SWING[0]) / 1.8) * (1 - ease((t - SWING[1]) / 2.0))
  return LIFT0 * (1 - ease((t - LOWER0) / 1.2)) + drop + 0.3 * swing // a gravity hinge lifts the door a little as it opens
}
function pose(t) {
  let moving = false
  for (const o of tagged) {
    const { part, idx } = o.userData, ms = mats(o)
    if (part === 'hidden') { o.visible = false; continue }
    let k = 1, dx = 0, dy = 0, dz = 0
    if (IN[part]) { const [s, st] = IN[part]; k = clamp((t - s - idx * st) / 0.75); dy = (1 - easeOut(k)) * 22 }
    if (part === 'door') {
      if (idx === 0) k = clamp((t - DOOR0_IN) / 0.75) // door0 itself carries the lift
      else { const s = DOORS_IN + (idx - 1) * 0.5; k = clamp((t - s) / 0.75); dy = (1 - easeOut(k)) * 10 }
      if (o.userData.latchOut) { const a = clamp((t - LATCH_T - 0.3) / 0.5); k = Math.min(k, a > 0 ? 1 : 0); dz = (1 - easeOut(a)) * 2 }
    }
    if (part === 'pilaster' || part === 'shoe') {
      dy = pilDy(idx, t)
      if (part === 'shoe') { k = clamp((t - IN.shoe[0] - idx * IN.shoe[1]) / 0.5); dy += shoeH(idx, t) }
      else k = clamp((t - S[6] - 4.6 - idx * 0.15) / 0.6)
    }
    if (part === 'rail') { const r = ease((t - IN.rail[0]) / 1.8); dx = -(1 - r) * (RUN + 260); k = t < IN.rail[0] ? 0 : 1; dy = 0 }
    if (part === 'contact') { ms[0].opacity = 0.7 * clamp((t - snapAt(idx) - 0.1) / 0.4); o.visible = ms[0].opacity > 0.01; continue }
    if (part === 'ceiling' || part === 'downlight') {
      const c = clamp((104 - camera.position.y) / 8)
      if (part === 'ceiling') { ms[0].opacity = c; ms[0].depthWrite = c > 0.99; o.visible = c > 0.01 } else o.visible = c > 0.5
      continue
    }
    const op = clamp(k * 1.4)
    o.visible = op > 0.01
    o.position.set(o.userData.p0.x + dx, o.userData.p0.y + dy, o.userData.p0.z + dz)
    if (dx || dz || (dy && o.visible)) moving = true
    const g = part === 'door' && idx === 0 ? null : GLOW[part] // the accessible door is followed in close-up instead
    const gi = g ? win(t, g[0], g[1], 0.5, 0.6) * 0.85 : 0
    for (const m of new Set(ms)) {
      m.opacity = op
      if (!m.emissive) continue
      const u = (m.userData.base ??= { e: m.emissive.clone(), c: m.color.clone() })
      m.emissive.copy(u.e).lerp(ORANGE_E, Math.min(1, gi * 1.2)); m.color.copy(u.c).lerp(ORANGE, Math.min(1, gi * 1.3)); m.emissiveIntensity = 1
    }
  }
  spec.pilasters.forEach((_, i) => { pg[i].position.y = pilDy(i, t) })
  for (const { o, a, b } of timed) o.visible = t >= a && t < b
  // the accessible door: held up while the cam goes in, lowered onto the pin; later it swings out and closes on its own
  const a = ease((t - SWING[0]) / 1.8) * (1 - ease((t - SWING[1]) / 2.0))
  const ly = doorLift(t)
  if (door0.rotation.y !== -a * 0.95 || door0.position.y !== ly) moving = true
  door0.rotation.y = -a * 0.95; door0.position.y = ly
  // chalk lines draw on during step 2 and fade once the stalls are complete
  const mo = 1 - clamp((t - S[11]) / 1.5)
  for (const s of marks) {
    const { x0, x1, z0, z1, along, order } = s.userData
    const r = ease((t - S[2] - 0.6 - order) / 1.6)
    const X1 = along === 'x' ? x0 + (x1 - x0) * r : x1, Z1 = along === 'z' ? z0 + (z1 - z0) * r : z1
    s.visible = r > 0.001 && mo > 0.01; s.material.opacity = mo
    s.scale.set(Math.max(0.01, Math.abs(X1 - x0)), Math.max(0.01, Math.abs(Z1 - z0)), 1)
    s.position.set((x0 + X1) / 2, 0.012, (z0 + Z1) / 2) // just above the floor, below the 0.05" shoe clip strip
  }
  // panel lines carried up the wall: they grow upwards, and fade once the panels are in
  const wm = 1 - clamp((t - S[5] - 8) / 1.5)
  for (const s of wallMarks) {
    const { px, order } = s.userData, r = ease((t - S[2] - 0.6 - order) / 1.4), hgt = 74 * r
    s.visible = r > 0.001 && wm > 0.01; s.material.opacity = wm
    s.scale.set(0.5, Math.max(0.01, hgt), 1); s.position.set(px, hgt / 2, -spec.depth + 0.06)
  }
  // blocks go in just before the panels and come out once everything is screwed in place
  supports.forEach((b, i) => {
    const v = clamp((t - IN.panel[0] + 1 - Math.floor(i / 2) * 0.5) / 0.5) * (1 - clamp((t - S[7] - 29.2) / 0.8))
    b.traverse((m) => { if (m.isMesh) m.material.opacity = v }); b.visible = v > 0.01
  })
  // wall backing in step 1 and while the wall brackets go up; the headrail's wall end in step 8
  const bk = win(t, S[1] + 2.5, S[1] + 8.4, 1, 0.6) + win(t, S[3] + 4.8, S[3] + 20, 0.6, 1)
  const bk2 = win(t, S[8] + 19.5, S[8] + 26.5, 0.6, 1)
  backing.forEach((o, i) => {
    const v = (i >= backing.length - 2 ? bk2 : bk) * (0.8 + 0.2 * Math.sin(t * 3))
    o.material.opacity = (o.isLineSegments ? 1 : 0.3) * v; o.visible = v > 0.01
  })
  if (ops.update(t)) moving = true
  const key = tagged.map((o) => (o.visible ? o.position.y.toFixed(2) + o.position.x.toFixed(1) : 'h')).join() + supports.map((b) => b.visible).join() + timed.map((x) => x.o.visible).join()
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
const lift = () => door0.position.y
const LABELS = [
  [S[1] + 3, S[1] + 8, () => [spec.panels[1], 50, -spec.depth], 'Solid backing in the wall', 80, -140],
  [S[2] + 8.5, S[3] - 0.2, () => [spec.panels[1], 60, -spec.depth], 'Panel line carried up the wall', 70, -110],
  [S[3] + 6.6, S[3] + 9.2, () => [PX + HOLE, 63.4, -spec.depth], 'Wall plug in the backing', 90, -150],
  [S[3] + 10.2, S[3] + 13.6, () => [PX + HOLE + 0.3, 65, -spec.depth + 0.2], 'U-bracket', 120, -140],
  [S[3] + 14.2, S[3] + 16.2, () => [PX, 64.6, -spec.depth + 1.2], 'Opening sized to the panel', -120, -150],
  [S[4] + 6.4, S[4] + 8.6, () => [pil(2).x + 1.4, 0.1, PLUG_Z], 'Floor plug', -70, -120],
  [S[4] + 9.2, S[4] + 12.4, () => [pil(2).x + pil(2).w - 1.4, 0.7, 0.24], 'Shoe clip', 80, -110],
  [S[4] + 10.6, S[4] + 14, () => [pil(2).x + 1.4, 2, -T - 0.06], 'L-bracket over the clip', -70, -150],
  [S[5] + 4, S[5] + 8.5, () => [spec.panels[1], spec.panel.y0 * 0.5, -spec.panel.front - 6], 'Block holds the height', 90, -120],
  [S[6] + 6.8, S[6] + 8.6, () => [P2 - 3, spec.pil.y0 + DROP + SHOE_UP + 2, spec.shoeOver], 'Shoe held up for now', 70, -110],
  [S[6] + 9.6, S[6] + 11.2, () => [P2, spec.pil.y0 + DROP - 0.5, -T / 2], 'Leveling bolt in the foot', 80, -90],
  [S[6] + 13.2, S[6] + 15.4, () => [PX - HOLE, 64.6 + DROP, -T - 0.12], 'Pilot hole: near face only', -80, -150, 1],
  [S[6] + 16.2, S[6] + 18.2, () => [PX + HOLE, 63.4 + DROP, -T - 0.12], 'Drill gently: the face can dent', -80, -150, 1],
  [S[6] + 18.2, S[6] + 19.8, () => [PX + HOLE, 63.4 + DROP, -T - 0.12], 'Two screws, on the diagonal', 90, -130],
  [S[7] + 1, S[7] + 4.3, () => [pil(3).x + pil(3).w / 2, spec.pil.y1, 0], 'Tops level with each other', 60, 110],
  [S[7] + 4.8, S[7] + 7.8, () => [pil(2).x + pil(2).w, 44, 0], 'Plumb both ways', 80, -100],
  [S[7] + 8.4, S[7] + 11.3, () => [(pil(1).x + pil(1).w + pil(2).x) / 2, 76, 0], 'Door opening to the drawings', 40, -100],
  [S[7] + 16.6, S[7] + 18.8, () => [PX - EAR, 64, -T - 1.1], 'Pilot hole through one face', -60, -140, 1],
  [S[7] + 19.2, S[7] + 21, () => [PX - EAR - 0.1, 64, -T - 1.1], 'Sheet-metal screw', -60, -140],
  [S[7] + 22.6, S[7] + 24.6, () => [PX + EAR + 0.1, 64, -T - 1.1], 'Same on the other face', 60, -140],
  [S[7] + 25.8, S[7] + 28.2, () => [pil(2).x + 1.4, BOLT_Y, -T - 0.2], 'Screwed to the L-bracket', -60, -110],
  [S[8] + 5.6, S[8] + 9.6, () => [P2, spec.pil.y1, 0.1], 'Headrail bracket', 70, -110],
  [S[8] + 16.8, S[8] + 19.6, () => [P2 + 0.6, spec.rail - 0.375, (1.75 - T) / 2], 'Through the rail into each pilaster', 60, -110],
  [S[8] + 25.4, S[9] - 0.3, () => [RUN - 0.3, spec.rail, 1.5], 'and to the wall', -300, -110],
  [S[9] + 2.2, S[9] + 4.6, () => [pil(2).x + pil(2).w - 1.4, 0.4, 0.3], 'Clip under the shoe', 80, -90],
  [S[9] + 5, S[10] - 0.4, () => [pil(2).x + 3, 3, spec.shoeOver], 'Shoe snaps onto its clips', 70, -120, 1],
  [S[10] + 6.4, S[10] + 8.6, () => [pil(0).x + pil(0).w - 0.8, spec.door.y0 - 1.6, 0.2], 'Hinge bracket, bolted through', 80, -110],
  [S[10] + 9.6, S[10] + 11.2, () => [pil(0).x + pil(0).w - 0.8, spec.door.y0 - 1.6, -T - 0.3], 'Barrel nuts on the far face', 80, -120],
  [S[10] + 12.8, S[10] + 15.2, () => [AX + 0.1, spec.door.y0 + lift() - 0.05, AZ], 'Hinge half built into the door', 90, -150, 1],
  [S[10] + 15.4, S[10] + 16.8, () => [AX, spec.door.y0 + lift() - 0.4, AZ], 'Cam', 80, 60],
  [S[10] + 17.6, S[10] + 18.2, () => [AX, spec.door.y0 - 0.25, AZ], 'Door on the pin', 80, 60],
  [S[10] + 20.4, S[10] + 22, () => [AX, spec.door.y1 + 0.75, AZ], 'Top pin', 80, -100],
  [S[10] + 23.4, S[10] + 24.9, () => [d0x() + spec.doors[0].w - 3.2, spec.latch.y, -T / 2 - PT / 2], 'Hole punched at the factory', -60, -120, 1],
  [S[10] + 25.2, S[10] + 26.6, () => [d0x() + spec.doors[0].w - 2.5, spec.latch.y, -1.4], 'Latch, pushed through', -60, -120],
  [S[10] + 27, S[10] + 28.6, () => [spec.pilasters[1].x + 0.55, spec.latch.y, -T - 0.5], 'Keeper, bolted through', 70, -120],
  [S[10] + 30, S[10] + 31.6, () => [d0x() + spec.doors[0].w / 2, 64.6, -1.4], 'Coat hook: screws through one face', 70, -100],
  [S[10] + 33.1, S[10] + 34.8, () => [d0x() + spec.doors[0].w - spec.pull.fromEdge + spec.pull.w / 2, spec.pull.top - 1, 1.4], 'Pull, bolted through', 70, -100],
  [S[10] + 35.6, S[10] + 39, () => [AX, spec.door.y0 + 0.5, 0.3], 'The cam sets the resting position', 70, -80],
  [S[10] + 40.4, S[11] - 0.3, () => [pil(2).x - 0.15, 46, 0.3], 'Even gaps', 70, -110],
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
function label(slot, [a, b, at, text, dx, dy, steel], t) {
  const el = document.getElementById('l' + slot)
  const r = win(t, a, b), col = steel ? STEEL_LBL : '#fe7802'
  const [x, y] = project(at())
  el.innerHTML = steel ? `<span class="only">ONLY WITH STEEL</span>${text}` : text; el.className = steel ? 'lbl steel' : 'lbl'; el.style.opacity = r
  const w = el.offsetWidth, h = el.offsetHeight, bx = x + dx, by = y + dy
  const left = Math.max(30, Math.min(P.width - w - 30, bx - (dx < 0 ? w : 0)))
  el.style.left = left + 'px'; el.style.top = by - h / 2 + 'px'
  const ex = Math.max(left, Math.min(left + w, x)), ey = by + (y > by ? h / 2 : -h / 2)
  return `<g opacity="${r}"><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${18 * r}" fill="none" stroke="${col}" stroke-width="5"/></g>`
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
    // the cut-open samples rock gently instead of turning round, so their honeycomb stays in view
    if (kc.opt.close) for (const p of kc.placed) {
      if (/honeycomb/.test(p.name)) p.inner.rotation.set(0.2, -0.75 + 0.12 * Math.sin((t - kc.t0) * 0.8), 0)
      if (/range of colours/.test(p.name)) p.inner.rotation.set(0.15, -0.3 + 0.1 * Math.sin((t - kc.t0) * 0.8), 0)
      if (/metal finish/.test(p.name)) p.inner.rotation.y = 0.6 + (t - kc.t0) * 0.5
      if (/near face/.test(p.name)) p.inner.rotation.set(0.55, -0.25 + 0.12 * Math.sin((t - kc.t0) * 0.8), 0) // tipped to show the cut top
    }
    renderPass.scene = kits.scene; renderPass.camera = kits.camera; ao.enabled = false
    composer.render()
    renderPass.scene = scene; renderPass.camera = camera; ao.enabled = true
  } else { aim(t); pose(t); composer.render() }
  // kit card overlay: title and part names; straight cuts in and out
  if (kc) {
    kitEl.style.opacity = 1
    kitEl.querySelector('h2').textContent = kc.title
    kitEl.querySelector('.names').innerHTML = kits.labels(kc, P.width, P.height).map((l, i) =>
      `<b style="left:${l.x}px;top:${l.y + (kc.opt.dy ?? 0)}px;opacity:${easeOut((t - kc.t0 - 0.4 - i * 0.12) / 0.5)}">${l.name}</b>`).join('')
  } else kitEl.style.opacity = 0
  const fd = Math.max(...kits.cards.map((c) => Math.max(1 - Math.abs(t - c.t0 + 0.05) / 0.35, 1 - Math.abs(t - c.t1 - 0.05) / 0.35, 0)))
  flash.style.opacity = 0 * fd // the white dip at cuts is off: it read as a blink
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
  $('#mat').style.opacity = inStep ? 1 : 0 // the material tag: every step, not the hook or the end card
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
