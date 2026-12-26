# 2. Plans, paying and bills

[All design requests](README.md)

The new plans, cards, bills, credit packs and people who pay. 17 items.

**Numbers in this file are examples.** People limits, plan names, credits, hours, days and prices come from the plan settings, which The Five changes at any time. See [rule 7](README.md#rules).

The plans changed after the boards were drawn. The boards show Free, Starter, Pro and Business with old prices, old people limits and old credits. The new plans start with these values. The Five can change every one of them, and add or rename a plan, from its plans dashboard:

| Plan | People | What it is |
| --- | --- | --- |
| Free | up to 20 | The full product. Calls for up to 4 people. 200 Dina credits a month for the whole company. 5 meeting notes to try. |
| Team | up to 50 | One price for the company. Calls for any number of people. 150 Dina credits a month for each person. 2 hours of meeting notes a month. |
| Pro | up to 150 | Team, plus call recordings, company sign-in (SSO), audit log and faster help. 5 hours of meeting notes. |
| Business | above 150 | "Contact us". Price for each company. 15 hours of meeting notes. |

Rules for every item here:
- Prices are not in this file on purpose. Draw "$000" and "EGP 0,000". The product owner gives you the real numbers. In the product they always come from the plan table, never from a picture.
- One price for the company, not for each person. Say so next to the price: "One price for up to 50 people".
- Yearly and monthly prices both exist. Companies in Egypt see the same price in EGP. 14% VAT is added on top, as the boards already show for Egypt.
- Only the owner changes or cancels a plan. The owner can give anyone "billing access": they pay, change the card, buy credit packs and can buy a new product.

## Choosing and changing a plan

<a id="d2-1"></a>

### 2.1 Plans page with the new plans

**Frozen design:** [2.1](../../prototype/designed/02.md#s2-1) in 12 states. Build exactly that.

**Who and when.** Karim opens Settings, Billing, Plans.

**What it shows and does.** The same card layout as today, with new content.

- Four cards: Free, Team, Pro, Business. Each: name, big price, "One price for up to 50 people", 4 to 6 lines with ticks (from the table above), button.
- Business has no price: "Let's talk", "For more than 150 people", button "Contact us".
- "Monthly / Yearly" switch as drawn. Under yearly: how much it saves, as a number from the plan table.
- Under the cards for Egypt: "Prices in EGP for December 2026. The rate is set once a month. 14% VAT is added at checkout."
- The "Compare plans" table gets new rows: People, Dina credits, Meeting notes, Calls, Recordings, Company sign-in (SSO), Audit log, Help. The rows Floors, Meeting hours, Live transcript and Board objects go away, because Free is the full product. The "Calls" row says "Up to 4 people" on Free and "Any number of people" on the other plans.
- "Most teams" sits on Team.
- "Add-ons": the three new pack sizes (1,000, 5,000 and 20,000 credits, "good for one year").

**States to draw.** On Free; on Team; on Pro; on Business ("Your plan is made for you" with "Write to us"); a change is already planned ("Team starts on 1 January" on that card, "Keep Pro" on the other); too many people for a card (see [1.2 Choose who keeps a place](01-places.md#d1-2)); billing person who is not the owner: prices are readable, buttons say "Ask Karim"; loading prices (grey), prices could not load ("Couldn't load prices. Try again.", no old number shown); phone width; Arabic numbers and EGP on the right side.

**Match.** Settings, Plans ([`settings-plans`](../../prototype/screens/settings/settings-plans--normal.jpg)).

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

<details><summary>Where this comes from (for agents)</summary>

Docs/ai/03 decided rows (people limits, credits), billing rules of 21 Dec. Settings source line 1554 (old plan table) and the "Compare plans" rows.

Kind: decision changed a board (Settings, Plans: "Starter · 30 people · 200 Dina credits", "Pro · 100 people · 750", "Business · 250 people · 2,000", "Free · 10 people · 1 floor · 10 hours a month · 50 Dina credits · 3 board objects" all become the new plans)

</details>

<a id="d2-2"></a>

### 2.2 Old plan words on every other board

**Frozen design:** [2.2](../../prototype/designed/02.md#s2-2) in 3 states. Build exactly that.

**Who and when.** The same offer card and the same numbers are repeated on Home, Office, Chat, Work, Teams, Dina, You and in setup. All must say the same as the Plans page.

**What it shows and does.** One sheet with each place, before and after:

- Offer card on seven boards: "Starter · 200 Dina credits", "AI meeting notes come with Pro · Up to 100 people · 3 floors · 750 Dina credits a month" becomes "Team: 150 Dina credits for each person · 2 hours of meeting notes · Up to 50 people".
- Settings, People: "Seats used: 25 of 30 on Starter" becomes "Places used: 15 of 20 on Free".
- Settings, Billing: "Seats used" becomes "Places used". "Rooms" and "Storage" bars go away.
- Teams, side chip: "Starter holds 30 people · Pro holds 100" becomes "Free holds 20 people · Team holds 50".
- Settings, Plan card: "Up to 10 people and 1 floor" becomes "Up to 20 people".
- Settings, Meetings: "Comes with Pro" goes away (see [10.7 Meeting notes hours line](10-dina-and-agents.md#d10-7)).
- Every "Top up": 300, 1,000 and 3,000 credits become 1,000, 5,000 and 20,000.
- Billing questions: "On the 1st of each month" becomes "On the same day each month as your first payment. Each product has its own day."

**States to draw.** Owner version ("See plans") and version for everyone else ("Ask Karim"); already on that plan (the card is not shown); Arabic.

**Match.** The offer card itself ([`home-main`](../../prototype/screens/home/home-main--normal.jpg), [`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg), [`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg), [`work-projects`](../../prototype/screens/work/work-projects--normal.jpg), [`teams-main`](../../prototype/screens/teams/teams-main--normal.jpg), [`main-main`](../../prototype/screens/main/main-main--normal.jpg), [`settings-usage`](../../prototype/screens/settings/settings-usage--normal.jpg)).

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70) [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108)

<details><summary>Where this comes from (for agents)</summary>

Search for "Starter" and "on Pro" in all boards: hits in Onboarding, Home, Main, Chat, Work, Teams, Dina, Employee, Agents and Settings.

Kind: decision changed a board (old and new words above)

</details>

<a id="d2-3"></a>

### 2.3 Setup: the plan step for a new company

**Frozen design:** [2.3](../../prototype/designed/02.md#s2-3) in 7 states. Build exactly that.

**Who and when.** Karim makes a new company with 12 people. The board says "Too small for 12 people" on Free and picks a paid plan. That is wrong now: 12 people fit on Free.

**What it shows and does.** The plan step opens with Free chosen: "You start on Free. It has every feature, for up to 20 people." Button "Go on with Free". Under it, folded: "See bigger plans". No card is asked for.

**States to draw.** More than 20 people invited: "You invited 32 people. Free has room for 20." with "Team, up to 50 people" chosen, and the second choice "Start on Free, 12 people will wait"; more than 50; more than 150 ("Contact us" and "Start on Free for now"); company from Egypt (EGP); the payment page if a paid plan is picked, and "Pay later" which keeps Free; Arabic; phone width.

**Match.** Onboarding, plan step of the owner setup ([`onboarding-owner`](../../prototype/screens/onboarding/onboarding-owner--normal.jpg)). Its picture is missing: take one.

**Waiting for it.** Sprint 2. [#109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18)

<details><summary>Where this comes from (for agents)</summary>

Onboarding source, plan list and "effPlan" (it moves the owner to a bigger plan by the number of invited people); people limit of 20 decided 18 Dec.

Kind: decision changed a board (Onboarding, plan step: "Too small for 12 people" on Free goes away below 21 people)

</details>

<a id="d2-4"></a>

### 2.4 Business: contact us

**Frozen design:** [2.4](../../prototype/designed/02.md#s2-4) in 7 states. Build exactly that.

**Who and when.** Northwind grows to 180 people. Karim presses "Contact us".

**What it shows and does.** A window "Tell us about your company": people now, people next year, "What do you need?" (ticks: More people, Contract or invoice, Company sign-in, Help moving over, Something else), "Anything else?", email filled in, phone (optional). Button "Send". After: "Thanks, Karim. We'll write to karim@northwind.example within one working day."

**States to draw.** Sending, not sent (text stays), sent before ("You wrote to us on 3 December" with "Write again"), a company that reaches 150 people ("Pro is full: 150 of 150 people." with "Contact us"), Omar and others ("Ask Karim"), phone, Arabic.

**Match.** Pay window style in Settings ([`settings-plans`](../../prototype/screens/settings/settings-plans--normal.jpg)).

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

<details><summary>Where this comes from (for agents)</summary>

Plan table: Business above 150, contact us. The board sells Business with a button "Choose Business".

Kind: decision changed a board (Settings, Plans: "Choose Business" becomes "Contact us")

</details>

<a id="d2-5"></a>

### 2.5 Moving up: pay only the difference now

**Frozen design:** [2.5](../../prototype/designed/02.md#s2-5) in 8 states. Build exactly that.

**Who and when.** It is the 16th. Karim moves from Team to Pro in the middle of the month.

**What it shows and does.** The drawn "Change to Pro" window gets clear sums: "Pro for 16 to 31 December", "Minus what you already paid for Team", "VAT 14%", "To pay now", and under it "From 1 January: the full Pro price every month". Button "Pay and move now". After paying: "You are on Pro now. Room for 150 people."

**States to draw.** Yearly plan (difference to the end of the year); monthly to yearly; nothing to pay; card refused (drawn); price changed while the window was open ("The price changed. Look again."); people were waiting for a place ("12 people who were waiting are in now."); bundle.

**Match.** Settings, windows "Change to …" and pay ([`settings-plans`](../../prototype/screens/settings/settings-plans--normal.jpg)).

**Waiting for it.** Sprint 2. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18)

<details><summary>Where this comes from (for agents)</summary>

Billing rule 3 of 21 Dec: upgrade now, pay the difference. The window shows only "From" and "To" and asks for the full price.

Kind: decision changed a board (Settings, window "Change to …": the full price becomes the difference)

</details>

<a id="d2-6"></a>

### 2.6 Moving down: starts at the next bill

**Frozen design:** [2.6](../../prototype/designed/02.md#s2-6) in 5 states. Build exactly that.

**Who and when.** Karim moves from Pro to Team. Nothing changes until the paid time ends.

**What it shows and does.** Window: "Team starts on 1 January. Until then you keep Pro." What changes: "Recordings stop. Old ones stay for their 90 days." "Meeting notes: 2 hours a month in place of 5." "Room for 50 people." "No money back for this month." Buttons "Keep Pro" and "Move to Team on 1 January". Then a card in Billing: "Team starts on 1 January" with "Keep Pro after all".

**States to draw.** People fit; too many people (see [1.3 Cancelling or choosing a smaller plan with too many people](01-places.md#d1-3)); undone; the day it happens (bell row "You are on Team now"); credits left from the bigger plan ("Your credits stay until 31 December. Packs stay for their full year.").

**Match.** Settings, "Change to …" and "Stop renewal?" ([`settings-plans`](../../prototype/screens/settings/settings-plans--normal.jpg), [`settings-billing`](../../prototype/screens/settings/settings-billing--normal.jpg)).

**Waiting for it.** Sprint 2. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18)

<details><summary>Where this comes from (for agents)</summary>

Billing rule 3 of 21 Dec: downgrade at the next bill, no refund.

Kind: decision of 21 Dec

</details>

<a id="d2-7"></a>

### 2.7 Cancel the plan

**Frozen design:** [2.7](../../prototype/designed/02.md#s2-7) in 6 states. Build exactly that.

**Who and when.** Karim looks for "Cancel" and finds only "Stop renewal".

**What it shows and does.** Keep the calm window as drawn. Change these words: button and title "Cancel plan" in place of "Stop renewal". Lines: "Team stays on until 1 December." "Then Northwind moves to Free, with room for 20 people." "Your data stays." "No money back for the days you already paid." One optional question: "Why are you leaving?" (pills: Too expensive, Missing something, Moved to another tool, We don't use it, Other). Buttons "Keep plan" and "Cancel plan".

**States to draw.** Cancelled ("Ends 1 December" with "Keep my plan"); more than 20 people (extra part, see above); yearly plan ("until 3 October 2027"); last day; the day after ("Northwind is on Free now."); not the owner ("Only Karim can cancel the plan.").

**Match.** Settings, "Stop renewal?" ([`settings-billing`](../../prototype/screens/settings/settings-billing--normal.jpg)).

**Waiting for it.** Sprint 2. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18)

<details><summary>Where this comes from (for agents)</summary>

Billing rule 5 of 21 Dec. Settings source, "Stop renewal?" window and buttons "Stop renewal" and "Resume renewal".

Kind: decision changed a board (Settings: "Stop renewal" becomes "Cancel plan", "Resume renewal" becomes "Keep my plan", "Meeting notes stop" becomes "Meeting notes: 5 to try, then credits")

</details>

<a id="d2-8"></a>

### 2.8 "Not in your plan" message

**Frozen design:** [2.8](../../prototype/designed/02.md#s2-8) in 7 states. Build exactly that.

**Who and when.** Lina presses "Record" in a call, and Northwind is on Team. Recording comes with Pro.

**What it shows and does.** One small card at the button, the same everywhere: a lock, "Recording comes with Pro." and one button. For Karim: "See Pro". For everyone else: "Ask Karim". The button itself keeps its place and has a small lock, so nobody is surprised after pressing.

**States to draw.** After "Ask Karim": "We told Karim."; recording, company sign-in (SSO) and audit log each with its own line; Karim's bell row: "3 people asked for recording" with "See Pro"; on phones: "Not in your company's plan." with no button; the plan was bought while the card is open ("You have it now. Press Record.").

**Match.** The offer card with "See Pro" ([`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg)), in a small size.

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#59](https://github.com/bassam1998new-ops/the-five-workplace/issues/59) [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20) [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16)

<details><summary>Where this comes from (for agents)</summary>

#18 Screens: "the 'not in your plan' message on a refused action" has no board.

Kind: flagged by ticket

</details>

<a id="d2-9"></a>

### 2.9 A call with more people than the plan allows

**Frozen design:** [2.9](../../prototype/designed/02.md#s2-9) in 10 states. Build exactly that.

**Who and when.** Northwind is on Free. Karim, Omar, Lina and Daniel are in Weekly sync. Sara presses "Join". Or Karim starts a call in a channel with 12 people.

**What it shows and does.** Nobody just fails to connect.

- Before a call starts: if more than 4 people are invited, one line under the button: "Calls on Free are for up to 4 people. The first 4 can join."
- Sara, number five: a small window "This call is full. It has 4 of 4 people." Buttons "Join when someone leaves" (Sara comes in by itself when there is room), "Message the call" and "Close".
- People in the call: a quiet line "Sara wants to join, but the call is full." Karim also sees "Calls for more people come with Team." with "See Team". Others see "Ask Karim".
- The office: a room with 4 people in a call shows "4 of 4" on its card, with the drawn "Wait for a seat".

**States to draw.** Waiting ("You are next. We'll let you in when someone leaves."); two people waiting (in order); someone leaves (Sara gets a sound and "Joining…"); the call ends while Sara waits; Karim moves to Team during the call (Sara can come in at once); paid plans never see this; Alex, a guest, sees only "This call is full."; phone; Arabic.

**Match.** "Wait for a seat" and "On the list" on the room card ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)); the offer card with "See Pro" ([`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg)), in a small size.

**Waiting for it.** Sprint 2. [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) [#54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#56](https://github.com/bassam1998new-ops/the-five-workplace/issues/56)

<details><summary>Where this comes from (for agents)</summary>

Plan table of 18 Dec: Free has calls for 2 to 4 people. The boards know a full room, but no call that is full because of the plan.

Kind: decision of 18 Dec

</details>

## Cards, bills and people who pay

<a id="d2-10"></a>

### 2.10 Add a card, and the company's billing details

**Frozen design:** [2.10](../../prototype/designed/02.md#s2-10) in 13 states. Build exactly that.

**Who and when.** Karim buys Team for the first time. The board offers "Visa ending 4242", but a new company has no card at all.

**What it shows and does.**

- Pay window, new first part "Card": number, date, code, name on the card (the fields belong to the payment company; leave a clear box for them), "Save this card for the next bills". Line: "Your card details go to our payment company. We never see them."
- "Billing details", once: company name, country, address, tax number (optional; for Egypt "Tax registration number"), "Send bills to" email.
- Settings, Billing, card "Payment": list of cards, each with "Default" or "Make default" and "Remove", and "Add a card". Second card "Billing details" with "Change".

**States to draw.** No card yet ("No card. You are on Free."); card number wrong, expired, code wrong (under the field); refused ("The bank said no. Try another card."); the bank asks for its own check ("Your bank opens a window to check it's you", then "Waiting for your bank", then done or "The check didn't finish. Try again."); removing the only card while on a paid plan ("Add another card first."); card ends soon ("Visa ending 4242 ends in January" with "Add a new one"); Egypt and other countries (VAT line only where it applies); Instapay as drawn, plus the missing answer "We couldn't find your payment. Check the reference and send it again."; phone width; Arabic.

**Match.** Settings, pay window and "Payment" card ([`settings-billing`](../../prototype/screens/settings/settings-billing--normal.jpg)), "Default card" window.

**Waiting for it.** Sprint 2. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18)

<details><summary>Where this comes from (for agents)</summary>

Settings source: "Default card" only switches between two saved cards; a Free company has no card, and the pay step still offers two. No "Add a card" and no tax number on any board.

Kind: gap found in the review

</details>

<a id="d2-11"></a>

### 2.11 Billing people: add anyone, and what they see

**Frozen design:** [2.11](../../prototype/designed/02.md#s2-11) in 8 states. Build exactly that.

**Who and when.** Hana works in finance and does not use Workplace. Karim lets Hana pay the bills.

**What it shows and does.**

- Settings, Billing, card "Billing access": Karim "Owner", then each billing person with "Remove", and the button "Add a billing person". It opens a search in the company's people, or a new email. Line: "They can pay, change the card, buy credit packs and add a product. Only you can change or cancel a plan. They don't need a place in Workplace."
- Hana, without a place in Workplace: signs in and lands on a page with only billing: top bar with the logo, "Northwind", Hana's face; the tabs Overview, Plans (read only), Payments; no side menu. A quiet line: "You see billing only. Need Workplace too? Ask Karim."
- Hana with a place: the normal app, and Settings, Billing is open with the same rights.
- Buttons Hana may not use are not hidden: "Change plan" and "Cancel plan" say "Ask Karim".

**States to draw.** Invited, not joined; removed ("You no longer have access to billing at Northwind."); nobody but Karim ("Only you can pay. Add someone, so a bill is never missed."); Omar asked for access (row with "Give access" and "Not now"); Karim's own row cannot be removed; Arabic; phone width.

**Match.** Settings, Billing, "Billing access" ([`settings-billing`](../../prototype/screens/settings/settings-billing--normal.jpg)); Billing tabs ([`settings-payments`](../../prototype/screens/settings/settings-payments--normal.jpg)).

**Waiting for it.** Sprint 2. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16)

<details><summary>Where this comes from (for agents)</summary>

Billing rule 1 of 21 Dec. Settings source line 1815: the card lists only Karim and Omar, with no way to add anybody.

Kind: decision changed a board (Settings, "Billing access": the fixed row "Omar Hassan · Give access" becomes a list with "Add a billing person"; Roles text "except ownership and billing" becomes "except ownership. Billing needs billing access.")

</details>

<a id="d2-12"></a>

### 2.12 A billing person buys a new product

**Frozen design:** [2.12](../../prototype/designed/02.md#s2-12) in 7 states. Build exactly that.

**Who and when.** Hana adds Finance for the whole company.

**What it shows and does.** From Billing or The Five tab: the product's card with price, "Buy", the normal pay window with one more line: "You will be its first admin. Karim gets a message." After paying: "Finance is on. You are its admin." with "Open Finance" and "Choose who gets it". Karim gets a bell row and email: "Hana bought Finance for Northwind" with the price and "Look".

**States to draw.** Trial in place of paying; product already on; Karim is the buyer (the extra line is not shown); payment refused; Hana has no place in Workplace (goes back to the billing page).

**Match.** Settings, The Five ([`settings-five`](../../prototype/screens/settings/settings-five--normal.jpg)) and the pay window.

**Waiting for it.** Sprint 4. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

<details><summary>Where this comes from (for agents)</summary>

Billing rule 1 of 21 Dec: billing people can buy, become the first admin, owner is told.

Kind: decision of 21 Dec

</details>

<a id="d2-13"></a>

### 2.13 Buy credit packs, see them, and give one back

**Frozen design:** [2.13](../../prototype/designed/02.md#s2-13) in 12 states. Build exactly that.

**Who and when.** Karim's company used its credits. Karim buys 5,000, and two days later wants to give them back unused.

**What it shows and does.**

- Window "Top up Dina credits" with three sizes: 1,000, 5,000 and 20,000, the price, "Good for one year", "Used only after the monthly credits". Then the normal pay window.
- Billing, new card "Credit packs": each pack with "5,000 · all left · ends 23 Dec 2027", or "1,000 · 640 left".
- "Give back" on a pack that is untouched and younger than 14 days: "Give back 5,000 credits? You get the full price back on Visa ending 4242 in 5 to 10 days." Buttons "Keep it" and "Give back".

**States to draw.** Pack used a little ("You used some of it, so it can't be given back."); older than 14 days (no button); money on its way ("Money back · on its way"), done; ends in 30 days; ended ("Ended with 120 left"); no packs; paying; refused; the person is a billing person (allowed) or an admin (sees packs, "Ask Karim or Hana to buy"); EGP.

**Match.** Settings, "Top up Dina credits" window and Billing cards ([`settings-billing`](../../prototype/screens/settings/settings-billing--normal.jpg), [`settings-usage`](../../prototype/screens/settings/settings-usage--normal.jpg)).

**Waiting for it.** Sprint 4. [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

<details><summary>Where this comes from (for agents)</summary>

Docs/ai/README decided packs; billing rule 6 of 21 Dec (full refund within 14 days if unused).

Kind: decision changed a board (Settings, "Top up Dina credits": 300, 1,000 and 3,000 become 1,000, 5,000 and 20,000)

</details>

<a id="d2-14"></a>

### 2.14 The bundle: join it, and leave it with one product

**Frozen design:** [2.14](../../prototype/designed/02.md#s2-14) in 8 states. Build exactly that.

**Who and when.** Northwind pays for HR and Workplace apart. Karim moves both to the bundle and saves 25%. A year later Karim drops HR.

**What it shows and does.**

- "The Five · Complete" card as drawn, with the new plan names (Team, Pro) and one saving: 25% for two products or more.
- Window for joining: what you pay today for each, the bundle price, "You save 25%", the difference to pay now, and the new shared bill day.
- Dropping one product: "HR leaves the bundle on 1 March." "Workplace goes on alone, at its normal price, without the 25%." "Everything in HR is kept as HR's own rules say." Buttons "Keep the bundle" and "Drop HR on 1 March".

**States to draw.** Only one product (the card offers to add one); products on different plans ("Both move to Team"); people do not fit; undone before the day; not the owner; Arabic.

**Match.** Settings, Plans, "The Five · Complete" ([`settings-plans`](../../prototype/screens/settings/settings-plans--normal.jpg)).

**Waiting for it.** Sprint 2. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18)

<details><summary>Where this comes from (for agents)</summary>

Billing rule 8 and the bundle rule of 21 Dec. Settings source: 15% for two products and 25% for three.

Kind: decision changed a board (Settings, "Complete": "Save 15%" for two products becomes "Save 25%")

</details>

<a id="d2-15"></a>

### 2.15 Bills and receipts

**Frozen design:** [2.15](../../prototype/designed/02.md#s2-15) in 10 states. Build exactly that.

**Who and when.** Hana needs the December bill for the accountant.

**What it shows and does.** Payments list as drawn, with one row for each product's bill. Pressing a row opens the bill: The Five's details, Northwind's billing details and tax number, bill number, what and which days, price, VAT 14%, total, card, "Paid". For Egypt a line with the rate and its month. Buttons "Download PDF", "Send by email". The same bill as a printable page (A4), in English and Arabic.

**States to draw.** Paid; not paid yet; refused with the date of the next try; money given back (its own row, with a minus); Instapay being checked (drawn); no bills yet; loading; details changed after the bill ("New details are used from the next bill").

**Match.** Settings, Payments ([`settings-payments`](../../prototype/screens/settings/settings-payments--normal.jpg)); "Receipt" link in "Last bills".

**Waiting for it.** Sprint 4. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

<details><summary>Where this comes from (for agents)</summary>

Billing rules 2 and 7 of 21 Dec (one bill for each plan, monthly EGP rate, VAT on top). On the board "Receipt" opens a plain text file.

Kind: gap found in the review

</details>

<a id="d2-16"></a>

### 2.16 Billing emails and bell rows

**Frozen design:** [2.16](../../prototype/designed/02.md#s2-16) in 9 states. Build exactly that.

**Who and when.** Karim and Hana must hear about money without opening Workplace.

**What it shows and does.** One email and one bell row each, sent to the owner and all billing people, English and Arabic: "Your receipt for December"; "Team renews on 1 January" (yearly plans only, 30 days and 7 days before); "Your card ends soon"; "You are on Pro now"; "Team starts on 1 January"; "Your plan ends on 1 December"; "Your money is on its way back"; "A credit pack ends in 30 days". The failed-payment emails are in [1.19 Emails of this flow](01-places.md#d1-19).

**States to draw.** EGP and dollars; long company name; one product or bundle; owner only (no billing people); dark mail apps.

**Match.** The shared email look; bell rows ([`chat-bell`](../../prototype/screens/chat/chat-bell--normal.jpg)).

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

<details><summary>Where this comes from (for agents)</summary>

Billing rules of 21 Dec name each event; no board shows an email.

Kind: gap found in the review

</details>

<a id="d2-17"></a>

### 2.17 Moving from another tool: 3 months free

**Frozen design:** [2.17](../../prototype/designed/02.md#s2-17) in 8 states. Build exactly that.

**Who and when.** Northwind pays for a similar tool today. Karim shows a paid bill and gets 3 months free on a yearly plan.

**What it shows and does.** On the Plans page, a quiet line under the yearly prices: "Moving from another tool? Get 3 months free." It opens a window: "Which tool?", "Upload a bill you paid in the last 3 months" (drop area, PDF or picture), "Hide your card number before you upload." Button "Send". Then "We check it within one working day. You can start on Free now."

**States to draw.** Sent, being checked (row in Billing); yes ("3 months free are ready" with "Choose a yearly plan"); no, with a reason and "Send another bill"; file too big or wrong kind; already used once; monthly plan chosen ("This is for yearly plans"); Arabic.

**Match.** Instapay proof step in the pay window ([`settings-plans`](../../prototype/screens/settings/settings-plans--normal.jpg)).

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

<details><summary>Where this comes from (for agents)</summary>

Price decision of 19 Dec. No board and no ticket has it.

Kind: decision of 19 Dec

</details>
