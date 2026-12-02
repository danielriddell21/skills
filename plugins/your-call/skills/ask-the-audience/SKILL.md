---
name: ask-the-audience
description: Research a decision with 3-5 independent subagents: each investigates read-only, then votes with evidence, and the tally goes to the user. Use when asked to poll, vote, survey agents, 'ask the audience', research or investigate options before deciding, or when 2-5 options are genuinely close and a wrong pick is costly. Skip for clear-cut choices.
---
One opinion can be wrong, and an opinion without evidence is a guess. Send an audience that looks before it votes: the user gets the facts and how contested the choice is, then decides.

1. **Frame one question** with 2-5 labelled options (A, B, C...), the shared context, and what to check (the code paths, the docs, the constraints). Same text for every voter; no hint of your preference. Many options, or some that may not fit at all? Run `fifty-fifty` first.
2. **Pick 3-5 voters, in parallel, no cross-talk** (see `hey-you-do-it`): `scout` for facts in the codebase, `spy` for design and tradeoffs, `sniper` for risks in code. Mix them, and give each a lens if it helps (cost, risk, simplicity, maintainability). Identical voters agreeing is weak evidence.
3. **Each voter investigates, then votes.** Read-only, no edits. It returns:
   ```
   vote: <letter>; confidence: low|med|high
   evidence: <file:line, doc link or command output; 1-3 items>
   why: <one sentence tying the evidence to the vote>
   ```
   A vote with no evidence is counted as `unbacked`.
4. **Tally and show it** in the reply as a markdown table (option, votes, unbacked, strongest evidence), most votes first, with the evidence linked or quoted. Where Claude Code's Visualizer (`mcp__visualize__show_widget`) is available, add a small bar chart of the tally under it.
5. **Put it to the user, always.** The audience informs; the user decides, however one-sided the vote.
   - Say how contested it is: "4 of 5 for A" is lopsided, "2-2-1" is a split, unbacked or low-confidence votes mean nobody is sure. Name the main dissent and its evidence.
   - Where voters found conflicting facts, show both; don't settle it yourself.
   - Ask with `your-call` (`mcp__your-call__ask`): the options, the tally as `audience: {votes: {optionId: count}}` on that step, and each option's strongest evidence. You may mark the vote leader `recommended`; it is shown, never preselected.
   - Never act on the winner without the user's pick. Never present a vote as proof.
6. **Cap at 5 voters, one round.** Don't re-poll until you get the answer you wanted.

Cost: N subagent runs, each reading some of the codebase. Use `phone-a-friend` to test the leader with a devil's advocate, and `fifty-fifty` to rule out options that fail a constraint.

Pairs with: `fifty-fifty` (narrow with facts first), `phone-a-friend` (argue against the leader), `show-dont-tell` (`picture-this`), `ask-dont-guess`.
