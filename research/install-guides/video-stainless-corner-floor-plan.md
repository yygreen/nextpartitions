# Stainless steel partitions in a corner, floor mounted (no headrail): video plan

Detailed installation overview, 4:32 (272 s), 1440p, same style as the other detailed videos. No competitor shows stainless in an in-corner, floor mounted layout. It combines:

- `install-lcd.*`: the in-corner layout (side wall on the left only, `scene.js` layout `'corner'`); wall pilaster first; door openings set from it out to the open end; an end panel from the back wall to a 12" end pilaster, on one-ear brackets on its stall side so none show outside.
- `install-fmd.*` / `install-fma.*`: floor mounted. Threaded anchors with a shoe clip, clamping washer and nut; leveling nuts and washers set to one level line from the highest point of the floor; pilasters prepared raised, then lowered onto the anchors; washer and top nut finger tight until plumb, then tightened; no headrail; a push test. Floor anchors are threaded up close and a plain rod beyond 30", so they don't flicker in wide shots.
- `install-psd.*` / `install-sad.*`: steel construction. Shells over a honeycomb core, reinforced where hardware fixes; two-ear brackets on the back wall, one-ear brackets at the side wall; U-brackets on pilasters; sheet-metal screws into pilot holes through one face only; wrap-around hinges bolted through the pilaster.

Built by `site-content/video/install-3d/install-scf.js` / `install-scf.html`, rendered by `render-all-scf.sh` (5-second chunks, `SHARD="k n"` for parallel workers) to `out/install-stainless-corner-floor-1440p.mp4` (not committed). Research: `stainless-corner-floor-check.md` (new), `steel-check.md`, `in-corner-check.md`, `floor-mounted-check.md`, `floor-mounted-alcove-check.md`, `consensus.md`.

## What the research changed

