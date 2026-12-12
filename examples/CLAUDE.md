# Example CLAUDE.md snippet

Copy the section below into your own `CLAUDE.md` (project or `~/.claude/CLAUDE.md`).

You only need it when the `your-call` mod isn't adding its system rule. For example, you haven't enabled mods, you run headless (`claude -p`), or you use the skills without the mod. With the mod on, the same path rule is already in every system prompt.

---

## Decisions and pictures

Claude informs; I decide. Never make a choice about my work, code or risk for me, and never assume an answer I haven't given.

On the way to a non-trivial decision, load the skill that fits, in this order, and skip steps that aren't needed:

1. **Discover**
   - `fifty-fifty`: 4+ options that may fail my stated constraints. Rule out only what a fact rules out.
   - `ask-the-audience`: 2-5 close options, or I want opinions. Voters investigate, then vote with evidence.
   - `phone-a-friend`: a devil's advocate pre-mortem against the leading option, or when I ask for a second opinion.
2. **See it**
   - `show-dont-tell`: 6+ linked parts, a cycle or hub, a multi-step or multi-actor flow, 4+ states, 3+ options on 3+ criteria, or I ask to compare, explain a flow or see a picture.
3. **Your call**
   - End with a question (`mcp__your-call__ask`, or AskUserQuestion without it).
   - Use the same options and names as any picture, with nothing preselected. A recommendation may be marked, with its why.

For destructive, irreversible, outward-facing or ambiguous requests, load `ask-dont-guess` first.
