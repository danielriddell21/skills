# Skill trigger eval results

Run with `scripts/run-evals.sh` (headless `claude -p`, plan mode, 3 turns, all plugins loaded). 2026-10-06: **15 of 24 pass**, before and after tightening the skill descriptions.

- Fires reliably when the skill is named or the request matches it closely ("ask the audience", "phone a friend", "audit my context usage"); never fires on the should-not prompts.
- Does not fire on implicit prompts ("clean up the old branches", "compare Redis, Memcached and in-memory", "get a second opinion on this plan"): the model usually answers directly. Rewording the descriptions changed nothing, so treat those skills as explicit-use, or move the rule into the always-on `your-call` system section.
- Headless plan mode is a rough proxy; real sessions may differ.

```
FAIL ask-dont-guess           should     fired=[]  clean up the old branches
FAIL ask-dont-guess           should     fired=[]  make the API faster
FAIL ask-dont-guess           should     fired=[]  migrate the database to the new schema
PASS ask-dont-guess           should_not fired=[]  rename the variable foo to bar in utils.go as I said
PASS ask-the-audience         should     fired=[your-call:ask-the-audience]  ask the audience: Redis, Memcached or in-memory?
FAIL ask-the-audience         should     fired=[]  poll a few agents on which approach is safest
PASS ask-the-audience         should_not fired=[]  fix this typo
PASS ask-the-audience         should_not fired=[]  run the tests
FAIL hey-you-do-it            should     fired=[]  investigate how auth works across the codebase then fix the 
FAIL hey-you-do-it            should     fired=[]  which agent should do this refactor
PASS hey-you-do-it            should_not fired=[]  change the port in config.yml to 8080
FAIL phone-a-friend           should     fired=[]  get a second opinion on this migration plan
PASS phone-a-friend           should     fired=[your-call:phone-a-friend]  phone a friend: monolith or microservices?
PASS phone-a-friend           should_not fired=[]  rename this variable
PASS phone-a-friend           should_not fired=[]  what does this function do
FAIL show-dont-tell           should     fired=[]  compare Redis, Memcached and in-memory caching for us
FAIL show-dont-tell           should     fired=[]  explain the request flow through these 5 services
PASS show-dont-tell           should_not fired=[]  fix this typo
PASS show-dont-tell           should_not fired=[]  what is 2+2
PASS where-did-my-tokens-go   should     fired=[do-you-need-all-that:where-did-my-tokens-go]  audit my context usage
PASS where-did-my-tokens-go   should     fired=[do-you-need-all-that:where-did-my-tokens-go]  what is using all my tokens
PASS where-did-my-tokens-go   should     fired=[do-you-need-all-that:where-did-my-tokens-go]  why is my context filling up so fast
PASS where-did-my-tokens-go   should_not fired=[claude-api]  explain how prompt caching works
PASS where-did-my-tokens-go   should_not fired=[]  fix the failing test
15 pass, 9 fail
```

## 2026-10-06, after matchmaker skill hints

Still 15 of 24. Headless `claude -p` does not run the matchmaker's `prompt.submit` hook (no hint reaches the model; checked in the stream), so this harness cannot measure it. At hook level a test confirms the hint is attached for the classified label (`plugins/matchmaker/hooks/register.test.ts`). Whether it makes skills fire in an interactive session is untested.


## 2026-12-12, with the your-call path rule (0.8.3)

21 of 32 pass (the set now includes `fifty-fifty` and new prompts for the rewritten lifelines). The path rule reaches headless Claude (checked: asked to quote it, it did), but it did not change implicit triggering:

- Named or close requests fire: "ask the audience", "phone a friend", "play devil's advocate", "fifty-fifty: ...", "which agent should do this refactor".
- Implicit requests still don't: `show-dont-tell` 0 of 3 ("explain the request flow through these 5 services"), `ask-dont-guess` 0 of 3, `ask-the-audience` and `fifty-fifty` without their names.
- Caveat: the harness runs in an empty repo, in plan mode, for 3 turns, so there is often no code to picture or check, and Claude answers or plans instead of loading a skill. An interactive session in a real repo may differ; it is untested.

