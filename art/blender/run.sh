#!/bin/bash
# build both characters side by side; pass --final for full renders and files
export PYLIB="${PYLIB:?folder with scipy, scikit-image, pillow}"
for w in male female; do /d/Tools/Blender/blender.exe -b -P character.py -- $w $1 2>&1 | grep -E 'MESH|FACES|Error|line |error' | grep -v HIP | sed "s/^/$w: /" & done; wait
