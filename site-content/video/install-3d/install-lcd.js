// Installation video, plastic laminate partitions in an in-corner layout, overhead braced (about 4:30): the detailed
// overhead braced build redone for laminate and for a corner. What changes:
//   laminate  (research/install-guides/laminate-check.md) a particleboard core with plastic laminate faces and edges,
//             every part one thickness, so wall and pilaster U-brackets match; brackets screwed into blind pilot holes
//             that stop short of the far face; a concealed pivot hinge (parts pushed into notches at the top and bottom
//             of the door, pilaster brackets bolted through, door set on its pin, top pin dropped in); latch, keeper and
//             pull bolted through; a wrap-around shoe closed with one screw after the doors; keep it dry.
//   corner    (research/install-guides/in-corner-check.md) a side wall on the left only. The wall pilaster is fixed to the
//             side wall with angle brackets and goes up first; the door openings are set from it out to the open end. At
//             the open end an end panel runs from the back wall to the end pilaster, on angle brackets on its stall side so
//             none show outside; the headrail slides on from the open end, is fixed to a bracket on the side wall, gets a
//             return rail over the end panel back to the back wall, and an end cap.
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
// laminate: panels, pilasters and doors all one thickness (no figures on screen)
const PT = 1, T = 1
const RUN = 168.5, MID = RUN / 2
const EP = 166.75 // the end panel's line: inside the end pilaster's outer edge, from the layout sheet

