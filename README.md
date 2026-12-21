# danielriddell21-skills

Claude Code plugins for two jobs: **see it** (show complexity as a picture) and **your call** (hand every decision to you). Claude informs; you decide. It may choose how to draw something or which agent does the work, but never a choice about your work, code or risk, unless you opt in with `/lgtm`.

```
/plugin marketplace add danielriddell21/skills
/plugin install your-call@danielriddell21-skills
```

*Mods* hot-reload; Claude Code asks once per session to enable them.

Every path ends with you deciding:

```
your prompt ─▶ discover ─▶ see it ─▶ your call ─▶ you decide ─▶ Claude acts
               lifelines   pictures   a question   ◆            only what you approved
```

Steps that aren't needed are skipped (a simple fix goes straight to acting), but no step chooses for you.

### Do the skills trigger on their own?

Partly. A skill fires when its description matches the request, and Claude reliably uses one when you name it ("ask the audience", "phone a friend"). On implicit requests ("compare Redis, Memcached and in-memory") it often answers directly instead. What makes the path happen:

| Piece | How it reaches Claude | Needs |
|---|---|---|
| `your-call` path rule | A short section in every system prompt: the three steps, which skill fits each, and "end with a question, nothing preselected" | The `your-call` mod enabled |
| `matchmaker` skill hints | A hint per prompt naming the skill that fits | The `matchmaker` mod enabled; interactive sessions only (headless `claude -p` skips the hook) |
| Skill descriptions | Claude matching the request to a skill | Nothing; weakest on implicit requests |

Without the mods (skills only, or headless), copy the snippet in [`examples/CLAUDE.md`](examples/CLAUDE.md) into your `CLAUDE.md`: it is the same path rule.

Measured so far (headless, in an empty repo and in this repo): named requests fire reliably; implicit ones don't, with or without the path rule (see [`evals/results.md`](evals/results.md)). Until that improves, name the skill or lifeline when you want it: "picture it", "ask the audience", "fifty-fifty these", "phone a friend".

## See it

### `picture-this`

*Visualise complexity: a picture only when it earns one, and only after you pick it*

| Part | Type | What it does |
|---|---|---|
| show-dont-tell | skill | Judges complexity, says why, offers picture options (AskUserQuestion with previews), then draws the one picked: static, before/after or guided |
| Visualizer | built-in | Claude Code's own `show_widget` draws it in the thread |
| side panel / text | fallback | Mermaid in the side panel where there is no Visualizer; text in the terminal |

### `too-long-didnt-read`

*mod* — `/tldr` summary; big answers end with a small TL;DR picture (What happened / Open questions / Your options, never a verdict), drawn via `picture-this` (a dependency); modes off, on, auto, smart

## Your call

### `your-call`

*Decisions Claude asks you to make*

| Part | Type | What it does |
|---|---|---|
| ask | tool | Choice UI: select, rank, compare, wizard |
| approve | tool | Tick which planned actions may go ahead |
| /decide | command | Lists this session's decisions, reopens one, or draws them all as one picture |
| ask-dont-guess | skill | List assumptions, confirm before acting |
| phone-a-friend | skill | Devil's advocate pre-mortem: one subagent explains how the leading option failed |
| ask-the-audience | skill | 3-5 subagents investigate, vote with evidence, and the tally goes to you |
| fifty-fifty | skill | Subagents rule out options that fail your constraints, with evidence; you choose from the rest |

The three lifelines run in order before a decision: `fifty-fifty` rules out what fails a constraint, `ask-the-audience` researches and votes on the rest, `phone-a-friend` argues against the leader. Each ends in a question to you.

### `are-you-sure-bro`

*mod* — Asks before dangerous commands and writes

### `looks-good-to-me`

*The one place you hand a decision to Claude, opt-in*

| Part | Type | What it does |
|---|---|---|
| /lgtm | command | Off unless armed; for one turn, hands Claude what the variant says (safe, decide, plan, push, yolo; decide and yolo warn first) |
| lgtm | skill | Your "lgtm" approves what was just shown |

## Glue

### `matchmaker`

*mod* — Tags each prompt and adds a hint. Two halves, switched separately: **skill hints** point Claude at `show-dont-tell`, `ask-dont-guess` and the lifelines (the glue that makes those trigger on implicit requests); **agent hints** say which agent fits (misc)

## Misc

Context, cost and turn reports: useful, but outside the two jobs.

### `do-you-need-all-that`

*Keep the context window small*

| Part | Type | What it does |
|---|---|---|
| /squish | command | Prints a focused `/compact` line to run |
| where-did-my-tokens-go | skill | Audits what is eating context |
| big-read guard | hook | Blocks whole reads of big text files |
| compaction reminder | hook | Hands git state back after compaction |

### `whats-in-the-box`

*Know how full the window is*

| Part | Type | What it does |
|---|---|---|
| context bar | mod | Bar, status line, toasts, Compact chip |
| /whats-in-the-box | command | Opens the per-category context pane |

### `who-wants-the-job`

*Cheapest worker that can do the job*

| Part | Type | What it does |
|---|---|---|
| scout, engineer, spy, sniper | agent | Search, build, plan, review (haiku, sonnet, opus, opus) |
| hey-you-do-it | skill | The routing table: who does what |
| /whats-the-damage | command | Token usage by model and tool |

For a live subagent panel, use [`savvy-progress`](https://github.com/johnnyvizz/claude-kit/tree/main/plugins/savvy-progress) with `autoOpen: any`.

### `stop-you-violated-the-law`

*mod* — Toast when opus does a light job

### `tell-me-the-damage`

*mod* — Chip after each turn: files, tests, time (cost is opt-in)

Each plugin has its own README with the details.

The small status chips (route `✦`, context `■`, turn result `✓`/`✗`) share one row above the prompt; decisions use `◆`, notes `◌`.

## Development

```
scripts/validate.sh && scripts/test-shell.sh
scripts/check-mods.sh                  # claude plugin validate + test for every plugin
scripts/run-evals.sh                   # skill trigger evals (spends tokens)
```

Early: validated, unit-tested, and hook-level tested with the plugin test kit (question cards, wizard, context bar), but not yet used in a live interactive session. Skill trigger evals (`scripts/run-evals.sh`, results in `evals/results.md`): 20 of 31 pass with the path rule, and none of the implicit prompts fire in a real repo either; skills fire when named. Static overhead is roughly 1k tokens per turn (cached). MIT, see `LICENSE`.
