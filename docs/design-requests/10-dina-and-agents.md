# 10. Dina, AI credits and agents

[All design requests](README.md)

What Dina shows when things go right, wrong or run out. 32 items.

**Numbers in this file are examples.** People limits, plan names, credits, hours, days and prices come from the plan settings, which The Five changes at any time. See [rule 7](README.md#rules).

## AI credits

<a id="d10-1"></a>

### 10.1 My week (the person's weekly Dina meter)

**Frozen design:** [10.1](../../prototype/designed/10.md#s10-1) in 9 states. Build exactly that.

**Who and when.** Daniel opens Settings > Me > Dina to see how much Dina is left this week.

**What it shows and does.** Inside the card "My credits", above the month bar: a bar with "{used} of {weekly} credits this week" (Daniel: "22 of 37 credits this week") and the line "Resets Monday 00:00". When an admin gave extra: "+20 extra this week". When packs paid for part of the week: "8 from packs". The month bar stays, but its end number changes to 150. The button "Show company credits" stays. At 80% and above a second button "Ask for more" shows and opens the "Ask for more" window. The same small weekly bar also opens from the out-of-credits message on any Dina screen.

**States to draw.** Normal. 80%: bar in warning colour, "You have used most of this week's credits." 100%: "You've used your AI for this week. It resets Monday 00:00." with "Ask for more". Request open: the button becomes "Asked for 20 · waiting". New person in the middle of a week: full share. Nothing used: "0 of 37 credits this week". Free plan: "The company has 200 credits a month, shared equally. Your share is {n} this week." (20 people means 2 a week). Company uses its own AI key: "Runs on your company's AI key. No credits used." Loading: grey bars. Could not load: keep the last numbers and "Could not refresh. Try again". Guest: no Dina tab. Phone width: bars full width, buttons under them.

**Match.** Settings board, Me > Dina, card "My credits" ([`settings-me-dina`](../../prototype/screens/settings/settings-me-dina--normal.jpg)).

**Waiting for it.** Sprint 3. [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122), [#121](https://github.com/bassam1998new-ops/the-five-workplace/issues/121), [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106)

<details><summary>Where this comes from (for agents)</summary>

#122 line 438 "{used} of {weekly} credits this week · resets {Monday time}"; docs/testing/journeys.md line 340. Search of all boards for "resets", "this week. It", "Ask for more" for credits: 0 hits (the only "Ask for more time" is a task button on Work).

Kind: flagged by ticket; also decision changed a board (Settings, "My credits": "38 of 120 credits" becomes "38 of 150 credits")

</details>

<a id="d10-2"></a>

### 10.2 Ask for more (window) and what happens to my request

**Frozen design:** [10.2](../../prototype/designed/10.md#s10-2) in 11 states. Build exactly that.

**Who and when.** On Thursday Daniel has used all 37 credits and still needs Dina, so Daniel presses "Ask for more".

**What it shows and does.** Window title "Ask for more Dina credits". Line: "{Karim} and your admins will see this." Field "How many" (number, starts at 20, from 1 to 5,000). Field "Why (optional)", up to 300 letters, with the hint "Only the owner and admins can read this". Buttons "Cancel" and "Ask". After "Ask" the window shows "Asked. You will get a notice." with "Done". On My week there is a small row for the open or last request: "You asked for 20 · Thursday 14:10", and its result.

**States to draw.** Sending: button "Asking…". Already open: "You already asked for 20 credits. Waiting for an answer." and no second form. Approved: "Omar gave you 20 extra credits. Use them before Monday." with "Ask Dina". Less than asked: "Omar gave you 10 of the 20 you asked for." Declined: "Omar said no this time. Your credits reset Monday." Expired: "Nobody answered before Monday. Your new week has started." Asking is switched off (everyone has an equal share and packs are off): no form, only "Your company does not hand out extra credits. Yours reset Monday." Error: "Could not send. Try again" and the text stays. Offline: button off, "You are offline". Phone: sheet from the bottom. If the person is the owner or an admin, "Ask for more" is replaced by "Give myself more", which opens the credits page.

**Match.** Settings board, dialog "Top up Dina credits" opened from "Company credits" ([`settings-dina-rules`](../../prototype/screens/settings/settings-dina-rules--normal.jpg), Skills tab).

**Waiting for it.** Sprint 4. [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122)

<details><summary>Where this comes from (for agents)</summary>

#122 line 439; refusals in #122 line 134 (asking switched off) and line 376 (request already open). No board has "Ask for more" for credits.

Kind: flagged by ticket (declined, expired, less than asked, switched off and owner's own case: gap found in the review)

</details>

<a id="d10-3"></a>

### 10.3 Credit requests inbox (owner and admins)

**Frozen design:** [10.3](../../prototype/designed/10.md#s10-3) in 9 states. Build exactly that.

**Who and when.** Omar gets the notice "Daniel asks for 20 Dina credits" and opens it.

**What it shows and does.** Settings > Company > Dina & AI > new tab "Credits", first card "Requests" with a count. Each row: face, "Daniel Okafor", "Asked for 20 credits", the reason in quotes, "2 h ago", and "Used 37 of 37 this week". Buttons: "Give credits" and "Decline". "Give credits" opens a small window: number (filled with 20), "Take them from": "Team reserve · 45 left" or "Packs · 640 left", line "Daniel can use them until Monday 00:00", buttons "Cancel" and "Give 20 credits". A source with too little is greyed with "Only {n} left"; the number can be lowered to fit. "Decline" asks once: "Decline Daniel's request? Daniel will get a notice." with "Keep" and "Decline". Below: "Answered this week" list: person, given or declined, how many, from where, by whom.

**States to draw.** Empty: "No requests. People can ask when they use up their week." Nothing to give from (no reserve and no packs): "There is nothing to give yet." with "Buy credits" for people who may pay, "Set a team reserve" for admins, and "Ask Karim to buy credits" for an admin with no billing access. Someone else already answered: "Karim already answered this." and the row closes. Last credits just went to another person: "Only 12 left in the reserve now." Expired on Monday: row moves to the list as "Expired". Loading, error with "Try again", many rows ("Show more"), long names cut with full name on hover, phone: one card per request.

**Match.** Settings board, People & access > Invitations list rows ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)).

**Waiting for it.** Sprint 4. [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122), [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48)

<details><summary>Where this comes from (for agents)</summary>

#122 line 440 and the two refusals in line 378 ("already decided", "source empty"). Search "request" on Settings: no credit request part.

Kind: flagged by ticket (nothing to give from, already answered: gap found in the review)

</details>

<a id="d10-4"></a>

### 10.4 Who gets how much (equal or custom shares, team reserve, packs rule)

**Frozen design:** [10.4](../../prototype/designed/10.md#s10-4) in 10 states. Build exactly that.

**Who and when.** Omar wants Lina to have fewer credits and Daniel more, and to keep some for later.

**What it shows and does.** Same "Credits" tab. Top line: "Northwind has {people × 150} credits this month · {left} left · renews 1 Jan". Choice "Shares": "Equal" or "Custom". Equal: "Everyone gets 37 credits a week." Custom: a table with person, "Weekly credits" (number box), "Used this week" (number and bar), "Used this month", "Last used". Foot of the table: "Given out 915 of 1,125 a week · Team reserve: 210". Changing a number saves with "Saved" and moves the reserve at once. Search box and sort by used. Next card "When someone runs out": "Packs" with three choices: "Off · packs are never used", "Ask · an admin says yes first", "Auto · packs are used by themselves" and, for Auto, "At most {n} pack credits per person a week". Next card "Packs": one row per pack: "1,000 credits · 640 left · ends 3 Dec 2027". Button "Buy credits" (people who may pay; others see "Ask Karim").

**States to draw.** Too much given: number box turns red, "You can give at most 52. The company has 1,125 a week." Switch to Custom: "Everyone starts with 37. Change who you like." Switch back to Equal asks first: "Go back to equal shares? The custom numbers are deleted." with "Keep custom" and "Use equal". Person who just joined in custom mode: "New · 0 credits" highlighted with "Set credits". Person set to 0: "Dina is off for this person until they get credits." Free plan: only the equal view, "200 credits a month for the whole company", no custom table. No packs: "No packs yet". Pack ending within 30 days: "Ends in 12 days". Team lead or member: locked view with the board's words "Company settings are for owners. Ask Karim for access." Loading, error, 150 people (pages), long names, phone (one card per person).

**Match.** Settings board, People & access > Members list ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)) for the table; segmented choices from Dina rules ([`settings-dina-rules`](../../prototype/screens/settings/settings-dina-rules--normal.jpg)).

**Waiting for it.** Sprint 4. [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122)

<details><summary>Where this comes from (for agents)</summary>

#122 lines 441 and 442; docs/ai/03-AI-CREDITS-AND-LIMITS.md section 5 (custom starts from given shares; a person with no row has 0). Search "reserve", "Custom" near credits on Settings: 0 hits.

Kind: flagged by ticket (pack end dates, new person with 0, going back to equal: gap found in the review)

</details>

<a id="d10-5"></a>

### 10.5 Company AI key

**Frozen design:** [10.5](../../prototype/designed/10.md#s10-5) in 11 states. Build exactly that.

**Who and when.** Karim already pays for a separate OpenAI account and wants Dina to use it, so runs cost no credits.

**What it shows and does.** Card "Your own AI key" in the "Credits" tab. Text: "Dina runs on your key. No Workplace credits are used. You pay your AI provider." Button "Add a key" opens a window. Step 1: pick a provider (logo and name). Step 2: paste the key in a hidden field, "We keep it locked away. You will only see the last 4 letters." Step 3: "Which model for which job": one drop-down per job, in plain words (Quick answers, Harder answers, Hardest answers, Search, Speech to text, Voice call). A job with no choice says "Runs on Workplace AI". Button "Test and save". Saved row: logo, provider, "Ends in 7KQ4", chip "Working", "Checked today 04:00", buttons "Test", "Change models", "Replace key", "Remove". Owner only: switch "Use credits when our key fails" with "On: Dina keeps working and uses credits. Off: Dina stops until the key works."

**States to draw.** Testing: "Checking the key…". Test failed, nothing saved: "This key did not work. {Provider} said: not allowed." with the field open again. Model not allowed: "Pick a model from the list." Test result: "Works · 0.8 s". Failing: red chip "Not working since Tuesday", "Dina is stopped for your company" or "Dina is using credits", with "Test again" and "Replace key". Remove asks: "Remove this key? Dina goes back to Workplace AI and uses credits." with "Keep" and "Remove". Second key for the same provider: "You already have an OpenAI key. Replace it?" Empty: "No key. Dina runs on Workplace AI." Admin: can add and remove, but sees the "Use credits" switch as locked, "Only Karim can change this". Loading, error, phone.

**Match.** Agents board, Toolbox > Brains rows "Add key", "Remove key" and the provider picker ([`agents-toolbox`](../../prototype/screens/agents/agents-toolbox--normal.jpg)).

**Waiting for it.** Sprint 4. [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122)

<details><summary>Where this comes from (for agents)</summary>

#122 lines 443, 383 and 444. The Agents board has keys for agents only; the Settings board has no key card (search "key" on Settings: only keyboard and sample data).

Kind: flagged by ticket (failing, replace, remove check: gap found in the review)

</details>

<a id="d10-6"></a>

### 10.6 Out of credits, and Dina not available (one message, every Dina place)

**Frozen design:** [10.6](../../prototype/designed/10.md#s10-6) in 15 states. Build exactly that.

**Who and when.** Daniel asks Dina a question on Thursday and the week is used up. Another day the whole service is paused.

**What it shows and does.** One message card with a short line and at most two buttons. It must fit these places: Dina page under the heading and as Dina's answer, Dina chat in Chat, "Only you" answer in a channel, the Dina bar, Polish and Shorter, thread summary, voice note, Home AI mode, Work reports, the settings box "Ask Dina", front desk. The text the person typed is never lost.

- Own week used, member: "You've used your AI for this week. It resets Monday 00:00." · "Ask for more".
- Own week used, owner or admin: same line · "Give myself more" · "Buy credits" (only if they may pay).
- Company week used: "Northwind has used its AI for this week. It resets Monday 00:00." · member "Ask for more" · payer "Buy credits".
- Company month used and no packs: "Northwind has no AI credits left this month. They come back on 1 January." · payer "Buy credits" · member "Ask Karim".
- Not in this plan (Free, for example Call Dina): "Call Dina comes with Team." · owner "See Team" · others "Ask Karim".
- Turned off by the company: "Dina is set up by admins in Settings · Dina & AI." · admin "Open settings".
- Turned off by me: "You turned this off in your Dina settings." · "Turn on".
- Company's own key fails: "Your company's AI key is not working. An admin was told." · admin "Fix the key".
- Paused by The Five for everyone, or for this company: "Dina is taking a break. Everything else works." · "Try again".
- Too many questions (20 an hour): "That is a lot of questions. Try again in 12 minutes."
- Two answers already running: "Dina is still on your last two questions. Wait for one to finish."
- Too long: "That is too long for Dina. Shorten it and send again."

**States to draw.** Small bar size (chat, bar), card size (Dina page), one-line size (under a field), phone width, Arabic. "Ask for more" already pressed: "Asked for 20 · waiting". Asking off: no button.

**Match.** Dina board, the offer line under "Ask Dina anything" ([`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg)).

**Waiting for it.** Sprint 2. [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70), [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122), [#117](https://github.com/bassam1998new-ops/the-five-workplace/issues/117), [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106), [#129](https://github.com/bassam1998new-ops/the-five-workplace/issues/129), [#136](https://github.com/bassam1998new-ops/the-five-workplace/issues/136), [#137](https://github.com/bassam1998new-ops/the-five-workplace/issues/137), [#138](https://github.com/bassam1998new-ops/the-five-workplace/issues/138), [#134](https://github.com/bassam1998new-ops/the-five-workplace/issues/134)

<details><summary>Where this comes from (for agents)</summary>

Docs/ai/02-AI-HARNESS.md section 3 (every stop reason) and line 1215 ("Ask for more" for members, "Buy credits" for owner and admins); #70 line 225. The only credit line on any board is "200 Dina credits a month on Starter · 750 on Pro · See Pro".

Kind: gap found in the review; also decision changed a board (Dina, Chat, Home and others: "200 Dina credits a month on Starter · 750 on Pro" with "See Pro" becomes, on Free only, "200 Dina credits a month for the company on Free · 150 for each person on Team" with "See Team"; paid plans show no such line)

</details>

<a id="d10-7"></a>

### 10.7 Meeting notes hours line

**Frozen design:** [10.7](../../prototype/designed/10.md#s10-7) in 9 states. Build exactly that.

**Who and when.** Karim checks how many free meeting-note hours Northwind has left. Lina starts a meeting when they are finished.

**What it shows and does.** One line with a bar, apart from credits, in Settings > Billing > Usage and in Settings > Meetings > Notes. Team: "Meeting notes: 1 of 2 free hours used this month · renews 1 January". Pro of 5, Business of 15. Free: "Meeting notes: 3 of 5 free meetings used". Small text: "After that, 50 credits for each meeting hour. Free hours are for the whole company." Settings > Meetings > Notes: the switch "AI meeting notes" works on every plan. In a call: when the free part ends, a small line to the host: "Free notes are used up. Notes now cost 50 credits an hour." with "Keep notes" and "Stop notes".

**Drawn this way for now.** Meeting notes after the free hours: the company's credits pay, not the host's. The line says "50 of the company's credits". [Why](README.md#drawn-this-way-for-now)

**States to draw.** All used: "2 of 2 free hours used. Next hour costs 50 credits." Free trial finished: "Your 5 free meeting notes are used." with "See Team" for the owner. Free trial meeting passing one hour: "The free hour of this meeting is over." No credits to go on: "Notes stopped here. You will get notes for the first 60 minutes." with "Ask for more" or "Buy credits". Nothing used: "0 of 2". Loading, error.

**Match.** Settings board, Billing > Usage meter rows ([`settings-usage`](../../prototype/screens/settings/settings-usage--normal.jpg)) and Meetings > Notes ([`settings-meetings`](../../prototype/screens/settings/settings-meetings--normal.jpg)); in-call line: the room message style on the Main board ([`main-meeting`](../../prototype/screens/main/main-meeting--normal.jpg)).

**Waiting for it.** Sprint 6. [#142](https://github.com/bassam1998new-ops/the-five-workplace/issues/142), [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58)

<details><summary>Where this comes from (for agents)</summary>

#142 line 18; docs/ai/03-AI-CREDITS-AND-LIMITS.md section 5.1. Settings source shows "AI meeting notes" · "Comes with Pro · see what you get" for smaller plans. Search "free hours", "notes left": 0 hits.

Kind: flagged by ticket; also decision changed a board (Settings, Meetings: "Comes with Pro · see what you get" becomes "5 free meetings on Free, then 50 credits an hour"; the offer window "AI meeting notes come with Pro" becomes "Team includes 2 hours of meeting notes a month")

</details>

<a id="d10-8"></a>

### 10.8 Settings for alerts on AI use

**Frozen design:** [10.8](../../prototype/designed/10.md#s10-8) in 3 states. Build exactly that.

**Who and when.** Karim wants an email if the company burns credits too fast in one day.

**What it shows and does.** Card "Tell me about AI use" in the "Credits" tab, owner only. "Email me when one day uses more than" with a number in percent (starts at 20, from 5 to 100) and "of the month's credits". Example line under it: "For Northwind that is 900 credits in one day." Saves with "Saved".

**States to draw.** Admin sees it locked: "Only Karim can change this". Number out of range: "Pick from 5 to 100". Free plan: same card with the Free total.

**Match.** Settings board, Billing > "Receipts go to" field card ([`settings-billing`](../../prototype/screens/settings/settings-billing--normal.jpg)).

**Waiting for it.** Sprint 3. [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122), [#121](https://github.com/bassam1998new-ops/the-five-workplace/issues/121)

<details><summary>Where this comes from (for agents)</summary>

#122 line 444 (AI controls for the owner); #121 line 542 (email to the owner). Search "alert", "one day" on Settings: no such card.

Kind: flagged by ticket

</details>

<a id="d10-9"></a>

### 10.9 AI notices in the bell, on the phone, and by email

**Frozen design:** [10.9](../../prototype/designed/10.md#s10-9) in 6 states. Build exactly that.

**Who and when.** Different people get told about credits, watchers, agents and cards while they are elsewhere.

**What it shows and does.** Row design (icon, line, small line, one button) for each notice:

- Daniel, once a week: "You have used 80% of your Dina credits this week" · "They reset Monday" · opens My week.
- Omar and Karim: "Daniel asks for 20 Dina credits" · the reason is not shown on a locked phone · "Answer".
- Daniel: "Omar gave you 20 extra credits" or "Omar said no to extra credits".
- Omar and Karim: "Your OpenAI key ending 7KQ4 stopped working" · "Fix the key".
- Daniel: "Dina is waiting for your OK" · "Create task: Send the invoice" · "Look".
- Daniel: "#support · Client says the site is down" (watcher match) · opens the message.
- Daniel: "Stopped watching #support" · "You are no longer in this chat".
- Daniel: "Watching #support is paused" · "Out of AI credits".
- Lina: "Weekly update is paused" · the reason · "Fix".
- Asked person: "Lina's weekly update for #general" · "Answer"; and the later reminder "Still waiting for your update".
- Omar and Karim: "Daniel wants to connect Echo" · "Check".
- Daniel: "Echo is approved" or "Echo was not approved"; "Echo delivered Pricing page"; "Echo asks to post in #launch-squad".
- Daniel, Omar and Karim: "Echo is calling Workplace too fast" · "Pause Echo".
- Email to Karim: subject "Northwind used 22% of its AI credits today"; body: who used most (names and numbers only), what for, credits left, button "Open credits", link "Change this alert".

**States to draw.** Read and unread, two notices of one kind joined ("3 people ask for credits"), already handled ("Omar answered this"), Arabic, phone lock screen text with no private words.

**Match.** Main board, Notifications panel ([`main-bell`](../../prototype/screens/main/main-bell--normal.jpg)); email: same look as the invite email.

**Waiting for it.** Sprint 3. [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48), [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103), [#121](https://github.com/bassam1998new-ops/the-five-workplace/issues/121), [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122), [#133](https://github.com/bassam1998new-ops/the-five-workplace/issues/133), [#131](https://github.com/bassam1998new-ops/the-five-workplace/issues/131), [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106), [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73), [#107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107)

<details><summary>Where this comes from (for agents)</summary>

#121 lines 541 and 542; #122 line 405; #133 lines 272 and 276; #73 line 213; #107 line 194; docs/SPEC.md line 1159. The bell rows on the boards show mentions, invites and reviews by agents, none of these.

Kind: gap found in the review

</details>

## Dina

<a id="d10-10"></a>

### 10.10 Dina's answer: writing, stopped, failed

**Frozen design:** [10.10](../../prototype/designed/10.md#s10-10) in 8 states. Build exactly that.

**Who and when.** Daniel asks a long question. Daniel wants to stop it, or something breaks half way.

**What it shows and does.** While Dina writes, the Send button becomes a round "Stop" button. Above the answer, the steps she takes ("Reading #design-crit", "Checking your tasks") as small lines that tick off; the Chat board has this list, the Dina page only has three dots. After Stop: the text so far stays, with "You stopped Dina here." and "Ask again". Stopped by the size limit: the text so far stays, with "Dina stopped early. This is what she found so far." and "Go on". Failed: "Something went wrong. Try again." with "Try again"; no credits are taken, small line "No credits used". Connection lost while writing: the dots stay with "Reconnecting…", then the answer goes on or fails. Refused: Dina's normal answer text, no special card. Something she may not read: "I can't see that. Ask someone who is in that chat."

**States to draw.** Dina page, Chat, Dina panel in the office, Home AI mode, narrow phone. Voice typing on the Dina page: browser says no to the microphone: "Your browser blocks the microphone. Allow it, then press again." An attached item was deleted: chip in grey, "This file is gone".

**Match.** Chat board, steps list "Dina is working" ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)); Dina board, answer block and send button ([`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg)).

**Waiting for it.** Sprint 2. [#69](https://github.com/bassam1998new-ops/the-five-workplace/issues/69), [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70), [#117](https://github.com/bassam1998new-ops/the-five-workplace/issues/117)

<details><summary>Where this comes from (for agents)</summary>

#70 line 226 ("board has no error text"); docs/ai/02-AI-HARNESS.md section 3 ("the partial answer is returned with a stopped early note", and "Cancel: the caller can cancel") and line 1215. In the Dina source the only button while busy is a faded Send; "Stop" exists only for the tour, and "Stop Dina" only in the Home call bar.

Kind: gap found in the review (the error text is flagged by #70)

</details>

<a id="d10-11"></a>

### 10.11 This question will use a lot (warning before a big question)

**Frozen design:** [10.11](../../prototype/designed/10.md#s10-11) in 3 states. Build exactly that.

**Who and when.** Karim picks "Deep" and attaches a long thread. It may use many credits.

**What it shows and does.** A line slides in under the Dina text box: "This may use about 12 credits. You have 15 left this week." Buttons "Ask anyway" and "Make it shorter" (goes back to the text). For a call with Dina or a long voice note the same line shows the price per minute.

**States to draw.** More than the person has left: "This may use about 12 credits. You have 4 left." with "Ask for more" and "Ask anyway" off. Company uses its own key: the line does not show. While the number is being worked out: nothing shows, the send works as normal.

**Match.** Dina board, text box ([`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg)).

**Waiting for it.** Sprint 5. [#72](https://github.com/bassam1998new-ops/the-five-workplace/issues/72)

<details><summary>Where this comes from (for agents)</summary>

#72 line 274; docs/SPEC.md line 2244 "credits shown before an expensive run". Search "may use", "about {n} credits": only the Agents board ("credits a task").

Kind: flagged by ticket

</details>

<a id="d10-12"></a>

### 10.12 Dina's cards that are not drawn (Watch, Remember, Change a task, Change a setting)

**Frozen design:** [10.12](../../prototype/designed/10.md#s10-12) in 10 states. Build exactly that.

**Who and when.** Daniel says "Tell me if anything urgent comes in #support". Dina shows a card and nothing happens until Daniel presses it.

**What it shows and does.** One card family with a title, two or three lines, one main button and "No thanks". After the press the button turns into a tick word.

- Watch: "Watch #support for urgent asks" · "Checks new messages every 5 minutes" · "Until Wed 30 Dec" (choices 1 day, 3 days, 7 days) · "Uses credits only when it finds something to check" · button "Watch" → "Watching", link "See it in Overview".
- Remember: "Remember: I prefer short answers" · "Only you can see this" · button "Add" → "Added", link [10.14 What Dina remembers](10-dina-and-agents.md#d10-14).
- Change a task: "Send the invoice" · old and new side by side: "Due Fri 25 Dec → Mon 28 Dec" · button "Save" → "Saved".
- Give a task: "Send the invoice" · "Daniel → Sara" · button "Assign" → "Assigned".
- Change a setting (admins): "Dina will change this" · "Keep meeting notes" · "Now 30 days", "After 90 days" · button "Apply" → "Applied" with "Undo".

**States to draw.** Waiting for the press, working ("Saving…"), done, "No thanks" pressed (card shrinks to "Skipped"). Several cards in one answer. Watching is not possible: Dina's text "I can only watch chats you are in." with no card. Long task names on two lines. Arabic: the arrow between old and new points left.

**Match.** Dina board, room card "Book" and plan rows "Add" ([`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg)); Settings board, window "Dina will change this" ([`settings-overview`](../../prototype/screens/settings/settings-overview--normal.jpg)).

**Waiting for it.** Sprint 3. [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70), [#71](https://github.com/bassam1998new-ops/the-five-workplace/issues/71), [#133](https://github.com/bassam1998new-ops/the-five-workplace/issues/133), [#138](https://github.com/bassam1998new-ops/the-five-workplace/issues/138)

<details><summary>Where this comes from (for agents)</summary>

#133 line 292; #71 line 221; #70 line 199 ("the board has no update card"); #138 line 23. Dina source has four answer kinds only: plan, catch up, book, link.

Kind: flagged by ticket

</details>

<a id="d10-13"></a>

### 10.13 When a Dina card can not be done

**Frozen design:** [10.13](../../prototype/designed/10.md#s10-13) in 9 states. Build exactly that.

**Who and when.** Daniel leaves a "Book the Board room at 3" card open. When Daniel presses "Book", Sara already has the room.

**What it shows and does.** The card stays, the button goes away, and one line says why, with one next step:

- Too old (30 minutes): card fades, "This suggestion expired. Ask again." · "Ask again".
- Room taken: "Sara booked it a minute ago." · "Show other times".
- Task changed since: "This task changed after I wrote this." · "Show it again".
- Person can not get the task: "Sara is not in this project." · "Pick someone else".
- Not allowed any more: "You can't do this any more. Ask Lina."
- Already pressed on another device: "Done already" with the tick.
- Undo too late: toast "Too late to undo. Open the task to change it."
- Unknown: "Something went wrong. Try again." · "Try again".

**States to draw.** Single card; one of three cards failed while two worked ("2 added, 1 needs you"); phone width.

**Match.** Dina board, room card with its small line ([`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg)).

**Waiting for it.** Sprint 3. [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70), [#138](https://github.com/bassam1998new-ops/the-five-workplace/issues/138)

<details><summary>Where this comes from (for agents)</summary>

#70 lines 176, 178 and 202. Search "expired" on Dina, Chat, Home: 0 hits for cards.

Kind: gap found in the review (the expired line is flagged by #70)

</details>

<a id="d10-14"></a>

### 10.14 What Dina remembers

**Frozen design:** [10.14](../../prototype/designed/10.md#s10-14) in 5 states. Build exactly that.

**Who and when.** Daniel told Dina "Remember that I prefer short answers". Daniel wants to see and delete what she keeps.

**What it shows and does.** New card in Settings > Me > Dina, under "My history". Title "What Dina remembers", line "Only you can see this. Say 'remember that…' to Dina to add something." Rows: the fact, small line "You told Dina · 12 Dec", button "Forget". Foot: "Forget everything". "Forget" removes the row, toast "Dina forgot it". "Forget everything" asks: "Forget all 6 things? This can't be undone." with "Keep them" and "Forget everything".

**States to draw.** Empty: "Nothing yet". Loading. Could not delete: row comes back, "Could not forget it. Try again." Long fact: two lines, then "More". Many: "Show more". Phone: button under the text. Arabic facts inside an English list.

**Match.** Settings board, card "My history" ([`settings-me-dina`](../../prototype/screens/settings/settings-me-dina--normal.jpg)); question window: the board's remove window style.

**Waiting for it.** Sprint 4. [#71](https://github.com/bassam1998new-ops/the-five-workplace/issues/71)

<details><summary>Where this comes from (for agents)</summary>

#71 line 230; docs/SPEC.md line 2243 "Dina memory list (view and delete)". The words "remembered" and "Forget" exist only for agents (Agents board, and an old hidden part of the Work board).

Kind: flagged by ticket

</details>

<a id="d10-15"></a>

### 10.15 Overview: jobs that wait, fail or end, and a way to stop a watch

**Frozen design:** [10.15](../../prototype/designed/10.md#s10-15) in 3 states. Build exactly that.

**Who and when.** Daniel opens Dina > Overview. One job waits for an answer, one failed, and Daniel no longer needs the #support watch.

**What it shows and does.** The same row as today with more kinds:

- Waiting: "Weekly update for #general" · "Waiting until Wed 12:00" · no percent.
- In line: "Starts soon".
- Failed (in "Done today", red mark instead of the tick): "Weekly sync notes · Could not finish" · "Try again".
- Watch: "Watching #support for urgent asks" · "Until Wed 30 Dec · 3 found" · "Pause" and a small menu with "Stop watching". Stop asks nothing; toast "Stopped watching #support" with "Undo".
- Paused by the system: "Paused · out of AI credits" · "Ask for more"; "Paused · Dina is off for this".
- Ended watch in "Done today": "Watched #support for 7 days · 5 found" · "Watch again".

**States to draw.** Refresh failed: old list stays, "Could not refresh". Paused by me (drawn). Phone: button under the row. More than 6 rows: "See more".

**Match.** Dina board, Overview rows ([`dina-overview`](../../prototype/screens/dina/dina-overview--normal.jpg)).

**Waiting for it.** Sprint 3. [#123](https://github.com/bassam1998new-ops/the-five-workplace/issues/123), [#133](https://github.com/bassam1998new-ops/the-five-workplace/issues/133), [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70)

<details><summary>Where this comes from (for agents)</summary>

#123 lines 325 and 341 ("no board text for a failed job", "no board words for a waiting job"); #133 lines 265 and 276. The plan lets a person only pause a watch, so there is no way to end it before its date.

Kind: gap found in the review (the waiting and failed words are flagged by #123)

</details>

<a id="d10-16"></a>

### 10.16 Workflow paused by the system, and people who may not turn one on

**Frozen design:** [10.16](../../prototype/designed/10.md#s10-16) in 9 states. Build exactly that.

**Who and when.** Lina set up "Weekly update" in #general, then left the company. Omar opens the chat's "Automations" tab and sees it paused.

**What it shows and does.** On the workflow card, under the chip "Paused", one reason line and one button:

- "Lina left. Nobody runs this now." · "Set it up again" (opens the set-up filled in, for people who may turn on workflows).
- "Workflows are off in Settings." · admin "Open settings".
- "This chat is archived." · no button.
- "Lina can't post here any more." · "Ask an admin".
- "Some people here can't see all the answers." · "See who" (list of names).
- "Lina is out of AI credits. This week's post went out without a summary." · "Ask for more".
A failed run in "Recent runs": "Mon 21 Dec · could not finish" · "Try again". "Nobody answered" run: "0 of 8 answered · nothing posted".
People who may look but not turn on: the "Turn on" button is replaced by "Only team leads can turn this on. Ask Lina." with "Ask Lina" (opens a message to Lina). At set-up: "You can't post in #announcements, so Dina can't either."

**States to draw.** Owner of the workflow sees "you" words ("You can't post here any more"). Paused by a person stays as drawn. Phone, Arabic.

**Match.** Chat board, chat details > Automations card ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg), pop-up "Automations").

**Waiting for it.** Sprint 6. [#131](https://github.com/bassam1998new-ops/the-five-workplace/issues/131), [#132](https://github.com/bassam1998new-ops/the-five-workplace/issues/132)

<details><summary>Where this comes from (for agents)</summary>

#131 line 528 ("No board for the reason line"), line 518 (cards show but no "Turn on"), lines 497 and 501. Chat source: chip words are only "On" and "Paused".

Kind: flagged by ticket (failed run, not allowed, out of credits: gap found in the review)

</details>

<a id="d10-17"></a>

### 10.17 Workflow cards in the Dina chat: add a point, roll-up, away list

**Frozen design:** [10.17](../../prototype/designed/10.md#s10-17) in 8 states. Build exactly that.

**Who and when.** Lina's meeting is tomorrow and Dina asks Daniel for an agenda point. Later Lina gets the deadline answers in one card. Daniel comes back from leave to a list.

**What it shows and does.**

- Add a point: on "Weekly sync is coming up. Add a point to the agenda?", pressing "Add a point" opens a one-line field (up to 200 letters) with "Send" and "Cancel". After: "Added · Pricing feedback", "Edit".
- Move date: on "Homepage v3 is due Friday. How is it going?", pressing "Move date" opens the date picker in the card; after: "Moved to Mon 28 Dec".
- Roll-up for the owner: title "Product website · deadlines", line "3 of 4 answered", groups "Need help", "Date moved", "On track", "No answer", each row task and person with "Open"; "No answer" rows have "Nudge".
- Away list: title "While you were away", line "9 mentions · 4 handled by Omar", rows: what was asked, who, chat, "Open", and a tick "Handled by Omar". Button "All done".
- Card for the stand-in: "Covering for Daniel: Client needs the logo" · "I will handle it", "Leave it"; after: "You have it" or "Left for Daniel".

**States to draw.** Closed run: buttons gone, "This round is closed". Empty roll-up: "Everyone is on track". A linked item was deleted: "This task is gone". Long lists: "Show all 12". Summary could not be written: the plain list only. Phone, Arabic.

**Match.** Chat board, private ask card "Weekly update for #general" and answer rows with buttons ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 7. [#132](https://github.com/bassam1998new-ops/the-five-workplace/issues/132)

<details><summary>Where this comes from (for agents)</summary>

#132 line 343 ("not drawn on the board"), lines 304, 314 and 315. Chat source: these buttons only set "Answered".

Kind: flagged by ticket

</details>

<a id="d10-18"></a>

### 10.18 Small Dina tools: working and failed (Polish, Shorter, Transcribe, thread summary, ask to change a setting)

**Frozen design:** [10.18](../../prototype/designed/10.md#s10-18) in 11 states. Build exactly that.

**Who and when.** Sara presses "Transcribe" on a noisy voice note, and it does not work.

**What it shows and does.** Each small tool needs a working look and a failed look in its own place:

- Voice note: back to "Transcribe" with a small line "Could not write this down. Try again." No speech: "No words found in this note."
- Polish and Shorter: button shows "Working…"; result with "Undo"; failed: "Could not change it. Your text is safe."; nothing to change: "This already reads well."
- Thread summary and catch up: "Could not finish. Try again."; some chats failed: rows for the chats that worked, and "2 chats could not be read. Try again."
- Ask to change a setting: field locked, "Dina is looking…"; same value: "Keep meeting notes is already 90 days."; changed by someone else meanwhile: "Omar just changed this. Ask again."

**States to draw.** Guests see a finished text but no "Transcribe" button. Phone width.

**Match.** Chat board, voice note and text box tools ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg), [`chat-writing`](../../prototype/screens/chat/chat-writing--normal.jpg)); Settings board, "Change a setting by asking Dina" ([`settings-overview`](../../prototype/screens/settings/settings-overview--normal.jpg)).

**Waiting for it.** Sprint 3. [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106), [#129](https://github.com/bassam1998new-ops/the-five-workplace/issues/129), [#137](https://github.com/bassam1998new-ops/the-five-workplace/issues/137), [#138](https://github.com/bassam1998new-ops/the-five-workplace/issues/138)

<details><summary>Where this comes from (for agents)</summary>

#137 line 213 ("no board state"); #138 screens ("no board state" for busy, "the board has no such case" for same value); #129 line 262 (some chats can fail). Search "Could not" on Chat: no such line.

Kind: flagged by ticket (no speech, part of the chats failed, nothing to change: gap found in the review)

</details>

<a id="d10-19"></a>

### 10.19 Front desk: answers Dina must keep short

**Frozen design:** [10.19](../../prototype/designed/10.md#s10-19) in 4 states. Build exactly that.

**Who and when.** Sara asks at the front desk "Where is Omar?" and Omar is in a private room. Alex, a guest, asks about someone from another project.

**What it shows and does.** Dina's normal bubble with: "Omar is in a private room." and one button "Message Omar" (no room name, no walk). For Alex: "I can only answer about people you work with." with no buttons. For someone who is not in the office today: "Omar is not in the office now." with "Message Omar". Booking lost to someone else: the row turns to "Taken" and Dina adds "Someone was faster. Pick another time."

**States to draw.** These four, Arabic, phone width.

**Match.** Main board, Dina panel at the front desk ([`main-dina`](../../prototype/screens/main/main-dina--normal.jpg)).

**Waiting for it.** Sprint 6. [#134](https://github.com/bassam1998new-ops/the-five-workplace/issues/134)

<details><summary>Where this comes from (for agents)</summary>

#134 lines 111 and 141. Main source: "where" answers always name the room.

Kind: flagged by ticket (not in the office, booking lost: gap found in the review)

</details>

<a id="d10-20"></a>

### 10.20 Call Dina: before, can't start, and how a call ends

**Frozen design:** [10.20](../../prototype/designed/10.md#s10-20) in 14 states. Build exactly that.

**Who and when.** Karim presses the microphone "Call Dina" on Home. Daniel tries on a Free company. Another day the credits end in the middle of the call.

**What it shows and does.**

- First time: small card "Talk to Dina" · "8 credits a minute · up to 10 minutes" · "You have 30 credits, about 3 minutes" · "Your voice is not kept. The words are kept for 30 days." · "Start call", "Not now".
- Starting: call bar with "Calling Dina…" and "Cancel".
- Microphone blocked: "Dina can't hear you. Allow the microphone in your browser." · "Try again".
- Voice off now: "Dina can't take calls right now. You can type instead."
- Already in a call on another device: "You are in a call with Dina on your phone." · "End it and start here".
- In a meeting or call with people: "Finish this call first."
- Free plan: "Call Dina comes with Team." · owner "See Team", others "Ask Karim".
- No credits: the out-of-credits card.
- One minute left: the time turns red, "1 minute left". Low credits: "Credits for 1 more minute".
- Connection lost: "Reconnecting…", then "The call dropped" with "Call again".
- Ended lines in the history: "Call ended · 3:12 · 32 credits" (each started minute counts), "Call ended · 10 minutes is the limit", "Call ended · it was quiet for 30 seconds", "Call ended · you are out of credits" with "Ask for more".

**States to draw.** All above; muted for long ("You are muted"); Arabic captions; phone width; cards made in the call stay on screen after it ends.

**Match.** Home board, AI mode call bar and history lines ([`home-main`](../../prototype/screens/home/home-main--normal.jpg), AI mode switched on).

**Waiting for it.** Sprint 8. [#135](https://github.com/bassam1998new-ops/the-five-workplace/issues/135)

<details><summary>Where this comes from (for agents)</summary>

#135 line 237 ("No board for these states"), lines 217 and 221, and the call start answer at line 184 (price, limit, silence time). Home source has only "Call started", "Call ended · 0:42", "Hi Karim. I am listening.", "Stopped."

Kind: flagged by ticket (first-time price card, starting, one minute left, quiet end: gap found in the review)

</details>

## Outside agents

<a id="d10-21"></a>

### 10.21 Let this agent in? (page after signing in from Claude, ChatGPT or a tool on my computer)

**Frozen design:** [10.21](../../prototype/designed/10.md#s10-21) in 10 states. Build exactly that.

**Who and when.** Daniel pressed "Connect" inside Claude. The browser opens Workplace and asks to allow the agent "Echo".

**What it shows and does.** A single page with the company logo and the Claude logo joined by a line. Title "Connect Echo to Northwind?". Line "Claude is asking. Echo will act for you, Daniel." Two lists in the words of the wizard: "Can see" ("See the projects you share with it", "Read channels it is added to", "See who is around") and "Can do" ("Post drafts for your review", and any extra one in warning colour: "Publish as you without asking"). Foot line "Private chats are never shared with agents." (with HR on: "HR records, pay and private chats are never shared with agents."). Small line: "Signed in as daniel@northwind… · Not you?". Buttons "Allow" and "Cancel". Second version of the page for "Your office in Claude or ChatGPT" (no agent name): title "Use Northwind in Claude?", a company picker when the person has two companies, line "Claude can read what you can read. It asks before it changes anything."

**States to draw.** After Allow: "Echo is connected. You can close this page." After Allow when an admin must say yes: "Almost there. Omar must approve Echo first. You will get a notice." After Cancel: "Nothing was connected." Wrong person: "Echo belongs to Lina. Sign in as Lina or make your own agent." Agent was removed: "Echo was removed from Northwind. Connect a new agent." Link too old: "This link is too old. Go back to Claude and press Connect again." Something does not match: "We could not connect Claude. Go back and try again." Guest: "Guests can't connect agents. Ask Lina." Not signed in: normal sign-in page first, then back here. Phone width.

**Match.** Auth board, invite page (`Auth.dc.html#invite`) for the page; Main board, wizard step "Allow" ([`main-agent`](../../prototype/screens/main/main-agent--normal.jpg)) for the lists.

**Waiting for it.** Sprint 6. [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73)

<details><summary>Where this comes from (for agents)</summary>

#73 line 266 and the refusals in line 203; docs/SPEC.md line 2245 "scopes shown before approval". Main board says "Sign in to The Five and pick your workspace." and no board shows that page. Search "Allow" as a page on Auth: none.

Kind: flagged by ticket (waiting for an admin, wrong person, old link, and the no-agent version: gap found in the review)

</details>

<a id="d10-22"></a>

### 10.22 Agents list for the owner and admins, with approve and remove

**Frozen design:** [10.22](../../prototype/designed/10.md#s10-22) in 10 states. Build exactly that.

**Who and when.** Omar must approve Daniel's agent Echo. Later Omar removes an agent that posts too much.

**What it shows and does.** Settings > Company > People & access > new tab "Agents". Top card: count and "Connect an agent". List "Waiting for you": agent face, "Echo", "Daniel's agent · Claude", "Asked 2 h ago", button "Check". "Check" opens a window: what it can see and do (same lists as the wizard), who it belongs to, extra permissions in warning colour, buttons "Approve" and "Say no". List "All agents": agent, whose, kind (Claude, ChatGPT, OpenCode, Hermes, other), state chip ("Working", "Waiting to connect", "Waiting for approval", "Paused"), "Seen 5 min ago", menu "See what it did", "Pause", "Remove". "Remove" asks: "Remove Echo? It stops right away. Its messages stay. Its open tasks go back to Daniel." with "Keep" and "Remove". "See what it did": list of time and action in plain words ("Read #launch-squad", "Posted a draft"), no message text.

**Drawn this way for now.** Agents that The Five runs (the Agents board): the board stays as it is. Agents people bring themselves (Claude, ChatGPT, OpenCode, Hermes) join the same Team page with a small "Connected" label. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Empty: "No agents yet. People can connect Claude, ChatGPT and others." Approve done: toast "Echo is approved". Say no: "Echo was not approved. Daniel gets a notice." Echo asks for more after approval: row returns with "Now also wants: Message people directly". Too fast: warning line "Called Workplace too many times · 10 min ago" with "Pause". Owner of the agent left: row goes away, "Stopped, Daniel left". Already approved by Karim: "Karim already approved this." Team lead and member: tab not shown. Loading, error, long names, phone.

**Match.** Settings board, People & access > Members and Invitations ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)).

**Waiting for it.** Sprint 6. [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73), [#158](https://github.com/bassam1998new-ops/the-five-workplace/issues/158)

<details><summary>Where this comes from (for agents)</summary>

#73 line 266 (list and fields), lines 179 and 213; docs/ai/02-AI-HARNESS.md line 1192 (approval list in company Settings). Search "agent" on Settings: only the agents rail that every board has.

Kind: flagged by ticket (what it did, asks for more, too fast: gap found in the review)

</details>

<a id="d10-23"></a>

### 10.23 Connect an agent: what can go wrong, and waiting for approval

**Frozen design:** [10.23](../../prototype/designed/10.md#s10-23) in 8 states. Build exactly that.

**Who and when.** Daniel finishes the wizard, presses "Check connection", and nothing answers. Or Echo is connected but Omar has not approved yet.

**What it shows and does.** Same wizard with these extra looks:

- Name step: "You already have an agent called Echo. Pick another name."
- Before step 1: "You have 10 agents, the most one person can have. Remove one first." · "See my agents".
- Check connection, 60 seconds with no answer: "We can't see Echo yet." with a short list ("Did you press Connect in Claude?", "Did you sign in as Daniel?") · "Check again" · "Finish later".
- Connected: tick, "Echo said hello."
- Connected but not approved: "Echo is connected. Omar must approve it before it can read or post." · "Done".
- Warning when "Publish as you without asking" or "Message people directly" is on for a member: "An admin must say yes to this."
Then on the agent row in My office, on the agents rail and in Chat: chip "Waiting for approval", line "Omar was asked 2 h ago". Not approved: chip "Not approved", "Omar said no", button "Remove".

**States to draw.** Listed above; phone width; Arabic.

**Match.** Main board, wizard "Connect an agent" ([`main-agent`](../../prototype/screens/main/main-agent--normal.jpg)) and My office > Connections rows.

**Waiting for it.** Sprint 6. [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73), [#107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107)

<details><summary>Where this comes from (for agents)</summary>

#73 lines 177, 179 and 236 (name taken, limit, approval); #107 line 188 ("Waiting for approval", no board text). Main source: "Check connection" always succeeds after one second.

Kind: gap found in the review (the words "Waiting for approval" are flagged by #107)

</details>

<a id="d10-24"></a>

### 10.24 Connect an agent that runs on my computer (OpenCode, Hermes)

**Frozen design:** [10.24](../../prototype/designed/10.md#s10-24) in 5 states. Build exactly that.

**Who and when.** Daniel picks "OpenCode" in the wizard.

**What it shows and does.** Same four steps. The last step changes: 1 "Open opencode.json in your project." 2 "Add this to the file." with a short block that holds only the link, no key. 3 "Restart OpenCode. Your browser opens. Sign in and press Allow." Hermes the same with its own file. "Check connection" as for other agents. On the agent rows: "Runs on your computer · Bolt", chip "Working" or "Not seen since 14:20", line "It works when your computer is on and OpenCode is open." No "Wake" button.

**Drawn this way for now.** Local agent runner: runner settings and a tray line for local agents are not drawn. Only "Connect an agent that runs on my computer". [Why](README.md#drawn-this-way-for-now)

**States to draw.** Not seen for a day: "Open OpenCode on your computer to go on." Task given while it is off: "Waits until Bolt is back".

**Match.** Main board, wizard step "Connect" and My office > Connections rows ([`main-agent`](../../prototype/screens/main/main-agent--normal.jpg)).

**Waiting for it.** Sprint 6. [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73), [#74](https://github.com/bassam1998new-ops/the-five-workplace/issues/74)

<details><summary>Where this comes from (for agents)</summary>

Docs/ai/02-AI-HARNESS.md line 19 (local agents sign in like every other agent, decided 21 Dec) and docs/SPEC.md line 1714 ("the custom outbound local runner is dropped"). Main source shows a key inside the file block and "Desktop runner on ZBook · Forge", "ZBook asleep", "Wake ZBook".

Kind: decision changed a board (Main: block with "Authorization: Bearer …" becomes a block with only the link; "Desktop runner on ZBook · Forge" becomes "Runs on your computer · Forge"; "ZBook asleep" becomes "Not seen since 14:20"; "Wake ZBook" goes away)

</details>

<a id="d10-25"></a>

### 10.25 Share a channel or a project with an agent

**Frozen design:** [10.25](../../prototype/designed/10.md#s10-25) in 7 states. Build exactly that.

**Who and when.** Daniel wants Echo to read #launch-squad and the project "Product website".

**What it shows and does.** Two doors to the same small window. From the agent's page: "What Echo can read", list of shared channels and projects, each with "Stop sharing", and "Share something". From a chat: chat details > People > "Add an agent". From a project: people list > "Add an agent". The window: search, channels and projects Daniel is in, tick boxes, line "Echo reads new and old messages here. Everyone in the chat sees that Echo was added.", buttons "Cancel" and "Share". In the chat a small line: "Daniel added Echo, an agent". In the people list: section "Agents" with "Echo · Daniel's agent" and a remove button for Daniel and admins.

**States to draw.** Nothing shared: "Echo can't read anything yet. Share a channel or a project." Not a member: the channel is not in the list. Private chat between two people: not in the list. Echo not approved yet: "You can share now. Echo reads it after Omar approves." Agent from someone else: "Only Daniel can share with Echo." Removed: toast "Echo can't read #launch-squad any more" with "Undo". Phone, long names.

**Match.** Chat board, chat details > People with "Add people" ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 6. [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73)

<details><summary>Where this comes from (for agents)</summary>

#73 line 21 ("the share controls (add an agent to a channel or project)") and lines 241 and 242. Search "add an agent", "share … with agent" on all boards: only the wizard button "Add agent". The wizard promises "sees only what you share with it".

Kind: gap found in the review

</details>

<a id="d10-26"></a>

### 10.26 My agent's page: change what it may do, pause, remove

**Frozen design:** [10.26](../../prototype/designed/10.md#s10-26) in 8 states. Build exactly that.

**Who and when.** Daniel wants Echo to stop messaging people, then later wants to remove Echo.

**What it shows and does.** Opens from the agent's face on the rail, in My office and in Chat. Head: face, name (can edit), "Claude · your agent", state chip, "Seen 5 min ago". Parts: "What it can do" (the wizard's switches, now editable, plus "Post in Chat": Off, Ask first, On; "Project files": Off, Drafts only; and a locked row "Private projects · Closed to every agent"), "What it can read" (shared list), "When it works" ("Any time", "Work hours", "On demand"), "Model" and "Monthly limit" (only what the agent's own provider reports), "What it remembers" (list with edit and forget, "Add something to remember"), "What it did" (last actions), "Who pays: your Claude plan". Buttons "Pause" and "Remove". Pause: "Echo is paused. New tasks wait." Remove asks "Remove Echo? 2 open tasks come back to you. Delivered work stays." with "Keep" and "Remove".

**Drawn this way for now.** Agents that The Five runs (the Agents board): the board stays as it is. Agents people bring themselves (Claude, ChatGPT, OpenCode, Hermes) join the same Team page with a small "Connected" label. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Adding a strong permission as a member: "An admin must say yes. Echo waits until then." with "Ask" and "Cancel". Paused by an admin: "Omar paused Echo." with "Ask Omar". Someone else's agent: name, owner and what it is for only. Waiting to connect: "Show steps". Loading, error, phone.

**Match.** The hidden agent settings page in the Work board source has these parts and words ("Disconnect {name}?", "Delivered work stays in History."); it can not be opened any more. For the living style use Agents board, Team ([`agents-team`](../../prototype/screens/agents/agents-team--normal.jpg)).

**Waiting for it.** Sprint 6. [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73), [#107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107), [#158](https://github.com/bassam1998new-ops/the-five-workplace/issues/158)

<details><summary>Where this comes from (for agents)</summary>

#107 line 199 asks for an "Agent profile (Work board)". In the Work source, tab "agents" now jumps to the Agents board, so no picture exists for it. The Agents board's "Team" page is for helpers made by The Five and has no pause, sharing or connection part. My office shows "Remove" only on a brand-new agent, though it says "you can remove it at any time".

Kind: gap found in the review

</details>

<a id="d10-27"></a>

### 10.27 Agent asks for one more yes

**Frozen design:** [10.27](../../prototype/designed/10.md#s10-27) in 8 states. Build exactly that.

**Who and when.** Echo, working in Claude, tries to move Daniel's task. Workplace wants Daniel's own yes first.

**What it shows and does.** A page opened from Claude, and the same card in Workplace's bell. Title "Echo wants to change a task". Card: "Send the invoice · Due Fri 25 Dec → Mon 28 Dec". Buttons "Yes, do it" and "No". Second kind, for a permission it does not have: "Echo wants to message people directly. Allow this from now on?" with "Allow" and "No".

**States to draw.** Done: "Done. Go back to Claude." Said no: "Echo was told no." Too late: "Echo is not waiting any more." Needs an admin: "Sent to Omar for a yes." Signed in as someone else: "This is for Daniel."

**Match.** Dina board, card with one main button ([`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg)), on the page frame of "Let this agent in?".

**Waiting for it.** Sprint 6. [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73)

<details><summary>Where this comes from (for agents)</summary>

Docs/ai/02-AI-HARNESS.md lines 1192 and 1223 ("writes confirmed through the input required round trip that lands on a Workplace page", "write scopes by step-up"). No ticket gives this page and no board has it.

Kind: gap found in the review

</details>

<a id="d10-28"></a>

### 10.28 Agent posts and drafts in chat

**Frozen design:** [10.28](../../prototype/designed/10.md#s10-28) in 10 states. Build exactly that.

**Who and when.** Echo posts in #launch-squad. Everyone should see whose agent it is. When Echo may not post by itself, Daniel gets the draft first.

**What it shows and does.** Message head: agent face, "Echo", chip "Agent", small "for Daniel". Pressing the name shows a small card: whose agent, what it can do, "Message Daniel", and for admins "Pause". Draft waiting: a card in the agent's own chat, on the rail and in "Needs you": "Echo wants to post in #launch-squad", the full text, buttons "Post it", "Ask for changes", "Don't post". "Ask for changes" opens a text field. After "Post it": "Posted in #launch-squad · Echo wrote it, Daniel approved". After "Don't post": "Not posted. Echo was told." with an optional reason.

**States to draw.** Agent removed later: old messages keep "Echo · agent · removed". Its owner left: "for Daniel (left)". Changed text comes back: "Version 2". Someone else handled it: buttons gone. Can't post any more: "Echo is not in this channel any more." Long draft: "Show all". Guest view: same label. Phone, Arabic.

**Match.** Chat board, agent message ([`chat-agent-nova`](../../prototype/screens/chat/chat-agent-nova--normal.jpg)); Agents board, "Review the work" window ([`agents-office`](../../prototype/screens/agents/agents-office--normal.jpg), pop-up "Compare 3 rival pricing pages").

**Waiting for it.** Sprint 6. [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73), [#107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107)

<details><summary>Where this comes from (for agents)</summary>

Docs/SPEC.md line 1716 ("labelled as agent posts with the owning person shown"); #73 line 265; #107 lines 194 and 200 ("Reject … planning choice"). Chat source: the chip says only "Agent". Agents review window has "Ask for changes" and an approve button, no "no".

Kind: gap found in the review (the owner's name is flagged by #73)

</details>

<a id="d10-29"></a>

### 10.29 Agents pages for people who can't change them, and the states the board leaves out

**Frozen design:** not drawn yet. (The desktop screen numbered 10.29 is another screen.)

**Who and when.** Daniel is a member and opens Agents. Daniel can give tasks and read everything, but only Karim and Omar can change the team. Lina leads a team and can change only the agent that Lina recruited.

**What it shows and does.** The same six areas (Office, Tasks, Team, Toolbox, Rules, Files), nothing hidden. Parts that Daniel can't change look calm and flat: no plus, no switch, no "Recruit". One small line on top of Team, Toolbox and Rules: "Karim and Omar take care of the agents." with "Ask Omar". Pressing a flat part shows the same line once, not an error.

**States to draw.**

- Before anybody built a team: Daniel sees the seven characters and "Omar can build the team." with "Ask Omar". After asking: "Omar knows."
- Lina on Nova (recruited by Omar): flat. Lina on Echo (recruited by Lina): everything works.
- Somebody else changed the same agent: "Omar changed this agent. Look again." with "Show me".
- Saving, "Not saved. Try again." (the change stays on screen), offline.
- No free slot: "Sage and Rio have no free slot." with "Choose what to take off".
- A step locked by level: "Nova unlocks this at level 4." with what earns XP.
- A new agent with no work: stats say "Still learning", record says "No tasks yet".
- Team with one agent, and with ten agents and more on the bench.
- Files: no file yet, nothing found, a file that can't be shown ("Download"), a very long document.
- All pages at phone width and in Arabic. In Arabic a rule must still read as one normal sentence.

**Match.** Agents board, all screens ([`agents-team`](../../prototype/screens/agents/agents-team--normal.jpg), [`agents-toolbox`](../../prototype/screens/agents/agents-toolbox--normal.jpg), [`agents-rules`](../../prototype/screens/agents/agents-rules--normal.jpg), [`agents-files`](../../prototype/screens/agents/agents-files--normal.jpg)).

**Waiting for it.** Sprint 7. [#155](https://github.com/bassam1998new-ops/the-five-workplace/issues/155) [#157](https://github.com/bassam1998new-ops/the-five-workplace/issues/157) [#158](https://github.com/bassam1998new-ops/the-five-workplace/issues/158) [#159](https://github.com/bassam1998new-ops/the-five-workplace/issues/159) [#160](https://github.com/bassam1998new-ops/the-five-workplace/issues/160) [#162](https://github.com/bassam1998new-ops/the-five-workplace/issues/162) [#163](https://github.com/bassam1998new-ops/the-five-workplace/issues/163) [#164](https://github.com/bassam1998new-ops/the-five-workplace/issues/164)

<details><summary>Where this comes from (for agents)</summary>

The Agents board shows one person who may change everything. The tickets split the rights in four (use, recruit, edit, company), see the table in the setup ticket.

Kind: gap found while writing the tickets (23 Dec)

</details>

<a id="d10-30"></a>

### 10.30 A yes before something leaves the company, Dina's plan, and credits

**Frozen design:** partly: approving, sending back and credits are in [Agents, its own screens](../../prototype/agents-more.md) (Reviews, Agent, Live and teamwork). The "Send" card and the plan card are not drawn yet. (The desktop screen numbered 10.30 is another screen.)

**Who and when.** Nova finished a post and wants to put it in Slack. Or Maya gave Dina one big piece of work, and Dina made a plan with four parts.

**What it shows and does.** Three things the board does not have:

- **Yes card** in "Needs you", next to Check, Answer, Fix, Unblock and Budget. Kind word: "Send". Line: "Nova wants to post this in #launch." The exact text or file, who will see it ("38 people, 2 from outside"), the account it uses ("As Maya in Slack"). Buttons "Post it", "Ask for changes", "Don't post". The main button always names the act: "Post it", "Save in Drive", "Make the page". Email says "Save as a draft": agents never send email.
- **Plan card** before a bigger piece of work starts: "Dina's plan, 4 parts". Each part: name, agent face, why this agent in five words, what comes first, credits. Foot: "About 120 credits. 310 left today." Buttons "Start", "Change", "Not now". In "Change" a person can swap an agent, take a part out, change the order.
- **Credits in place of dollars** everywhere on the board: "17 of 200 credits today" where the board says "$1.70 of $20"; "Own key" for an agent that uses the company's own key.

**States to draw.**

- Yes card: text changed since it was shown ("The text changed. Read it again."), somebody else answered ("Omar said yes at 14:10"), posted ("In #launch" with a link), failed to post, long text ("Show all"), several waiting at once.
- Plan card: thinking, ready, changed, not enough credits today ("Start tomorrow" or "Raise today's limit"), running with parts ticked, one part stuck, putting it together, done.
- Whole company paused: "Omar paused everyone at 14:10." with "Carry on" for people who may.
- Today's limit reached: "The agents used today's credits. They go on tomorrow at 00:00." with "Raise today's limit".
- Credits used up for the month: the words of [10.2](#d10-2) and [10.5](#d10-5).
- Day and Night, phone width, Arabic.

**Match.** "Needs you" cards and "Review the work" ([`agents-office`](../../prototype/screens/agents/agents-office--normal.jpg)); path of faces in "Start a task" ([`agents-start`](../../prototype/screens/agents/agents-start--normal.jpg)); "Spend today" window.

**Waiting for it.** Sprint 7. [#156](https://github.com/bassam1998new-ops/the-five-workplace/issues/156) [#157](https://github.com/bassam1998new-ops/the-five-workplace/issues/157) [#163](https://github.com/bassam1998new-ops/the-five-workplace/issues/163) [#165](https://github.com/bassam1998new-ops/the-five-workplace/issues/165)

<details><summary>Where this comes from (for agents)</summary>

Board: the locked rule says "Before anything is sent, ask me first", but no card shows that question. "Dina splits each task" has no picture of the plan. The board shows dollars in the control desk and credits on the sheet; Workplace has credits only.

Kind: gap found while writing the tickets (23 Dec); also decision changed a board (dollars become credits)

</details>

<a id="d10-31"></a>

### 10.31 My own account for an agent's tool

**Frozen design:** in [Agents, its own screens](../../prototype/agents-more.md) (An app, Connections). (The desktop screen numbered 10.31 is another screen.)

**Who and when.** Omar connected Google for the company. Lina gives Nova a task that needs Google. Nova may only use Lina's own Google account, and Lina has not signed in yet.

**What it shows and does.** A "Fix" card for Lina: "Nova needs your Google account for this task." Line: "Nova sees only what you can see, and you can end this at any time." Button "Connect my Google". Then Google's own sign-in page, then back: "Connected. Nova goes on." On the Plugins shelf each tool gets a second line: "Your account: lina@example.com" or "Not connected yet", with "Connect" or "Sign out".

**States to draw.** Allowed by the company, my account missing; my account ended ("Google signed you out. Connect again."); tool allowed only to read, but the task needs to write ("Omar allows reading only." with "Ask Omar"); tool not turned on ("Ask Omar to turn on Notion"); signing in was cancelled; the provider is down; tool turned off by an admin while a task runs; a list of all my connected accounts in Settings, Me; first setup step 4 with the same words; phone, Arabic.

**Match.** Plugins shelf ([`agents-toolbox`](../../prototype/screens/agents/agents-toolbox--normal.jpg)); "Fix" card on the Office page; Settings, Connections ([`settings-connections`](../../prototype/screens/settings/settings-connections--normal.jpg)).

**Waiting for it.** Sprint 8. [#161](https://github.com/bassam1998new-ops/the-five-workplace/issues/161)

<details><summary>Where this comes from (for agents)</summary>

The board connects a tool with one press and one account for everybody. The plugins ticket gives each person their own account.

Kind: gap found while writing the tickets (23 Dec)

</details>

<a id="d10-32"></a>

### 10.32 Adding a tool by its link: what can go wrong

**Frozen design:** in [Agents, its own screens](../../prototype/agents-more.md) (Connections: link, trust, sign in, none found). The other answers in the list below are not drawn yet.

**Who and when.** Omar pastes the link of the company's own tool into "Paste an MCP server link".

**What it shows and does.** The board has the good way: check, name, tools, access, "Add tool". Missing are the answers when it does not work, and what each found tool may do. Every tool in the list gets a small word: "Reads", "Drafts", "Changes", "Sends". Under it: "Anything that sends always asks a person first."

**States to draw.** Not a full link; nothing answers there; it answers but is not a tool server; this address is not allowed ("Use a public https address."); it needs a sign-in ("Sign in to {name}"); no tools found; more than 40 tools (search, "Show all"); a tool that deletes or pays ("Agents never get this one."); later: "This tool changed since you added it. Look before agents use it again." with "Look" and "Turn off"; the server stopped answering; remove, with who uses it; phone, Arabic.

**Match.** Plugins shelf, the three steps of the link form ([`agents-toolbox`](../../prototype/screens/agents/agents-toolbox--normal.jpg)).

**Waiting for it.** Sprint 8. [#161](https://github.com/bassam1998new-ops/the-five-workplace/issues/161)

<details><summary>Where this comes from (for agents)</summary>

Board: only the steps "link", "checking" and "found". The plugins ticket needs a class for each tool and an answer for each problem.

Kind: gap found while writing the tickets (23 Dec)

</details>
