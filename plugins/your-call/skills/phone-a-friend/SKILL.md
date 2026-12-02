---
name: phone-a-friend
description: Call one fresh subagent to play devil's advocate against the option in the lead (your recommendation, the audience's favourite, or the user's leaning) with a pre-mortem: assume it failed and explain why. Use when asked for a second opinion, a sanity check, 'am I missing something', 'poke holes', 'devil's advocate', 'pre-mortem', 'phone a friend', or before committing to a risky or hard-to-undo choice. Skip for trivial work.
---
Everyone in the room already likes the leading option. Call a friend whose only job is to argue against it, as a pre-mortem: it is six months later, the choice failed, and the friend explains why. Hindsight that is assumed finds failures that a review looking for flaws misses. The user hears the strongest case against before they choose.

1. **Name the option in the lead** and why it leads: your recommendation, the vote leader from `ask-the-audience`, or what the user said they lean towards. If nothing leads yet, run `ask-the-audience` or `fifty-fifty` first.
2. **Brief one friend, cold** (see `hey-you-do-it`): `sniper` against code or a diff, `spy` against a design or plan. Give the goal, the constraints, the leading option and the alternatives. Brief it as a pre-mortem: "It is six months from now. We chose <the lead> and it failed. Investigate the code and docs as they are today and tell the most likely story of why it failed."
3. **Read-only, short.** The friend investigates and argues; it does not edit. Ask for 200 words at most, returning:
   ```
   how it failed: <the most likely failure story, 2-3 sentences>
   evidence: <file:line, doc link or command output that makes it likely today; 1-3 items, or "none: reasoning only">
   breaks when: <the condition under which the lead fails>
   early warning: <the first sign it is going wrong, something you could watch for>
   better then: <which alternative wins in that case, or "none">
   ```
4. **Report it straight.** Give the friend's failure story in its own words, then whether the evidence holds up (check a `file:line` it cites). Don't rebut it into nothing and don't inflate it: an objection with no evidence is labelled "reasoning only".
5. **The user decides.** Ask with `your-call` (`mcp__your-call__ask`): the leading option with the failure story, "breaks when" and the early warning on it, and the alternative the friend named. Nothing is preselected. If the failure is likely and cheap to check or guard against (a spike, a test, a metric to watch), offer that as an option too.

Rules:
- One friend, one call, one round. Don't re-dial until the friend agrees.
- The friend argues one side on purpose. Its story is an input, never a verdict, and a weak one is still worth showing: "the most likely failure was unlikely" is useful to know.

Cost: one subagent run. Use `ask-the-audience` to research and vote between options, and `fifty-fifty` to rule out options that fail a constraint.

Pairs with: `ask-the-audience` (find the lead, then test it), `fifty-fifty`, `ask-dont-guess`, `your-call`.
