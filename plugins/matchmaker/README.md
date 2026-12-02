# matchmaker

Mod. A cheap classifier tags each prompt and adds a hidden hint for Claude. It has two halves, switched separately:

| Half | Labels | Hint | Group |
|---|---|---|---|
| **Skill hints** (`skillHints`) | `compare-or-explain-flow`, `destructive-or-ambiguous`, `second-opinion` | follow `show-dont-tell`; follow `ask-dont-guess`; use a lifeline (`fifty-fifty`, `ask-the-audience`, `phone-a-friend`) | Glue for See it and Your call: this is how those skills trigger on implicit requests |
| **Agent hints** (`agentHints`) | `search`, `implement`, `design`, `review`, `trivial` | which agent fits (`scout`, `engineer`, `spy`, `sniper`) or inline | Misc: routing rules live in `hey-you-do-it` |

The chip reads `✦ design → spy [Off]` (label, then who gets the work) and shows only when a hint was sent. `route: <label>` shows in the status line. **Off** stops both halves (remembered across sessions). Small chips from different plugins share one row above the prompt instead of stacking.

Options: `enabled` (true), `skillHints` (true), `agentHints` (true), `minChars` (40). Costs one small model call per prompt.