- **Nothing extra at the free end.** No floor mounted source asks for a stiffener, an extra anchor, a heavier end pilaster, an end-panel-to-floor fixing or a run-length limit at an open end (Bradley 500, Global floor anchored, Hadrian, AMPCO, Bobrick TB-46, ASI Global spec, UFGS). The video shows an ordinary 12" end pilaster on two anchors like the others, the end panel on two one-ear brackets at each end, and a push test on the end pilaster. The only stated condition for leaving the tops free is the floor (structural concrete), said in step 1.
- **End panel set back** from the end pilaster's outer edge (Bobrick design notes: required for floor anchored). The model already sets it back; the closing label says so.
- **Along the grain.** Bobrick (TB-21, TB-60) and Bradley's stainless cleaning sheet say to wipe and rub along the grain; this corrects `steel-check.md`, which found no source for it. Step 12 wipes fingerprints off with a cloth moving up and down, and blends a light scratch out with a fine non-metallic pad moving up and down.
- **No paint on stainless.** The touch-up paint pen of the powder coated videos is gone; scratches are buffed along the grain (ASI Accurate, General Partitions; BSSA).
- **No steel wool or bleach** (Bobrick, Bradley, Global, BSSA): in the last caption.
- **Film stays on until handover** (ASI Global spec; ASSDA: don't leave it on for weeks): step 1 caption and label.
- **Same build as powder coated steel** (Bradley, Global, AMPCO, Hadrian publish one procedure for both): the material card and step 1 say "stainless steel shells over a honeycomb core".
- Grain direction on the parts isn't stated by any partition source; the model runs it up and down (our choice).

## Steps, times, kit cards, close-ups

| # | Start | Step | Kit card | Close-ups (straight-on medium shots, pulsing rings where many parts go on) |
|---|---|---|---|---|
| – | 0:00 | Title: "Stainless steel partitions / In a corner, floor mounted: how they go together" + "A step-by-step overview of the toilet partition installation process." | | The corner, wide |
| 1 | 0:06 | Check the room and the parts | Stainless steel (brushed sample, honeycomb core, reinforced pilaster) | Backing in the side wall and the back wall; sound concrete floor; the room, "Film stays on until handover" |
| 2 | 0:30 | Lay out the stalls | | Pilaster line from the side wall, panel lines including the end panel's (from the drawings), anchor crosses, lines up the walls |
| 3 | 0:42 | Set the floor anchors | Floor anchor kit (threaded anchor, shoe clip, nuts, washers) | Third pilaster's two anchors: drill, anchor, shoe clip, washer and clamping nut, leveling nut and washer; the rest pinged along the front; low shot with the level line |
| 4 | 1:09 | Fix the wall brackets | Wall bracket kit (two-ear, one-ear, screws, wall plugs) | Two-ear bracket close-up; the back wall straight on right to left with rings, the end panel's one-ear brackets on its stall side first; one-ear bracket on the side wall for the wall pilaster |
| 5 | 1:35 | Set the panels in place | | Panels onto blocks; the end panel goes in last, seen from the open end |
| 6 | 1:47 | Prepare the pilasters | Pilaster kit (U-bracket, one-ear bracket, sheet-metal screws, leveling bracket, shoe) | U-bracket through pilot holes in the back face; leveling bracket on the reinforced foot; shoe taped up; the end pilaster's one-ear brackets on the stall side, from above the tops |
| 7 | 2:10 | Stand the wall pilaster first | | Lowered onto its anchor; washer and top nut (pilaster see-through); plumb line; screwed to its one-ear brackets from inside stall 1 |
| 8 | 2:29 | Lower the other pilasters | | Top nuts at the third pilaster's foot; level across two tops; plumb; door openings dimensioned from the wall pilaster; pilot hole and a screw from each side; the end panel screwed to its bracket, seen from above the last stall |
| 9 | 3:05 | Tighten and test | | Wrench on the end pilaster's top nuts; blocks out; the whole run from the open end ("No headrail"); push test on the end pilaster |
| 10 | 3:23 | Lower the shoes | | Shoe snapped over its clip |
| 11 | 3:31 | Hang the doors | Door hardware (wrap-around hinge, latch, keeper, pull, coat hook, barrel nuts) | As in the floor mounted alcove video |
| 12 | 4:09 | Check and clean | | Latch from outside; fingerprints wiped along the grain; a light scratch blended out with a fine pad along the grain; the whole corner from the open end |
| – | 4:22 | End card | | |

## Captions

The captions are also the narration (about 2.8 words a second). `node voiceover/extract.mjs` writes `voiceover/scf.md`: 62 lines, 0 run long.

## Technical notes

- Brushed stainless is a shared canvas texture (fine vertical streaks in a roughness map and a soft normal map) on world-scale UVs, so the grain is the same size on pilasters, panels and doors and runs up and down; mipmaps keep wide shots calm.
- Fingerprints and the scratch are decals on the second door's outside face; the cloth and pad are simple shapes animated up and down over them.
- Camera moves into and out of the last stall go over the pilaster tops (70"); the end panel's screw is filmed from above the stall.
- Labels are clamped inside the frame vertically as well as horizontally.
- Shared files: only `voiceover/extract.mjs` (the new video added to its list). `scene.js` and `hardware.js` are unchanged, so the other videos are unaffected (stills of obd, fmd, sad, fma and lcd checked).

## Open points

- Lawyer review of captions and labels before publishing, as for the other videos.
- "Pad" wording: Bobrick and Bradley allow a non-metallic pad along the grain on satin finishes; ASSDA advises against pads for routine cleaning. The video uses the pad only for a scratch, not for cleaning.
- Drill dust: iron particles from installation can leave rust spots (Bobrick, Bradley, BSSA). Not captioned for lack of time; a candidate for a product-page care note.
- Not shown: Bradley's telescoping or wall-hung wall pilaster, continuous brackets, Global's U-bracket version of the end panel joint at the pilaster, textured stainless patterns.
