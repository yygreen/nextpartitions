# Powder-coated steel partitions in a corner, ceiling hung: video plan

Detailed installation overview, 4:28 (268 s), 1440p, same style as the other detailed videos. Built by `site-content/video/install-3d/install-chc.js` / `install-chc.html`, rendered by `render-all-chc.sh` to `out/install-steel-ceiling-hung-corner-1440p.mp4` (chunks `out/chunks/chc-*`, `SHARD="k n"` for parallel workers; not committed). It combines three finished videos:

- **Ceiling hung** (`install-chd.js`, `video-ceiling-hung-plan.md`): steel above the ceiling as an x-ray, threaded rods, a top nut and a support nut on each rod, a slotted hanging bar slid between them, the support nut turned to level the bottoms, the top nut tightened, nuts at the steel checked, a sway check, trim sleeves raised and screwed; nothing at the floor.
- **Corner** (`install-lcd.js`, `in-corner-check.md`): the corner room (`scene.js` layout `'corner'`), angle brackets on the side wall for the wall pilaster, which goes up first, door openings set from it out to the open end, the end panel's brackets on its stall side at the back wall and at the end pilaster, the end panel set in from the end pilaster's outer edge.
- **Steel** (`install-psd.js`, `steel-check.md`): powder-coated material (taupe, orange peel), doors and panels one thickness, pilasters thicker; the cut-away and colour samples; U-brackets with two diagonal sheet-metal screws into pilot holes through the near face only; panels screwed through the bracket ears into one face; latch through a factory-punched hole; keeper and pull bolted through; coat hook screwed through one face; "ONLY WITH STEEL" labels; the material tag.

What is new for a ceiling hung corner comes from `ceiling-hung-corner-check.md`: no guide adds anything at the open end; the wall pilaster is hung **and** screwed to the side wall's brackets; the end panel sits in from the end pilaster's edge (Bobrick); the steel runs along the pilaster line from the side wall (Bradley), and what happens past the end is left to the drawings; bracing, where used, ends with a cap at the end pilaster (Bradley), no return to the back wall.

Order: the consensus order (brackets on the pilasters **before** they are hung), not the chd order (brackets after leveling). The pilasters stand on the floor 12" below their place while their brackets go on, then are lifted onto the rods; the U-bracket ears slide along the panel as they go up and back.

Shared files: none changed (`scene.js` corner layout and `hardware.js` used as they are). `voiceover/extract.mjs` gains the `chc` entry. Stills of obd, chd, psd and lcd checked after the build.

## Steps

| # | Start | Title | Kit card | Close-ups and medium shots |
|---|---|---|---|---|
| – | 0:00 | Hook: "Powder-coated steel partitions / In a corner, ceiling hung: how they go together / A step-by-step overview of the toilet partition installation process." | | The corner, wide |
| 1 | 0:06 | Check the steel and the parts | Powder-coated steel (cut-away door, colour samples) | Steel and rods as x-ray from below; the steel from the side wall; backing in both walls |
| 2 | 0:27.5 | Lay out from the rods | | A rod at the ceiling; plumb lines; chalk lines incl. the end panel's; pilaster line up the side wall |
| 3 | 0:40 | Fix the wall brackets | Wall bracket kit | U-bracket close-up (holes, plugs, bracket, screws); back wall straight on with a ring at each bracket, the end panel's angle brackets on the stall side; angle bracket on the side wall in close-up |
| 4 | 1:04.5 | Set the panels in place | | Panels on blocks; the end panel from the open end |
| 5 | 1:17 | Prepare the pilasters | Pilaster kit | Pilot hole through the near face, two diagonal screws (from inside stall 2); the rest from behind with rings; the end pilaster's angle brackets |
| 6 | 1:34.5 | Hang the wall pilaster first | Hanging hardware | Nuts run up its rod; sleeve held down; lift, bar into the gap (see-through top); resting on the support nut, top nut loose |
| 7 | 2:00 | Level, plumb and fix it | | Wrench on the support nut; bottom in line with the panels; plumb, gap to the wall; pilot hole and screw through the side wall's angle bracket |
| 8 | 2:17 | Hang the rest, out to the open end | | The tops as each is lifted; door openings dimensioned from the wall pilaster; bottoms leveled (low shot) |
| 9 | 2:35 | Plumb, then screw in place | Screws into steel | Plumb; a screw from each side at a U-bracket; the rest from behind with rings; the end panel from the last stall ("nothing shows outside", set in from the edge); top nuts tightened (see-through); nuts at the steel (x-ray); a panel to its wall bracket; blocks out |
| 10 | 3:06 | Check for sway | | Push at a pilaster bottom and at the end pilaster; ghosted brace capped at the end pilaster |
| 11 | 3:19 | Raise the sleeves to the ceiling | | Sleeves up; a screw through one |
| 12 | 3:29.5 | Hang the doors and fit the hardware | Door hardware | Hinge halves on the pilaster and door; punched latch hole, latch pushed through; keeper and pull bolted through; coat hook; the accessible door closes on its own; even gaps |
| 13 | 4:07.5 | Check and clean | | Latch from outside; clear floor; the corner from the open end |
| – | 4:18.5 | End card: "Price your restroom", nextpartitions.com/get-a-quote, overview note | | |

## Captions

In `install-chc.js` (`STEPS`); `voiceover/chc.md` lists them with times (`node voiceover/extract.mjs`): 63 lines, 0 flagged LONG at 2.8 words a second.

## Open points

- **Lawyer review** of captions, labels and the overview notes, as for the other videos.
- **Steel past the end pilaster:** no guide says; the x-ray shows it running a little past the last rods and the label says "to the drawings".
- **Bracing:** drawn as one generic brace behind the pilaster tops, capped at the end pilaster; Bradley braces the inside faces, ASI the rear of the tops, Metpar a rear rail to the side wall; Bobrick leaves it to the engineer.
- **"Check the end pilaster too"** is our own advice (it is the one pilaster with no wall beside it), not a manufacturer instruction.
- **Hinges:** shown as surface hinges, as in the ceiling hung video (a gravity hinge's bottom bracket would sit below the pilaster bottom on this model); steel's built-in hinge half is not shown here.
- Hardware stays generic; colours are examples.