// ---------- timeline ----------
// [start, title, caption lines [t, text] relative to the step]
const STEPS = [
  [6, 'Check the room and the parts', [[0.3, 'First, check the room against the approved drawings.'], [4.2, 'Brackets need solid backing in the back wall and the side wall.'], [9, 'Laminate is a particleboard core with plastic laminate faces and edges.'], [13.4, 'Water can damage the core, so keep every part dry.'], [17.4, 'Store them flat, indoors, and let them settle in the room first.']]],
  [29, 'Lay out the stalls', [[0.3, 'Mark the pilaster line out from the side wall,'], [4, 'each panel line back to the wall, including the end panel,'], [8.4, 'and carry the lines up the back wall and the side wall.']]],
  [42, 'Fix the wall brackets', [[0.3, 'Wall bracket kit: U-brackets, angle brackets, screws and wall plugs.'], [5.2, 'Drill into the backing and push in a wall plug.'], [9.5, 'Screw a U-bracket to the back wall on each panel line.'], [13.9, 'Its opening fits the panel: every part is the same thickness.'], [18.3, 'Repeat at each bracket height, out to the end panel.'], [22.4, 'On the side wall, angle brackets hold the wall pilaster.']]],
  [70, 'Set the floor fixings', [[0.3, 'Floor fixings: shoe clips, L-brackets, screws and floor plugs.'], [4.6, 'Drill and plug the floor on the pilaster line.'], [8.4, 'A shoe clip goes down, then the L-bracket.'], [11.8, 'Screw them down loosely, so the pilaster can still move.']]],
  [86, 'Set the panels in place', [[0.3, 'Rest each panel on blocks at the height on the drawings.'], [4.6, 'Each one slides into its wall brackets, unfastened for now.'], [8.6, 'The end panel goes in the same way, at the open end.']]],
  [100, 'Prepare the pilasters', [[0.3, 'Pilaster kit: U-brackets, angle brackets, screws and a leveling bolt.'], [4.4, 'Drill a pilot hole for each bracket screw.'], [7.8, 'Pilot holes stop short, so nothing breaks through the face.'], [11.8, 'Thread the leveling bolt into the foot.'], [14.8, 'The end panel\'s brackets go on the stall side, so none show outside.']]],
  [120.5, 'Stand the wall pilaster first', [[0.3, 'At the corner, the pilaster at the side wall goes up first.'], [5, 'Stand it on its L-bracket and level it with its leveling bolt.'], [9.8, 'Plumb it, with the gap to the wall shown on the drawings,'], [14.6, 'then screw it to the angle brackets and its L-bracket.']]],
  [139.5, 'Stand and fix the pilasters', [[0.3, 'Stand the other pilasters on their L-brackets, each panel between its brackets.'], [5.4, 'Level the tops, and plumb each pilaster both ways.'], [9.2, 'Set the door openings from the wall pilaster, working out to the open end.'], [14.8, 'Drill through each bracket hole into the panel, stopping short,'], [19.2, 'and drive a screw from each side.'], [22.4, 'Screw the end panel to its brackets from inside the last stall.'], [27.1, 'Tighten the L-brackets, fix each panel to its wall brackets,'], [31.1, 'then take the blocks out.']]],
  [172.5, 'Fit the headrail', [[0.3, 'Headrail kit: brackets, headrail, return rail, end cap and screws.'], [5, 'Screw a bracket onto every pilaster top.'], [8, 'Slide the headrail on from the open end,'], [11.4, 'screw it to every bracket,'], [13.6, 'and fix it to a bracket on the side wall.'], [18, 'At the open end, a return rail runs back to the wall,'], [22.6, 'and an end cap closes the end of the rail.']]],
  [199.5, 'Hang the doors', [[0.3, 'Door hardware: pivot hinges, latch, keeper, pull and coat hook.'], [5, 'Push the hinge parts into the notches at the door\'s top and bottom.'], [10.5, 'Bolt the bottom bracket through the pilaster,'], [13.5, 'set the door on its pin,'], [16, 'then fit the top bracket and drop in the pin.'], [20.2, 'Bolt the latch and keeper through: particleboard holds screws poorly.'], [24.6, 'Then the coat hook,'], [26.5, 'and the pull on the outside.'], [29.6, 'The accessible stall\'s door closes on its own.'], [33.6, 'Adjust each door until the gaps are even.']]],
  [239.5, 'Close the shoes', [[0.3, 'Wrap each shoe around the foot of its pilaster,'], [4, 'clip it over its shoe clip, and close it with one screw.']]],
  [248.5, 'Check and clean', [[0.3, 'Test every latch, including from outside.'], [3.4, 'Clean with mild soap and water, then wipe it dry.'], [7.5, 'Never hose laminate down, and keep the room ventilated.']]],
]
const END0 = 260, DURATION = 270
const S = Object.fromEntries(STEPS.map(([t], i) => [i + 1, t]))
export const CAPTIONS = [
  [0.4, 'Here is how plastic laminate partitions go together in a corner.'],
  ...STEPS.flatMap(([t0, , c]) => c.map(([t, x]) => [t0 + t, x])),
  [END0 + 0.4, 'Always follow the manufacturer\'s instructions for your order.'],
]
// kit cards: [start, end, title, items [name, make, size]]
const KITS = [
  [S[1] + 8.6, S[1] + 16.8, 'Plastic laminate', [['Finished panel', () => lamSample('closed'), 6.4], ['Particleboard core', () => lamSample('open'), 6.4], ['One thickness throughout', () => thicknessStack(), 5.6]]],
  [S[3] + 0.4, S[3] + 4.8, 'Wall bracket kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['Angle bracket', () => HW.angle(1.5, 1.5, 2.4)], ['Screws', () => HW.screw(1.1)], ['Wall plugs', () => HW.plug()]]],
  [S[4] + 0.4, S[4] + 4.2, 'Floor fixings', [['Shoe clip', () => HW.shoeClipSprung(), 3.6], ['L-bracket', () => HW.angle(1.1, 2.2, 2)], ['Screws', () => HW.screw(1.1)], ['Floor plugs', () => HW.plug()]]],
  [S[6] + 0.4, S[6] + 4.4, 'Pilaster kit', [['U-bracket', () => HW.channel(PT, 1.5, 2.4)], ['Angle bracket', () => HW.angle(0.75, 1.5, 2)], ['Screws', () => HW.screw(0.6)], ['Leveling bolt', () => HW.levelBolt(), 4.6]]],
  [S[9] + 0.4, S[9] + 4.6, 'Headrail kit', [['Headrail bracket', () => railBracket()], ['Headrail', () => railPiece()], ['Wall brackets', () => HW.angle(1.6, 1.6, 2.4)], ['End cap', () => endCap(), 3.6], ['Screws', () => HW.screw(0.8), 3.6], ['Wall plugs', () => HW.plug(), 3.6]]],
  [S[10] + 0.4, S[10] + 5.2, 'Door hardware', [['Pivot hinge', () => pivotSet(), 5], ['Latch', () => HW.slideLatch(), 4.6], ['Keeper', () => HW.keeper(), 4], ['Pull', () => HW.pull(), 4.6], ['Coat hook', () => HW.coatHook(), 4.2], ['Barrel nuts', () => HW.barrelNut(), 3.4]]],
]

// ---------- camera ----------
const P2 = 90.5 // centre of the third pilaster, the one most close-ups use
const PX = 95.75 // the panel line the bracket close-ups use
const D = 61.25
const DROP = 12 // pilasters are prepared this far up, then lowered onto the floor brackets
const CAM = [
  [0, [MID + 60, 80, 330], [MID, 40, -20], 40],
  // step 1: the corner, the backing, the material card, the parts stored flat
  [S[1], [MID + 20, 86, 300], [MID, 24, -24], 40],
  [S[1] + 3.6, [MID - 6, 72, 196], [MID - 22, 44, -34], 40],
  [S[1] + 8.4, [MID - 10, 72, 188], [MID - 22, 44, -34], 40],
  [S[1] + 16.9, [150, 60, 190], [95, 8, 76], 40],
  [S[1] + 22.6, [146, 58, 182], [95, 8, 76], 40],
  // step 2
  [S[2] + 0.5, [MID + 10, 86, 262], [MID, 0, -24], 40],
  [S[2] + 6, [MID + 6, 84, 210], [MID, 20, -40], 40],
  [S[2] + 8.6, [MID - 4, 80, 196], [MID - 30, 30, -40], 40],
  [S[2] + 12.6, [MID - 8, 78, 190], [MID - 30, 30, -40], 40],
  // step 3: one U-bracket in close-up; the back wall straight on while the rest go on; an angle bracket on the side wall
  [S[3] + 5, [PX + 11, 68.5, -D + 16], [PX, 64, -61], 40],
  [S[3] + 16.8, [PX + 9, 68, -D + 14], [PX, 64, -61], 40],
  [S[3] + 17.6, [122, 47, -D + 84], [118, 44, -D], 52],
  [S[3] + 20.6, [112, 47, -D + 84], [108, 44, -D], 52],
  [S[3] + 21.8, [15, 68, -9], [0.3, 64, -2.2], 40],
  [S[3] + 27.6, [13, 67, -8], [0.3, 64, -2.2], 40],
  // step 4: clips and L-brackets at the third pilaster, then low along the front line
  [S[4] + 4.4, [P2 + 10, 11, 15], [P2 + 1, 0.6, -1.6], 40],
  [S[4] + 11.8, [P2 + 8.5, 10, 13], [P2 + 1, 0.6, -1.6], 40],
  [S[4] + 12.6, [RUN + 14, 28, 70], [MID - 10, 1, -1], 40],
  [S[4] + 15.8, [RUN + 6, 26, 62], [MID - 16, 1, -1], 40],
  // step 5: panels drop in, then the end panel from the open end
  [S[5] + 1.5, [RUN + 20, 150, 120], [MID - 6, 20, -36], 40],
  [S[5] + 8, [RUN + 8, 146, 110], [MID - 6, 20, -36], 40],
  [S[5] + 9.6, [RUN + 52, 90, 72], [EP - 12, 30, -30], 40],
  [S[5] + 13.6, [RUN + 46, 88, 66], [EP - 12, 30, -30], 40],
  // step 6: a bracket on a raised pilaster from inside stall 2, its leveling bolt, the end pilaster's angle brackets
  [S[6] + 4.8, [PX - 15, 80, -16], [PX - 0.5, 75.5, -1.5], 40],
  [S[6] + 10.2, [PX - 12, 79, -13], [PX - 0.5, 75.5, -1.5], 40],
  [S[6] + 11, [72, 62, 10], [P2, 40, -1], 40],
  [S[6] + 11.8, [P2 + 10, 17, 17], [P2, 13.5, -0.4], 40],
  [S[6] + 14.2, [P2 + 8.5, 16.5, 15], [P2, 13.5, -0.4], 40],
  [S[6] + 15, [142, 62, 32], [EP, 60, -10], 40],
  [S[6] + 15.8, [EP - 15, 84, -18], [EP - 0.6, 74, -1.5], 40],
  [S[6] + 20, [EP - 12, 82, -15], [EP - 0.6, 74, -1.5], 40],
  // step 7: the wall pilaster from the front, its angle brackets from inside stall 1, its L-bracket
  [S[7] + 1.2, [MID + 10, 70, 270], [MID, 40, -10], 40],
  [S[7] + 5.4, [46, 62, 110], [4, 42, -6], 40],
  [S[7] + 11, [40, 60, 100], [4, 44, -6], 40],
  [S[7] + 13.4, [15, 69, -11], [0.9, 64, -1.6], 40],
  [S[7] + 17.2, [14, 68, -10], [0.9, 64, -1.6], 40],
  [S[7] + 17.9, [13, 10, -12], [2.5, 1.5, -1.6], 40],
  [S[7] + 19.2, [12, 9.5, -11], [2.5, 1.5, -1.6], 40],
  // step 8: level, plumb, openings; a screw from each side at PX; the end panel from inside the last stall; an L-bracket
  // from behind; wide
  [S[8] + 1.2, [RUN * 0.66, 52, 190], [RUN * 0.6, 50, -4], 40],
  [S[8] + 5.4, [RUN * 0.6, 52, 184], [RUN * 0.55, 76, -4], 40],
  [S[8] + 9.2, [MID + 6, 58, 214], [MID, 50, -4], 40],
  [S[8] + 13.4, [MID + 2, 58, 208], [MID, 50, -4], 40],
  [S[8] + 14.4, [PX - 17, 69, -17], [PX - 0.4, 64, -1.85], 40],
  [S[8] + 17.6, [PX - 14, 68, -15], [PX - 0.4, 64, -1.85], 40],
  [S[8] + 18.2, [PX, 80, -12], [PX, 64, -1.85], 40],
  [S[8] + 18.8, [PX + 10, 67, -12], [PX + 0.4, 64, -1.85], 40],
  [S[8] + 21.4, [PX + 9, 66.5, -11], [PX + 0.4, 64, -1.85], 40],
  [S[8] + 21.9, [124, 86, -12], [EP, 64, -4], 40],
  [S[8] + 22.5, [EP - 14, 70, -14], [EP - 0.6, 64, -1.9], 40],
  [S[8] + 26.3, [EP - 12, 69, -12], [EP - 0.6, 64, -1.9], 40],
  [S[8] + 26.7, [132, 86, -10], [110, 10, -4], 40],
  [S[8] + 27.3, [105, 8, -5.5], [95.1, 1.5, -1.6], 40],
  [S[8] + 29.6, [104, 7.5, -5], [95.1, 1.5, -1.6], 40],
  [S[8] + 30.6, [MID + 30, 92, 100], [MID - 6, 34, -40], 44],
  [S[8] + 33, [MID + 22, 88, 96], [MID - 10, 34, -40], 44],
  // step 9: a bracket on a pilaster top, the rail slid on from the open end, its screw, the side wall bracket, the return
  // rail at both ends, the end cap
  [S[9] + 1, [MID + 40, 90, 230], [MID + 10, 76, -6], 40],
  [S[9] + 4.6, [P2 + 14, 90, 22], [P2, 81, -0.6], 40],
  [S[9] + 7.8, [P2 + 11, 89, 19], [P2, 81, -0.6], 40],
  [S[9] + 8.6, [RUN + 70, 92, 210], [MID + 30, 78, -10], 40],
  [S[9] + 10.8, [RUN + 60, 92, 200], [MID + 20, 78, -10], 40],
  [S[9] + 11.4, [P2 + 14, 88, 22], [P2, 80.6, -0.6], 40],
  [S[9] + 13.2, [P2 + 11, 88, 19], [P2, 80.6, -0.6], 40],
  [S[9] + 13.8, [16, 88, 26], [1, 81, 0.6], 40],
  [S[9] + 17.6, [14, 87, 23], [1, 81, 0.6], 40],
  [S[9] + 18.8, [EP + 10, 90, 12], [EP - 1, 81.5, -2], 40],
  [S[9] + 20.6, [EP + 9, 89, 10], [EP - 1, 81.5, -2], 40],
  [S[9] + 21.3, [EP + 12, 90, -46], [EP - 1, 81.5, -60], 40],
  [S[9] + 22.6, [EP + 11, 89, -48], [EP - 1, 81.5, -60], 40],
  [S[9] + 23.4, [RUN + 12, 86, 14], [RUN, 81.6, -0.5], 40],
  [S[9] + 26.6, [RUN + 10, 85, 12], [RUN, 81.6, -0.5], 40],
  // step 10: the notches and the hinge parts, the bottom bracket (front, nuts behind), the door on the pin, the top
  // bracket and pin; latch and keeper from inside; coat hook; the pull; the swing; wide
  [S[10] + 5, [16, 26, 22], [4.6, 20.4, -0.5], 40],
  [S[10] + 7.2, [15, 25.5, 20], [4.6, 20.4, -0.5], 40],
  [S[10] + 8, [16, 84, 22], [4.6, 77.6, -0.5], 40],
  [S[10] + 9.8, [15, 83.5, 20], [4.6, 77.6, -0.5], 40],
  [S[10] + 10.4, [15, 17, 22], [4, 11.4, -0.3], 40],
  [S[10] + 12, [14, 16.5, 20], [4, 11.4, -0.3], 40],
  [S[10] + 12.5, [18, 17, -17], [2.4, 11.5, -T], 40],
  [S[10] + 13.3, [17, 16.5, -16], [2.4, 11.5, -T], 40],
  [S[10] + 14, [14, 7, 17], [4.8, 13, -0.6], 40],
  [S[10] + 15.8, [13, 7.5, 16], [4.8, 12.6, -0.6], 40],
  [S[10] + 16.4, [15, 77, 20], [4.6, 70.8, -0.6], 40],
  [S[10] + 19.6, [14, 76, 19], [4.6, 70.6, -0.6], 40],
  [S[10] + 20.2, [24, 93, 6], [32, 52, -12], 40],
  [S[10] + 20.9, [30, 47, -13], [37, 41.5, -1.2], 40],
  [S[10] + 22.4, [31, 47, -12], [37.5, 41.5, -1.2], 40],
  [S[10] + 22.9, [33, 46, -12], [39.5, 41, -1.3], 40],
  [S[10] + 24.4, [33.5, 45.5, -11.5], [39.5, 41, -1.3], 40],
  [S[10] + 25, [29, 61, -16], [21.5, 63, -1.2], 40],
  [S[10] + 26.4, [28, 61, -15], [21.5, 63, -1.2], 40],
  [S[10] + 26.9, [30, 93, 4], [32, 56, -6], 40],
  [S[10] + 27.5, [44, 50, 32], [31, 41, 0], 40],
  [S[10] + 29.2, [45, 51, 35], [31, 41, 0], 40],
  [S[10] + 29.8, [46, 62, 96], [16, 46, 6], 40],
  [S[10] + 33, [44, 62, 92], [16, 46, 6], 40],
  [S[10] + 34, [RUN * 0.34, 58, 150], [RUN * 0.22, 44, -2], 40],
  [S[10] + 39.6, [RUN * 0.4, 58, 160], [RUN * 0.26, 44, -2], 40],
  // step 11: one shoe wrapped and screwed, then the rest
  [S[11] + 1.2, [P2 + 22, 14, 28], [P2 + 3, 2, -0.5], 40],
  [S[11] + 5.4, [P2 + 20, 13.5, 26], [P2 + 3, 2, -0.5], 40],
  [S[11] + 6.2, [RUN * 0.7, 44, 170], [RUN * 0.6, 16, -4], 40],
  [S[11] + 8.8, [RUN * 0.66, 44, 164], [RUN * 0.56, 16, -4], 40],
  // step 12: the latch from outside, then the whole corner
  [S[12] + 0.5, [62, 50, 76], [32, 40, 0], 40],
  [S[12] + 3, [60, 50, 72], [32, 40, 0], 40],
  [S[12] + 4, [RUN + 100, 70, 250], [MID + 24, 44, -22], 40],
  [END0, [RUN + 80, 66, 236], [MID + 20, 46, -22], 40],
  [DURATION, [RUN + 60, 64, 226], [MID + 14, 46, -22], 40],
]

// pilasters stand in this order: the wall pilaster first (step 7), the rest in step 8
const PIL_IN = [S[7] + 2, S[8] + 0.5, S[8] + 0.95, S[8] + 1.4, S[8] + 1.85]
// when each other scene part goes in: [start, stagger per idx]; how long it glows as "this step"
const IN = { panel: [S[5] + 2.5, 0.5], rail: [S[9] + 8.2, 0], grab: [S[11] + 6.4, 0] }
const DOOR0_IN = S[10] + 4.8, LOWER0 = S[10] + 14.2, DOORS_IN = S[10] + 33.4 // the accessible door; the others
const LIFT0 = 8 // the accessible door is held this far up while its hinge parts go in
const GLOW = { panel: [S[5] + 2.5, S[5] + 8], rail: [S[9] + 8.2, S[9] + 11.2], door: [DOORS_IN, DOORS_IN + 3] }
const SWING = [S[10] + 29.8, S[10] + 32.4]
const SHOE0 = S[11] + 1.6, SHOE_ALL = S[11] + 5.8 // the third pilaster's shoe in close-up, then the rest
const shoeAt = (i) => (i === 2 ? SHOE0 : SHOE_ALL + [0, 0.3, 0, 0.6, 0.9][i])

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

// ---------- plastic laminate ----------
let seed = 11
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
// a light oak woodgrain laminate (an example finish): long grain lines down the part
let grainTex
function woodgrain() {
  return grainTex ??= canvasTex(512, 1024, (g, w, h) => {
    g.fillStyle = '#d2b48a'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 260; i++) {
      const x = rnd() * w, a = 0.05 + rnd() * 0.12, dark = rnd() > 0.35
      g.strokeStyle = dark ? `rgba(120,80,45,${a})` : `rgba(245,222,185,${a})`
      g.lineWidth = 0.6 + rnd() * 2.4
      g.beginPath(); g.moveTo(x, 0)
      for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y / (90 + rnd() * 60) + i) * (2 + rnd() * 5), y)
      g.stroke()
    }
  })
}
// particleboard seen at a cut: pale wood chips pressed together
let chipTex
function particleboard() {
  return chipTex ??= canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#8c6436'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 2200; i++) {
      const v = rnd()
      g.fillStyle = v > 0.6 ? `rgba(232,210,165,${0.5 + rnd() * 0.4})` : v > 0.25 ? `rgba(160,124,78,${0.4 + rnd() * 0.4})` : `rgba(110,80,45,${0.35 + rnd() * 0.3})`
      g.save(); g.translate(rnd() * w, rnd() * h); g.rotate(rnd() * 3.14)
      g.fillRect(-2 - rnd() * 6, -1 - rnd() * 2, 4 + rnd() * 12, 2 + rnd() * 4); g.restore()
    }
  })
}
const lamMat = () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: woodgrain(), roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.38, envMapIntensity: 0.9 })
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m }
const B = (a, b, c) => new THREE.BoxGeometry(a, b, c)
// a sample for the material card, 5" x 7" x 1". 'closed': finished, faces and banded edges in the laminate, no core
// showing; 'open': the top cut off (the core shows) and the front face sheet lifted away from the core
function lamSample(kind, W = 5, H = 7, t = 1) {
  const g = new THREE.Group(), f = 0.06, e = 0.05, lam = lamMat(), core = new THREE.MeshStandardMaterial({ map: particleboard(), roughness: 0.95 })
  g.add(mesh(B(W - 2 * e, H - (kind === 'closed' ? 2 * e : e), t - 2 * f), core, 0, kind === 'closed' ? 0 : -e / 2))
  g.add(mesh(B(W, H, f), lam, 0, 0, -t / 2 + f / 2))
  for (const x of [-1, 1]) g.add(mesh(B(e, H, t - 2 * f), lam, x * (W / 2 - e / 2), 0, 0))
  g.add(mesh(B(W - 2 * e, e, t - 2 * f), lam, 0, -H / 2 + e / 2, 0))
  if (kind === 'closed') { g.add(mesh(B(W - 2 * e, e, t - 2 * f), lam, 0, H / 2 - e / 2, 0)); g.add(mesh(B(W, H, f), lam, 0, 0, t / 2 - f / 2)) }
  // 'open': no front face sheet, so the core shows on the face and at the top
  return g
}
// a panel, a pilaster and a door piece stacked flat: the same thickness
function thicknessStack() {
  const g = new THREE.Group()
  ;[[0, 3.4], [1.25, 2.6], [2.5, 3]].forEach(([y, w], i) => { const s = lamSample('closed', w, 3.2, 1); s.rotation.x = -Math.PI / 2; s.rotation.z = i * 0.25; s.position.y = y; g.add(s) })
  return g
}
// the accessible door, with the notches at its hinge corners that the pivot hinge parts fit into
const NOTCH = { w: 1.5, h: 0.6 }
function notchedDoor(w, h, t) {
  const s = new THREE.Shape(), x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2, { w: nw, h: nh } = NOTCH
  s.moveTo(x0 + nw, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0 + nw, y1); s.lineTo(x0 + nw, y1 - nh); s.lineTo(x0, y1 - nh)
  s.lineTo(x0, y0 + nh); s.lineTo(x0 + nw, y0 + nh); s.closePath()
  const geo = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false })
  geo.translate(0, 0, -t / 2)
  const p = geo.attributes.position, uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / w, (p.getY(i) - y0) / h)
  geo.computeVertexNormals()
  return geo
}

