# 15. Legal and launch

[All design requests](README.md)

Deleting an account, the data agreement and the weekly question. 4 items.

## Account, legal and launch

<a id="d15-1"></a>

### 15.1 Delete my account (phone and web page)

**Frozen design:** [15.1](../../prototype/designed/15.md#s15-1) in 9 states. Build exactly that.

**Who and when.** Maya leaves the company and wants the account gone. The app stores require this in the app and on a public page.

**What it shows and does.**

- Phone: You > "Delete account". Page: "Delete your account?" with three facts: "You lose access to every The Five app, not only Workplace.", "Your messages stay for your team with your name.", "Your notes, status and photo are deleted." Then "Type DELETE to go on", "Keep my account", "Delete account". Done: "Your account will be deleted on 12 February." and sign out.
- Before the last button: the companies you leave ("You leave: Northwind") and one tick, "I understand this can't be undone".
- Web page, open to everyone: same facts, "Sign in to delete your account", and for people who cannot sign in "Email us from your work address".
- Same row on the web You board, under "Leave the workspace", with one line that says how the two differ: "Leave: only Workplace at Northwind. Delete: your The Five account everywhere."

**States to draw.** Owner ("You own Northwind. Give it to someone else first." with "How to do that"); wrong word; in two companies (both are named); working; failed; Arabic.

**Match.** You board "Leave The Five Workplace?" window ([`employee-data`](../../prototype/screens/employee/employee-data--normal.jpg)); transfer ownership typing step in [`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg).

**Waiting for it.** Sprint 16. [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89)

<details><summary>Where this comes from (for agents)</summary>

#89 lines 15 and 58. All boards: "delete account" 0 hits; You board has "Leave" only.

Kind: flagged by ticket

</details>

<a id="d15-2"></a>

### 15.2 Data agreement page and list of helper companies

**Frozen design:** [15.2](../../prototype/designed/15.md#s15-2) in 3 states. Build exactly that.

**Who and when.** Karim's lawyer asks who handles the data. Karim opens two public pages, no sign-in.

**What it shows and does.**

- "Data Processing Agreement": title, version, date, contents list at the side, long text, "Download as PDF", link to the second page.
- "Companies that help us run Workplace" (sub-processors): table "Name", "What for", "Which data", "Where", "How the transfer is covered", "Added on". A section "Coming in 30 days". "Last updated". On phones each row becomes a card.
- Shared simple frame for public pages: logo, language button, footer links "Terms", "Privacy", "Data agreement", "Helper companies".

**States to draw.** Nothing coming (section hidden); a location that is not known yet is never shown; Arabic; phone width; print.

**Match.** Auth board footer ("Terms · Privacy") and Language board type; Work board table look.

**Waiting for it.** Sprint 8. [#90](https://github.com/bassam1998new-ops/the-five-workplace/issues/90)

<details><summary>Where this comes from (for agents)</summary>

#90 line 117 ("no prototype board has legal pages").

Kind: flagged by ticket

</details>

<a id="d15-3"></a>

### 15.3 Email: we are adding a helper company

**Frozen design:** [15.3](../../prototype/designed/15.md#s15-3) in 2 states. Build exactly that.

**Who and when.** 30 days before we start with a new AI provider, Karim gets an email.

**What it shows and does.** Subject "We are adding <name> as a sub-processor on <date>". What for, which data, where. "See the full list". "Questions? Reply to this email." English and Arabic.

**States to draw.** One company, several at once.

**Match.** The shared email look, see [12.15 Emails about accounts, people and data](12-apps-security-account.md#d12-15).

**Waiting for it.** Sprint 8. [#90](https://github.com/bassam1998new-ops/the-five-workplace/issues/90)

<details><summary>Where this comes from (for agents)</summary>

#90 line 96.

Kind: flagged by ticket

</details>

<a id="d15-4"></a>

### 15.4 Weekly question: "How was Workplace this week?"

**Frozen design:** [15.4](../../prototype/designed/15.md#s15-4) in 2 states. Build exactly that.

**Who and when.** Our own team tests Workplace before release. Each member of a test company sees one question a week.

**What it shows and does.** A small card in the corner, "How was Workplace this week?", 1 to 5, "What should we fix first?", "Send", close. Only its colours and type can be set; the card itself is a ready-made part from another tool.

**States to draw.** Open; sent ("Thank you"); closed without an answer (comes back next week); never shown in a call; Arabic; phone width.

**Match.** The message card position in the corner of every board ([`home-main`](../../prototype/screens/home/home-main--normal.jpg)).

**Waiting for it.** Sprint 10. [#91](https://github.com/bassam1998new-ops/the-five-workplace/issues/91)

<details><summary>Where this comes from (for agents)</summary>

#91 line 71. No board has a survey card.

Kind: flagged by ticket

</details>
