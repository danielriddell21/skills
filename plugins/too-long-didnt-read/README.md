# too-long-didnt-read

Mod. The command is still `/tldr`. **Depends on `picture-this`**: its `show-dont-tell` skill is how Claude picks and draws the picture (installing this plugin installs it).

- `/tldr` summarizes Claude's last answer as What happened / Open questions / Your options (one small model call). It lays out choices, never a verdict: you decide. It answers in the thread as text.
- **Big answers end with a TL;DR picture.** In `auto` and `smart` mode (smart is the default), Claude is told to end a big answer with a small TL;DR picture, and picks the one that fits what it said: bars for scored options, a flow for a plan, before/after for a change, a small graph for parts and links, otherwise a What happened / Open questions / Your options tree. Options, never a winner. It draws it with Claude Code's built-in Visualizer (`show_widget`) when the request offers it, or as text when it doesn't (terminal, VS Code).
- **Toast as a safety net.** If an answer was big enough and Claude drew no TL;DR, a three-line toast (at most 40 columns a line) shows instead. With the option `picture: false` it is always the toast.

`/tldr off|on|auto|smart` sets the mode, remembered across sessions:
- **off**: nothing automatic.
- **on**: every answer uses the short shape (system prompt section).
- **auto**: a summary after any answer over 400 characters.
- **smart** (default): short shape for substantive answers, plus a summary only for big turns (1,200+ characters, 15+ lines, or 5+ tool calls).

Options: `defaultMode`, `picture`. The status line shows the mode as `tldr smart`.