// ---------- extra models ----------
function railBracket() { return HW.saddle({ gap: T, w: 2, drop: 1.25, t: 0.12, axis: 'x' }) }
// a short length of headrail (the scene's profile, simplified) for the kit card; the return rail (along z) the same
function railShape() {
  const w = 1.75, s = new THREE.Shape()
  s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, 1.65); s.lineTo(0.22, 1.9); s.lineTo(0.18, 2); s.lineTo(0, 2); s.closePath()
  return s
}
const aluMat = () => new THREE.MeshPhysicalMaterial({ color: '#cfd2d4', metalness: 0.9, roughness: 0.4 })
function railPiece(len = 9) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(railShape(), { depth: len, bevelEnabled: false }), aluMat()); m.castShadow = true; return new THREE.Group().add(m) }
// end cap: thin along its own +y (the way it pushes on), 1.95 across, 2.2 tall
function endCap() { const m = mesh(new RoundedBoxGeometry(1.95, 0.15, 2.2, 2, 0.04), HW.MAT.zinc); return new THREE.Group().add(m) }
// the door's hinge part: a metal block that fills the notch, with the pin's hole on its +y face
function hingeInsert() {
  const g = new THREE.Group(), m = mesh(B(1.4, NOTCH.h, 0.8), HW.MAT.zinc, 0, -NOTCH.h / 2, 0)
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), HW.MAT.hole); hole.rotation.x = -Math.PI / 2; hole.position.set(-0.1, 0.004, 0)
  g.add(m, hole); return g
}
function pivotSet() {
  const g = new THREE.Group(), b = HW.gravityBracket(1, [0.9, -0.5], T), c = HW.hingeCam(0.45), p = HW.hingePin(1.2), ins = hingeInsert()
  c.position.set(1.4, 0.9, 0); p.position.set(2.8, 1.8, 0); ins.position.set(-1.4, 1.6, 0); g.add(b, c, p, ins); return g
}
// an angle bracket mirrored so its outward leg points along world `side` once placed with normal n
function sidedAngle(a, b, h, n, side) {
  const g = new THREE.Group(), inner = HW.angle(a, b, h); g.add(inner)
  HW.orient(g, n); const xw = V(1, 0, 0).applyQuaternion(g.quaternion)
  if (xw.dot(side) < 0) inner.scale.x = -1
  return g
}

