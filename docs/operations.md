# Running the product: help, problems, watching and updates

What happens after a story is live: how we notice a problem, who acts, how a customer gets help, and how every part stays up to date. Asked by the owner on 27 Dec 2026: AI does the first work, Slack tells us, Sentry problems become tickets by themselves, and customers get a help chat.

Security, backups, speed targets and limits are in [SPEC.md](SPEC.md) sections 16 to 20. This page says who watches them and which story builds it.

## From a problem to a fix

| Step | What happens | Who |
| --- | --- | --- |
| 1. Notice | Sentry sees an error, or an outside check sees that a part does not answer | automatic |
| 2. Tell | One message in Slack for each problem, not one for each error | automatic |
| 3. Ticket | A GitHub issue with the kind of error, the place, how often, and a Sentry link | automatic |
| 4. First look | An AI agent reads the code and writes the likely cause in the issue | AI, reads only |
| 5. Fix | A small, safe fix becomes a draft pull request. Sign-in, permissions, payments, personal data, monitoring and the database are never fixed by themselves | builder agent |
| 6. Close | The fix is live and the error stays away for a day: Sentry and the ticket close together | automatic |

The HR repo already does steps 3 to 5 ([how](https://github.com/bassam1998new-ops/the-five-hr/blob/main/docs/sentry-ai-fixer.md)). Copy that way of working and its limits. Do not invent a second one.

**This repo is public.** A ticket never holds a name, an email, a company, an address with an id, a message or a file name. A problem that looks like a security hole or a data leak never becomes a public issue: it goes to the console and to Slack.

## How urgent

| Level | Example | What happens |
| --- | --- | --- |
| **Now** | nobody can sign in, a payment is taken twice, one company sees another's data | Slack mentions the owner and an email goes out; the status page says it at once |
| **Today** | calls or the office are down, messages arrive late | Slack; the status page after 5 minutes |
| **This week** | one page fails for some people | Slack without a mention; a ticket |
| **Later** | a warning, a slow page | a ticket only |

During the beta the owner is the only person on duty. An alert that nobody has to act on is deleted, not muted.

## Slack

One private Slack workspace of The Five, with two channels: `#problems` (the table above) and `#customers` (a new or waiting ticket). A message holds the ticket number, the subject group, the level and a link. It never holds what the customer wrote, a name or an email. This Slack is ours; connecting a customer's own Slack to agents is another thing ([#161](https://github.com/bassam1998new-ops/the-five-workplace/issues/161)).

## Help for customers

1. **The help chat answers first.** It is an AI and says so. It answers from the Help page and the public prices only, in English and Arabic, and shows which answer it used.
2. **It never guesses.** When it does not know, when the person asks for a human, or when it is about paying, sign-in, lost data or safety, it offers to send the question to a person.
3. **It never looks into an account** and never changes anything. A password, a card or an ID number is removed before anything is saved or sent to a model.
4. **One inbox.** The chat, Contact us in the apps, the contact form and email all become a ticket in the console, with one number. Tickets stay in our database, never on GitHub.
5. **AI prepares, a person sends.** The console shows a suggested answer. During the beta a person reads every answer that leaves by email.
6. **The customer always knows.** They get the number at once and the answer by email. When the chat is down, the normal form still works.

## When the product is down

- A status page with six lines: App, Chat, Office, Calls, AI, Payments. It runs **outside our own servers**, so it still answers when they do not.
- It changes by itself from the outside checks. A person can add one sentence.
- The apps show what is drawn already ("Workplace is down", "Office is reconnecting") and link to the page.
- After a **Now** problem: one short page in `docs/lessons/` with what happened, why, and the test that stops it from coming back.

## Every part: who watches it and how it is updated

| Part | Errors | Is it up, is it fast | How it is updated and taken back | Stories |
| --- | --- | --- | --- | --- |
| Web app and API | Sentry | outside check each minute; speed from real visits | each push to `main`; the previous image in Coolify | [WP-184 #317](https://github.com/bassam1998new-ops/the-five-workplace/issues/317), [#144](https://github.com/bassam1998new-ops/the-five-workplace/issues/144) |
| Jobs and events | Sentry, with the job name | a job that did not run in twice its time; events that gave up | with the app | [WP-184 #317](https://github.com/bassam1998new-ops/the-five-workplace/issues/317), [#19](https://github.com/bassam1998new-ops/the-five-workplace/issues/19), [#123](https://github.com/bassam1998new-ops/the-five-workplace/issues/123) |
| Database | Sentry; slow queries | connections, size, last good backup | forward-only changes | [#94](https://github.com/bassam1998new-ops/the-five-workplace/issues/94), [#145](https://github.com/bassam1998new-ops/the-five-workplace/issues/145), [#52](https://github.com/bassam1998new-ops/the-five-workplace/issues/52) |
| Office server | Sentry | outside check of the connection; people per room | the previous Docker tag | [#31](https://github.com/bassam1998new-ops/the-five-workplace/issues/31), [#41](https://github.com/bassam1998new-ops/the-five-workplace/issues/41), [WP-184 #317](https://github.com/bassam1998new-ops/the-five-workplace/issues/317) |
| Calls | Sentry; call quality | outside check; CPU of the shared server | the previous Docker tag | [#53](https://github.com/bassam1998new-ops/the-five-workplace/issues/53), [#60](https://github.com/bassam1998new-ops/the-five-workplace/issues/60), [WP-184 #317](https://github.com/bassam1998new-ops/the-five-workplace/issues/317) |
| Dina and agents | the AI alerts | cost, speed, quality | prompt and model versions, with a switch for each action | [#124](https://github.com/bassam1998new-ops/the-five-workplace/issues/124), [#118](https://github.com/bassam1998new-ops/the-five-workplace/issues/118), [#139](https://github.com/bassam1998new-ops/the-five-workplace/issues/139) |
| Computer app | Sentry | share of people on the newest version | signed updates; the previous version can be pinned | [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79) |
| Phone apps | Sentry | crashes, start time | the stores; the server can ask for a newer version | [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83), [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89) |
| Marketing site | Sentry | outside check; speed from real visits | with the app | [#250](https://github.com/bassam1998new-ops/the-five-workplace/issues/250), [#251](https://github.com/bassam1998new-ops/the-five-workplace/issues/251), [#252](https://github.com/bassam1998new-ops/the-five-workplace/issues/252) |
| Shared core (HR's) | HR | HR | HR changes it first; a version check stops a wrong pair | [contract](requests/hr-core-contract.md) |
| Packages and base images | security scan on each pull request | - | once a week, tested, never younger than 7 days | [WP-189 #322](https://github.com/bassam1998new-ops/the-five-workplace/issues/322) |

## Found by Google and by AI assistants

One rule for both: **the words are in the page itself, true, and the same everywhere.** Google says its AI answers use the normal search index and need no special file or markup. So good pages come first; `llms.txt` is a small extra for other assistants, never a reason to call the work done. [#250](https://github.com/bassam1998new-ops/the-five-workplace/issues/250) builds it.

| Address | Open to robots? | Notes |
| --- | --- | --- |
| The marketing site (address to be chosen by the owner, [#252](https://github.com/bassam1998new-ops/the-five-workplace/issues/252)) | yes | one fixed address for each page, a sitemap, the facts below |
| `thefive.space` | yes | HR's site and articles, in the HR repo. Both sites name the same company and link to each other |
| `workplace.thefive.space`, signed-in pages and `/api` | no | `noindex` in the answer itself, not only in `robots.txt` |
| `office.` and `wp-media.thefive.space` | no | not pages |
| App Store and Google Play | yes | name, words and pictures belong to [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89) |

**How we know it works:** Google Search Console and Bing Webmaster Tools, visits of AI robots counted on our server (they do not run scripts), and once a month the same 20 questions asked to the main assistants, with what they answered and which page they named.

## Where project knowledge lives

**In this repo, not in a graph database** (recommended 27 Dec 2026, after looking at [Graphiti](https://github.com/getzep/graphiti)). Docs and issues are read by every agent without setup, change in the same pull request as the code, and show who changed what. Graphiti is good for facts that change often in many conversations. For our plan it would be a second copy that can disagree with the first, with its own database and an AI call for each thing it learns.

- What is true now: the product map, SPEC and this page. A decision that changes is changed there, with its date.
- What went wrong: [LESSONS.md](LESSONS.md).
- **Dina's memory is another question.** It stays in our own Postgres ([#119](https://github.com/bassam1998new-ops/the-five-workplace/issues/119)), where each person can see and delete it. Look at Graphiti again only when the AI tests show that Dina mixes up old and new facts.

## Stories

| Story | What | Sprint |
| --- | --- | --- |
| [WP-184 #317](https://github.com/bassam1998new-ops/the-five-workplace/issues/317) | Know when something breaks: errors, outside checks, speed and Slack alerts | 2 |
| [WP-185 #318](https://github.com/bassam1998new-ops/the-five-workplace/issues/318) | Sentry problems become tickets by themselves, with a first look by AI | 3 |
| [WP-186 #319](https://github.com/bassam1998new-ops/the-five-workplace/issues/319) | One inbox for every customer question, with an AI draft and a Slack note | 6 |
| [WP-187 #320](https://github.com/bassam1998new-ops/the-five-workplace/issues/320) | Help chat: an AI that answers from the Help page and hands over to a person | 7 |
| [WP-188 #321](https://github.com/bassam1998new-ops/the-five-workplace/issues/321) | Status page that still works when we are down | 6 |
| [WP-189 #322](https://github.com/bassam1998new-ops/the-five-workplace/issues/322) | Every part stays up to date: weekly updates and a practised way back | 3 |

## Not decided yet

- The address of the marketing site, and the address that receives customer email.
- Which outside service runs the checks and the status page. It has to be free to start with, reach Slack, and not run on our servers. Better Stack already keeps [HR's server logs](https://github.com/bassam1998new-ops/the-five-hr/blob/main/docs/operations/coolify-better-stack-logging.md): look there first, and check what its free plan holds.
- The help chat on the **phones** is not drawn yet. The chat, the emails, the tickets, the Slack notes and the status page are drawn for the computer and the marketing site: [group 20](../prototype/designed/20.md).
