# 4. Signing in and joining a company

[All design requests](README.md)

From the sign-in page to the first minute inside. 16 items.

**Numbers in this file are examples.** People limits, plan names, credits, hours, days and prices come from the plan settings, which The Five changes at any time. See [rule 7](README.md#rules).

## Signing in and choosing a company

<a id="d4-1"></a>

### 4.1 Choose company, and the company switch in the header

**Frozen design:** [4.1](../../prototype/designed/04.md#s4-1) in 9 states. Build exactly that.

**Who and when.** Daniel works for Northwind and for a second company. One account opens both, so Daniel must pick where to go. Later Daniel wants the other company without signing in again.

**What it shows and does.**

- Full page after sign-in. Title "Choose company". One row per company: logo or first letter, company name, the person's role there ("Member"), and one line: "Workplace" or "No Workplace access". Pressing a row with Workplace opens Home of that company.
- Below the list: "Create a new company" (opens the question "Create a new company?") and "Sign out".
- Header version: a company row at the top of the account pop-up (the one with name, status and Sign out). It shows the current company name and "Switch company". Pressing it opens the same list inside the pop-up, with a tick on the current one. Take away the row "Switch to Yousef Adel · Employee account": it is a test tool.
- "Switch platform" pop-up: for people who are not the owner, an app that is off shows "Ask Karim" in place of "Add".

**States to draw.**

- One company: this page is never shown and the header shows the name with no "Switch company".
- Row with no access: greyed, line "No Workplace access". Pressing it opens the "You don't have access" page for that company.
- Company where Daniel is not the owner and Workplace is off: "Workplace is not on. Ask {owner} to turn it on."
- Company Karim owns where Workplace is off (for example a company that only uses HR): row button "Turn on Workplace" (it leads into the drawn "Open Workplace from HR" setup). Source: gap found in the review.
- In a call while switching: "Leave the call and switch?" with "Stay" and "Leave and switch". A running timer goes on, no question.
- Switching: "Opening your other company…".
- Loading: grey rows. Error: "Couldn't load your companies" with "Try again". Long names cut with dots. Many companies: list scrolls. Phone width: one column.

**Match.** Auth board, right side of "Sign in" ([`auth-signin`](../../prototype/screens/auth/auth-signin--normal.jpg)) for the page; account pop-up in the shell (every board, "Your account") for the header version.

**Waiting for it.** Sprint 2. [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76), [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108)

<details><summary>Where this comes from (for agents)</summary>

#16 line 162 "Screens arrive last from the owner (no prototype board): 'Choose company' page and header company picker"; J-02 steps 1 and 3. SPEC 1652 for an app that is off. Board search "Choose company": 0 hits. #108 lines 20 and 81 (header account menu). The account pop-up holds only the demo row "Switch to Yousef Adel".

Kind: flagged by ticket (the two "Workplace is off" rows are gaps found in the review)

</details>

<a id="d4-2"></a>

### 4.2 Create a new company when you already have an account

**Frozen design:** [4.2](../../prototype/designed/04.md#s4-2) in 6 states. Build exactly that.

**Who and when.** Karim already owns Northwind. Karim presses "Create a new company", or signs up again with the same account. The page makes sure Karim wants a second company and not the first one again.

**What it shows and does.** A pop-up. Title "Create a new company?". Text "You already belong to Northwind. A new company starts empty, with its own people, office and plan." Field "Company name". Choice "A company" / "A freelancer" (same two cards as sign-up). Buttons "Go to Northwind" (opens it) and "Create a new company" (goes to setup).

**Drawn this way for now.** A freelancer's setup: a freelancer gets the same setup steps, with "your clients" in place of "your team". [Why](README.md#drawn-this-way-for-now)

**States to draw.** Name empty: "Enter your company name."; busy: "Setting up…"; failed: "Couldn't create the company. Try again."; more than one company: the text names the first and says "and 2 more", and the left button becomes "Choose company".

**Match.** Settings board pop-up style (for example "Change role", from [`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)); type cards from Auth board, "Sign up" ([`auth-signup`](../../prototype/screens/auth/auth-signup--normal.jpg)).

**Waiting for it.** Sprint 2. [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16)

<details><summary>Where this comes from (for agents)</summary>

#16 line 162 "'Create a new company' confirmation"; SPEC section 4 "creates a second company only after confirming". Board search "Create a new company": 0 hits. On the board, signing up with a known email only shows "This email already has an account." with "Sign in instead".

Kind: flagged by ticket

</details>

<a id="d4-3"></a>

### 4.3 "You don't have access" to a whole company, and access that ends while you work

**Frozen design:** [4.3](../../prototype/designed/04.md#s4-3) in 6 states. Build exactly that.

**Who and when.** Omar removes Daniel from Workplace while Daniel has the office open. Within a minute Daniel's page must stop and say what happened. Also: Maya has HR but was never given Workplace, and opens Workplace.

**What it shows and does.** Full page without the side menu and top bar, because the person is outside the company now. Lock picture, title, one line, two buttons.

- Removed: "You no longer have access to Northwind" / "Ask the Owner or an admin if you think this is a mistake."
- Left the company: "You no longer have access to Northwind" / "Your access ended when you left the company."
- Never had it: "You don't have access to Northwind." / "Ask {owner} to give you Workplace." with button "Ask for access", which turns into "Request sent" (see "Someone asks for access").
- Guest whose time is over: "Your guest access to Northwind has ended" / "Ask {the person who invited them} if you still need it."
- No company at all (signed in, never invited): "You are not in a company yet" / "Ask your team for an invite, or start your own." with "Create a new company".
- Buttons on all: "Choose another company" (only if they have one) and "Sign out".

**States to draw.** When it happens mid-work the page replaces everything at once, calls and sound stop, and unsaved text is not promised back. Offline: the shared offline bar. Phone width: one column.

**Match.** Auth board "Invite expired" ([`auth-invite-expired`](../../prototype/screens/auth/auth-invite-expired--normal.jpg)): same picture, title, line, two buttons.

**Waiting for it.** Sprint 2. [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#23](https://github.com/bassam1998new-ops/the-five-workplace/issues/23), [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)

<details><summary>Where this comes from (for agents)</summary>

#16 lines 162 and 59 area ("no-access page"); #23 Screens; J-07 step 2; J-18 step 2. The App board has "You don't have access" only as a card inside the app with "Go to Home" and "Ask the owner"; it has no version for someone with no company to go home to, and none for removed, left or ended guest.

Kind: flagged by ticket (guest-ended, never-had-it request and no-company versions are gaps found in the review)

</details>

<a id="d4-4"></a>

### 4.4 Sign in with a code sent by email

**Frozen design:** [4.4](../../prototype/designed/04.md#s4-4) in 4 states. Build exactly that.

**Who and when.** Sara forgot the password on a new laptop and wants a 6-digit code by email instead of resetting it.

**What it shows and does.** On "Sign in", a link under the password field: "Email me a code instead". It uses the work email already typed, sends the code and opens the drawn code page ("Check your email", six boxes, "Resend code"). Here the left steps list is the sign-in one, "Change email" goes back to Sign in, and the button says "Sign in" instead of "Verify email".

**States to draw.** Email empty: "Enter your work email."; wrong code: the drawn text; the page never says whether the email has an account: "If an account exists for {email}, a code is on its way."

**Match.** Auth board, "Sign in" ([`auth-signin`](../../prototype/screens/auth/auth-signin--normal.jpg)) and "Verify email" ([`auth-code`](../../prototype/screens/auth/auth-code--normal.jpg)).

**Waiting for it.** Sprint 2. [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76)

<details><summary>Where this comes from (for agents)</summary>

#16 line 128 has a sign-in code action; SPEC section 4 "email OTP (6 digits)" is a sign-in method; SPEC 2232 "the 6-digit email code work". On the board the code page is reached only from sign-up. "Sign in" has Google, Company SSO, password and "Forgot password?" only. Board search "Email me a code": 0 hits.

Kind: gap found in the review

</details>

<a id="d4-5"></a>

### 4.5 Sign-in and reset: the cases the board does not show

**Frozen design:** [4.5](../../prototype/designed/04.md#s4-5) in 8 states. Build exactly that.

**Who and when.** Daniel types the wrong password five times. Sara opens a reset link from last week. Maya cancels the Google window.

**What it shows and does.** Small messages in places that already exist, plus one small page.

- Too many tries (red banner on Sign in): "Too many tries. Wait {n} minutes, or reset your password." The button is off until then, with the time counting down.
- Too many codes asked for (code page): "You asked for many codes. Try again in {n} minutes."
- Old code (code page): "That code has expired. Ask for a new one." with "Resend code" pressed for them.
- Reset link old or used (page): "This reset link no longer works" / "Reset links work once and for a short time." Buttons "Back to sign in" and "Send a new link".
- Google closed or failed (banner): "Google sign-in didn't finish. Try again, or use your password."
- Google account with no The Five account (banner): "No account uses {email} yet." with "Create an account".
- Server problem (banner): "Couldn't sign you in. Try again in a moment."
- Offline: "You are offline. Connect to sign in." and the button is off.

**States to draw.** As above, Day and Night, English and Arabic.

**Match.** Auth board red banner "Email or password is incorrect…" ([`auth-signin`](../../prototype/screens/auth/auth-signin--normal.jpg)); the reset page copies "Invite expired" ([`auth-invite-expired`](../../prototype/screens/auth/auth-invite-expired--normal.jpg)).

**Waiting for it.** Sprint 2. [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76)

<details><summary>Where this comes from (for agents)</summary>

#16 line 197 and #76 line 121 "5 failed tries"; #76 says the limit message comes "from HR's limiter" and gives no words. Board search "too many", "try again in", "link has expired": 0 hits. "Open reset link" on the board always opens a working "Set a new password".

Kind: gap found in the review

</details>

<a id="d4-6"></a>

### 4.6 "You were signed out" on the sign-in page

**Frozen design:** [4.6](../../prototype/designed/04.md#s4-6) in 3 states. Build exactly that.

**Who and when.** Northwind signs people out after 30 minutes idle. Sara comes back from lunch and sees the sign-in page. It must be clear that nothing is broken.

**What it shows and does.** A calm banner (not red) on top of "Sign in", with the email already filled in. After sign-in Sara returns to the last open page.

- Idle: "You were signed out because you were away for 30 minutes."
- From another device: "You were signed out from another device."
- Session ended: "Please sign in again to continue."

**States to draw.** In a call or with a running timer Sara does not count as idle, so nothing happens.

**Match.** Green "Your password has been updated…" banner on Auth board ([`auth-signin`](../../prototype/screens/auth/auth-signin--normal.jpg)) in a neutral colour.

**Waiting for it.** Sprint 6. no ticket builds idle sign-out or the Devices card; [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20) (names both as "not in any story yet"), [#138](https://github.com/bassam1998new-ops/the-five-workplace/issues/138) (lets Dina change the idle setting)

<details><summary>Where this comes from (for agents)</summary>

Settings board, Security: "Sign out when idle: 30 min / 2 hours / 8 hours" and Devices "Sign out" (Settings source lines 1764 and 1765). Neither shows what the person then sees. Board search for signed-out messages: only "{device} signed out" on the side of the person who pressed it.

Kind: gap found in the review

</details>

<a id="d4-7"></a>

### 4.7 2-step sign-in: turning it on, and the code page

**Frozen design:** [4.7](../../prototype/designed/04.md#s4-7) in 10 states. Build exactly that.

**Who and when.** Karim turns on "2-step sign-in", which means "Required for admins". Omar is an admin without it. Next time Omar opens Workplace, set-up comes first.

**What it shows and does.**

- After the switch: pop-up "Require 2-step sign-in for admins?" / "Omar and 1 other admin have not set it up. They will be asked next time they open Workplace." Buttons "Cancel", "Turn on".
- Set-up page for Omar: title "Set up 2-step sign-in", line "Northwind asks admins for a second step.", step 1 a square code to scan with an authenticator app and "Can't scan? Copy the key", step 2 six boxes "Enter the 6-digit code from your app", button "Turn on". Then "Save your backup codes" with the codes, "Copy", "Download" and "I saved them".
- Each sign-in: title "Enter your code", six boxes, button "Continue", links "Use a backup code" and "Sign out".

**Drawn this way for now.** 2-step sign-in: one The Five page for all apps, in the look of the sign-in board. Choices: Off, Admins, Everyone. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Wrong code: "That code doesn't match. Check it and try again."; too many tries: same words as sign-in; lost phone: "Ask an admin or the owner for help"; turning it off: "Admins can sign in with one step again. Turn off?"

**Match.** Auth board "Verify email" ([`auth-code`](../../prototype/screens/auth/auth-code--normal.jpg)); pop-up in Settings style ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)).

**Waiting for it.** Sprint 2. [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20)

<details><summary>Where this comes from (for agents)</summary>

SPEC 1808 "workspace policy can require MFA for admins or everyone"; #16 sends the person to a second-step page that belongs to HR; Settings Overview shows "Two-step sign-in · Required for admins · Turn on". The board has only the switch, with a small "2-step sign-in off / Undo" message.

Kind: gap found in the review

</details>

<a id="d4-8"></a>

### 4.8 Language and numbers: choose Arabic or English anywhere

**Frozen design:** [4.8](../../prototype/designed/04.md#s4-8) in 5 states. Build exactly that.

**Who and when.** Sara reads Arabic. The company works in English. Sara changes only Sara's own language.

**What it shows and does.**

- My settings > Preferences, first card "Look and feel": new row "Language" with two pills, each in its own language: "English" and "العربية". It changes at once, the page turns around, and a message says "اللغة: العربية" with "تراجع" (Undo).
- Next row "Numbers": "1 2 3" and "١ ٢ ٣". Shown to people who use Arabic.
- Account menu: a row "Language · العربية" that opens the same place.
- Sign in, sign up, invite and every other page before the app: a small text button at the bottom, beside "Terms · Privacy": "العربية" or "English". The page turns around at once, with the picture on the other side.
- Settings > Overview (company): "Language for new people": "English" / "العربية".

**States to draw.** First visit follows the browser's language; an invited person starts in the language of the invite; changing (short fade, no jump); a call or a message being written is not lost; phone apps follow the phone's language unless changed here.

**Match.** [`settings-me-prefs`](../../prototype/screens/settings/settings-me-prefs--normal.jpg) pill rows (picture `settings/settings-me-prefs--normal.jpg`), [`auth-signin`](../../prototype/screens/auth/auth-signin--normal.jpg), [`settings-overview`](../../prototype/screens/settings/settings-overview--normal.jpg).

**Waiting for it.** Sprint 2. [#82](https://github.com/bassam1998new-ops/the-five-workplace/issues/82) [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17)

<details><summary>Where this comes from (for agents)</summary>

SPEC line 2243 (You: "time zone, language") and 1943 ("option for Arabic-Indic digits per person"); #82 line 42 ("placeholder words until the owner gives the … place for it"). Settings, Auth, Onboarding, Employee: no language choice; "العربية" 0 hits on all boards.

Kind: gap found in the review (numbers: flagged by ticket)

</details>

## Joining a company

<a id="d4-9"></a>

### 4.9 Invite link: used, cancelled, not found, or no room left

**Frozen design:** [4.9](../../prototype/designed/04.md#s4-9) in 7 states. Build exactly that.

**Who and when.** Daniel presses the invite email again a month after joining. Maya presses an invite that Omar has cancelled. A new person presses a good invite, but the company is full.

**What it shows and does.** Same page as "This invite has expired", with other words.

- Used: "This invite was already used." / "If it was you, sign in to open Northwind." Buttons "Sign in", "Ask for a new link".
- Cancelled: "This invite was cancelled" / "Ask {inviter} if you still need to join." Buttons "Back to sign in", "Ask for a new link".
- Broken or wrong link: "This link doesn't work" / "Open the newest invite email, or ask your team to send it again." Button "Back to sign in".
- Company full: "Northwind has no free places right now" / "We told {inviter}. Your invite stays valid. We will email you when there is a place." Button "Back to sign in".
- Too many requests for a new link: "You already asked. {inviter} has your request."

**Drawn this way for now.** Reset invite links: the words become "Cancel all waiting invites". There is no shared link. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Loading while the link is checked: grey block in place of the text; error: "Couldn't check your invite. Try again."

**Match.** Auth board, "Invite expired" ([`auth-invite-expired`](../../prototype/screens/auth/auth-invite-expired--normal.jpg)).

**Waiting for it.** Sprint 2. [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76)

<details><summary>Where this comes from (for agents)</summary>

#17 lines 190-191 ("This invite was already used." shown in the expired layout; the request emails the inviter); J-05 used invite. The board has only [`auth-invite`](../../prototype/screens/auth/auth-invite--normal.jpg) and [`auth-invite-expired`](../../prototype/screens/auth/auth-invite-expired--normal.jpg); board search "already used": 0 hits. #17 blocks accepting when the plan is full but gives no page for the invited person.

Kind: flagged by ticket (cancelled, broken and full are gaps found in the review)

</details>

<a id="d4-10"></a>

### 4.10 Accept an invite with an account you already have

**Frozen design:** [4.10](../../prototype/designed/04.md#s4-10) in 5 states. Build exactly that.

**Who and when.** Maya already uses The Five for another company. Karim sends an invite to Northwind. Maya must not make a second account. Or: Maya opens the invite while signed in as someone else on a shared laptop.

**What it shows and does.** The invite page changes by who is looking.

- Has an account, not signed in: same top part ("{inviter} invited you to Northwind", role and team). Then "You already have an account with {email}." one field "Password", button "Sign in and join", links "Email me a code instead" and "Forgot password?".
- Signed in with the invited email: name and photo row, "Join as {name}", one button "Join Northwind".
- Signed in with another email: yellow box "You are signed in as {other email}. This invite is for {email}." Buttons "Sign out and continue" and "Go back to {company}".
- Already in the company: "You are already in Northwind." button "Open Northwind".

**States to draw.** The header link "Already have an account? Sign in" keeps the invite and comes back here after sign-in. Joined message: "Welcome to Northwind".

**Match.** Auth board, "Invite" ([`auth-invite`](../../prototype/screens/auth/auth-invite--normal.jpg)); the yellow box copies the Google wrong-account message on the same page.

**Waiting for it.** Sprint 2. [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76)

<details><summary>Where this comes from (for agents)</summary>

#17 line 179 (accept flow has a "Sign in instead" path for an existing account). The board invite page always asks for full name and a new password; its "Sign in" link goes to the plain sign-in page, which says nothing about the invite.

Kind: gap found in the review

</details>

<a id="d4-11"></a>

### 4.11 Join terms: read and accept before entering

**Frozen design:** [4.11](../../prototype/designed/04.md#s4-11) in 8 states. Build exactly that.

**Who and when.** Daniel accepts the invite. Before the office opens, Daniel reads Northwind's own terms and accepts. When Karim changes the terms, everyone sees this page again on their next visit.

**What it shows and does.** Full page. Title "Before you join Northwind". Line "These are Northwind's own rules for working here." The terms text in a scrolling box with headings. If monitoring is on, a separate block on top: "Northwind records work screens" with what is recorded, when, and who can see it, and "You always see a sign when it is on." Small line "Version 3, 12 Dec 2026". Tick box "I have read and accept these terms". Button "Accept and continue" (off until ticked). Link "Sign out".

- New version: title "Northwind changed its terms", line "Please read and accept the new version to keep working.". Button and tick box are the same.

**States to draw.** Loading; error "Couldn't load the terms. Try again."; saving "Saving…"; new version published while reading: "The terms were just updated. Please read the new version." and the tick clears; pressing "Sign out" asks "You can't use Northwind until you accept. Sign out?"; Arabic text runs right to left even when the page is English; phone width.

**Match.** Auth board page layout ([`auth-invite`](../../prototype/screens/auth/auth-invite--normal.jpg)), text box in Settings card style.

**Waiting for it.** Sprint 2. [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76)

<details><summary>Where this comes from (for agents)</summary>

#17 lines 180 and 194 ("join-terms page" listed as missing on the boards); J-05 shows the terms version. Board search "join terms" and "accept": the sign-up page has only the small product line "By creating an account you agree…"; no company terms anywhere.

Kind: flagged by ticket

</details>

<a id="d4-12"></a>

### 4.12 Join terms editor, and who has accepted

**Frozen design:** [4.12](../../prototype/designed/04.md#s4-12) in 9 states. Build exactly that.

**Who and when.** Karim writes Northwind's rules, then checks who has accepted them.

**What it shows and does.** Settings, Company, Security & data, new card "Join terms".

- Row: "Version 3, published 12 Dec by Karim" with buttons "Edit" and "Who accepted". Line "Everyone accepts these before they can use Workplace."
- Edit opens a wide panel: tabs "English" and "العربية", a text editor (headings, lists, bold, links), "Preview" (opens the join page as people see it), "Save draft", "Publish".
- Publish asks: "Publish version 4?" / "All 26 people must accept it the next time they open Workplace." Buttons "Cancel", "Publish". Message: "Version 4 published".
- Who accepted: list with photo, name, version, date; filter "All / Accepted / Waiting".
- Old versions: small list "Version 2, 1 Sep" with "View".

**States to draw.** None yet: "No join terms. People join without a terms page." with "Write terms"; draft: "Draft, not published"; one language empty: "People who use Arabic will see the English text."; Omar while monitoring is part of the terms: everything is readable, Edit is off, line "Only Karim can change the terms while monitoring is on."; error and saving.

**Match.** Settings board, Security & data ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)), cards and pop-ups.

**Waiting for it.** Sprint 2. [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66)

<details><summary>Where this comes from (for agents)</summary>

#17 line 194 (terms editor missing); #17 lets owner and admins read all acceptances. Settings source 1764-1767: cards are Sign-in, Devices, Files and data, Ownership. Board search "join terms": 0 hits.

Kind: flagged by ticket (the accepted list is a gap found in the review)

</details>

<a id="d4-13"></a>

### 4.13 "Join with company email": the new person's side, and "Asked to join"

**Frozen design:** [4.13](../../prototype/designed/04.md#s4-13) in 6 states. Build exactly that.

**Who and when.** Settings has the switch "Join with company email". Maya signs up with a Northwind email and has no invite.

**What it shows and does.**

- Maya, after the email code: page "Northwind is already on Workplace" / "Your email ends with @northwind.example. Ask to join your team." Buttons "Ask to join" and "Create a different company".
- After pressing: "Request sent" / "Karim or Omar will let you in. We'll email you." Buttons "Check again" and "Sign out".
- Declined: "Your request was not accepted" / "Ask your manager for an invite."
- Omar: Settings, People & access, Invitations, new list "Asked to join" above the invites: photo or letter, name, email, time, a role choice, buttons "Accept" and "Decline". Message: "Maya can now use Workplace".
- A bell row and email: "Maya asked to join Northwind" with "Accept" and "Decline".

**Drawn this way for now.** Join with a company email: the person asks and an admin says yes. Nobody walks in alone. [Why](README.md#drawn-this-way-for-now)

**States to draw.** List empty: hidden; company full: Accept opens "Workplace is full"; switch off: Maya sees normal "Create your company".

**Match.** Auth board "Check your email" result page ([`auth-sent`](../../prototype/screens/auth/auth-sent--normal.jpg)); Settings People & access ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)), invitation rows.

**Waiting for it.** Sprint 2. no ticket owns it yet; nearest [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16) and [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96)

<details><summary>Where this comes from (for agents)</summary>

Settings source 1737 "Join with company email @domain"; SPEC 1476 "a self sign-up never joins a company without an invite or admin approval". Board search "asked to join", "ask to join": only projects on Employee board. The Auth sign-up path always goes to creating a company.

Kind: gap found in the review

</details>

<a id="d4-14"></a>

### 4.14 Bring people in: from another tool, a file, or HR

**Frozen design:** [4.14](../../prototype/designed/04.md#s4-14) in 12 states. Build exactly that.

**Who and when.** In setup, Karim presses "Import from Google Workspace". Today the drawing just "finds" 4 people in one press. Karim must choose who to invite. Or Karim has a list in a spreadsheet file.

**What it shows and does.** A pop-up over the invite step, in three parts.

- Connect: "Connect Google Workspace" / "We read names, emails and photos. We invite nobody until you say so." Buttons "Cancel", "Continue to Google". Same for Microsoft 365 and Slack.
- Pick people: search, "Select all 42", rows with tick, photo, name, email, team; chips "Already here", "No email", "Outside email". Role for all: Member. Footer: "12 chosen, 20 places on Free" and button "Add 12 people".
- From a file: button "Upload a list" in the same row as the three tools; pop-up with drop area "Drop a CSV or Excel file", link "Download an example", then "Match your columns" (Name, Email, Team, Role), then the same pick list with bad rows marked "This email is not complete", "Twice in the file".

**States to draw.** Reading: "Finding people…"; nobody found: "No people found in this account."; connection stopped: "Google didn't finish connecting. Try again."; needs an admin of that tool: "Ask your Google admin to allow this."; file too big or wrong type: "Use a CSV or Excel file up to 5 MB."; more than the free places: "Free has room for 20 people. 6 of these will wait."; done: "12 invites ready to send".

**Match.** Onboarding board, owner setup, invite step ([`onboarding-owner`](../../prototype/screens/onboarding/onboarding-owner--normal.jpg)); pick list as in the People & access rows.

**Waiting for it.** Sprint 3. [#109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109); no ticket builds the import itself yet

<details><summary>Where this comes from (for agents)</summary>

Onboarding source 1985 (one press adds 4 people) and 1875 where "Upload a list" and "Import from HR" exist but are switched off, so they never show. #109 lists the invite step only with emails.

Kind: gap found in the review

</details>

<a id="d4-15"></a>

### 4.15 Setup step "Who should get Workplace?"

**Frozen design:** [4.15](../../prototype/designed/04.md#s4-15) in 8 states. Build exactly that.

**Who and when.** Karim opens Workplace from HR, where 26 people already are. Karim chooses who gets it.

**What it shows and does.** New step in the owner setup. Title "Who should get Workplace?". Four cards to choose one:

- "Everyone" / "Everyone in the company, and new people when they join."
- "Departments or groups" opens a list with ticks and people counts: "Design 6", "Engineering 11".
- "Pick people" opens search with ticks.
- "Later" / "Only you for now. You can choose in Settings."
- Under the cards a live line: "17 people will get Workplace." Buttons "Back", "Continue".

**States to draw.** No departments: "No departments or groups yet"; over the plan: "Workplace Free allows 20 people. This rule would give it to 26." with "Upgrade plan" (owner) and "Choose fewer people"; new company without HR: this step is replaced by the drawn invite step; loading and error.

**Match.** Onboarding board, "From HR" setup ([`onboarding-from-hr`](../../prototype/screens/onboarding/onboarding-from-hr--normal.jpg)), card choices like the "Who runs Workplace" part.

**Waiting for it.** Sprint 3. [#109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109), [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95)

<details><summary>Where this comes from (for agents)</summary>

SPEC 1497 names the title and the four choices; #109 puts it at the top of step 2. Board search "Who should get": 0 hits; Onboarding has only a small label "Who runs Workplace".

Kind: decision changed a board (Onboarding, HR setup: the match step that brings all HR people in becomes this choice)

</details>

<a id="d4-16"></a>

### 4.16 Company web address, language and first day of week

**Frozen design:** [4.16](../../prototype/designed/04.md#s4-16) in 7 states. Build exactly that.

**Who and when.** In setup Karim names the company. Workplace suggests a web address for it. Later Karim may change it in Settings.

**What it shows and does.**

- Setup, company step, under the name: field "Web address" with fixed end text and the suggested first part ("northwind"), and a green line "This address is free".
- Settings, Company, Overview, card "Company": the same field with "Change", plus rows "Company language" (see language item) and "Week starts on" (Sunday, Monday, Saturday).
- Changing the address asks: "Change your web address?" / "Old links stop working. Everyone must use the new address." Buttons "Cancel", "Change".

**States to draw.** Taken: "This address is taken. Try northwind-eg."; wrong letters: "Use small letters, numbers and dashes."; checking: "Checking…"; admin: can see, change is the owner's.

**Match.** Onboarding company step ([`onboarding-owner`](../../prototype/screens/onboarding/onboarding-owner--normal.jpg)); Settings Overview card "Company" ([`settings-overview`](../../prototype/screens/settings/settings-overview--normal.jpg)).

**Waiting for it.** Sprint 3. [#109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109), [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96)

<details><summary>Where this comes from (for agents)</summary>

SPEC 2233 "slug unique, suggested"; #109 has an error for a taken address; SPEC 2246 company settings include week start. Board search "web address": 0 hits; the Company card has Name, Work email domain, Country, Work week, Hours, logo.

Kind: gap found in the review

</details>
