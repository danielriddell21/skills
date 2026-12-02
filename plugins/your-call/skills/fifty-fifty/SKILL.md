---
name: fifty-fifty
description: Narrow a long option list with facts before the user chooses. Subagents check each option against the user's stated constraints, and only options a fact rules out are set aside, with the evidence. Use when asked to narrow down, shortlist, rule out or 'fifty-fifty' the options, or when there are 4+ options and some may not fit the user's constraints. Skip when there are 2-3 options or no constraints to check against.
---
The fifty-fifty lifeline takes away wrong answers so the choice is smaller. Here facts do the taking away, and the user still chooses.

1. **List the options and the constraints.** Constraints come from the user or the codebase ("must run on Postgres 14", "no new paid service", "Node 18 only"). Each must be checkable: yes or no, backed by a fact. If you are not sure which constraints apply, ask first (`ask-dont-guess`). Never invent one.
2. **Check in parallel, read-only.** Brief one subagent per option, or per constraint when that is fewer (see `hey-you-do-it`): `scout` for facts in the codebase (versions, imports, config), `spy` for design fit. Each returns, per option and constraint: `pass | fail | unknown`, the evidence (a `file:line`, a doc link, a command's output), and one line. No opinions, no scores, no ranking.
3. **Set aside only what a fact rules out.** An option leaves the list only on a `fail` with evidence. `unknown`, a preference, a cost estimate or "probably worse" never removes an option: those stay, marked.
4. **Show it.** A before/after of the list (picture-this's `show-dont-tell`: Visualizer where it is offered, else a markdown table): every option, the ones set aside struck through with the fact that ruled each out.
5. **Ask with `your-call`** (`mcp__your-call__ask`): the options that remain, each with its evidence and any `unknown`. Name the ones set aside and why in the step's `why`, and let the user bring one back (offer it as an option marked "ruled out: <fact>"). No option is preselected.
6. **Nothing left?** Say which constraint ruled each out and ask which constraint to relax. Never relax one yourself.

Rules:
- It narrows; it never chooses. If one option is left, still ask: the user may know something the facts don't.
- Same constraints for every option, checked the same way.
- Say what was not checked (an option the subagents could not assess stays in, marked `unknown`).

Cost: one subagent run per option or per constraint. To research and vote on what is left, use `ask-the-audience`; to argue against the leader, `phone-a-friend`.

Pairs with: `ask-the-audience` (vote on what is left), `show-dont-tell` (`picture-this`), `ask-dont-guess`, `your-call`.
