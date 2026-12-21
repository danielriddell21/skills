# matchmaker

Mod. A cheap classifier tags each prompt and adds a hidden hint for Claude. It has two halves, switched separately:

| Half | Labels | Hint | Group |
|---|---|---|---|
| **Skill hints** (`skillHints`) | `compare-or-explain-flow`, `destructive-or-ambiguous`, `narrow-options`, `weigh-options`, `second-opinion` | a direct instruction to load `picture-this:show-dont-tell`, `your-call:ask-dont-guess`, `your-call:fifty-fifty`, `your-call:ask-the-audience` or `your-call:phone-a-friend` | Glue for See it and Your call: this is how those skills fire on requests that don't name them |
| **Agent hints** (`agentHints`) | `search`, `implement`, `design`, `review`, `trivial` | which agent fits (`scout`, `engineer`, `spy`, `sniper`) or inline | Misc: routing rules live in `hey-you-do-it` |

The chip reads `✦ design → spy [Off]` (label, then who gets the work) and shows only when a hint was sent. `route: <label>` shows in the status line. **Off** stops both halves (remembered across sessions). Small chips from different plugins share one row above the prompt instead of stacking.

How a prompt gets its label: free keyword rules first (no model call, so short prompts like "push this to main" are covered too), then the classifier for longer prompts no rule matched. The hint names the skill outright ("Before you answer, load the `your-call:fifty-fifty` skill"): Claude loads a skill reliably once it is named, and only rarely when it isn't.

Options: `enabled` (true), `skillHints` (true), `agentHints` (true), `minChars` (40). Costs one small model call per prompt.
