#!/usr/bin/env bash
# Renders the how-to-measure video at 1440p (2560 x 1440, drawn at 1x like the detailed installation videos) in
# 5-second chunks (out/chunks/measure-*), skipping finished chunks, then joins them. Safe to rerun after an
# interruption: it picks up where it stopped.
# SHARD="k n" renders only every n-th chunk starting at k (run n of them side by side), and skips the join; a plain run
# afterwards finds every chunk done and joins them.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out/chunks
DUR=205; STEP=5
list=out/chunks/measure-list.txt
[ -n "${SHARD:-}" ] || : > "$list"
read -r SK SN <<< "${SHARD:-0 1}"
for ((s = 0; s < DUR; s += STEP)); do
  if (( (s / STEP) % SN != SK )); then continue; fi
  e=$((s + STEP > DUR ? DUR : s + STEP))
  f=measure-$(printf %03d $s).mp4
  # headless Chromium now and then drops the stage element mid-chunk; retry the chunk instead of stopping the run
  for try in 1 2 3; do
    [ -f out/chunks/$f ] && break
    rm -f out/chunks/$f.part
    Q=ao=8 node render.mjs h --page measure.html --dpr 1.3333334 --gl 1 --from $s --to $e --name chunks/$f || echo "chunk $f failed (try $try)"
  done
  [ -f out/chunks/$f ]
  [ -n "${SHARD:-}" ] || echo "file '$f'" >> "$list"
done
if [ -n "${SHARD:-}" ]; then echo "shard $SHARD done"; exit 0; fi
ffmpeg -y -loglevel error -f concat -safe 0 -i "$list" -c copy -movflags +faststart out/how-to-measure-1440p.mp4
echo "wrote out/how-to-measure-1440p.mp4"
