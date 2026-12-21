#!/usr/bin/env bash
# Runs evals/triggers.json: for each prompt, does headless Claude invoke the skill?
# Usage: scripts/run-evals.sh [parallel=4]   (spends tokens; needs the claude CLI)
# Env: TRIGGERS (default evals/triggers.json); EVAL_REPO=<path> runs each prompt in a copy of that
# repo instead of an empty one; MAX_TURNS (default 3, or 8 with EVAL_REPO so Claude can explore first).
set -u; root="$(git rev-parse --show-toplevel)"; cd "$root"
par=${1:-4}; OUT=$(mktemp -d); WORK=$(mktemp -d)
TRIGGERS=${TRIGGERS:-evals/triggers.json}
if [[ -n "${EVAL_REPO:-}" ]]; then git clone -q --local "$EVAL_REPO" "$WORK/repo"; WORK="$WORK/repo"; MAX_TURNS=${MAX_TURNS:-8}
else (cd "$WORK" && git init -q); MAX_TURNS=${MAX_TURNS:-3}; fi
DIRS=$(for d in plugins/*/; do printf -- "--plugin-dir %s " "$root/$d"; done)
jq -r '.skills | to_entries[] | .key as $k | (.value.should[]? | [$k,"should",.]), (.value.should_not[]? | [$k,"should_not",.]) | @tsv' "$TRIGGERS" > "$OUT/cases.tsv"
run(){ local line="$1"; IFS=$'\t' read -r skill kind prompt <<<"$line"
  hit=$(cd "$WORK" && timeout 300 claude -p "$prompt" $DIRS --output-format stream-json --verbose --max-turns $MAX_TURNS --permission-mode plan 2>/dev/null \
    | jq -r 'select(.type=="assistant") | .message.content[]? | select(.type=="tool_use" and .name=="Skill") | .input.skill' 2>/dev/null | tr '\n' ' ')
  echo -e "$skill\t$kind\t$prompt\t$hit" >> "$OUT/results.tsv"; return 0; }
export -f run; export OUT WORK DIRS MAX_TURNS
tr '\n' '\0' < "$OUT/cases.tsv" | xargs -0 -P "$par" -I{} bash -c 'run "$1"' _ {}
python3 - "$OUT/results.tsv" <<'P'
import sys,collections
ok=bad=0
for l in sorted(open(sys.argv[1])):
    skill,kind,prompt,hit=(l.rstrip('\n').split('\t')+[''])[:4]
    fired=any(skill in h for h in hit.split())
    good=fired if kind=='should' else not fired
    ok+=good; bad+=not good
    print(('PASS ' if good else 'FAIL ')+f'{skill:24} {kind:10} fired=[{hit.strip()}]  {prompt[:60]}')
print(f'{ok} pass, {bad} fail')
P
