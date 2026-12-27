#!/bin/bash
# RKEY=<key> bash run.sh <shot> <first-last> : renders the frames of one scene and packs them into out.enc
set -euo pipefail
H=$(cd "$(dirname "$0")" && pwd); E=/tmp/claude-0/s/052916381721/scratchpad/ep1; mkdir -p "$E" /tmp/rout
date -u +"start %T"; nproc
openssl enc -d -aes-256-cbc -pbkdf2 -pass env:RKEY -in "$H/in.enc" | tar xzf - -C "$E"
[ -x /tmp/bl/bin/python ] || uv venv -q -p 3.11 /tmp/bl
uv pip install -q -p /tmp/bl/bin/python bpy==4.5.18 numpy==1.26.4 pillow
date -u +"installed %T"
cd "$E"; /tmp/bl/bin/python ep.py "$1" /tmp/rout 45 8 "$2" 2>&1 | grep --line-buffered -E "^FRAME|Error" || true
/tmp/bl/bin/python - <<'PY'
import glob
from PIL import Image
F=sorted(glob.glob('/tmp/rout/*_???.png'))
for f in F: Image.open(f).convert('RGB').save(f[:-3]+'jpg',quality=98,subsampling=0)
print('frames',len(F))
PY
tar cf - -C /tmp/rout $(cd /tmp/rout && ls *_???.jpg) | openssl enc -aes-256-cbc -pbkdf2 -salt -pass env:RKEY -out "$H/out.enc"
ls -la "$H/out.enc"; date -u +"done %T"
