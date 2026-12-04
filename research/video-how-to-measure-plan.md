# How to measure your restroom for toilet partitions: video plan

3:25 (205 s), 1440p, in the 3D style of the detailed installation videos. Built by `site-content/video/install-3d/measure.js` / `measure.html`, rendered by `render-all-measure.sh` (5-second chunks, `SHARD="k n"` to run shards side by side) to `out/how-to-measure-1440p.mp4` (not committed). Voice-over script: `voiceover/measure.md` (0 lines flagged LONG at 2.8 words a second).

## Why this video

Competitors' measuring and ordering clips are short, flat and get few views (One Point's 1:01 measuring clip: 448 views; Bradley's 11-year-old 3:56 still leads with 11.5K; see `research/competitor-videos/youtube-channels-2026-12-03.md`). This one shows every measurement in a 3D restroom, explains why each one matters, and ends in the quote configurator.

## Sources

- `site-content/pages/blog_how-to-measure-for-toilet-partitions.md`: measure to the finished surface, to the nearest 1/8"; width at the floor and at about door height; toilet centerlines from one side wall; obstructions and how far they stick out; ceiling height and what's above; photos with the tape in the shot; a hand sketch; what to send.
- `guides_restroom-layout.md`, `guides_ada-compliance.md`: accessible stall 60" wide, 59" deep with a floor-mounted toilet, 56" with a wall-hung one; toilet centerline 16" to 18" from the side wall or partition; 32" clear door opening, door not swinging into the minimum space; 60" turning circle; standard stalls about 36" center to center.
- `docs/abe-answers-guides-2026-12-01.md` (Abe): finished wall-to-wall first; centerlines (and "if every stall shows exactly the same width, I ask"); door widths and swing directions; ceiling height, especially floor-to-ceiling; pipes, outlets and vents in the way; the accessible centerline is the most common mistake.

## Scene

The restroom from the installation videos (`design/render3d/scene.js`), with the alcove side walls running 30" in front of the stall line so both walls show in the wide shots. Partitions are hidden while the room is measured, shown see-through for the door step and in full behind the end card. Added locally: a copper pipe beside a panel line, an outlet beside another, a vent up high, a pipe chase in the far corner. The accessible toilet is moved to 17" from the face of its future partition. Its pedestal fades out to show a wall-hung toilet in step 4.

`hardware.js` additions: `tapeMeasure()` (yellow blade with inch numbers and 1/8" ticks, hook tab, orange case; `setLength`, `place`), `phone()`, `notepad()`, `pencil()` for the "What you need" card. Dimension lines are orange overlay lines with end ticks and a value tag, like the layout lines in the installation videos.

Sample measurements on screen (fictional): 168 1/2" at the floor, 168 3/8" at door height; depth 61 1/4" and 61 3/8"; centerlines 42 1/4", 78 1/2", 114 1/2", 150 1/2"; 17" accessible centerline; ceiling 96".

## Steps

| # | Start | Title | What's shown |
|---|---|---|---|
| – | 0:00 | Title card: "How to measure your restroom / for toilet partitions / A step-by-step guide to the measurements your partition quote needs." | Room wide |
| 1 | 0:05.6 | Measure wall to wall | "What you need" card (tape measure, phone, paper, pencil); hook on the tile face close up; tape across at the floor and at door height, two dimensions that differ |
| 2 | 0:33.5 | Measure the depth | The front line dashed on the floor; tape from the back wall at both ends |
| 3 | 0:48 | Find each toilet's centerline | Centerlines marked; tape from the left wall; running dimensions from one wall, then 36" spacing; 17" from the accessible toilet to where the partition goes |
| 4 | 1:21 | Note the toilet type | Floor-mounted, then the pedestal fades (wall-hung); 59" and 56" minimum stall depths |
| 5 | 1:45 | Measure the ceiling height | Tape floor to ceiling, 96"; see-through floor-to-ceiling pilasters; drop ceiling note |
| 6 | 2:04.5 | Plan door swings and clear space | See-through partitions; swing arcs (out for the accessible door, in for the others); 32" clear opening; the minimum space; a 5-foot turning circle |
| 7 | 2:29.5 | Note anything in the way | Pipe, vent, outlet and pipe chase pinged and labelled; tile base close up; dimensions to the outlet and across the chase |
| 8 | 2:53 | Take photos and sketch the room | Phone frame, three photos (wall with the tape, floor with the tape, ceiling); a hand sketch fills in with every measurement and note; photos beside it |
| – | 3:15 | End card: "Get your quote / nextpartitions.com/get-a-quote / Have drawings or a sketch? Upload them with your quote request." | The finished row |

Captions are the narration; see `voiceover/measure.md` for the timed lines. No formal code names on screen; rules in everyday language; no signposting.

## Open points

- The lawyer reviews the wording (the accessible-stall rules, "at least 32 inches", the turning circle) before publishing, as for the other videos.
- The end card says drawings can be uploaded with the quote request; confirm the live configurator at /get-a-quote has the upload option before publishing.
- Not shown: replacing existing stalls (door-only measurements), urinal screens, the entry door itself (only mentioned in a caption).