// ---------- 3D ----------
let renderer, composer, renderPass, ao, camera, scene, spec, P = {}, door0, ops, kits, stack
const tagged = [], marks = [], wallMarks = [], supports = [], backing = [], pg = [], timed = [], shoes = []
const CANVAS = document.getElementById('gl')
let AX, AZ // the accessible door's hinge line
function cornerSpec(s0) {
  // the shared row, all one thickness, with an end panel at the free end (inside the end pilaster's outer edge)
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
  const d0 = spec.doors[0], pl = spec.pull
  AX = d0.x + spec.door.gap + 0.6; AZ = -T / 2
  scene.traverse((o) => {
    if (!o.isMesh || !o.userData.part) return
    const b = new THREE.Box3().setFromObject(o), c = new THREE.Vector3(); b.getCenter(c)
    const sz = new THREE.Vector3(); b.getSize(sz)
    const part = o.userData.part
    // the scene's flat panel brackets and the headrail's end plates are replaced by the hardware below; so are the
    // shoes (wrapped on in step 11)
    if (part === 'panel' && sz.x < 0.3) o.userData.part = 'hidden'
    if (part === 'rail' && sz.x < 0.3) o.userData.part = 'hidden'
    if (part === 'shoe') o.userData.part = 'hidden'
    if (part === 'door') {
      const d = spec.doors[o.userData.idx]
      if (o.userData.idx === 0) {
        // the accessible door's surface hinges and pull go; the pivot hinge and a bolted pull go on one at a time
        if (c.x < d0.x + 6 && sz.y > 3 && sz.y < 5) o.userData.part = 'hidden'
        if (c.x > d0.x + d0.w - pl.fromEdge - 1 && c.x < d0.x + d0.w - pl.fromEdge + pl.w + 1 && c.y > pl.top - pl.h - 1 && c.z > 0.2) o.userData.part = 'hidden'
        if (sz.y > 50) o.geometry = notchedDoor(sz.x, sz.y, sz.z)
      } else if (sz.y > 3 && sz.y < 5 && c.x < d.x + 3) o.userData.part = 'hidden' // inswing doors' surface hinges
    }
    // laminate: the same woodgrain face on every face and edge, eased edges
    if (['panel', 'pilaster', 'door'].includes(o.userData.part) && o.material.color?.getHexString() === 'e6dcb6') {
      if (!(o.userData.part === 'door' && o.userData.idx === 0 && sz.y > 50)) o.geometry = new RoundedBoxGeometry(sz.x, sz.y, sz.z, 2, 0.06)
      o.material = lamMat()
    } else o.material = o.material.clone()
    for (const m of mats(o)) m.transparent = true
    o.userData.p0 = o.position.clone(); tagged.push(o)
  })
  hingeDoor()
  addMarks(); addSupports(); addBacking(); addStack(); addShoes()
  // each pilaster's own frame: what is fixed to it before it stands (leveling bolt, brackets) drops with it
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
// the accessible door turns on its pivot line, inside the door's thickness near its hinge edge
function hingeDoor() {
  door0 = new THREE.Group(); door0.position.set(AX, 0, AZ); scene.add(door0)
  for (const o of tagged.filter((o) => o.userData.part === 'door' && o.userData.idx === 0)) {
    scene.remove(o); door0.add(o); o.position.sub(door0.position); o.userData.p0 = o.position.clone()
  }
}
// orange chalk lines: the pilaster line out from the side wall, each panel line (the end panel's too) to the back wall,
// each pilaster's footprint; panel lines up the back wall and the pilaster line up the side wall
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
  up(0, 1, 9.2)
}
function addSupports() {
  const { y0, front, backGap } = spec.panel
  for (const px of spec.panels) for (const z of [-front - 6, -spec.depth + backGap + 6]) {
    const b = HW.block(3.5, y0); b.position.set(px, 0, z); b.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true } })
    scene.add(b); supports.push(b)
  }
}
const railTop = () => spec.rail + 2 / spec.frame.S
function addBacking() {
  const fill = new THREE.MeshBasicMaterial({ color: '#fe7802', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide })
  const line = new THREE.LineBasicMaterial({ color: '#fe7802', transparent: true })
  const rect = (w, h, pos, rotY, group) => {
    const g = new THREE.PlaneGeometry(w, h), m = new THREE.Mesh(g, fill.clone()), l = new THREE.LineSegments(new THREE.EdgesGeometry(g), line.clone())
    for (const o of [m, l]) { o.position.set(...pos); o.rotation.y = rotY; o.renderOrder = 5; o.userData.group = group; scene.add(o); backing.push(o) }
  }
  for (const px of spec.panels) rect(10, 62, [px, 41, -spec.depth + 0.08], 0, 'wall')
  rect(8, 62, [0.08, 41, -T - 1], Math.PI / 2, 'wall')
  rect(6, 10, [0.08, railTop() - 1, 0.5], Math.PI / 2, 'rail')
  rect(8, 10, [EP - 2, railTop() - 1, -spec.depth + 0.08], 0, 'rail')
}
// step 1: the parts stored flat on blocks, out in the room
function addStack() {
  stack = new THREE.Group()
  for (const x of [-26, 0, 26]) { const b = HW.block(3.5, 3); b.position.set(x, 0, 0); stack.add(b) }
  ;[[64, 26], [64, 26], [58, 30], [34, 24]].forEach(([w, d], i) => stack.add(mesh(new RoundedBoxGeometry(w, 1, d, 2, 0.06), lamMat(), (i % 2) * 1.5, 3.5 + i * 1.04, (i % 3) * 0.8)))
  stack.position.set(95, 0, 76); stack.rotation.y = 0.12
  stack.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true } })
  scene.add(stack)
}
// the wrap-around shoes: two halves per pilaster that close round its foot (front half from the front, back from behind)
function addShoes() {
  const o = spec.shoeOver, h = spec.shoe
  spec.pilasters.forEach((p, i) => {
    const x0 = Math.max(0, p.x - o), x1 = Math.min(spec.run, p.x + p.w + o)
    const halves = [[-T / 2, o, 1], [-T - o, -T / 2, -1]].map(([z0, z1, s]) => {
      const m = mesh(new RoundedBoxGeometry(x1 - x0, h, z1 - z0, 2, 0.05), HW.MAT.stainless.clone(), (x0 + x1) / 2, h / 2, (z0 + z1) / 2)
      m.material.transparent = true; m.userData = { s, p0: m.position.clone() }; scene.add(m); return m
    })
    shoes.push({ i, halves })
  })
}

// pulsing rings that mark parts going on in a medium shot (drawn in the overlay): [time, [x, y, z]]
const PINGS = []

// where things sit
const BR_Y = [18, 64]
const EAR = PT / 2 + 0.12 // outer face of a U-bracket's ear, from the panel centre
const HOLE = PT / 2 + 0.12 + 0.42 // screw holes in a U-bracket's base, either side of the opening
// floor L-brackets: two on a wide pilaster; one on a narrow one, on the side away from the wall
const floorAt = (p, i) => (p.w > 6 ? [p.x + 1.4, p.x + p.w - 1.4] : [i === 0 ? p.x + p.w - 1.2 : p.x + p.w / 2])
const boltsAt = (p) => (p.w > 16 ? [p.x + 2, p.x + p.w - 2] : [p.x + p.w / 2])
const pilOf = (px) => spec.pilasters.findIndex((p) => px > p.x && px < p.x + p.w)
const LEG_A = 1.1, PLUG_Z = -T - 0.7, BOLT_Y = 1.7, LY = 0.05
const EPF = EP - PT / 2 // the end panel's stall-side face, where its angle brackets sit

