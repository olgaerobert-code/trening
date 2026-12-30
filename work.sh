#!/bin/bash
# RKEY=<key> bash work.sh <worker name> [first scene] : takes scenes from in/order.txt one after another, computes them, pushes out/<scene>.enc to this worker's branch
# stops by itself after about 80 minutes ("RUN ME AGAIN") or when nothing is left ("QUEUE EMPTY")
set -uo pipefail
H=$(cd "$(dirname "$0")" && pwd); S=/tmp/claude-0/s/052916381721/scratchpad; W=$1; FIRST=${2:-}; BR=claude/susza2-$W; BASE=claude/susza2; T0=$(date +%s); mkdir -p $S; cd $S
say(){ echo "$1 $(date -u +%T)"; }; say start; nproc; grep -c amx_bf16 /proc/cpuinfo; grep -q amx_bf16 /proc/cpuinfo || { echo "SLOW CPU"; exit 0; }
dec(){ openssl enc -d -aes-256-cbc -pbkdf2 -pass env:RKEY -in "$1" | tar xzf - -C $S; }
g(){ git -C "$H" "$@"; }
push(){ for k in 1 2 3 4 5; do g push -q origin HEAD:refs/heads/$BR 2>&1 | grep -vE "^remote|negotiat" ; [ "$(g ls-remote origin refs/heads/$BR | cut -f1)" = "$(g rev-parse HEAD)" ] && return 0; sleep $((k*4)); done; echo "PUSH FAILED"; return 1; }
commit(){ g add "$1" && g commit -q -m "$2" -m "Co-Authored-By: Claude <noreply@anthropic.com>"; }
setup(){
  dec "$H/in/common.enc"; R=https://modelscope.cn/models/FastVideo/FastWan2.2-TI2V-5B-FullAttn-Diffusers/resolve/master
  get(){ [ -f "$2.ok" ] && return 0; for i in 1 2 3 4 5 6 7 8; do curl -sSL -C - --fail --retry 5 --retry-delay 3 -o "$2" "$R/$1" || { sleep 5; continue; }; [ "$(stat -c %s "$2")" = "$3" ] && { touch "$2.ok"; say "have $1"; return 0; }; done; echo "FAILED $1"; return 1; }
  (get vae/diffusion_pytorch_model.safetensors f2/m/wan/vae.safetensors 2818777808) & V=$!
  (get transformer/diffusion_pytorch_model.safetensors f2/m/wan/dit.safetensors 9999660080) & D=$!
  command -v ffmpeg >/dev/null || { apt-get update -qq && apt-get install -y -qq ffmpeg > /tmp/apt.log 2>&1; }
  export MAMBA_ROOT_PREFIX=/tmp/mm
  if [ ! -f /tmp/mm/ok ]; then chmod +x mm/micromamba; mm/micromamba create -y -q -n w -c conda-forge --override-channels python=3.12 'pytorch=2.15.0=cpu_mkl*' transformers=5.27.1 safetensors sentencepiece pip > /tmp/mm.log 2>&1 || { tail -5 /tmp/mm.log; return 1; }; /tmp/mm/envs/w/bin/python -m pip install -q diffusers==0.43.0 accelerate opencv-python-headless pillow 2>&1 | grep -v WARNING; touch /tmp/mm/ok; fi; say python
  wait $V || return 1; wait $D || return 1
  [ -f f2/m/wan/sum.ok ] || { echo "62cd18f19438e35b32ac63020e2852f566e9b02f46b6cdbd87972a356e3c6f4b  f2/m/wan/vae.safetensors" | sha256sum -c --quiet && touch f2/m/wan/sum.ok || return 1; }; say model
}
next(){ # prints a scene nobody has claimed yet
  g fetch -q --depth 1 --filter=blob:none origin "+refs/heads/$BASE:refs/q/base" "+refs/heads/$BASE-*:refs/q/w/*" 2>/dev/null; C=" $(for r in $(g for-each-ref --format='%(refname)' refs/q/w); do g ls-tree --name-only $r claim/ 2>/dev/null; done | sed 's#claim/##' | tr '\n' ' ')"
  [ -n "$FIRST" ] && [[ "$C" != *" $FIRST "* ]] && { echo $FIRST; return; }
  for s in $(g show refs/q/base:in/order.txt); do [[ "$C" == *" $s "* ]] || { echo $s; return; }; done; }
one(){ I=$1; PY=/tmp/mm/envs/w/bin/python; mkdir -p f7/lat f7/raw f7/up /tmp/pk
  g show refs/q/base:in/$I.enc > /tmp/pk/$I.enc && dec /tmp/pk/$I.enc || return 1; . f2/env.sh; NM="env -u MALLOC_MMAP_MAX_ -u MALLOC_TRIM_THRESHOLD_ -u MALLOC_TOP_PAD_ -u GLIBC_TUNABLES"
  $PY f2/wvae.py enc f7/job_$I.json 2>&1 | grep -E "Error"; [ -f f7/lat/$I.pt ] || $PY f2/wgen.py f7/job_$I.json f7/lat $I 2>&1 | grep -E "x[0-9]+x|Error"; [ -f f7/lat/$I.pt ] || return 1; say "$I generated"
  mkdir -p f7/l_$I; ln -sf $S/f7/lat/$I.pt f7/l_$I/$I.pt; [ -f f7/raw/$I.mp4 ] || $NM $PY f2/wvae.py dec f7/l_$I f7/raw 2>&1 | grep -E "decode|Error"; [ -f f7/raw/$I.mp4 ] || return 1; say "$I decoded"
  CUT=8 $PY f2/up.py f7/raw/$I.mp4 f7/up/$I.mp4 f7/k7/$I.png 2>&1 | grep -E "frames|Error"; [ -s f7/up/$I.mp4 ] || return 1
  mkdir -p "$H/out"; tar cf - f7/up/$I.mp4 | openssl enc -aes-256-cbc -pbkdf2 -salt -pass env:RKEY -out "$H/out/$I.enc"; commit out/$I.enc "Encrypted scene $I" && push && rm -rf f7/raw/$I.mp4 f7/l_$I f7/lat/$I.pt; }
setup || { echo "SETUP FAILED"; exit 1; }
while :; do
  I=""; [ -f f7/now ] && I=$(cat f7/now); mkdir -p f7
  if [ -z "$I" ]; then I=$(next); if [ -z "$I" ]; then g cat-file -e refs/q/base:in/open 2>/dev/null || { say "QUEUE EMPTY"; exit 0; }; [ $(( $(date +%s) - T0 )) -gt 4800 ] && { say "RUN ME AGAIN"; exit 0; }; sleep 40; continue; fi; mkdir -p "$H/claim"; date -u +%FT%TZ > "$H/claim/$I"; commit claim/$I "Claim scene $I"; push || exit 1; echo $I > f7/now; fi
  say "$I begin"; one $I || { echo "SCENE $I FAILED"; exit 1; }; rm -f f7/now; FIRST=""; say "$I done"
  [ $(( $(date +%s) - T0 )) -gt 4800 ] && { say "RUN ME AGAIN"; exit 0; }
done
