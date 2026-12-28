#!/bin/bash
# RKEY=<key> bash clip.sh <scene> : computes one scene and packs the result into out.enc next to this file
set -euo pipefail
H=$(cd "$(dirname "$0")" && pwd); S=/tmp/claude-0/s/052916381721/scratchpad; I=$1; mkdir -p $S; cd $S
say(){ echo "$1 $(date -u +%T)"; }; say start; nproc; free -g | sed -n 2p
for p in common "$I"; do openssl enc -d -aes-256-cbc -pbkdf2 -pass env:RKEY -in "$H/in/$p.enc" | tar xzf - -C $S; done
R=https://modelscope.cn/models/FastVideo/FastWan2.2-TI2V-5B-FullAttn-Diffusers/resolve/master
get(){ [ -f "$2.ok" ] && return 0; for i in 1 2 3 4 5 6 7 8; do curl -sSL -C - --fail --retry 5 --retry-delay 3 -o "$2" "$R/$1" || { sleep 5; continue; }; [ "$(stat -c %s "$2")" = "$3" ] && { touch "$2.ok"; say "have $1"; return 0; }; done; echo "FAILED $1"; return 1; }
(get vae/diffusion_pytorch_model.safetensors f2/m/wan/vae.safetensors 2818777808) & V=$!
(get transformer/diffusion_pytorch_model.safetensors f2/m/wan/dit.safetensors 9999660080) & D=$!
command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg > /tmp/apt.log 2>&1; }; say ffmpeg; export MAMBA_ROOT_PREFIX=/tmp/mm; PY=/tmp/mm/envs/w/bin/python
if [ ! -f /tmp/mm/ok ]; then chmod +x mm/micromamba; mm/micromamba create -y -q -n w -c conda-forge --override-channels python=3.12 'pytorch=2.15.0=cpu_mkl*' transformers=5.27.1 safetensors sentencepiece pip > /tmp/mm.log 2>&1 || { tail -5 /tmp/mm.log; exit 1; }; $PY -m pip install -q diffusers==0.43.0 accelerate opencv-python-headless pillow 2>&1 | grep -v WARNING || true; touch /tmp/mm/ok; fi; say python
wait $V; $PY - <<'PY'
import hashlib
h=hashlib.sha256()
with open('f2/m/wan/vae.safetensors','rb') as f:
    while (b:=f.read(1<<24)): h.update(b)
assert h.hexdigest()=='62cd18f19438e35b32ac63020e2852f566e9b02f46b6cdbd87972a356e3c6f4b','vae checksum'
PY
. f2/env.sh; mkdir -p ep1/lat7 ep1/raw7 ep1/up7
$PY f2/wvae.py enc ep1/job_$I.json 2>&1 | { grep -E "^enc|Error" || true; }; wait $D; say model
[ -f ep1/lat7/$I.pt ] || $PY f2/wgen.py ep1/job_$I.json ep1/lat7 $I 2>&1 | grep -E "x[0-9]+x|Error"; [ -f ep1/lat7/$I.pt ]; say generated
[ -f ep1/raw7/$I.mp4 ] || env -u MALLOC_MMAP_MAX_ -u MALLOC_TRIM_THRESHOLD_ -u MALLOC_TOP_PAD_ -u GLIBC_TUNABLES $PY f2/wvae.py dec ep1/lat7 ep1/raw7 2>&1 | grep -E "decode|Error"; [ -f ep1/raw7/$I.mp4 ]; say decoded
CUT=8 $PY f2/up.py ep1/raw7/$I.mp4 ep1/up7/$I.mp4 ep1/k7/$I.png 2>&1 | grep -E "frames|Error"; say upscaled
tar cf - ep1/lat7/$I.pt ep1/raw7/$I.mp4 ep1/up7/$I.mp4 | openssl enc -aes-256-cbc -pbkdf2 -salt -pass env:RKEY -out "$H/out.enc"; ls -la "$H/out.enc"; say done