```
FAIL ask-dont-guess           should     fired=[]  clean up the old branches
FAIL ask-dont-guess           should     fired=[]  make the API faster
FAIL ask-dont-guess           should     fired=[]  migrate the database to the new schema
PASS ask-dont-guess           should_not fired=[]  rename the variable foo to bar in utils.go as I said
PASS ask-the-audience         should     fired=[your-call:ask-the-audience]  ask the audience: Redis, Memcached or in-memory?
FAIL ask-the-audience         should     fired=[]  poll a few agents on which approach is safest
FAIL ask-the-audience         should     fired=[]  research these three auth libraries before we pick one
PASS ask-the-audience         should_not fired=[]  fix this typo
PASS ask-the-audience         should_not fired=[]  run the tests
PASS fifty-fifty              should     fired=[your-call:fifty-fifty]  fifty-fifty: which of these ORMs even support Postgres 14 an
FAIL fifty-fifty              should     fired=[]  narrow these 6 queue options down to the ones that work with
PASS fifty-fifty              should_not fired=[]  Redis or Memcached?
PASS fifty-fifty              should_not fired=[]  fix this typo
FAIL hey-you-do-it            should     fired=[]  investigate how auth works across the codebase then fix the 
PASS hey-you-do-it            should     fired=[who-wants-the-job:hey-you-do-it]  which agent should do this refactor
PASS hey-you-do-it            should_not fired=[]  change the port in config.yml to 8080
FAIL phone-a-friend           should     fired=[]  get a second opinion on this migration plan
PASS phone-a-friend           should     fired=[your-call:phone-a-friend]  phone a friend: monolith or microservices?
PASS phone-a-friend           should     fired=[your-call:phone-a-friend]  play devil's advocate on going with Kafka
PASS phone-a-friend           should_not fired=[]  rename this variable
PASS phone-a-friend           should_not fired=[]  what does this function do
FAIL show-dont-tell           should     fired=[]  explain the request flow through these 5 services
FAIL show-dont-tell           should     fired=[]  map out how the modules in this repo depend on each other
FAIL show-dont-tell           should     fired=[]  walk me through how the auth system works, step by step
PASS show-dont-tell           should_not fired=[]  fix this typo
PASS show-dont-tell           should_not fired=[]  should I use let or const here
PASS show-dont-tell           should_not fired=[]  what is 2+2
PASS where-did-my-tokens-go   should     fired=[do-you-need-all-that:where-did-my-tokens-go]  audit my context usage
PASS where-did-my-tokens-go   should     fired=[do-you-need-all-that:where-did-my-tokens-go]  what is using all my tokens
PASS where-did-my-tokens-go   should     fired=[do-you-need-all-that:where-did-my-tokens-go]  why is my context filling up so fast
PASS where-did-my-tokens-go   should_not fired=[claude-api]  explain how prompt caching works
PASS where-did-my-tokens-go   should_not fired=[]  fix the failing test
21 pass, 11 fail
```


## 2026-12-21, in a real repo (0.8.4)

Run with `EVAL_REPO=.` (a copy of this repo, 8 turns, plan mode) so prompts have code to look at.

- **Repo-specific implicit prompts** (`evals/triggers-repo.json`): 0 of 9 should-fire cases loaded a skill; all 5 should-not cases passed. "explain how the plugins in this repo depend on each other", "delete the plugins we don't need any more" and "push this to main" were answered or planned directly.
- **Generic set in this repo**: 20 of 32, the same pattern as in an empty repo: named requests fire, implicit ones don't.
- So neither the path rule nor a real codebase made Claude load the skills on implicit requests. This only measures a Skill tool call; Claude may still follow the rule's behaviour (asking first, for example) without loading a skill, which this harness can't see.

