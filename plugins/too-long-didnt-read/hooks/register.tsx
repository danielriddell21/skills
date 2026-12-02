import type { Hook, Register } from 'claude-code'

import { fitToast } from './toast'

export type Mode = 'off' | 'on' | 'auto' | 'smart'
const MODES: Mode[] = ['off', 'on', 'auto', 'smart']
type Engine = Parameters<Hook<'session.start'>>[0]

const SHAPE = `Answer shape:
**What happened:** one line, what was found or done.
**Open questions:** 0-3 bullets, what is still unknown or undecided.
**Your options:** the choices for the user, or "nothing to decide". Facts and options, never a verdict: the user decides.
No preamble, no recap of the question, no code dumps (reference file:line instead).`

const SECTION: Partial<Record<Mode, string>> = {
  on: `${SHAPE}\nUse exactly this shape for every answer, max 6 lines. Detail only when the user says "expand".`,
  smart: `${SHAPE}\nUse this shape for substantive answers; trivial replies can be one line.`,
}

export const AUTO_MIN = 400
const SMART_CHARS = 1200
const SMART_LINES = 15
const SMART_TOOLS = 5

export const VISUALIZER = 'mcp__visualize__show_widget'

const WHEN: Partial<Record<Mode, string>> = {
  auto: `any answer over ${AUTO_MIN} characters`,
  smart: `a big answer: ${SMART_CHARS}+ characters, ${SMART_LINES}+ lines, or after ${SMART_TOOLS}+ tool calls in the turn`,
}

/** The TL;DR picture rule: Claude picks the picture that fits, drawn with the Visualizer when the request offers it. */
export const pictureRule = (mode: Mode, hasVisualizer: boolean): string | undefined => {
  const when = WHEN[mode]
  if (!when) return undefined
  const draw = hasVisualizer
    ? `Draw it with \`${VISUALIZER}\` (call \`mcp__visualize__read_me\` first, once per conversation): one small widget, no offer, no question first.`
    : 'Draw it as text: a compact text diagram or a short markdown table, under a **TL;DR** heading.'
  return `TL;DR picture: after ${when}, end the answer with a TL;DR picture of it. Pick the picture that fits what the answer says, with the show-dont-tell skill's tables (picture-this): scored options as bars, a plan as a flow, a change as before/after, parts and links as a small graph, otherwise a What happened / Open questions / Your options tree. Lay out options, never a winner or a verdict: the user decides. Keep it small: at most 8 labels, each under 36 characters. ${draw}`
}

const status = ($: Engine, mode: Mode) => $.ui.status(mode === 'off' ? undefined : `tldr ${mode}`)

export const parseMode = (a: string): Mode | undefined => ((MODES as string[]).includes(a) ? (a as Mode) : undefined)

export const wantSummary = (mode: Mode, answer: string, tools: number): boolean => {
  if (mode === 'auto') return answer.length >= AUTO_MIN
  if (mode !== 'smart') return false
  return answer.length >= SMART_CHARS || answer.split('\n').length >= SMART_LINES || tools >= SMART_TOOLS
}

const FULL = (text: string) =>
  `TL;DR of the message below in the shape:\nWhat happened: <one line>\nOpen questions: <0-3 short bullets>\nYour options: <the user's choices, or nothing to decide>\nNo verdict, no recommendation, no preamble.\n\n${text.slice(0, 10000)}`

// The toast shows three lines of 40 columns, so ask for exactly that instead of cutting a long answer.
const SHORT = (text: string) =>
  `Summarize the message below in exactly 3 lines, no labels, no bullets, no quotes:\nline 1: what happened (at most 32 characters)\nline 2: the main open question, or "nothing open" (at most 38 characters)\nline 3: what is waiting on the user to decide, or "nothing to decide" (at most 38 characters); never a recommendation\n\n${text.slice(0, 10000)}`

/** The toast text: a TL;DR header on line 1 is not worth a line, so what happened leads and carries the prefix. */
export const toastFrom = (summary: string): string => {
  const lines = summary.split('\n').map(l => l.replace(/^[-*•\d.)\s]+/, '').trim()).filter(Boolean)
  if (lines.length === 0) return ''
  return fitToast([`TL;DR ${lines[0]}`, ...lines.slice(1)].join('\n'))
}

const summarize = async ($: Engine, text: string, short = false) => {
  const r = await $.model
    .complete({
      model: 'haiku',
      maxTokens: 150,
      prompt: short ? SHORT(text) : FULL(text),
    })
    .catch(() => undefined)
  return r?.isAnswered ? r.text.trim() : undefined
}

async function toastSummary($: Engine, answer: string): Promise<void> {
  const s = await summarize($, answer, true)
  const text = s ? toastFrom(s) : ''
  if (text) $.ui.toast(text, { timeoutMs: 20000 })
}

export const register: Register = (on, options) => {
  let mode: Mode = parseMode(String(options.defaultMode ?? '')) ?? 'smart'
  let last = ''
  let tools = 0
  let drew = false

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'tldr',
      description: '/tldr = TL;DR of last answer; /tldr off|on|auto|smart sets mode',
    })
    const saved = await $.store.get('mode')
    if (typeof saved === 'string' && (MODES as string[]).includes(saved)) mode = saved as Mode
    status($, mode)
    return next(e)
  })

  on('command.run', { command: 'tldr' }, async ($, e) => {
    const a = e.args.trim().toLowerCase()

    if (a === '') {
      if (!last) return { text: 'tldr: nothing to summarize yet.' }
      const s = await summarize($, last)
      return { text: s ?? 'tldr: summary failed.' }
    }

    if (parseMode(a)) {
      mode = a as Mode
      await $.store.set('mode', mode)
      status($, mode)
      return { text: `tldr mode: ${mode}${mode === 'on' || mode === 'smart' ? ' (answer shape applies from next prompt)' : ''}` }
    }

    return { text: `tldr mode is ${mode}. Usage: /tldr | /tldr off|on|auto|smart` }
  })

  on('prompt.submit', ($, e, next) => {
    tools = 0
    drew = false
    return next(e)
  })

  on('tool.call', ($, e, next) => {
    tools += 1
    if (e.tool === VISUALIZER) drew = true
    return next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    const r = await next(e)
    const shape = SECTION[mode]
    const picture = options.picture === false ? undefined : pictureRule(mode, e.tools.includes(VISUALIZER))
    const add = [
      ...(shape ? [{ id: 'tldr:shape', text: shape, scope: 'session' as const }] : []),
      ...(picture ? [{ id: 'tldr:picture', text: picture, scope: 'session' as const }] : []),
    ]
    return add.length ? { sections: [...r.sections, ...add] } : r
  })

  on('turn.complete', async ($, e, next) => {
    if (e.reason !== 'answer' || e.answer === '') return next(e)

    last = e.answer

    // Claude draws the TL;DR picture; a toast only when it was due and none was drawn.
    if (wantSummary(mode, e.answer, tools) && !drew && !/TL;DR/i.test(e.answer)) await toastSummary($, e.answer)

    return next(e)
  })
}
