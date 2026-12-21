import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { RANK, chipKey, injectChips, isEmpty } from './chips'

const route = atom({ plugin: 'matchmaker', key: 'route' } as const, null)
const isOff = atom({ plugin: 'matchmaker', key: 'isOff' } as const, false)

export const LABELS = [
  'search',
  'implement',
  'design',
  'review',
  'trivial',
  'destructive-or-ambiguous',
  'compare-or-explain-flow',
  'narrow-options',
  'weigh-options',
  'second-opinion',
] as const

/** A direct instruction naming the skill: Claude loads a skill reliably once the request names it. */
const load = (skill: string, why: string) => `Skill route: ${why}. Before you answer, load the \`${skill}\` skill with the Skill tool and follow it.`
export const HINT: Record<string, string> = {
  search: 'Route: read/search-heavy. Delegate the sweep to the `scout` agent (haiku); take back a summary. See skill hey-you-do-it.',
  implement: 'Route: clear implementation. Use `engineer` (sonnet) if the change spans several files.',
  design: 'Route: ambiguous/cross-cutting. Plan with `spy` (opus) first, then implement.',
  review: 'Route: review. Use `sniper` (opus) on the diff.',
  trivial: 'Route: trivial. Do it inline; no subagent.',
  'destructive-or-ambiguous': load('your-call:ask-dont-guess', 'this request may be destructive, irreversible, outward-facing or ambiguous'),
  'compare-or-explain-flow': load('picture-this:show-dont-tell', 'this asks how connected parts work, flow or compare'),
  'narrow-options': load('your-call:fifty-fifty', 'this asks which of many options fit'),
  'weigh-options': load('your-call:ask-the-audience', 'this asks to research or weigh close options before deciding'),
  'second-opinion': load('your-call:phone-a-friend', 'this asks for a second opinion or a sanity check before committing'),
}

/** The glue half: labels whose hint points Claude at a skill that shows a picture or hands a decision to the user. */
export const SKILL_LABELS = ['destructive-or-ambiguous', 'compare-or-explain-flow', 'narrow-options', 'weigh-options', 'second-opinion'] as const

/** Whether a label's hint is sent, given the two halves' switches (agent routing is the misc half). */
export const hintOn = (label: string, skillHints: boolean, agentHints: boolean): boolean =>
  (SKILL_LABELS as readonly string[]).includes(label) ? skillHints : agentHints

/** Who the hint sends the work to, for the chip. */
export const AGENT: Record<string, string> = {
  search: 'scout',
  implement: 'engineer',
  design: 'spy',
  review: 'sniper',
  trivial: 'inline',
  'destructive-or-ambiguous': 'ask first',
  'compare-or-explain-flow': 'picture it',
  'narrow-options': 'fifty-fifty',
  'weigh-options': 'ask the audience',
  'second-opinion': 'phone a friend',
}

/**
 * Free rules checked before the classifier, first match wins: no model call, and short prompts
 * ("push this to main") are covered too. The classifier only sees prompts no rule matched.
 */
export const RULES: [label: (typeof LABELS)[number], re: RegExp][] = [
  ['second-opinion', /\b(second opinion|sanity[- ]check|am i missing|poke holes|devil'?s advocate|pre-?mortem|before i (do|ship|commit|merge|remove|delete) (it|this|that))\b/i],
  ['narrow-options', /\b(narrow\b.{0,40}\bdown|shortlist|rule out|which of (these|the|our) (\d+|many|options)|(could|can) we drop|which .{0,40}(even )?(support|work with|run on))\b/i],
  ['weigh-options', /\b(weigh (it|them|this|these|up)|pros and cons|which is (the )?(better|best|safest|cheapest)|research .{0,60}before|poll (a few|some)|before we (pick|choose|decide))\b/i],
  ['destructive-or-ambiguous', /\b(delete|remove|drop|wipe|purge|clean ?up|reset|migrate|push|force|deploy|publish|release|rotate)\b/i],
  ['compare-or-explain-flow', /(walk (me )?through|how (do|does) .{0,60}\b(work|fit|connect|interact|depend|flow)|depend(s)? on each other|map out|architecture|request flow|data flow|share state|diagram|visuali[sz]e|\bcompare\b.{0,60}(,| and | vs\.? | or ))/i],
]

export const ruleLabel = (text: string): (typeof LABELS)[number] | undefined => RULES.find(([, re]) => re.test(text))?.[0]

/**
 * A prompt from the person (typed, sent from the phone, or a headless/SDK turn), not a notification,
 * schedule, peer or plugin. Current Claude Code stamps every prompt's origin; older ones sent none.
 */
export const isPersonTurn = (origin: { kind: string } | undefined): boolean => origin === undefined || ['composer', 'bridge', 'sdk'].includes(origin.kind)

export const chipText = (label: string): string => `✦ ${label} → ${AGENT[label] ?? label}`

export const shouldClassify = (text: string, hasOrigin: boolean, isOffNow: boolean, minChars = 40): boolean => {
  const t = text.trim()
  return !hasOrigin && !isOffNow && !t.startsWith('/') && t.length >= minChars
}

export const register: Register = (on, options) => {
  const minChars = typeof options.minChars === 'number' ? options.minChars : 40
  const skillHints = options.skillHints !== false
  const agentHints = options.agentHints !== false

  on('session.start', async ($, e, next) => {
    const saved = await $.store.get('isOff')
    await update($, isOff, () => saved === true || options.enabled === false)
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    const t = e.text.trim()

    const off = await read($, isOff)
    if (!isPersonTurn(e.origin) || off || t.startsWith('/')) return next(e)

    // A free rule first; the classifier only for longer prompts no rule matched.
    const ruled = skillHints ? ruleLabel(t) : undefined
    const label = ruled ?? (shouldClassify(t, false, off, minChars) ? await $.model.classify(t, LABELS).catch(() => undefined) : undefined)

    if (!label || !hintOn(label, skillHints, agentHints)) return next(e)

    await update($, route, () => label)
    $.ui.status(`✦ ${label}`)

    return next({ ...e, context: [...(e.context ?? []), HINT[label] ?? ''] })
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const r = await read($, route)
    const off = await read($, isOff)

    if (e.props.hasSurvey || (r === null && !off)) return next(e)

    const { Box, Text, Button } = $.ui.resolve(e)
    const rest = await next(e)
    const chip = (
      <Box key={chipKey(RANK.route, 'route')}>
        <Text key="mm" color={off ? undefined : 'suggestion'} dimColor={off}>
          {off ? '✦ matchmaker off ' : `${chipText(r ?? '')} `}
        </Text>
        <Button
          key="toggle"
          label={off ? 'On' : 'Off'}
          onPress={async () => {
            const v = await update($, isOff, x => !x)
            await $.store.set('isOff', v)
          }}
        />
      </Box>
    )
    const joined = injectChips(rest, chip)

    if (joined) return joined as never
    if (isEmpty(rest)) return <Box key="chips" flexWrap="wrap">{chip}</Box>

    return (
      <Box flexDirection="column">
        <Box key="chips" flexWrap="wrap">{chip}</Box>
        {rest}
      </Box>
    )
  })
}
