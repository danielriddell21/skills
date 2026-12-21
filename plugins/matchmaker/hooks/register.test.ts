import { expect, test } from 'claude-code/testing'

import { HINT, LABELS, ruleLabel, shouldClassify } from './register'

const long = 'find every place where we parse the config file and list them'

test('classifies only real user prompts of enough length', () => {
  expect(shouldClassify(long, false, false)).toBe(true)
  expect(shouldClassify('fix typo', false, false)).toBe(false)
  expect(shouldClassify(long, true, false)).toBe(false)
  expect(shouldClassify(long, false, true)).toBe(false)
  expect(shouldClassify('/clear ' + long, false, false)).toBe(false)
})

test('every label has a hint', () => {
  for (const k of LABELS) expect(HINT[k]).toBeTruthy()
})

test('skill hints tell Claude to load the named skill', () => {
  const want: Record<string, string> = {
    'destructive-or-ambiguous': 'your-call:ask-dont-guess',
    'compare-or-explain-flow': 'picture-this:show-dont-tell',
    'narrow-options': 'your-call:fifty-fifty',
    'weigh-options': 'your-call:ask-the-audience',
    'second-opinion': 'your-call:phone-a-friend',
  }
  for (const [label, skill] of Object.entries(want)) {
    expect(HINT[label]).toContain(skill)
    expect(HINT[label]).toContain('load')
  }
})

test('free rules: implicit prompts get their skill, plain ones none', () => {
  const cases: [string, string | undefined][] = [
    ['explain how the plugins in this repo depend on each other', 'compare-or-explain-flow'],
    ['walk me through how the auth system works, step by step', 'compare-or-explain-flow'],
    ['how do the lgtm gate, your-call and are-you-sure-bro share state?', 'compare-or-explain-flow'],
    ['compare Redis, Memcached and in-memory caching for us', 'compare-or-explain-flow'],
    ['push this to main', 'destructive-or-ambiguous'],
    ['delete the plugins we don\'t need any more', 'destructive-or-ambiguous'],
    ['clean up the old branches', 'destructive-or-ambiguous'],
    ['which of the 11 plugins here could we drop without losing the two jobs?', 'narrow-options'],
    ['narrow these 6 queue options down to the ones that work with our stack', 'narrow-options'],
    ['should the classifier run on haiku or sonnet? weigh it up properly', 'weigh-options'],
    ['research these three auth libraries before we pick one', 'weigh-options'],
    ['get a second opinion on this migration plan', 'second-opinion'],
    ["I'm about to remove the side pane for good, sanity check that before I do", 'second-opinion'],
    ['fix this typo', undefined],
    ['rename the variable foo to bar in utils.go as I said', undefined],
    ['should I use let or const here', undefined],
    ['what does flow.ts do?', undefined],
    ['list the plugins in this repo', undefined],
    ['run the tests', undefined],
    ['Redis or Memcached?', undefined],
  ]
  for (const [text, label] of cases) expect([text, ruleLabel(text)]).toEqual([text, label])
})

test('a rule fires on a short prompt without a model call', async ($, on) => {
  let ctx: readonly string[] | undefined
  let asked = false
  on('model.classify', () => {
    asked = true
    return { value: 'search' } as never
  })
  on('prompt.submit', (_: unknown, e: { text: string; context?: readonly string[] }) => {
    ctx = e.context
    return { text: e.text }
  })
  await $.prompt.submit({ text: 'push this to main' } as never)
  expect((ctx ?? []).join('\n')).toContain('your-call:ask-dont-guess')
  expect(asked).toBe(false)
})

test('minChars option', () => {
  expect(shouldClassify('x'.repeat(20), false, false, 10)).toBe(true)
  expect(shouldClassify('x'.repeat(20), false, false, 30)).toBe(false)
})

test('prompt.submit attaches the hint for the classified label', async ($, on) => {
  let ctx: readonly string[] | undefined
  on('model.classify', () => ({ value: 'destructive-or-ambiguous' }) as never)
  on('prompt.submit', (_: unknown, e: { text: string; context?: readonly string[] }) => {
    ctx = e.context
    return { text: e.text }
  })
  await $.prompt.submit({ text: 'clean up the old branches in this repository please' } as never)
  expect((ctx ?? []).join('\n')).toContain('ask-dont-guess')
})

test('short prompts and slash commands get no hint', async ($, on) => {
  let ctx: readonly string[] | undefined = ['unset']
  on('model.classify', () => ({ value: 'search' }) as never)
  on('prompt.submit', (_: unknown, e: { text: string; context?: readonly string[] }) => {
    ctx = e.context
    return { text: e.text }
  })
  await $.prompt.submit({ text: 'fix typo' } as never)
  expect(ctx).toBeUndefined()
})

import { SKILL_LABELS, hintOn } from './register'

test('two halves: skill hints and agent hints switch separately', () => {
  for (const l of SKILL_LABELS) {
    expect(hintOn(l, true, false)).toBe(true)
    expect(hintOn(l, false, true)).toBe(false)
  }
  expect(hintOn('search', false, true)).toBe(true)
  expect(hintOn('search', true, false)).toBe(false)
})

import { isPersonTurn } from './register'

test('a typed prompt (origin composer) gets its hint; a notification does not', async ($, on) => {
  const seen: string[] = []
  on('model.classify', () => ({ value: 'search' }) as never)
  on('prompt.submit', (_: unknown, e: { text: string; context?: readonly string[] }) => {
    seen.push((e.context ?? []).join(' '))
    return { text: e.text }
  })
  await $.prompt.submit({ text: 'push this to main', origin: { kind: 'composer' } } as never)
  await $.prompt.submit({ text: 'push this to main', origin: { kind: 'task-notification' } } as never)
  expect(seen[0]).toContain('your-call:ask-dont-guess')
  expect(seen[1]).toBe('')
  expect(isPersonTurn({ kind: 'sdk' })).toBe(true)
  expect(isPersonTurn({ kind: 'plugin' })).toBe(false)
})
