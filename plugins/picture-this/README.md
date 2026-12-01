# picture-this

Skill. Visualise complexity and big ideas: Claude judges whether something is complex enough for a picture, tells you why ("9 services, 14 calls, a retry cycle"), offers 2-3 picture options (a native AskUserQuestion with a text preview of each), and draws only the one you pick, with Claude Code's built-in Visualizer.

```
/plugin install picture-this --marketplace danielriddell21/skills
```

- **The gate:** draw only past a threshold: 6+ linked parts, a cycle or hub, 5+ steps with branches or 3+ actors, 4+ states, 3+ options on 3+ criteria, a change across 5+ dependent files, or an idea that needs stages. Below it, text. Asking for a picture skips the offer.
- **Three modes, for one idea or several options:**

  | Mode | One idea | Options |
  |---|---|---|
  | Static: the shape | graph (hot parts, heat), sequence, flow, swimlane, tree, treemap, matrix, sankey | radar, scatter/quadrant, markdown table |
  | Before / after: what changes | Today / After panels on one layout, a graph with diff marks | Today / A / B panels |
  | Guided: step by step | tour (Back / Next), storyboard, replayed sequence, zoomable graph, timeline | a tour across the options |

**Skill:** `show-dont-tell`: the gate, the offer, and which route draws it.

**Examples:** [docs/mockups.html](docs/mockups.html) mocks up eight cases (offer then draw, too simple, asked for, tour, before/after, options, tldr, ask-the-audience) on the desktop app and in the terminal. Download it and open it in a browser.

## How it draws

The first route that works:

| Route | When | What you get |
|---|---|---|
| **Visualizer** (`mcp__visualize__show_widget`) | Claude Code offers it (desktop app, on plans that include it) | An inline widget under the answer: SVG or HTML, themed by the host, with tour, zoom and replay controls inside the widget |
| **Side panel** (`SendUserFile`, `.mmd`) | no Visualizer, but an app (desktop, web, mobile) | A Mermaid diagram the app draws with pan and zoom; a self-contained `.html` page for a guided demo Mermaid can't do |
| **Text** | terminal, VS Code | A markdown table or a text diagram (`A ──▶ B`, `├─ x`) |

## What changed in 0.8.0

picture-this is now a skill only. The mod that drew pictures itself (```ui blocks, the `mcp__picture-this__show` tool, its layout and SVG code, theme and skins colour tables) is gone: Claude Code's own Visualizer draws in the thread instead, themed by the host and without a size limit. Old ```ui blocks now show as code. In the terminal and VS Code, pictures are text, not drawn blocks and shading. `too-long-didnt-read` still depends on it: after big answers Claude ends with a TL;DR picture, picked and drawn the same way.