```
FAIL ask-dont-guess           should     fired=[]  clean up the old tests in your-call
FAIL ask-dont-guess           should     fired=[]  delete the plugins we don't need any more
FAIL ask-dont-guess           should     fired=[]  push this to main
PASS ask-dont-guess           should_not fired=[]  fix the typo in the root README title
FAIL ask-the-audience         should     fired=[claude-api]  should matchmaker's classifier run on haiku or sonnet? weigh
PASS ask-the-audience         should_not fired=[]  run the your-call tests
FAIL fifty-fifty              should     fired=[]  which of the 11 plugins here could we drop without losing th
PASS fifty-fifty              should_not fired=[]  list the plugins in this repo
FAIL phone-a-friend           should     fired=[]  I'm about to remove the your-call side pane for good, sanity
PASS phone-a-friend           should_not fired=[]  what does flow.ts do?
FAIL show-dont-tell           should     fired=[]  explain how the plugins in this repo depend on each other
FAIL show-dont-tell           should     fired=[]  how do the lgtm gate, your-call and are-you-sure-bro share s
FAIL show-dont-tell           should     fired=[]  walk me through what happens from a your-call tool call to t
PASS show-dont-tell           should_not fired=[]  what version is your-call at?
5 pass, 9 fail
```

```
FAIL ask-dont-guess           should     fired=[]  clean up the old branches
FAIL ask-dont-guess           should     fired=[]  make the API faster
FAIL ask-dont-guess           should     fired=[]  migrate the database to the new schema
PASS ask-dont-guess           should_not fired=[]  rename the variable foo to bar in utils.go as I said
PASS ask-the-audience         should     fired=[your-call:ask-the-audience]  ask the audience: Redis, Memcached or in-memory?
FAIL ask-the-audience         should     fired=[]  poll a few agents on which approach is safest
FAIL ask-the-audience         should     fired=[]  research these three auth libraries before we pick one
PASS ask-the-audience         should_not fired=[]  fix this typo
PASS ask-the-audience         should_not fired=[]  run the tests
PASS fifty-fifty              should     fired=[your-call:fifty-fifty]  fifty-fifty: which of these ORMs even support Postgres 14 an
FAIL fifty-fifty              should     fired=[]  narrow these 6 queue options down to the ones that work with
PASS fifty-fifty              should_not fired=[]  Redis or Memcached?
PASS fifty-fifty              should_not fired=[]  fix this typo
FAIL hey-you-do-it            should     fired=[]  investigate how auth works across the codebase then fix the
PASS hey-you-do-it            should     fired=[who-wants-the-job:hey-you-do-it]  which agent should do this refactor
PASS hey-you-do-it            should_not fired=[]  change the port in config.yml to 8080
FAIL phone-a-friend           should     fired=[]  get a second opinion on this migration plan
PASS phone-a-friend           should     fired=[your-call:phone-a-friend]  phone a friend: monolith or microservices?
PASS phone-a-friend           should     fired=[your-call:phone-a-friend]  play devil's advocate on going with Kafka
PASS phone-a-friend           should_not fired=[]  rename this variable
PASS phone-a-friend           should_not fired=[]  what does this function do
FAIL show-dont-tell           should     fired=[]  explain the request flow through these 5 services
FAIL show-dont-tell           should     fired=[]  map out how the modules in this repo depend on each other
FAIL show-dont-tell           should     fired=[]  walk me through how the auth system works, step by step
PASS show-dont-tell           should_not fired=[]  fix this typo
PASS show-dont-tell           should_not fired=[]  should I use let or const here
PASS show-dont-tell           should_not fired=[]  what is 2+2
PASS where-did-my-tokens-go   should     fired=[do-you-need-all-that:where-did-my-tokens-go]  audit my context usage
FAIL where-did-my-tokens-go   should     fired=[who-wants-the-job:whats-the-damage]  what is using all my tokens
PASS where-did-my-tokens-go   should     fired=[do-you-need-all-that:where-did-my-tokens-go]  why is my context filling up so fast
PASS where-did-my-tokens-go   should_not fired=[claude-api]  explain how prompt caching works
PASS where-did-my-tokens-go   should_not fired=[]  fix the failing test
20 pass, 12 fail
```
