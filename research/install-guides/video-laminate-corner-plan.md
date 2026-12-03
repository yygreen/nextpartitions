# Plastic laminate partitions in a corner (overhead braced): video plan

Detailed installation overview, 4:30 (270 s), 1440p, same style as the other detailed videos (`install-obd.*`, `install-sad.*`, `install-psd.*`). Built by `site-content/video/install-3d/install-lcd.js` / `install-lcd.html`, rendered by `render-all-lcd.sh` to `out/install-laminate-corner-1440p.mp4` (not committed). Research behind it: `laminate-check.md` (the material) and `in-corner-check.md` (the layout).

## What makes it a laminate in-corner video

- **The corner on screen:** a tiled side wall on the left running to the front of the room, the back wall, and an open room to the right of the run. The front runs from a 3-1/2" wall pilaster at the side wall to a 12" end pilaster; an end panel runs from the back wall to the end pilaster, inside its outer edge. The final wide shot is taken from the open end so the end panel and the return rail read.
- **Laminate on screen:** a light oak woodgrain (an example finish) on every face and edge, eased edges, no core showing on any finished part; panels, pilasters and doors all the same thickness. A material card shows a finished sample, a cut-open sample with its particleboard core showing, and a stack of panel, pilaster and door pieces of one thickness. In step 1 the parts lie flat on blocks in the room ("Stored flat, indoors and dry").
- **What the corner changes (in-corner-check.md):** angle brackets on the side wall for the wall pilaster, which goes up first; door openings set from it out to the open end; the end panel's line taken from the drawings; the end panel's brackets on its stall side (back wall and end pilaster) so none show outside; the headrail slid on from the open end, fixed to a bracket on the side wall, with a return rail over the end panel back to the back wall (joining bracket, wall bracket) and an end cap.
- **What laminate changes (laminate-check.md):** U-brackets with one opening size; screws into blind pilot holes that stop short; panel drilled through the bracket holes and screwed from each side; a concealed pivot hinge (parts pushed into notches at the door's top and bottom, bottom bracket bolted through the pilaster, cam, door set on its pin, top bracket and pin); latch, keeper and pull bolted through; wrap-around shoes closed with one screw after the doors; keep it dry, never hose it down.
- **Hardware (generic, `hardware.js`, unchanged):** U-brackets, angle brackets, wall and floor plugs, screws, shoe clips, L-brackets, leveling bolt, headrail brackets, pivot hinge brackets (`gravityBracket`), cam, top pin, barrel nuts, latch, keeper, pull, coat hook. New in `install-lcd.js`: the laminate samples, the notched door, the hinge part for the notch, the return rail, the end cap, the two-half shoe. New in `design/render3d/scene.js`: an optional `layout: 'corner'` for the angle view (side wall at x = 0 only, the room carrying on past the free end, lights to match); the default layout is unchanged (obd and sad checked).

## Steps, times, kit cards, close-ups

| # | Start | Step title | Kit card | Close-ups and what's shown |
|---|---|---|---|---|
| – | 0:00 | Hook: "Plastic laminate partitions / In a corner, overhead braced: how they go together / A step-by-step overview of the toilet partition installation process." | | The corner, wide |
| 1 | 0:06 | Check the room and the parts | Plastic laminate (finished panel, particleboard core, one thickness throughout) | Backing in the side wall and the back wall; parts stored flat |
| 2 | 0:29 | Lay out the stalls | | Chalk lines; end panel line from the drawings; pilaster line up the side wall |
| 3 | 0:42 | Fix the wall brackets | Wall bracket kit (U-bracket, angle bracket, screws, wall plugs) | U-bracket close-up (holes, plugs, bracket, screws); back wall straight on with a ring as each pair goes on, the end panel's angle brackets on its stall side; angle bracket on the side wall for the wall pilaster |
| 4 | 1:10 | Set the floor fixings | Floor fixings (shoe clip, L-bracket, screws, floor plugs) | Plug, clip, L-bracket, loose screw at the third pilaster; the rest with rings |
| 5 | 1:26 | Set the panels in place | | Panels on blocks; the end panel at the open end |
| 6 | 1:40 | Prepare the pilasters | Pilaster kit (U-bracket, angle bracket, screws, leveling bolt) | U-bracket screwed on through blind pilot holes; leveling bolt; the end pilaster's angle brackets on the stall side |
| 7 | 2:00.5 | Stand the wall pilaster first | | Plumb line; screwed through the side wall's angle brackets from inside the stall; its L-bracket |
| 8 | 2:19.5 | Stand and fix the pilasters | | Level, plumb, door openings dimensioned from the wall pilaster; pilot hole and a screw from each side at a U-bracket; the end panel screwed from inside the last stall; L-bracket tightened; blocks out |
| 9 | 2:52.5 | Fit the headrail | Headrail kit (bracket, headrail, wall brackets, end cap, screws, plugs) | Bracket on a pilaster top; rail slid on from the open end; screwed; bracket on the side wall; return rail lowered, joining bracket, back wall bracket; end cap |
| 10 | 3:19.5 | Hang the doors | Door hardware (pivot hinge, latch, keeper, pull, coat hook, barrel nuts) | Notches and hinge parts (door held up); bottom bracket bolted through, barrel nuts behind; cam; door on the pin; top bracket and pin; latch and keeper bolted through; coat hook; pull; the door closes on its own; even gaps |
| 11 | 3:59.5 | Close the shoes | | Shoe halves close round the foot, one screw; the rest |
| 12 | 4:08.5 | Check and clean | | Latch from outside; the whole corner from the open end |
| – | 4:20 | End card: "Price your restroom", nextpartitions.com/get-a-quote, overview note | | |

## Captions (also the narration; 0 lines too long at 2.8 words a second)

The captions live in `install-lcd.js` (`STEPS`); `voiceover/lcd.md` lists them with times, generated by `node voiceover/extract.mjs`.

## Open points

- **Lawyer review:** captions, labels and the overview notes, including "particleboard holds screws poorly" and the cleaning lines, before publishing.
- **Hinge family:** the video shows a concealed pivot hinge (Bobrick Classic, ASI, General Partitions); current Bobrick Designer and Metro use surface cam hinges with machine screws into factory inserts.
- **Brackets by brand:** end panel brackets differ by maker and manual edition (angle/F-brackets, Y- and L-brackets, U-brackets); panel-to-bracket fixing is shown as blind screws (Bobrick; ASI also through-bolts).
- **Side wall headrail bracket:** shown (Bobrick, Bradley); AAMCO leaves it out.
- **Accessible stall:** kept at the wall end with the grab bar on its dividing panel, as in the other videos; no guide says the side wall must carry it in a corner.
- **Not shown:** cutting the headrail, cut-outs (seal any exposed core), Moisture Guard-type edge banding, tamper-resistant drive types.
- **Colour:** the oak woodgrain is an example finish.