// every fastening, in time order
function buildOps() {
  const wallZ = -D + 0.06 // the tiles sit 0.05 in front of the wall line
  // --- step 3: U-brackets on the back wall (close-up at PX), angle brackets on the stall side of the end panel line,
  // angle brackets on the side wall for the wall pilaster ---
  const wallBracket = (px, y, t, detailed) => {
    if (px === EP) {
      // the end panel: an angle bracket on its stall side, the leg on the wall pointing into the stall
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
  wallBracket(PX, 64, S[3] + 5.2, true)
  const [L1, , L3] = spec.panels
  ;[[PX, 18], [L3, 64], [L3, 18], [EP, 64], [EP, 18], [L1, 64], [L1, 18]].forEach(([px, y], k) => {
    const t = S[3] + 17.8 + k * 0.42
    wallBracket(px, y, t, false)
    PINGS.push([t + 0.45, [px === EP ? EPF - 0.6 : px, y, wallZ + 1]])
  })
  // angle brackets on the side wall: the leg on the wall behind the wall pilaster, the ear along its back face
  const sideBracket = (y, t, detailed) => {
    const x = 0.06, zEar = -T, zPlug = zEar - 0.85
    const holes = [y + 0.6, y - 0.6].map((hy) => V(x, hy, zPlug))
    if (detailed) {
      holes.forEach((h, i) => HW.drillPlug(ops, h, RIGHT, t + i * 1.5, { down: DOWN }))
      ops.add(sidedAngle(1.5, 1.5, 2.4, RIGHT, BACK), V(x, y, zEar), RIGHT, t + 3.2, { dist: 4, dur: 0.6 })
      holes.forEach((h, i) => HW.driveScrew(ops, h.clone().addScaledVector(RIGHT, 0.12), RIGHT, t + 3.9 + i * 1.2))
    } else {
      ops.add(sidedAngle(1.5, 1.5, 2.4, RIGHT, BACK), V(x, y, zEar), RIGHT, t, { dist: 5, dur: 0.5 })
      holes.forEach((h) => ops.add(HW.screw(1), h.clone().addScaledVector(RIGHT, 0.12), RIGHT, t + 0.3, { dist: 1.2, dur: 0.4, spin: 2 }))
    }
  }
  sideBracket(64, S[3] + 21.9, true)
  sideBracket(18, S[3] + 27.4, false)
  // --- step 4: a shoe clip then an L-bracket on each floor plug, screwed loosely. Close-up at the third pilaster ---
  const t4 = S[4] + 4.6
  spec.pilasters.forEach((p, i) => floorAt(p, i).forEach((x, j) => {
    const L = () => HW.angle(LEG_A, 2.2, 2), pos = V(x, LY, -T), hole = V(x, 0, PLUG_Z), clip = V(x, 0, -T - 0.6)
    if (i === 2) {
      HW.drillPlug(ops, hole, UP, t4 + j * 1.6, { down: V(0, 0, 1) })
      ops.add(HW.shoeClipSprung(3, 0.9), clip, UP, t4 + 3.4 + j * 0.3, { dist: 3, dur: 0.6, down: RIGHT })
      ops.add(L(), pos, UP, t4 + 4 + j * 0.3, { dist: 3, dur: 0.6, down: RIGHT })
      HW.driveScrew(ops, V(x, 0.17, PLUG_Z), UP, t4 + 5 + j * 1.3, { down: V(0, 0, 1) })
    } else {
      // the rest go on from the open end towards the wall, each marked by a ring, in a low shot along the front line
      const t = S[4] + { 4: 12.4, 3: 13, 1: 13.6, 0: 14.2 }[i] + j * 0.3
      ops.add(HW.shoeClipSprung(3, 0.9), clip, UP, t, { dist: 3, dur: 0.4, down: RIGHT })
      ops.add(L(), pos, UP, t + 0.3, { dist: 3, dur: 0.5, down: RIGHT })
      if (j === 0) PINGS.push([t + 0.6, [p.x + p.w / 2, 1, -T - 0.6]])
      ops.add(HW.screw(1), V(x, 0.17, PLUG_Z), UP, t + 0.6, { dist: 1.2, dur: 0.4, spin: 2 })
    }
  }))
  // --- step 6: on each raised pilaster, U-brackets on its back (blind pilot holes first), the end pilaster's angle
  // brackets on the stall side of the end panel line, the leveling bolt in the foot ---
  const pilZ = -T
  const pilBracket = (px, y, t, detailed) => {
    const i = pilOf(px), par = pg[i]
    if (px === EP) {
      ops.add(sidedAngle(0.75, 1.5, 2, BACK, LEFT), V(EPF, y, pilZ), BACK, t, { dist: 4, dur: 0.5, parent: par })
      ;[y + 0.5, y - 0.5].forEach((hy) => ops.add(HW.screw(0.5), V(EPF - 0.45, hy, pilZ - 0.12), BACK, t + 0.3, { dist: 1, dur: 0.4, spin: 2, parent: par }))
      return
    }
    const holes = [[px - HOLE, y + 0.6], [px + HOLE, y - 0.6]]
    ops.add(HW.channel(PT, 1.5, 2.4), V(px, y, pilZ), BACK, t, { dist: detailed ? 3 : 4, dur: 0.5, parent: par })
    holes.forEach(([hx, hy], j) => {
      const at = V(hx, hy, pilZ - 0.12)
      if (detailed) {
        // a short pilot hole that stops short of the far face, then the screw
        ops.add(HW.drill(), at, BACK, t + 0.8 + j * 2.3, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.15, parent: par })
        HW.driveScrew(ops, at, BACK, t + 1.9 + j * 2.3, { len: 0.5, parent: par })
      } else ops.add(HW.screw(0.5), at, BACK, t + 0.3, { dist: 1, dur: 0.4, spin: 2, parent: par })
    })
  }
  pilBracket(PX, 64, S[6] + 4.6, true)
  let k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64)) pilBracket(px, y, S[6] + 10.4 + (k++) * 0.12, false)
  BR_Y.forEach((y) => PINGS.push([S[6] + 16.2, [EPF - 0.6, y + DROP, pilZ - 0.8]]))
  const y0 = spec.pil.y0
  spec.pilasters.forEach((p, i) => boltsAt(p).forEach((x, j) => {
    const pos = V(x, y0, -T / 2)
    if (i === 2) ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 12, { dist: 1.3, dur: 1.6, spin: 5, parent: pg[i] })
    else ops.add(HW.levelBolt(1.2, y0), pos, DOWN, S[6] + 13.8 + i * 0.2 + j * 0.1, { dist: 1.3, dur: 0.6, spin: 2, parent: pg[i] })
  }))
  // --- step 7: the wall pilaster screwed to its angle brackets (pilot holes through the ear into its back face), then
  // to its L-bracket from behind ---
  const earX = 0.06 + 0.9
  BR_Y.forEach((y) => [0.6, -0.6].forEach((dy, j) => {
    const at = V(earX, y + dy, -T - 0.12)
    if (y === 64) {
      ops.add(HW.drill(), at, BACK, S[7] + 14.2 + j * 1.6, { kind: 'tool', dur: 0.3, hold: 0.5, dist: 3.5, depth: 0.15 })
      HW.driveScrew(ops, at, BACK, S[7] + 15 + j * 1.6, { len: 0.5 })
    } else ops.add(HW.screw(0.5), at, BACK, S[7] + 16.8 + j * 0.2, { dist: 1, dur: 0.4, spin: 2 })
  }))
  const lScrew = (i, t, detailed) => floorAt(spec.pilasters[i], i).forEach((x, j) => {
    const pos = V(x, BOLT_Y, -T - 0.12)
    if (detailed && j === floorAt(spec.pilasters[i], i).length - 1) HW.driveScrew(ops, pos, BACK, t, { len: 0.6 })
    else ops.add(HW.screw(0.6), pos, BACK, t + 0.2 + j * 0.15, { dist: 1.2, dur: 0.4, spin: 2 })
  })
  lScrew(0, S[7] + 18, true)
  // --- step 8: panel to pilaster: pilot holes through the U-bracket's ears into the panel (stopping short), a screw
  // from each side (close-up at PX); the end panel from inside the last stall; L-brackets; panels to wall brackets ---
  const bz = pilZ - 1.1, tb = S[8] + 14.8
  ops.add(HW.drill(), V(PX - EAR, 64, bz), LEFT, tb, { kind: 'tool', dur: 0.35, hold: 0.7, dist: 3.5, depth: 0.25 })
  ops.hole(V(PX - EAR, 64, bz), LEFT, tb + 0.6, 0.09, tb + 1.7)
  HW.driveScrew(ops, V(PX - EAR, 64, bz), LEFT, tb + 1.6, { len: 0.6, down: DOWN })
  HW.driveScrew(ops, V(PX + EAR, 64, bz), RIGHT, tb + 4.2, { len: 0.6, down: DOWN })
  const panelScrews = (px, y, z, t) => {
    if (px === EP) { ops.add(HW.screw(0.6), V(EPF - 0.12, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 }); return }
    ops.add(HW.screw(0.6), V(px - EAR, y, z), LEFT, t, { dist: 1.2, dur: 0.4, spin: 2 })
    ops.add(HW.screw(0.6), V(px + EAR, y, z), RIGHT, t + 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  }
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) if (!(px === PX && y === 64) && !(px === EP)) panelScrews(px, y, bz, S[8] + 21.4 + (k++) * 0.12)
  // the end panel: drilled and screwed through its angle brackets from the stall side
  const te = S[8] + 22.8, ez = pilZ - 0.9
  ops.add(HW.drill(), V(EPF - 0.12, 64, ez), LEFT, te, { kind: 'tool', dur: 0.35, hold: 0.6, dist: 3.5, depth: 0.25 })
  HW.driveScrew(ops, V(EPF - 0.12, 64, ez), LEFT, te + 1.3, { len: 0.6, down: DOWN })
  panelScrews(EP, 18, ez, te + 2.6)
  ;[1, 2, 3, 4].forEach((i) => lScrew(i, i === 2 ? S[8] + 27.6 : S[8] + 28.6 + i * 0.2, i === 2))
  k = 0
  for (const px of spec.panels) for (const y of BR_Y) panelScrews(px, y, px === EP ? wallZ + 0.9 : wallZ + 1.1, S[8] + 29 + (k++) * 0.12)
  // --- step 9: a bracket on every pilaster top, the rail screwed to each, the side wall bracket, the return rail with
  // its joining bracket and wall bracket, the end cap ---
  const y1 = spec.pil.y1, rt = railTop(), ry = rt - 1, railFront = (1.75 - T) / 2
  spec.pilasters.forEach((p, i) => {
    const cx = p.x + p.w / 2, t = i === 2 ? S[9] + 5 : S[9] + 7.6 + i * 0.25
    ops.add(railBracket(), V(cx, y1, -T / 2), UP, t, { dist: 3, dur: 0.5 })
    if (i === 2) HW.driveScrew(ops, V(cx, y1 - 0.6, 0.12), FRONT, t + 0.9, { len: 0.8 })
    else ops.add(HW.screw(0.8), V(cx, y1 - 0.6, 0.12), FRONT, t + 0.3, { dist: 1, dur: 0.4, spin: 2 })
  })
  spec.pilasters.forEach((p, i) => {
    const pos = V(p.x + p.w / 2 + 0.6, ry, railFront)
    if (i === 2) HW.driveScrew(ops, pos, FRONT, S[9] + 11.6, { len: 0.9 })
    else ops.add(HW.screw(0.9), pos, FRONT, S[9] + 12.6 + i * 0.2, { dist: 1.2, dur: 0.4, spin: 2 })
  })
  // the side wall bracket at the corner: plugs, an angle bracket against the rail's front, screws
  const wx = 0.06, wz = railFront + 1.05, tw = S[9] + 13.8
  ;[0.5, -0.5].forEach((dy, i) => HW.drillPlug(ops, V(wx, ry + dy, wz), RIGHT, tw + i * 1.0))
  ops.add(sidedAngle(1.6, 1.6, 2.4, RIGHT, FRONT), V(wx, ry, railFront), RIGHT, tw + 2, { dist: 4, dur: 0.5 })
  ;[0.5, -0.5].forEach((dy, i) => HW.driveScrew(ops, V(wx + 0.12, ry + dy, wz), RIGHT, tw + 2.5 + i * 0.6, { len: 1, tool: i === 0 }))
  // the return rail, lowered over the end panel from the back of the front rail to the back wall
  const rz0 = -D + 0.3, rz1 = railFront - 1.75, rx = EP - 0.875
  const ret = new THREE.Mesh(new THREE.ExtrudeGeometry(railShape(), { depth: rz1 - rz0, bevelEnabled: false }), aluMat()); ret.castShadow = ret.receiveShadow = true
  ret.position.set(-0.875, -1, -(rz1 - rz0) / 2)
  const retG = new THREE.Group().add(ret)
  ops.add(retG, V(EP, ry, (rz0 + rz1) / 2), UP, S[9] + 18.8, { dist: 10, dur: 1, down: BACK })
  // joining bracket: an angle in the inside corner, one leg on the back of the front rail, one on the return's side
  const jx = rx - 0.12, tj = S[9] + 19.6
  ops.add(sidedAngle(1.4, 1.4, 1.6, BACK, LEFT), V(jx, ry, rz1), BACK, tj, { dist: 3, dur: 0.5 })
  HW.driveScrew(ops, V(jx - 0.8, ry, rz1 - 0.12), BACK, tj + 0.5, { len: 0.6 })
  ops.add(HW.screw(0.6), V(jx - 0.12, ry, rz1 - 0.8), LEFT, tj + 0.9, { dist: 1, dur: 0.4, spin: 2 })
  // the back wall end: an angle bracket on the wall against the return's side, plugs and screws
  const tr = S[9] + 21
  ;[0.5, -0.5].forEach((dy) => ops.add(HW.plug(), V(jx - 0.95, ry + dy, wallZ), FRONT, tr, { dist: 1.4, dur: 0.4 }))
  ops.add(sidedAngle(1.4, 1.4, 1.6, FRONT, LEFT), V(jx, ry, wallZ), FRONT, tr + 0.4, { dist: 3, dur: 0.5 })
  ;[0.5, -0.5].forEach((dy, i) => ops.add(HW.screw(1), V(jx - 0.95, ry + dy, wallZ + 0.12), FRONT, tr + 0.8 + i * 0.25, { dist: 1.2, dur: 0.35, spin: 2 }))
  ops.add(HW.screw(0.6), V(jx - 0.12, ry, wallZ + 0.8), LEFT, tr + 1.3, { dist: 1, dur: 0.4, spin: 2 })
  // the end cap, pushed onto the open end of the front rail
  ops.add(endCap(), V(RUN + 0.08, rt - 1.1, railFront - 0.875), RIGHT, S[9] + 23.6, { dist: 3, dur: 0.6, down: DOWN })
  // --- step 10: the hinge parts into the door's notches (door held up), the bottom bracket bolted through the wall
  // pilaster (nuts on its far face), the cam, the door lowered onto the pin, the top bracket and pin; latch and keeper
  // bolted through, coat hook, pull ---
  const d0 = spec.doors[0], { y0: dy0, y1: dy1 } = spec.door, pe = spec.pilasters[0].x + spec.pilasters[0].w
  const dz1 = -T / 2 + PT / 2, dz0 = dz1 - PT, axis = [AX - pe, AZ]
  ops.add(hingeInsert(), V(AX + 0.1, dy0, AZ), DOWN, S[10] + 5.6, { dist: 2.4, dur: 0.6, parent: door0 })
  ops.add(hingeInsert(), V(AX + 0.1, dy1, AZ), UP, S[10] + 8.4, { dist: 2.4, dur: 0.6, parent: door0 })
  const t10 = S[10] + 10.6
  ops.add(HW.gravityBracket(1, axis, T), V(pe, dy0, 0), FRONT, t10, { dist: 3, dur: 0.6 })
  ;[1.0, 2.2].forEach((dy, j) => {
    HW.driveScrew(ops, V(pe - 0.8, dy0 - dy, 0.11), FRONT, t10 + 0.5 + j * 0.8, { len: 0.7, tool: j === 0 })
    ops.add(HW.barrelNut(0.4), V(pe - 0.8, dy0 - dy, -T), BACK, t10 + 2.1 + j * 0.3, { dist: 1.2, dur: 0.4 })
  })
  ops.add(HW.hingeCam(0.45), V(AX, dy0 - 0.25, AZ), UP, S[10] + 13.4, { dist: 2.4, dur: 0.6 })
  const tt = S[10] + 16.6
  ops.add(HW.gravityBracket(-1, axis, T), V(pe, dy1, 0), FRONT, tt, { dist: 3, dur: 0.5 })
  ;[1.0, 2.2].forEach((dy, j) => {
    ops.add(HW.screw(0.7), V(pe - 0.8, dy1 + dy, 0.11), FRONT, tt + 0.4 + j * 0.2, { dist: 1, dur: 0.35, spin: 2 })
    ops.add(HW.barrelNut(0.4), V(pe - 0.8, dy1 + dy, -T), BACK, tt + 0.5 + j * 0.2, { dist: 1, dur: 0.35 })
  })
  ops.add(HW.hingePin(1.4), V(AX, dy1 + 0.65, AZ), UP, S[10] + 18, { dist: 2.6, dur: 0.8 })
  // the inswing doors' hinge brackets, on the stall side, as each door goes in
  spec.doors.forEach((d, i) => {
    if (i === 0) return
    const t0 = DOORS_IN + (i - 1) * 0.5 + 0.75, ax = [spec.door.gap + 0.6, T / 2]
    ops.add(HW.gravityBracket(-1, ax, T), V(d.x, dy0, -T), BACK, t0, { kind: 'show', down: UP })
    ops.add(HW.gravityBracket(1, ax, T), V(d.x, dy1, -T), BACK, t0, { kind: 'show', down: UP })
  })
  // latch on the inside face, bolted through (nuts outside); keeper bolted through the next pilaster (nuts in front);
  // coat hook inside; pull outside, bolted through (nuts inside)
  const lx = d0.x + d0.w - 2.6, ly = spec.latch.y, tl = S[10] + 20.9
  ops.add(HW.slideLatch(), V(lx, ly, dz0), BACK, tl, { dist: 3, dur: 0.5, parent: door0, down: DOWN })
  ;[-0.9, 0.9].forEach((dx, j) => {
    ops.add(HW.screw(0.6), V(lx + dx - 0.4, ly, dz0 - 0.36), BACK, tl + 0.7 + j * 0.4, { dist: 1, dur: 0.4, spin: 2, parent: door0 })
    ops.add(HW.barrelNut(0.4), V(lx + dx - 0.4, ly, dz1), FRONT, tl + 0.9 + j * 0.4, { dist: 1, dur: 0.35, parent: door0 })
  })
  const kx = spec.pilasters[1].x + 0.55, tk = S[10] + 23
  ops.add(HW.keeper(), V(kx, ly, -T), BACK, tk, { dist: 3, dur: 0.5 })
  ;[0.6, -0.6].forEach((dy, j) => {
    ops.add(HW.screw(0.6), V(kx, ly + dy, -T - 0.3), BACK, tk + 0.6 + j * 0.4, { dist: 1, dur: 0.4, spin: 2 })
    ops.add(HW.barrelNut(0.4), V(kx, ly + dy, 0), FRONT, tk + 0.8 + j * 0.4, { dist: 1, dur: 0.35 })
  })
  const hx = d0.x + d0.w / 2, th = S[10] + 25
  ops.add(HW.coatHook(), V(hx, 64, dz0), BACK, th, { dist: 3, dur: 0.6, parent: door0 })
  ;[-0.36, 0.36].forEach((dx, j) => ops.add(HW.screw(0.35, 0.05), V(hx + dx, 64 - 0.3, dz0 - 0.2), BACK, th + 0.7 + j * 0.35, { dist: 1, dur: 0.35, spin: 2, parent: door0 }))
  const pl = spec.pull, px0 = d0.x + d0.w - pl.fromEdge + pl.w / 2, tp = S[10] + 27.6
  ops.add(HW.pull(), V(px0, pl.top - pl.h / 2, dz1), FRONT, tp, { dist: 3, dur: 0.6, parent: door0 })
  ;[pl.top - 0.6, pl.top - pl.h + 0.6].forEach((y) => ops.add(HW.barrelNut(0.4), V(px0, y, dz0), BACK, tp + 0.3, { dist: 1, dur: 0.35, parent: door0 }))
  // --- step 11: each shoe closed with one screw at its side (close-up at the third pilaster) ---
  spec.pilasters.forEach((p, i) => {
    const pos = V(Math.min(spec.run, p.x + p.w + spec.shoeOver) + 0.02, 2, -T / 2), t = shoeAt(i) + 1.6
    if (i === 2) HW.driveScrew(ops, pos, RIGHT, S[11] + 4.3, { len: 0.5 })
    else ops.add(HW.screw(0.5), pos, RIGHT, t, { dist: 1, dur: 0.35, spin: 2 })
  })
}

