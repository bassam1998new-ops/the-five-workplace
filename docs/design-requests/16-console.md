# 16. Internal console

[All design requests](README.md)

Pages only The Five's own team sees. 15 items.

**Numbers in this file are examples.** People limits, plan names, credits, hours, days and prices come from the plan settings, which The Five changes at any time. See [rule 7](README.md#rules).

Only The Five's own team sees these pages. They sit inside the platform console that The Five already has. English only, day look only, wide screen first (1440). Every change asks for a "Reason" and is written in a history list. Every page needs: loading, empty, could not load with "Try again", and "You don't have access" for anyone else. No page shows customer chat text unless said here.

<a id="d16-1"></a>

### 16.1 Console frame and AI home

**Frozen design:** [16.1](../../prototype/designed/16.md#s16-1) in 6 states. Build exactly that.

**Who and when.** The product owner opens the console on Monday morning to see if AI is healthy.

**What it shows and does.** Left menu "Workplace AI" with: Home, Actions, Prices, Models, Prompts, Switches, Company credits, Jobs, Dashboards, Runs, Alerts, Review, Experiments, Model swaps, Reports, To do, Launch, Pilot. Home: one row of big numbers for today (runs, errors in percent, time to first word, cost, credits used), open alerts with "Open", what needs me (price reviews, swaps to approve, dead jobs), and the switches that are off, in red. Shared parts to draw once: table with search and filters, detail side panel, "Reason" window with "Save", history list ("who, when, from, to, why"), chips for state, small line chart.

**States to draw.** All good: "Nothing needs you." Something is off: red band "Hosted AI is off since 09:12, by Karim".

**Match.** The console's present look is in the HR product and not in this repo; until seen, use Settings board cards and tables ([`settings-usage`](../../prototype/screens/settings/settings-usage--normal.jpg), [`settings-payments`](../../prototype/screens/settings/settings-payments--normal.jpg)).

**Waiting for it.** Sprint 1. [#68](https://github.com/bassam1998new-ops/the-five-workplace/issues/68), [#117](https://github.com/bassam1998new-ops/the-five-workplace/issues/117), [#124](https://github.com/bassam1998new-ops/the-five-workplace/issues/124)

<details><summary>Where this comes from (for agents)</summary>

#68 Screens ("no prototype board; the platform console is not one of the 14 Workplace boards"); docs/ai/02-AI-HARNESS.md section 13.4. No board has a console.

Kind: flagged by ticket (the frame, menu and home: gap found in the review)

</details>

<a id="d16-2"></a>

### 16.2 Actions (every AI feature and its switch)

**Frozen design:** [16.2](../../prototype/designed/16.md#s16-2) in 8 states. Build exactly that.

**Who and when.** The owner turns "Catch up" on after its tests pass.

**What it shows and does.** Table: name, key, feature, how it runs, model class and the stronger class it may move to, prompt version, on or off, test suite. A row opens its page: all settings in groups (limits for steps, cost, words, time; saving of answers; which plans may use it; own key allowed), "Reason", "Save", and the last 20 changes.

**States to draw.** Off: grey row. Can't turn on: "Needs a green test report." Wrong number: field in red with the allowed range. Someone changed it meanwhile: "This changed while you were editing. Load the new one."

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 2. [#117](https://github.com/bassam1998new-ops/the-five-workplace/issues/117)

<details><summary>Where this comes from (for agents)</summary>

#117 Screens, the actions list and page. No board.

Kind: flagged by ticket

</details>

<a id="d16-3"></a>

### 16.3 Prices, plan credits, free hours, packs and limits

**Frozen design:** [16.3](../../prototype/designed/16.md#s16-3) in 9 states. Build exactly that.

**Who and when.** The owner raises the price of a voice minute from next month.

**What it shows and does.** Five tabs. "Action prices": per action the price list over time (credits, per what, most units, held at start, step, from date, notice sent, ended) and "New price". "Plan credits": per plan the credits for each person or company, weekly share, which model classes, voice yes or no. "Free hours": Free 5 meetings once, Team 2, Pro 5, Business 15 hours. "Packs": credits, price, currency, days, on or off, order. "Limits": who, how many, in what time (20 an hour for a person, 200 a day, 120 a minute for a company). Each save makes a new version with a from date and a reason.

**States to draw.** Price rise with no future date: "A higher price needs a later date, so people can be told." Red tag "Costs us more than it earns". Next version waiting: "Starts 1 February". Old versions folded.

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 3. [#121](https://github.com/bassam1998new-ops/the-five-workplace/issues/121), [#72](https://github.com/bassam1998new-ops/the-five-workplace/issues/72), [#142](https://github.com/bassam1998new-ops/the-five-workplace/issues/142), [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122)

<details><summary>Where this comes from (for agents)</summary>

#121 Screens and line 516; #142 "Changing an allowance is a row change in the console"; #72 "packs table". No board.

Kind: flagged by ticket (free hours tab: gap found in the review)

</details>

<a id="d16-4"></a>

### 16.4 Models, providers and routes

**Frozen design:** [16.4](../../prototype/designed/16.md#s16-4) in 11 states. Build exactly that.

**Who and when.** A provider is slow, so the owner moves another model to first place.

**What it shows and does.** Tab "Providers": name, "Key set" or "No key", on or off, "Set key" (hidden field, never shown again), and the data facts of the provider. Tab "Models": name, provider, what it can do, tests passed for which class, may be used with a company's own key, price rows with date and source, "Add price", "Retire". Tab "Routes": groups by class (small, standard, strong, search, speech to text, speech, voice, judge), rows to drag in order, with model, time limit, plans, on or off, breaker "Closed" or "Open until 14:03", "Test" on a row and "Test class".

**States to draw.** Test running; test good "OK · 0.6 s"; test failed with the provider's words. No price for a model: "Can't use: no price". Last route in a class turned off: "Nothing would answer. Keep one on." Breaker open: red.

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 1. [#68](https://github.com/bassam1998new-ops/the-five-workplace/issues/68), [#117](https://github.com/bassam1998new-ops/the-five-workplace/issues/117)

<details><summary>Where this comes from (for agents)</summary>

#68 and #117 Screens. #117 replaces the first two pages of #68 ("credit ratio" is gone, docs/ai/02-AI-HARNESS.md section 16). No board.

Kind: flagged by ticket

</details>

<a id="d16-5"></a>

### 16.5 Prompts and tools

**Frozen design:** [16.5](../../prototype/designed/16.md#s16-5) in 8 states. Build exactly that.

**Who and when.** A new prompt version passed its tests and the owner makes it live.

**What it shows and does.** List: prompt, live version, versions with state (draft, approved, retired), last test result and date, which actions use it. Prompt page: each version with its details, "Approve", "Make live", "Roll back", "Retire", "Compare". Compare: two versions side by side with changes marked. Second tab "Tools": tool, version, reads or writes, order, open to outside agents, on or off, last changed.

**States to draw.** "Approve" off with "Approve needs a green test run". Live version can't be retired. Roll back asks: "Go back to version 3?". Tool turned off: which actions lose it.

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 2. [#118](https://github.com/bassam1998new-ops/the-five-workplace/issues/118)

<details><summary>Where this comes from (for agents)</summary>

#118 Screens. No board.

Kind: flagged by ticket

</details>

<a id="d16-6"></a>

### 16.6 Switches and launch sign-off

**Frozen design:** [16.6](../../prototype/designed/16.md#s16-6) in 9 states. Build exactly that.

**Who and when.** Something goes wrong and the owner stops all AI in one press. Before release the product owner signs that AI is safe to turn on.

**What it shows and does.** "Switches": big on and off rows for all hosted AI, Free companies' AI, voice, review of content, and the other platform flags, plus one per provider; each asks for a reason and says what people will see ("People see: Dina is taking a break"). "Launch": form with place, version, nightly safety runs, leak test link, review document, open high findings, stop-drill time; button "Sign off" for the owner only.

**States to draw.** Turning on without a sign-off: "Production hosted AI needs a valid launch sign-off" with a link. Sign-off too old after a new version: "Signed for an older version". Open high finding: "Sign off" is off. Free AI stopped by the $100 a day guard: "Stopped by itself at 14:20" · "Turn on again".

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 2. [#117](https://github.com/bassam1998new-ops/the-five-workplace/issues/117), [#139](https://github.com/bassam1998new-ops/the-five-workplace/issues/139), [#121](https://github.com/bassam1998new-ops/the-five-workplace/issues/121)

<details><summary>Where this comes from (for agents)</summary>

#117 and #139 Screens; docs/ai/03-AI-CREDITS-AND-LIMITS.md section 9 (stop at $100). No board.

Kind: flagged by ticket (stopped by itself: gap found in the review)

</details>

<a id="d16-7"></a>

### 16.7 One company's credits

**Frozen design:** [16.7](../../prototype/designed/16.md#s16-7) in 9 states. Build exactly that.

**Who and when.** Northwind writes that credits are missing. The owner looks it up and gives 200 back.

**What it shows and does.** Search a company. Head: name, plan, people, "Pause AI for this company". Cards: "Credits given" (from where, given, left, ends), "Held now" (run, action, how many, until), "This week" (people with share, used, percent), "Free hours used", "Book of credits" (last 200 lines: time, person, action, plus or minus, left after). Form "Give credits": how many, for how many days, reason.

**States to draw.** Not found. AI paused: red band with reason and "Start again". A hold stuck for over 30 minutes: warning. Giving asks: "Give 200 credits to Northwind until 31 January?" Company on its own key: "Runs on its own key".

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)); card style of Settings > Usage ([`settings-usage`](../../prototype/screens/settings/settings-usage--normal.jpg)).

**Waiting for it.** Sprint 3. [#121](https://github.com/bassam1998new-ops/the-five-workplace/issues/121), [#142](https://github.com/bassam1998new-ops/the-five-workplace/issues/142)

<details><summary>Where this comes from (for agents)</summary>

#121 Screens, "Meters page". No board.

Kind: flagged by ticket

</details>

<a id="d16-8"></a>

### 16.8 Jobs (background work)

**Frozen design:** [16.8](../../prototype/designed/16.md#s16-8) in 11 states. Build exactly that.

**Who and when.** The morning briefs did not arrive and the owner looks for stuck work.

**What it shows and does.** Tabs. "Jobs": filter by kind, state, company, time, version; row with label, person, error code; "Cancel", "Resume", "Run again", "Start again from a step". Job page: steps with start, end, error; "Show output" asks for a reason first. "Lines" (queues): how many wait, oldest one, "Change order". "Timetable": each schedule with next and last run, "Pause", "Resume", "Run now", "Fix". "Versions": versions with unfinished work, "Use this version". "Workers": last sign of life, work in hand, "Take over its work".

**States to draw.** Worker silent for 10 minutes: red, "Take over its work" turns on. No jobs in this filter. "Cancel" and "Take over" ask first. Test jobs marked.

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 3. [#123](https://github.com/bassam1998new-ops/the-five-workplace/issues/123)

<details><summary>Where this comes from (for agents)</summary>

#123 line 327; docs/ai/02-AI-HARNESS.md section 11.6. No board.

Kind: flagged by ticket

</details>

<a id="d16-9"></a>

### 16.9 Dashboards

**Frozen design:** [16.9](../../prototype/designed/16.md#s16-9) in 8 states. Build exactly that.

**Who and when.** The owner checks which AI feature is slow or costs too much.

**What it shows and does.** Time range at the top (today, 7 days, 30 days). Panels: Live, Per action, Per tool, Per model, Per company, Saving (caching), Quality (Arabic and English apart), Safety, Experiments, Tests, Spend. Each has two or three big numbers, a line chart, and a table that opens the runs behind a number. Spend shows today's cost against lines at $50 and $100. Free meeting hours cost has its own line.

**States to draw.** "No runs in this range". A number over its limit in red with a link to the alert. "Not calibrated" mark on quality checks. Old data: "Last updated 11:00".

**Match.** Work board, Reports charts ([`work-reports`](../../prototype/screens/work/work-reports--normal.jpg)).

**Waiting for it.** Sprint 2. [#124](https://github.com/bassam1998new-ops/the-five-workplace/issues/124), [#125](https://github.com/bassam1998new-ops/the-five-workplace/issues/125), [#126](https://github.com/bassam1998new-ops/the-five-workplace/issues/126)

<details><summary>Where this comes from (for agents)</summary>

#124 Screens; docs/ai/04-AI-OBSERVABILITY-AND-LEARNING.md section 4.2. No board.

Kind: flagged by ticket

</details>

<a id="d16-10"></a>

### 16.10 Runs, alerts and our own companies

**Frozen design:** [16.10](../../prototype/designed/16.md#s16-10) in 11 states. Build exactly that.

**Who and when.** An alert says answers fail. The owner opens the alert, then one failed run.

**What it shows and does.** "Runs": filter by action, company, state, model, own key or ours; row with time, action, company, seconds, cost, credits, result. Run page: a time line of steps with length and error, numbers, model, prompt version; the words of the question and answer are hidden behind "Show words", which asks for a reason and only works for our own companies. "Alerts": rule, how bad, where, number against limit, since when; "I saw it", "Solved". "Our companies": list of companies whose content may be read, "Add", "Remove", with note.

**States to draw.** Customer company: "Words are private. You see numbers only." Older than 30 days: "Words were deleted." No open alerts: "All quiet." Adding a company asks: "Is this one of ours? Its words can be read by our team."

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 2. [#124](https://github.com/bassam1998new-ops/the-five-workplace/issues/124)

<details><summary>Where this comes from (for agents)</summary>

#124 Screens; docs/ai/04-AI-OBSERVABILITY-AND-LEARNING.md section 9 (owner rule of 21 Dec). No board.

Kind: flagged by ticket

</details>

<a id="d16-11"></a>

### 16.11 Review, failure kinds and judge check

**Frozen design:** [16.11](../../prototype/designed/16.md#s16-11) in 9 states. Build exactly that.

**Who and when.** Each week a reviewer reads a few answers from our own companies and names what went wrong.

**What it shows and does.** "Review": list with why it was picked, action, state. Review page: steps, words where allowed, box "What went wrong?", failure kinds as one-tap labels with pass or fail, "Better answer", "What to fix" (prompt, data, tool, model, product, nothing), "Make a test case", "Next". "Failure kinds": notes with no group yet, "Make a kind", "Join two kinds", count and check for each. "Judge check": table per check and language with how often it is right on bad and on good answers, number of labels, calibrated yes or no; "Run check", and import and export of labels.

**States to draw.** Queue empty: "Nothing to review this week." Words not allowed: numbers only, note still possible. Quality owner not set: "Pick who decides." Not enough labels: "Needs 100, has 34".

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 5. [#125](https://github.com/bassam1998new-ops/the-five-workplace/issues/125), [#128](https://github.com/bassam1998new-ops/the-five-workplace/issues/128), [#141](https://github.com/bassam1998new-ops/the-five-workplace/issues/141)

<details><summary>Where this comes from (for agents)</summary>

#125 and #128 Screens; docs/ai/04-AI-OBSERVABILITY-AND-LEARNING.md section 8, which says labelling moves to an outside tool if its free plan allows. No board.

Kind: flagged by ticket

</details>

<a id="d16-12"></a>

### 16.12 Experiments

**Frozen design:** [16.12](../../prototype/designed/16.md#s16-12) in 8 states. Build exactly that.

**Who and when.** The owner tests a new prompt on a few companies.

**What it shows and does.** List: name, action, state, share of traffic, days, companies per side. "New experiment" form: action, name, what we expect, one main number, safety limits, versions to compare, fewest companies, fewest days. Page: per side the runs, the difference with its range, days left; "Start", "Stop", "Use the winner", "Roll back".

**States to draw.** "Not enough data yet". Stopped by a safety limit: red, with which one. Only approved versions can be picked. Another experiment runs on this action: "One at a time."

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 6. [#126](https://github.com/bassam1998new-ops/the-five-workplace/issues/126)

<details><summary>Where this comes from (for agents)</summary>

#126 Screens. No board.

Kind: flagged by ticket

</details>

<a id="d16-13"></a>

### 16.13 Model swaps

**Frozen design:** [16.13](../../prototype/designed/16.md#s16-13) in 9 states. Build exactly that.

**Who and when.** A cheaper model is out. The owner runs a check and approves the change.

**What it shows and does.** List of swaps with state. "Start swap check": class, new model. Report page: one row per test suite with quality, Arabic, cost for each credit, speed, old against new; links to the test run; "Approve"; after that "Roll back" with "6 days left".

**States to draw.** Check running with progress. "Approve" off: "2 suites did not pass". Approved: "New model is first. The old one stays second." Roll back time is over: button gone.

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 2. [#126](https://github.com/bassam1998new-ops/the-five-workplace/issues/126), [#117](https://github.com/bassam1998new-ops/the-five-workplace/issues/117)

<details><summary>Where this comes from (for agents)</summary>

#126 Screens; docs/testing/journeys.md J-32. No board.

Kind: flagged by ticket

</details>

<a id="d16-14"></a>

### 16.14 Weekly report, to do list and provider bills

**Frozen design:** [16.14](../../prototype/designed/16.md#s16-14) in 11 states. Build exactly that.

**Who and when.** On Monday the owner reads the week's report, then closes a price review and types in last month's provider bill.

**What it shows and does.** "Reports": list of weeks; a report page in ten short parts (spend, use, speed, quality, saving, reliability, experiments, tests, learning, next week), "Make again" with a reason. "To do": open and done items by kind, each with a link and "Close" with a note. "Provider bill": provider, month, total in dollars, note; shows "Ours $412 · theirs $430 · gap 4%".

**States to draw.** No report yet. Making the report. Gap over 3%: red and a new to do item. Bill already typed for this month: "Change it?" Email version: short, same first lines, sent to the console team.

**Match.** Work board, report view ([`work-reports`](../../prototype/screens/work/work-reports--normal.jpg)).

**Waiting for it.** Sprint 5. [#127](https://github.com/bassam1998new-ops/the-five-workplace/issues/127)

<details><summary>Where this comes from (for agents)</summary>

#127 Screens; docs/ai/04-AI-OBSERVABILITY-AND-LEARNING.md section 11 (email to platform admins). No board.

Kind: flagged by ticket

</details>

<a id="d16-15"></a>

### 16.15 Pilot companies list

**Frozen design:** [16.15](../../prototype/designed/16.md#s16-15) in 7 states. Build exactly that.

**Who and when.** The owner marks which companies are test companies.

**What it shows and does.** Table: label ("Pilot A"), kind (made-up or real), started, ended. "Add" opens: company search, label, kind. "End" asks: "End the pilot for Pilot A? The company keeps working."

**States to draw.** Empty: "No pilot companies". Already added. Ended rows in grey.

**Match.** The console frame ([16.1 Console frame and AI home](16-console.md#d16-1)).

**Waiting for it.** Sprint 10. [#91](https://github.com/bassam1998new-ops/the-five-workplace/issues/91)

<details><summary>Where this comes from (for agents)</summary>

#91 lines 30 and 80. No board.

Kind: flagged by ticket

</details>
