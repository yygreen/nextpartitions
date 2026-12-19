# Floor to ceiling powder coated steel partitions in an alcove: video plan

Detailed installation overview, 4:31 (271 s), 1440p, same style as the other detailed videos. It combines the detailed floor to ceiling video (`install-ftcd.*`: floor and ceiling brackets drilled into structure, the pilaster raised by its leveling nut into the ceiling bracket, nut locked, shoes at both ends) with the steel alcove videos (`install-sad.*`, `install-fma.*`: three walls, wall pilaster first on one-ear brackets, in-line fixed front panel at the right wall with alcove brackets, steel material card, wrap-around hinges, touch-up). No competitor shows floor to ceiling in an alcove. Built by `site-content/video/install-3d/install-fca.js` / `install-fca.html`, rendered by `render-all-fca.sh` (with the `SHARD` option for parallel workers) to `out/install-floor-to-ceiling-steel-alcove-1440p.mp4` (not committed). Research: `floor-to-ceiling-alcove-check.md` (new), `consensus.md` section 4, `steel-alcove-check.md`, `floor-mounted-alcove-check.md`.

## What the research changed

- **Every pilaster, the wall pilaster included, gets its own floor bracket and ceiling bracket** (Bradley steel, Global steel). A narrow pilaster (the wall pilaster and the alcove pilaster) takes one fixing, centred; wider ones take two, near the edges.
- **The in-line alcove joint suits floor to ceiling** (Bobrick's measuring guide: in-line for floor to ceiling and overhead braced, turned stile for floor anchored and ceiling hung). Two alcove brackets within the panel's height, near its top and bottom; nothing at the ceiling for that joint (Global marks its headrail bracket "not used" for floor to ceiling).
- **The front panel stays at panel height**, in two one-ear brackets on the right wall. No source closes the space above it, so the video leaves it open.
- **Ceiling height:** measured floor to ceiling at every pilaster, by both walls too. The leveling bolt takes up the difference. No source telescopes a pilaster in height: Bradley's telescoping pilaster adjusts width at a wall. Corrected in `consensus.md` section 4 and `video-floor-to-ceiling-plan.md`.
- No source covers a ceiling that changes height near the walls (soffits, bulkheads), or gives a tolerance figure.

## Steps, times, kit cards, close-ups

| # | Start | Step | Kit card | Close-ups (straight-on medium shots with pulsing rings for the fast repeats) |
|---|---|---|---|---|
| – | 0:00 | Title: "Powder coated steel partitions / In an alcove, floor to ceiling: how they go together" + "A step-by-step overview of the toilet partition installation process." | | The alcove, wide |
| 1 | 0:06 | Check the alcove and the parts | Powder coated steel (panel, honeycomb core, reinforced pilaster) | Wall to wall at three heights; floor to ceiling arrows at every pilaster; backing in all three walls; structure above the ceiling (x-ray) |
| 2 | 0:27 | Lay out the floor and the ceiling | | Pilaster line wall to wall, panel lines, a cross at every fixing, lines up the walls; plumb lines carry each cross to the ceiling |
| 3 | 0:40 | Fix the wall brackets | Wall bracket kit (two-ear, one-ear, screws, wall plugs) | Two-ear bracket on the back wall (holes, plugs, bracket, screws); one-ear bracket on the left wall for the wall pilaster; the rest of the back wall pinged straight on; the right wall's pair pinged |
| 4 | 1:08 | Fix the floor and ceiling brackets | Floor and ceiling kit (floor bracket, leveling bolt and nut, ceiling bracket, anchors) | Floor bracket at the third pilaster (two holes, bracket, two anchors, leveling bolt and nut); the rest pinged low along the front, straight on; its ceiling bracket drilled and bolted up into the structure; the rest pinged along the ceiling |
| 5 | 1:38 | Set the panels in place | | Panels and the in-line front panel onto blocks into their brackets |
| 6 | 1:50 | Prepare the pilasters | Pilaster kit (U-bracket, sheet-metal screws, top shoe, bottom shoe) | The pilasters stand in front of the alcove; U-bracket screwed on through pilot holes in the back face (camera in through the gap between two pilasters); shoes slid onto both ends and held clear; the wall pilaster has no U-brackets |
| 7 | 2:09 | Stand the wall pilaster first | | Carried in onto its leveling bolt under its ceiling bracket; the wrench turns the nut (at the floor), the top closes into the ceiling bracket (at the ceiling); plumb line; screwed to its one-ear brackets from inside stall 1, through the door opening |
| 8 | 2:32 | Stand the other pilasters | Alcove brackets (bracket, sheet-metal screws) | Carried in; every top rises into its bracket (straight-on, rings); plumb; every door opening; pilot hole and a screw from each side through the bracket into the panel (in through a door opening, over the panel); alcove brackets from inside the end stall |
| 9 | 3:03 | Fix top and bottom | | Wrench locks the nut; screw through the ceiling bracket into the pilaster, the rest pinged; panels to the wall brackets, pinged; "No headrail: fixed at the floor and the ceiling" |
| 10 | 3:20 | Seat both shoes | | Bottom shoes down, top shoes up; a bottom shoe screwed; blocks out |
| 11 | 3:31 | Hang the doors | Door hardware (wrap-around hinge, latch, keeper, pull, coat hook, barrel nuts) | As in the steel alcove videos |
| 12 | 4:07 | Check, touch up and clean | | Push test at a pilaster; latch from outside; scratch touched up; the whole alcove |
| – | 4:22 | End card | | |

## Captions

The captions are also the narration (about 2.8 words a second). `node voiceover/extract.mjs` writes `voiceover/fca.md`: 65 lines, 0 run long.

## Technical notes

- Pilasters are made to length (floor bracket stop to ceiling bracket stop, less the raise) and prepared standing 30" in front of their line, then carried in, so the camera never needs to go above the ceiling. Every move into a stall goes through a door opening, or over a panel or a door.
- The bracket repeats in the panning shots are timed from the camera's own path (`camAt`), so each one goes on while it is in frame.
- The ceiling crosses hide as each ceiling bracket covers them (they showed through the bracket plate).
- Leveling bolts are plain rods, so nothing threaded shimmers in wide shots; the thread shows on the kit card only.
- No shared file changed except `voiceover/extract.mjs` (the new video added to its list). Stills of obd, ftcd, sad and fma checked after the change.

## Open points

- Lawyer review of the captions and labels before publishing, as for the other videos.
- Brand differences not shown: Bradley's ceiling anchor instead of a bolt into structure; Bradley's wall-hung and width-telescoping wall pilasters and Bobrick's wall post; continuous brackets; three brackets per joint (Bobrick).
- Soffits or a ceiling that steps near the walls: no source covers them; a phone question for the manufacturer on a real job.
