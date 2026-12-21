# your-call

Mod + skills for decisions.

**Tool** `mcp__your-call__ask` (Claude calls it instead of guessing; a system rule tells it when):
- 4 or fewer plain options: the built-in question dialog.
- Otherwise a card in the chat, under the question's own row (no side pane): select or multi-select with detail and pros/cons, rank (Up/Down), compare matrix, multi-step wizard with Back and review. Each option can take a tweak note; a "none fit?" box makes Claude regenerate; Skip cancels.
- `showIf` makes a step conditional on an earlier answer; changing that answer resets the steps that depended on it. The review screen's lines jump back to a step.
- Compare steps: live 0-10 weights per criterion (Claude may preset them), a ★ on the weighted leader, and weights plus leader in the result.
- Looks: colored options, a progress strip for wizards, a footer of key hints. In the thread the ask row and its result are drawn as a compact card.
- Fewer clicks: `recommended: true` marks Claude's pick with a ★ and the step's one-line `why`, but never preselects it: you always choose; your last pick for the same question is marked "last time"; a text box takes your own answer; in a single-step pane picking an option confirms it.
- Trust: an `audience` tally from `ask-the-audience` is charted in the card; compare scores are labelled as estimates unless `measured`; a toast reminds you after `idleMinutes` (5), and Claude is told there was no answer after `giveUpMinutes` (30).
- More: **veto** (✕) options you will never accept and **Propose others**; **?** asks Claude to explain an option (it re-asks with your state); **Decide later** returns "deferred"; Undo/Redo for picks and weights; a low/medium/high **how sure?** row; up to 12 options (6 shown, the rest behind "Show more"); `/decide` lists this session's decisions, `/decide <n>` puts a reopen request in the prompt box, and `/decide picture` asks Claude to draw them all as one picture (a record, not an offer).
- Options: `autoConfirm`, `rememberPicks`, `idleMinutes`, `giveUpMinutes`, `confidence`. With no answer, Claude never picks for you: after `giveUpMinutes` it does only the work that doesn't depend on the answer, then waits.
- A step may carry `viz`: bars, quadrant, tree or flow, drawn as text charts that mark your pick.

Charts in Claude's replies are drawn by Claude Code's built-in Visualizer (see `picture-this`'s `show-dont-tell` skill).

**Path rule.** The mod also adds a short section to every system prompt: Claude informs, you decide, and the path to a decision (discover with a lifeline, see it with `show-dont-tell`, end with a your-call question, nothing preselected). It is meant to make the skills fire on implicit requests without a CLAUDE.md change, but in headless evals it hasn't yet: named requests fire, implicit ones mostly don't ([`evals/results.md`](../../evals/results.md)); without the mod, use [`examples/CLAUDE.md`](../../examples/CLAUDE.md).

**Skills**
- `ask-dont-guess`: list assumptions, ask before non-trivial or irreversible actions, show what will run, report what happened.
- `phone-a-friend`: one fresh subagent (`sniper` or `spy`) plays devil's advocate against the leading option as a pre-mortem: it assumes the choice failed six months on and explains why, with evidence, when it breaks and the early warning to watch. Its case goes to you next to the option; you decide.
- `ask-the-audience`: 3-5 independent subagents (`scout`, `spy`, `sniper`) investigate read-only, then vote with evidence; the tally and the facts behind it always go to you, however one-sided.
- `fifty-fifty`: subagents check each option against your stated constraints; only options a fact rules out are set aside (with the evidence, and you can bring one back). You choose from what is left. Uses `scout` and `spy` from `who-wants-the-job` (a dependency).

**Approve-plan tool** `mcp__your-call__approve`: before doing several things the user has not seen, Claude lists them (`label`, `command`, `risk` low/medium/high, `action` read/edit/ship/delete/other). A card in the chat shows each with a tick (low and medium start ticked, high-risk and deletes start unticked), an optional note, and **Approve selected / Approve all / Reject all / Skip**. Claude does only what comes back in `approved`.

**Simple asks** need only `{question, options: ["A","B"], recommended: "A", why}` or `{question, yesno: true}`.

**With `/lgtm`** (looks-good-to-me): questions whose options include a recommended one are answered for you, and plan items the variant covers come back pre-approved (shown as "auto-approved" in the card). Everything it approves is recorded and listed by `/lgtm log`. Without that plugin nothing changes.

Mobile has no text inputs, so the boxes become buttons there (`None fit`).