let lastPose = ''
function pilDy(idx, t) { return (1 - ease((t - PIL_IN[idx]) / 1.6)) * DROP }
function doorLift(t) {
  const drop = (1 - easeOut((t - DOOR0_IN) / 0.75)) * 8
  const swing = ease((t - SWING[0]) / 1.8) * (1 - ease((t - SWING[1]) / 2.0))
  return LIFT0 * (1 - ease((t - LOWER0) / 1.2)) + drop + 0.3 * swing // the cam lifts the door a little as it opens
}
function pose(t) {
  let moving = false
  for (const o of tagged) {
    const { part, idx } = o.userData, ms = mats(o)
    if (part === 'hidden') { o.visible = false; continue }
    let k = 1, dx = 0, dy = 0
    if (IN[part]) { const [s, st] = IN[part]; k = clamp((t - s - idx * st) / 0.75); dy = (1 - easeOut(k)) * 22 }
    if (part === 'door') {
      if (idx === 0) k = clamp((t - DOOR0_IN) / 0.75) // door0 itself carries the lift
      else { const s = DOORS_IN + (idx - 1) * 0.5; k = clamp((t - s) / 0.75); dy = (1 - easeOut(k)) * 10 }
    }
    if (part === 'pilaster') { dy = pilDy(idx, t); k = clamp((t - S[6] - 4.6 - idx * 0.15) / 0.6) }
    // the headrail slides on from the open end
    if (part === 'rail') { const r = ease((t - IN.rail[0]) / 1.8); dx = (1 - r) * (RUN + 30); k = t < IN.rail[0] ? 0 : 1; dy = 0 }
    if (part === 'contact') { const v = 0.7 * clamp((t - shoeAt(idx) - 0.8) / 0.4); ms[0].opacity = v; o.visible = v > 0.01; continue }
    if (part === 'ceiling' || part === 'downlight') {
      const c = clamp((104 - camera.position.y) / 8)
      if (part === 'ceiling') { ms[0].opacity = c; ms[0].depthWrite = c > 0.99; o.visible = c > 0.01 } else o.visible = c > 0.5
      continue
    }
    const op = clamp(k * 1.4)
    o.visible = op > 0.01
    o.position.set(o.userData.p0.x + dx, o.userData.p0.y + dy, o.userData.p0.z)
    if (dx || (dy && o.visible)) moving = true
    const g = part === 'pilaster' ? [PIL_IN[idx], PIL_IN[idx] + 4] : GLOW[part]
    const gi = g ? win(t, g[0], g[1], 0.5, 0.6) * 0.85 : 0
    for (const m of ms) {
      m.opacity = op
      if (!m.emissive) continue
      const u = (m.userData.base ??= { e: m.emissive.clone(), c: m.color.clone() })
      m.emissive.copy(u.e).lerp(ORANGE_E, Math.min(1, gi * 1.2)); m.color.copy(u.c).lerp(ORANGE, Math.min(1, gi * 1.3)); m.emissiveIntensity = 1
    }
  }
  spec.pilasters.forEach((_, i) => { pg[i].position.y = pilDy(i, t) })
  for (const { o, a, b } of timed) o.visible = t >= a && t < b
  // the accessible door: held up while its hinge parts go in, lowered onto the pin; later it swings out and closes
  const a = ease((t - SWING[0]) / 1.8) * (1 - ease((t - SWING[1]) / 2.0))
  const ly = doorLift(t)
  if (door0.rotation.y !== -a * 0.95 || door0.position.y !== ly) moving = true
  door0.rotation.y = -a * 0.95; door0.position.y = ly
  // shoes: the two halves close round the foot from the front and from behind
  for (const { i, halves } of shoes) {
    const u = easeOut((t - shoeAt(i)) / 0.7)
    for (const m of halves) {
      m.visible = t >= shoeAt(i); m.material.opacity = clamp((t - shoeAt(i)) / 0.25)
      m.position.z = m.userData.p0.z + m.userData.s * (1 - u) * 3
      if (m.visible && u < 1) moving = true
    }
  }
  // the stored stack: step 1 only
  const sv = win(t, S[1] + 15, S[2] + 0.6, 0.8, 0.8)
  stack.visible = sv > 0.01; stack.traverse((m) => { if (m.isMesh) m.material.opacity = sv })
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
    const v = clamp((t - IN.panel[0] + 1 - Math.floor(i / 2) * 0.5) / 0.5) * (1 - clamp((t - S[8] - 31.2) / 0.8))
    b.traverse((m) => { if (m.isMesh) m.material.opacity = v }); b.visible = v > 0.01
  })
  // wall backing in step 1 and while the wall brackets go up; the headrail's wall ends in step 9
  const bk = win(t, S[1] + 3, S[1] + 8.6, 1, 0.3) + win(t, S[3] + 4.8, S[3] + 27, 0.6, 1)
  const bk2 = win(t, S[9] + 13.4, S[9] + 22.6, 0.6, 1)
  backing.forEach((o) => {
    const v = (o.userData.group === 'rail' ? bk2 : bk) * (0.8 + 0.2 * Math.sin(t * 3))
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
const lift = () => door0.position.y
const LABELS = [
  [S[1] + 4.6, S[1] + 8.2, () => [0.1, 50, -T - 1], 'Solid backing in the side wall', 120, -140],
  [S[1] + 4.6, S[1] + 8.2, () => [spec.panels[2], 56, -spec.depth], 'and in the back wall', 90, -120],
  [S[1] + 17.8, S[1] + 22.6, () => [95, 8, 76], 'Stored flat, indoors and dry', 80, -130],
  [S[2] + 8.6, S[3] - 0.2, () => [0.1, 60, -T / 2], 'Pilaster line up the side wall', 110, -110],
  [S[2] + 4.4, S[2] + 8.4, () => [EP, 0.1, -30], 'End panel line, from the drawings', -60, -120],
  [S[3] + 6.6, S[3] + 9.2, () => [PX + HOLE, 63.4, -spec.depth], 'Wall plug in the backing', 90, -150],
  [S[3] + 10.2, S[3] + 13.4, () => [PX + HOLE + 0.3, 65, -spec.depth + 0.2], 'U-bracket', 120, -140],
  [S[3] + 13.8, S[3] + 16.8, () => [PX, 64.6, -spec.depth + 1.2], 'The panel fits between the ears', -120, -150],
  [S[3] + 19.6, S[3] + 21.4, () => [EPF - 0.6, 64, -spec.depth + 1], 'End panel: angle bracket on the stall side', -60, -120],
  [S[3] + 25.6, S[3] + 27.8, () => [0.9, 65, -T - 0.06], 'Angle bracket for the wall pilaster', 90, -150],
  [S[4] + 6.2, S[4] + 8, () => [pil(2).x + 1.4, 0.1, PLUG_Z], 'Floor plug', -70, -120],
  [S[4] + 8.2, S[4] + 9.8, () => [pil(2).x + pil(2).w - 1.4 + 1.5, 0.6, -T - 0.6], 'Shoe clip', 80, -120],
  [S[4] + 10, S[4] + 12, () => [pil(2).x + pil(2).w - 1.4, 1.8, -T - 0.06], 'L-bracket, loose for now', 70, -120],
  [S[5] + 4, S[5] + 8.5, () => [spec.panels[1], spec.panel.y0 * 0.5, -spec.panel.front - 6], 'Block holds the height', 90, -120],
  [S[5] + 9.8, S[5] + 13.8, () => [EP + 0.5, spec.panel.y1, -20], 'End panel, at the open end', 60, -110],
  [S[6] + 6.4, S[6] + 8.4, () => [PX + HOLE, 64.6 + DROP, -T - 0.12], 'U-bracket', 80, -140],
  [S[6] + 8.6, S[6] + 10.4, () => [PX - HOLE, 64.6 + DROP, -T - 0.12], 'Pilot hole stops short', -80, -150],
  [S[6] + 12.8, S[6] + 14.4, () => [P2, spec.pil.y0 + DROP - 0.5, -T / 2], 'Leveling bolt in the foot', 80, -90],
  [S[6] + 16.4, S[6] + 20.2, () => [EPF - 0.6, 64 + DROP, -T - 0.8], 'Angle bracket on the stall side', -80, -130],
  [S[7] + 10, S[7] + 13.2, () => [pil(0).x + pil(0).w, 46, 0.2], 'Plumb, gap to the wall as drawn', 80, -100],
  [S[7] + 15.6, S[7] + 17.4, () => [earX(), 64.6, -T - 0.12], 'Screwed through the angle bracket', 90, -140],
  [S[7] + 18.4, S[7] + 19.2, () => [pil(0).x + pil(0).w - 1.2, BOLT_Y, -T - 0.12], 'L-bracket', 80, -120],
  [S[8] + 5.6, S[8] + 8.8, () => [pil(3).x + pil(3).w / 2, spec.pil.y1, 0], 'Tops level with each other', 60, 110],
  [S[8] + 9.8, S[8] + 13.6, () => [pil(0).x + pil(0).w, 76, 0.3], 'Openings set from the wall pilaster', 40, -110],
  [S[8] + 15.6, S[8] + 17.4, () => [PX - EAR, 64, -T - 1.1], 'Pilot hole stops short', -60, -140],
  [S[8] + 19.4, S[8] + 21.2, () => [PX + EAR + 0.1, 64, -T - 1.1], 'A screw from each side', 60, -140],
  [S[8] + 24.4, S[8] + 26.4, () => [EPF - 0.12, 64, -T - 0.9], 'Nothing shows outside', -60, -130],
  [S[8] + 28, S[8] + 29.6, () => [95.1, BOLT_Y, -T - 0.12], 'Tightened', -70, -120],
  [S[9] + 5.6, S[9] + 8, () => [P2, spec.pil.y1, 0.1], 'Headrail bracket', 70, -110],
  [S[9] + 9, S[9] + 11, () => [RUN * 0.8, railTop(), 0.3], 'Slid on from the open end', -40, -110],
  [S[9] + 12, S[9] + 13.4, () => [P2 + 0.6, spec.rail, 0.4], 'Screwed to every bracket', 60, -110],
  [S[9] + 16, S[9] + 17.8, () => [0.9, spec.rail + 0.6, 1.2], 'Bracket on the side wall', 90, -110],
  [S[9] + 19.4, S[9] + 21, () => [EP - 1, railTop(), -14], 'Return rail', -60, -110],
  [S[9] + 20.2, S[9] + 21, () => [EP - 1.6, spec.rail, -1.4], 'Joining bracket', -80, 90],
  [S[9] + 21.6, S[9] + 23, () => [EP - 1.6, spec.rail, -spec.depth + 0.8], 'Fixed to the back wall', -80, -110],
  [S[9] + 24.2, S[10] - 0.3, () => [RUN, railTop() - 1, -0.5], 'End cap', -80, -110],
  [S[10] + 5.4, S[10] + 7.4, () => [AX + 0.6, spec.door.y0 + lift() + 0.3, AZ], 'Notch in the door', 90, -110],
  [S[10] + 8.8, S[10] + 9.9, () => [AX + 0.6, spec.door.y1 + lift() - 0.3, AZ], 'Hinge part in the notch', 90, 110],
  [S[10] + 11.2, S[10] + 12.2, () => [pe(), spec.door.y0 - 1.6, 0.2], 'Bottom bracket', 80, -110],
  [S[10] + 12.7, S[10] + 13.3, () => [pe() - 0.8, spec.door.y0 - 1.6, -T - 0.3], 'Barrel nuts', 80, -120],
  [S[10] + 13.8, S[10] + 14.4, () => [AX, spec.door.y0 - 0.25, AZ], 'Cam', 80, 60],
  [S[10] + 15, S[10] + 16.2, () => [AX, spec.door.y0 - 0.25, AZ], 'Door on the pin', 80, 60],
  [S[10] + 18.6, S[10] + 19.8, () => [AX, spec.door.y1 + 0.75, AZ], 'Top pin', 80, -100],
  [S[10] + 21.4, S[10] + 22.6, () => [spec.doors[0].x + spec.doors[0].w - 2.6, spec.latch.y, -1.4], 'Latch, bolted through', -60, -120],
  [S[10] + 23.4, S[10] + 24.6, () => [spec.pilasters[1].x + 0.55, spec.latch.y, -T - 0.5], 'Keeper, bolted through', 70, -120],
  [S[10] + 25.4, S[10] + 26.6, () => [spec.doors[0].x + spec.doors[0].w / 2, 65, -1.4], 'Coat hook', 70, -100],
  [S[10] + 28, S[10] + 29.4, () => [spec.doors[0].x + spec.doors[0].w - spec.pull.fromEdge + spec.pull.w / 2, spec.pull.top - 1, 1.4], 'Pull, bolted through', 70, -100],
  [S[10] + 30, S[10] + 33.2, () => [AX, spec.door.y0 + 0.5, 0.3], 'The cam sets the resting position', 70, -80],
  [S[10] + 34.6, S[11] - 0.3, () => [pil(2).x - 0.15, 46, 0.3], 'Even gaps', 70, -110],
  [S[11] + 2.4, S[11] + 4.2, () => [P2, 3.6, spec.shoeOver], 'Wraps round the foot', 70, -110],
  [S[11] + 5, S[11] + 6.4, () => [pil(2).x + pil(2).w + spec.shoeOver, 2, -T / 2], 'Closed with one screw', 70, -120],
  [S[12] + 1, S[12] + 3.4, () => [spec.doors[0].x + spec.doors[0].w - spec.latch.fromEdge, spec.latch.y, 0.6], 'Opens from outside in an emergency', 60, -110],
  [S[12] + 4.4, S[12] + 7.4, () => [MID, 46, 0.5], 'Mild soap and water, wiped dry', 60, -140],
  [S[12] + 7.8, END0 - 0.2, () => [EP + 0.5, 50, -20], 'End panel and return rail', 60, -140],
]
function earX() { return 0.06 + 0.9 }
function pe() { return spec.pilasters[0].x + spec.pilasters[0].w }
function label(slot, [a, b, at, text, dx, dy], t) {
  const el = document.getElementById('l' + slot)
  const r = win(t, a, b)
  const [x, y] = project(at())
  el.textContent = text; el.style.opacity = r
  const w = el.offsetWidth, h = el.offsetHeight, bx = x + dx, by = y + dy
  const left = Math.max(30, Math.min(P.width - w - 30, bx - (dx < 0 ? w : 0)))
  const top = Math.max(120, Math.min(P.height - 150 - h, by - h / 2))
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
  const y1 = spec.pil.y1 + 0.4, pn = pil(spec.pilasters.length - 1)
  // step 7: the wall pilaster plumb
  let r = win(t, S[7] + 9.8, S[7] + 13.4, 0.5, 0.4)
  if (r > 0) s += dashed([pil(0).x + pil(0).w + 0.2, y1, 0.2], [pil(0).x + pil(0).w + 0.2, 0.5, 0.2], r, ease((t - S[7] - 9.8) / 1.2))
  // step 8: level line across the tops, plumb, every door opening from the wall pilaster out
  r = win(t, S[8] + 5.4, S[8] + 8.8, 0.6, 0.4)
  if (r > 0) s += dashed([pil(0).x, y1, 0], [pn.x + pn.w, y1, 0], r, ease((t - S[8] - 5.4) / 1.4))
  r = win(t, S[8] + 7, S[8] + 9.6, 0.5, 0.4)
  if (r > 0) s += dashed([pil(2).x + pil(2).w + 0.2, y1, 0.2], [pil(2).x + pil(2).w + 0.2, 0.5, 0.2], r, ease((t - S[8] - 7) / 1.2))
  spec.doors.forEach((d, i) => {
    const r = win(t, S[8] + 9.6 + i * 0.6, S[8] + 14, 0.5, 0.3)
    if (r > 0) s += dim([d.x, 76, 0.3], [d.x + d.w, 76, 0.3], r)
  })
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
