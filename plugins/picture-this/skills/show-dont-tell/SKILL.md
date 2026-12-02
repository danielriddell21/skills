---
name: show-dont-tell
description: Visualise complexity and big ideas. Use when an answer involves many connected parts (services, modules, call chains, dependencies), a multi-step or multi-actor flow, a cycle or fan-out, a state machine, or several options weighed on several criteria; a big idea or design to explain in stages; also when the user asks for a diagram, walkthrough, demo or picture. Judge whether it is complex enough, offer picture options, draw the one picked. Skip for simple answers.
---
A picture earns its place only when the thing is too complex to hold in your head from prose. Work through four steps.

## 1. Is it complex enough?
Count what the answer has to convey. Draw only if **one** of these holds:

| Signal | Threshold |
|---|---|
| Parts with links between them (services, modules, tables, classes) | 6+ parts and 6+ links |
| Shape that prose hides | any cycle, a hub with 4+ links, a fan-out/fan-in |
| Steps | 5+ with a branch, retry or loop, or 3+ actors handing off |
| States | 4+ states with transitions |
| Options weighed | 3+ options on 3+ criteria |
| Size of a change | touches 5+ files or modules that depend on each other |
| A big idea | an architecture, design or concept that only makes sense built up in 3+ stages |

Below that, answer in text and stop: no offer, no picture. Never offer for a fact, a fix, a single step, or two options.

## 2. Tell the user and offer options (skip if they already asked for a picture)
Answer first in text. Then one line saying what makes it complex, with the numbers: "This is 9 services, 14 calls, and a retry cycle between Cart and Queue."

Offer 2–3 pictures that fit, plus "Text is fine". Use **AskUserQuestion** when you have it: one question, header `Picture`, each option a picture with a `preview` that is a 3–6 line text sketch of it (`API ─▶ Auth, Cart`, `1. Client → API: login`), the best fit first and marked `(Recommended)`. Without AskUserQuestion, end the answer with one line naming the options and wait.

Pick from three **modes**, for **one idea** or **several options**:

| Mode | One idea | Several options |
|---|---|---|
| **Static**: the shape | graph (hot parts, heat), sequence, flow, swimlane, tree, treemap, matrix, sankey | radar, scatter with quadrants, a markdown table |
| **Before / after**: what changes | Today and After side by side on one layout; a graph with diff marks (a PR's blast radius) | Today, Option A, Option B |
| **Guided**: step by step | a tour (Back / Next), a storyboard (every step at once), a replayed sequence, a graph you zoom into, a timeline | a tour that walks each option and ends on the comparison |

| The complexity is in… | Offer |
|---|---|
| how parts connect, where the coupling is | graph (hubs and cycles marked), matrix (who imports whom) |
| where the risk or load lives | graph shaded by a measure (churn, bugs, load), treemap (size, changed files marked) |
| what a change does | before/after panels, or a graph with diff marks |
| which option | panels against Today, radar (4–6 criteria), scatter with quadrants (two axes) |
| a system or idea too big to take in at once | tour, storyboard, or a graph with parts to zoom into |
| who calls whom, in order | sequence (replayable) |
| who owns which step | swimlane |
| what happened when | timeline (mark the moment that matters) |
| how much goes where | sankey |
| steps, a pipeline | flow · a hierarchy: tree · a ranking: bars |

## 3. Draw the one picked
Use the first route that works:

1. **In the thread, with the Visualizer** (Claude Code's built-in `visualize` tools: `mcp__visualize__read_me` and `mcp__visualize__show_widget`; load them with ToolSearch if they are deferred). Call `read_me` once per conversation for its design rules, then `show_widget` with one self-contained widget. Write the text answer first; the widget sits under it.
   - **Static**: one SVG or HTML drawing. Mark the 1–3 hot parts with the accent, everything else neutral.
   - **Before / after**: panels side by side on one shared layout (same positions for the same parts), so only the changes move; added parts marked as added, removed ones dashed.
   - **Guided**: Back / Next (or ⊕ zoom, ↻ replay) handled inside the widget, with a one-sentence caption per step. Order steps as at a whiteboard: entry point, main path, the hard part, what it means. 2–12 steps.
   - Hover notes (`<title>`) for why a part is hot. Follow `read_me`'s theme and colour rules; never hard-code light or dark.
   - Load `dataviz` first for data charts (bars, scatter, radar, treemap, sankey).
2. **Side panel** (no Visualizer, `SendUserFile` exists: desktop, web and mobile apps). Write a Mermaid file (`.mmd`: `flowchart LR`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `timeline`, `sankey-beta`, `quadrantChart`) to your scratchpad and send it with `display: "render"` and a one-line caption; the app draws it with pan and zoom. Use `.html` only for a guided demo Mermaid cannot do: one self-contained page with Back / Next and a step caption, light and dark safe.
3. **Text** (terminal, VS Code, or neither tool): a markdown table, or a text diagram (`A ──▶ B`, `├─ x`, `1. A → B: msg`).

Matrices are always a plain markdown table: every surface draws it natively, and it copies cleanly.

## 4. A picture of options ends in a question
When the picture weighs options (before/after panels for Option A and B, a radar, a scatter with quadrants, a tour across the options), it is there to set up a decision, so don't stop at the picture: ask.

- Ask with `your-call` (`mcp__your-call__ask`) right after the picture, or AskUserQuestion without it: the same options, with the same names as in the picture, each carrying what the picture showed (its scores, what it changes, its hot parts).
- A compare step uses the same criteria and scores as the radar or table; mark them as estimates unless they were measured.
- You may mark one option `recommended` with its why. Nothing is preselected and the picture crowns nothing: no winner's colour, no "best" label.
- A picture that only explains how something works (one idea, not options) needs no question.

## 5. Rules
- The text answer must stand without the picture; the picture shows the shape, the text says what it means.
- Same names in the picture as in the text; short labels; one idea per picture.
- Mark only the 1–3 places the complexity lives, and say why in a hover note. Shade by a measure only from real data (git log, coverage, metrics), and name the measure in a legend.
- In before/after panels, keep each part in the same place across panels; that is what makes the diff.
- Never name colours in the text ("the orange box"): the theme decides them. Name the part.
- Say when it is your reading or an estimate ("my reading of the code", "scores are my estimates"); never invent data.
- Built from code you read: name what you left out ("tests and config not shown").

Pairs with: `your-call` (the question a picture of options ends in), `ask-the-audience` (its vote tally), `too-long-didnt-read` (its TL;DR picture after big answers: drawn small, no offer).
