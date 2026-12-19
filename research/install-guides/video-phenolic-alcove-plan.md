# Phenolic partitions in an alcove (overhead braced): video plan

A detailed installation overview, 4:36 (276 s), at 1440p, in the same style as the other detailed videos.

It combines two existing videos:
- **The phenolic video** (`install-phd.*`):
  - thin solid parts with a black core edge;
  - U-brackets whose opening fits the part;
  - floor L-brackets and a leveling bolt;
  - pilot holes that stop short;
  - through-bolts with barrel nuts;
  - through-bolted hinges and keeper;
  - shoes screwed on last.
- **The steel alcove video** (`install-sad.*`):
  - three walls;
  - the wall pilaster goes up first, on one-ear brackets;
  - an alcove pilaster joined in line to a fixed front panel at the right wall;
  - the headrail cut wall to wall and lowered over the tops.

The competitor's phenolic install video is their most watched (117k views), and they also have a phenolic alcove video. This one aims to be clearly better with:
- spoken captions;
- labels on every part;
- realistic hardware;
- a kit card before each new set of parts;
- each fastener shown in close-up.

Files:
- Built by `site-content/video/install-3d/install-pha.js` and `install-pha.html`.
- Rendered by `render-all-pha.sh` to `out/install-phenolic-alcove-1440p.mp4`, which is not committed.
- Research: `phenolic-alcove-check.md` (new), `phenolic-check.md`, `steel-alcove-check.md` and `consensus.md`.

## What the research changed

- **The in-line end is bolted through.**
  - Two **alcove clips** go across the back of the joint between the alcove pilaster and the front panel, near the top and bottom.
  - Each clip is through-bolted, with a barrel nut on the front face and a screw from the back. This follows Global's phenolic alcove sheet; Bradley's through-bolted alcove bracket works the same way.
  - The clips get their own kit card.
- **The front panel is bolted to its one-ear brackets on the right wall**, and **the wall pilaster to its one-ear brackets on the left wall**. Both are through-bolted (Bradley, Global). Steel used sheet-metal screws here.
- **The wall pilaster still stands on its own floor bracket**, with a leveling bolt. A narrow pilaster takes one bracket, on the side away from the wall. It is bolted to that bracket from the front, as every phenolic pilaster is.
- **Headrail:**
  - Cut wall to wall, with a bracket on each side wall.
  - Lowered over the tops, because both ends are closed.
  - Screwed into the back of every pilaster through a pilot hole (Bradley, Bobrick).
  - The phenolic video's saddle brackets on each pilaster top aren't used here, because the alcove sources fix the rail straight to the pilaster.
  - No end cap.
- **No touch-up step.** Phenolic has no paint to touch up, so step 12 is "Check and clean", as in the phenolic video.

## Steps, times, kit cards, close-ups

| # | Start | Step | Kit card | Close-ups (straight-on medium shots with pulsing rings for the fast repeats) |
|---|---|---|---|---|
| – | 0:00 | Title: "Phenolic partitions / In an alcove, overhead braced: how they go together" + "A step-by-step overview of the toilet partition installation process." | | The alcove, wide |
| 1 | 0:06 | Check the alcove and the parts | Solid phenolic (cut sample, dark core); Panels are the thinner part (panel, pilaster, door lying flat) | Wall to wall at three heights; backing in the side walls |
| 2 | 0:26 | Lay out the stalls | | Pilaster line wall to wall, panel lines, lines up all three walls |
| 3 | 0:38 | Fix the wall brackets | Wall bracket kit (U-bracket, one-ear bracket, screws, wall plugs) | U-bracket on the back wall: drill, plug, bracket, screws; the rest pinged straight on; one-ear bracket on the left wall in close-up; the right wall's pair pinged |
| 4 | 1:08 | Fix the floor brackets | Floor brackets (L-bracket, screws, floor plugs) | Third pilaster's two L-brackets: drill, plug, bracket, screw; the rest pinged along the front line; the wall pilaster's single bracket |
| 5 | 1:24 | Set the panels in place | | Panels and the in-line front panel onto blocks into their brackets |
| 6 | 1:37 | Prepare the pilasters | Pilaster kit (U-bracket, screws, leveling bolt, shoe) | Shoe held up; leveling bolt into the foot; U-bracket screwed on through pilot holes; the wall pilaster with no U-brackets |
| 7 | 2:00 | Stand the wall pilaster first | | Stood and leveled; plumb line with the wall gap; bolted through its one-ear bracket from inside stall 1; bolted to its floor bracket from the front |
| 8 | 2:20 | Stand and bolt the pilasters | Through-bolts (barrel nut, screw); Alcove clips (clip, barrel nuts, screws) | Level line across the tops; plumb; every door opening; drilled through with the bracket as the guide, barrel nut in, screw from the other side; alcove clip bolted through from behind; floor bracket bolts |
| 9 | 3:00 | Fit the headrail wall to wall | Headrail kit (headrail, wall brackets, screws, wall plugs) | Cut-to-fit dimension; bracket on the right wall; rail lowered; pilot hole and screw into the back of a pilaster; the wall end, no end cap |
| 10 | 3:26 | Lower and fix the shoes | | Shoe lowered and screwed to the pilaster |
| 11 | 3:36 | Hang the doors | Door hardware (hinge, latch, keeper, pull, coat hook, barrel nuts) | Hinge halves bolted through the wall pilaster; door halves bolted through the door; latch, keeper, coat hook, pull; the door swings shut; even gaps |
| 12 | 4:14 | Check and clean | | Latch from outside; the whole alcove |
| – | 4:27 | End card | | |

**Fasteners in close-up at least once:**
- wall plug and screw;
- floor plug and screw;
- leveling bolt;
- pilot-hole screw;
- barrel nut and screw;
- the one-ear bracket bolt;
- the alcove clip bolt;
- the floor bracket bolt;
- the headrail screw;
- the shoe screw;
- hinge bolts and nuts;
- latch screws;
- keeper.

## Captions

The captions are also the narration, at about 2.8 words a second. `node voiceover/extract.mjs` writes `voiceover/pha.md`: 64 lines, 547 words, 0 run long. Captions say what to do in everyday words, with no signposting. Hardware stays generic.

## Technical notes

- **Geometry:**
  - The alcove layout (side walls returning 20" in front, the alcove pilaster, the 30" in-line front panel) is the same as `install-sad.js`.
  - The thicknesses and finish are the same as `install-phd.js`: panel 0.5, pilaster and door 0.75, grey faces, black core edges.
- **Pilasters** are prepared raised, then lowered: the wall pilaster in step 7, the rest in step 8. The same as the steel alcove video.
- **Labels:**
  - Every label was checked on a still, and every one stays inside the frame.
  - The wall pilaster's label in step 6 is anchored low so it stays in frame.
  - The camera holds on the keeper until its label goes.
- **Shared files:** none changed except `voiceover/extract.mjs` (the new video added to its list). Stills of obd, phd, sad and fma were checked afterwards and are unchanged.
- **Rendering:** at 1440p (gl 1, ao 8) in 5-second chunks. `SHARD="k n"` renders every n-th chunk, so several workers can run side by side; a plain run afterwards joins the chunks.

## Open points

- The lawyer reviews the captions and labels before publishing, as for the other videos.
- **Brand differences not shown:**
  - Bradley's stirrup alcove bracket instead of clips.
  - Bobrick's pilot-hole-only fixing, with no hardware outside the stall.
  - Metpar through-bolting the headrail.
  - Bradley standing the pilaster in a shoe screwed to the floor.
  - Continuous brackets.
  - Factory threaded inserts.
