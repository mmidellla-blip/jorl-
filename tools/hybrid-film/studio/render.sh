#!/usr/bin/env bash
# Final 1080p frames -> local/film/<film>/NNNN.jpg. Finished frames are skipped, so rerun the same command after an interruption.
#   bash studio/render.sh seq num ko en make
cd "$(dirname "$0")/.." || exit 1
B=$(ls local/blender/*/blender.exe | head -1); rc=0
for f in "$@"; do
  for try in 1 2 3; do  # a GPU driver hiccup only costs the current frame
    "$B" -b --factory-startup --python-exit-code 3 -P studio/films.py -- "$f" "local/film/$f" 2>&1 | grep -a --line-buffered "^FRAME\|^DONE\|Error\|, line" >> "local/film/render-$f.log"
    [ "${PIPESTATUS[0]}" = 0 ] && break
  done
  [ "$(tail -1 "local/film/render-$f.log" | cut -c1-4)" = DONE ] && echo "$f complete" || { echo "$f FAILED"; rc=1; }
done
exit $rc
