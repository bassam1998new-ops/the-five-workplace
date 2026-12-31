<!-- Written by `pnpm wp:product` from features.json. Do not edit this page. -->
# Product map

What The Five Workplace is, every feature in it, and how each one must work. It is written from the product designer's side: the owner's frozen design and decisions, in words.

**Workplace is one place where a company is together:** an office you walk through, chat, calls, projects and time, an assistant (Dina) and a team of AI agents. It works alone, and better with The Five HR.

## How to use it

1. Find your feature: your issue names it at the top.
2. Read "How it must work". These rules hold on the computer, on the phones and in the server.
3. Build its frozen screens exactly, in every state. **The design is locked:** only the agent that the owner names as design agent changes it ([the rule](../../AGENTS.md#hard-rule-the-design-is-locked)).
4. The drawing and the words here differ: the drawing wins. Say so on the issue.

## True for every feature

- **Nothing invented.** No screen, button, text or step that is not in the frozen design.
- **Only what I may see.** The server decides what a person may see and do ([roles table](../SPEC.md#4a-permissions-matrix)). The page only shows it.
- **Every moment is drawn:** first day, loading, empty, busy, slow, failed, offline, not allowed. No blank page and no dead end.
- **Any number.** Every list, shelf and row works with none, a few and 40, and stays fast. No fixed number of places in the page, the API or the data, except a limit that the settings set.
- **Nothing is lost.** What a person typed stays, also when something fails. Most actions have Undo, and only the big ones ask first.
- **One truth.** A number, name or status is the same on every page and every device.
- **No business value in the code.** Prices, limits, credits and days come from the settings.
- **English and Arabic, Day and Night, keyboard and screen reader,** on every screen.
- **No sample people or test buttons** ever reach the product.

## The map

| Area | What it is for | Features | Screens | States |
|---|---|---|---|---|
| [Getting in](start.md) | From the first click to a working day, with nothing typed twice. | 5 | 89 | 561 |
| [Home and the shell](home.md) | One calm place to start the day, and the same frame around every page. | 6 | 64 | 386 |
| [The office](office.md) | A place to be together: see who is in, walk over and talk. | 6 | 57 | 382 |
| [Chat](chat.md) | Fast conversation that turns into decisions and work. | 6 | 54 | 393 |
| [Calls and meetings](call.md) | Talk face to face in one press, and leave with notes. | 6 | 55 | 466 |
| [Work](work.md) | Projects, tasks, calendar and time that always agree with each other. | 6 | 99 | 770 |
| [Dina](dina.md) | An assistant that knows the work and always asks before changing something. | 10 | 77 | 732 |
| [AI agents](agent.md) | A team of AI workers that people lead like colleagues. | 13 | 113 | 1018 |
| [People, teams and guests](people.md) | The right people, with the right access, in one list for all apps. | 5 | 57 | 447 |
| [Plans and billing](plan.md) | Simple prices, clear sums and no surprise. | 6 | 75 | 690 |
| [Places](place.md) | When a company has more people than its plan allows, nobody is lost. | 4 | 48 | 417 |
| [Alerts and Needs you](alert.md) | Hear what matters, once, in the right place. | 4 | 66 | 587 |
| [Security, data and monitoring](safe.md) | The company and each person stay in control. | 7 | 66 | 529 |
| [Together with The Five HR](suite.md) | Two apps that feel like one to the people who work in them. | 5 | 72 | 875 |
| [Phones and computers](device.md) | The same Workplace, made for the device in hand. | 3 | 20 | 118 |
| [The Five console](ops.md) | Our own team runs the AI and the launch safely. | 7 | 23 | 222 |
| [Marketing site and legal](site.md) | A visitor understands Workplace in a minute and starts for free. | 4 | 17 | 37 |
| **All** | | **103** | **1052** | **8630** |

Screens count the computer, Android, iPhone and the marketing site.

## Feature list

### Getting in

| Feature | For | What it gives |
|---|---|---|
| [START-1 Sign in](start.md#start-1) | Everyone | Get back to work with one account for every The Five app. |
| [START-2 Sign up and set up a company](start.md#start-2) | A new owner | A company that is ready to use, in a few short steps. |
| [START-3 Join a company by invite](start.md#start-3) | An invited person | From the email to their desk without help. |
| [START-4 Ask to join with a company email](start.md#start-4) | A colleague without an invite | Find the team without starting a second company. |
| [START-5 More than one company](start.md#start-5) | People in several companies | Choose the company and always know which one is open. |

### Home and the shell

| Feature | For | What it gives |
|---|---|---|
| [HOME-1 The shell](home.md#home-1) | Everyone | The same menu, top bar and day bar on every page. |
| [HOME-2 Home: my day](home.md#home-2) | Everyone | See what matters today and start on it. |
| [HOME-3 Notes and pinboard](home.md#home-3) | Everyone | Write a thought down on any page and find it again. |
| [HOME-4 First steps with Dina](home.md#home-4) | A new person | Learn the place by doing the first real things in it. |
| [HOME-5 Offline and saving](home.md#home-5) | Everyone | Never lose work, and always know what is saved. |
| [HOME-6 Shared parts, language and access](home.md#home-6) | Everyone | One look, Day and Night, English and Arabic, with or without a mouse. |

### The office

| Feature | For | What it gives |
|---|---|---|
| [OFFICE-1 Walk the office](office.md#office-1) | Everyone | See the team and be near them. |
| [OFFICE-2 Talk to people nearby](office.md#office-2) | Everyone | Speak by walking up to someone. |
| [OFFICE-3 Rooms: enter, lock, knock and book](office.md#office-3) | Everyone | Meet in a room, and be left alone in one. |
| [OFFICE-4 My status and my look](office.md#office-4) | Everyone | Show if I can be disturbed, and look like me. |
| [OFFICE-5 The office as a list](office.md#office-5) | People who do not use the map | Do everything the map does, without the map. |
| [OFFICE-6 Arrange the office](office.md#office-6) | Owner, admins; team leads in their own area | Make the floor fit the company. |

### Chat

| Feature | For | What it gives |
|---|---|---|
| [CHAT-1 Channels, spaces and direct chats](chat.md#chat-1) | Everyone | The right people in one place. |
| [CHAT-2 Send, edit and delete](chat.md#chat-2) | Everyone | Messages that arrive once, in order, and never get lost. |
| [CHAT-3 Threads, reactions, polls and decisions](chat.md#chat-3) | Everyone | Keep side talk aside and keep what was decided. |
| [CHAT-4 Write with more](chat.md#chat-4) | Everyone | Say it well and at the right time. |
| [CHAT-5 Files](chat.md#chat-5) | Everyone | Share a file and see it without leaving the chat. |
| [CHAT-6 Search](chat.md#chat-6) | Everyone | Find any person, message, file or task in seconds. |

### Calls and meetings

| Feature | For | What it gives |
|---|---|---|
| [CALL-1 Call a person](call.md#call-1) | Everyone | Ring, answer, and know what happened. |
| [CALL-2 Meetings and huddles](call.md#call-2) | Everyone | Meet in the office, in a chat or from a link. |
| [CALL-3 Share my screen](call.md#call-3) | Everyone | Show it instead of explaining it. |
| [CALL-4 Mini window](call.md#call-4) | Everyone | Stay in the call, or near the team, while working somewhere else. |
| [CALL-5 Meeting notes](call.md#call-5) | People in the meeting | Nobody has to write things down. |
| [CALL-6 Recordings](call.md#call-6) | Hosts, admins | Watch it later. |

### Work

| Feature | For | What it gives |
|---|---|---|
| [WORK-1 Projects](work.md#work-1) | Everyone | See where each project stands and who leads it. |
| [WORK-2 Tasks](work.md#work-2) | Everyone | Always know the next thing, who does it and by when. |
| [WORK-3 Calendar and events](work.md#work-3) | Everyone | One calendar for meetings, rooms, due dates and days off. |
| [WORK-4 Task timer and timesheets](work.md#work-4) | Everyone; leads and admins approve | Know where the time went, and send it for approval. |
| [WORK-5 Reports](work.md#work-5) | Owner, admins, leads; each person for their own | Answer a question about the team with real numbers. |
| [WORK-6 Workflows](work.md#work-6) | People who may turn them on | Let routine work run by itself. |

### Dina

| Feature | For | What it gives |
|---|---|---|
| [DINA-1 Ask Dina](dina.md#dina-1) | Everyone but guests | Get an answer from the company's own work. |
| [DINA-2 Dina's cards: ask before doing](dina.md#dina-2) | Everyone but guests | Let Dina do the work while the person stays in charge. |
| [DINA-3 Dina in every page](dina.md#dina-3) | Everyone but guests | Small help where the person already is. |
| [DINA-4 What Dina works on](dina.md#dina-4) | Everyone but guests | See Dina's running jobs and stop any of them. |
| [DINA-5 What Dina remembers](dina.md#dina-5) | Everyone but guests; only for themselves | Dina learns, and forgets when told. |
| [DINA-6 Front desk](dina.md#dina-6) | Everyone | Find people and rooms by asking. |
| [DINA-7 Talk to Dina](dina.md#dina-7) | Everyone but guests | Ask by voice. |
| [DINA-8 AI credits](dina.md#dina-8) | Everyone sees their own; owner and admins manage | Fair AI use with no surprise bill. |
| [DINA-9 Rules for Dina](dina.md#dina-9) | Owner, admins | Decide what Dina may do in this company. |
| [DINA-10 Play a round with Dina](dina.md#dina-10) | Everyone in a room | A short game to break the ice. |

### AI agents

| Feature | For | What it gives |
|---|---|---|
| [AGENT-1 Meet the AI team](agent.md#agent-1) | Owner, admins | Hire the first agents and see one finish real work. |
| [AGENT-2 Give a task to an agent](agent.md#agent-2) | Members and up | Hand work over as clearly as to a colleague. |
| [AGENT-3 Watch the work live](agent.md#agent-3) | Members and up | See what each agent does, and step in at any time. |
| [AGENT-4 Check and approve](agent.md#agent-4) | The person who gave the task | Nothing counts as done until a person agrees. |
| [AGENT-5 Tasks, schedule and library](agent.md#agent-5) | Members and up | Find everything agents did, do and will do. |
| [AGENT-6 The agents' team page](agent.md#agent-6) | Everyone looks; owner and admins change | Shape each agent: its job, tools, brain and manners. |
| [AGENT-7 Levels and badges](agent.md#agent-7) | Everyone | Good work is seen. |
| [AGENT-8 Toolbox: skills, memory and brains](agent.md#agent-8) | Owner, admins | Give agents what they need to know. |
| [AGENT-9 Connect other tools](agent.md#agent-9) | Owner, admins; each person for their own account | Let agents work in Google, Slack, Notion and more. |
| [AGENT-10 Rules for agents](agent.md#agent-10) | Owner, admins | Say what agents may do alone. |
| [AGENT-11 Bring your own agent](agent.md#agent-11) | Members and up; an admin approves | Claude, ChatGPT or a tool on my computer works here as my agent. |
| [AGENT-12 Agents in chat](agent.md#agent-12) | Members and up | Talk to agents where the team talks. |
| [AGENT-13 Pictures and films](agent.md#agent-13) | Members and up | Ask once, get a campaign that is ready to go out. |

### People, teams and guests

| Feature | For | What it gives |
|---|---|---|
| [PEOPLE-1 Members and roles](people.md#people-1) | Owner, admins | Know who is in and what each may do. |
| [PEOPLE-2 Invite and add people](people.md#people-2) | Owner, admins | Bring people in without typing them twice. |
| [PEOPLE-3 Remove, leave and hand over](people.md#people-3) | Owner, admins; each person for themselves | A clean goodbye with nothing left behind. |
| [PEOPLE-4 Teams](people.md#people-4) | Owner, admins; leads for their own team | Teams with a lead, a channel and a place on the floor. |
| [PEOPLE-5 Guests](people.md#people-5) | Anyone may invite to their own places | Work with someone from outside, safely. |

### Plans and billing

| Feature | For | What it gives |
|---|---|---|
| [PLAN-1 Choose a plan](plan.md#plan-1) | Owner | See what each plan gives and what it costs. |
| [PLAN-2 Change or cancel a plan](plan.md#plan-2) | Owner | Move up now, move down later, cancel calmly. |
| [PLAN-3 Grow from Free](plan.md#plan-3) | Owner; others can ask | Offer more at the moment it helps. |
| [PLAN-4 Pay, cards and bills](plan.md#plan-4) | Owner and billing people | Pay safely and find every bill. |
| [PLAN-5 Billing people](plan.md#plan-5) | Owner | Let finance pay without giving them the company. |
| [PLAN-6 Credit packs and the bundle](plan.md#plan-6) | Owner and billing people | Buy more AI, or several apps together. |

### Places

| Feature | For | What it gives |
|---|---|---|
| [PLACE-1 Choose who keeps a place](place.md#place-1) | Owner; admins help | A fair choice, made in time. |
| [PLACE-2 Waiting for a place](place.md#place-2) | The person who waits | Know what happens and how to come back. |
| [PLACE-3 Give a place](place.md#place-3) | Owner, admins | Answer every request in one press. |
| [PLACE-4 The team around a waiting person](place.md#place-4) | Everyone | Work goes on, and the person is still part of the team. |

### Alerts and Needs you

| Feature | For | What it gives |
|---|---|---|
| [ALERT-1 Live alerts](alert.md#alert-1) | Everyone | See it when it happens and answer from the alert. |
| [ALERT-2 Needs you](alert.md#alert-2) | Everyone | One list of everything that waits for me. |
| [ALERT-3 The bell](alert.md#alert-3) | Everyone | Find again what I missed. |
| [ALERT-4 Alerts outside Workplace](alert.md#alert-4) | Everyone | Reach me when I am away, and only then. |

### Security, data and monitoring

| Feature | For | What it gives |
|---|---|---|
| [SAFE-1 Security settings](safe.md#safe-1) | Owner, admins | Protect the company without an expert. |
| [SAFE-2 Audit log](safe.md#safe-2) | Owner, admins | See who changed what. |
| [SAFE-3 Company and personal data](safe.md#safe-3) | Owner for the company; each person for their own | Take the data out, or leave for good. |
| [SAFE-4 Give the company to someone else](safe.md#safe-4) | Owner | The company always has an owner. |
| [SAFE-5 My account](safe.md#safe-5) | Everyone | Change my own things in one place. |
| [SAFE-6 Who sees what](safe.md#safe-6) | Everyone | Trust, because it is shown. |
| [SAFE-7 Monitoring](safe.md#safe-7) | Owner turns it on | Only in the open, and only while the task timer runs. |

### Together with The Five HR

| Feature | For | What it gives |
|---|---|---|
| [SUITE-1 The Five apps](suite.md#suite-1) | Owner | Turn an app on for the same company. |
| [SUITE-2 Come from The Five HR](suite.md#suite-2) | A company that has HR | Workplace opens with the people already in it. |
| [SUITE-3 The working day](suite.md#suite-3) | Employees of a company with HR | Check in and out once, from Workplace or from the phone. |
| [SUITE-4 Time off](suite.md#suite-4) | Employees and their managers | Ask, answer and plan around it. |
| [SUITE-5 People and pay from HR](suite.md#suite-5) | Employees | Changes in HR arrive by themselves. |

### Phones and computers

| Feature | For | What it gives |
|---|---|---|
| [DEVICE-1 Workplace in a phone browser](device.md#device-1) | Everyone | Works on a phone without installing. |
| [DEVICE-2 Computer app](device.md#device-2) | Everyone | Workplace in its own window. |
| [DEVICE-3 Phone apps](device.md#device-3) | Everyone | Every feature in the hand, made for each phone. |

### The Five console

| Feature | For | What it gives |
|---|---|---|
| [OPS-1 Console home and actions](ops.md#ops-1) | The Five team | See the health of all AI at a glance. |
| [OPS-2 Prices, plans and credits](ops.md#ops-2) | The Five team | Change a price or limit without a release. |
| [OPS-3 Models, prompts and tools](ops.md#ops-3) | The Five team | Change the brain without breaking the answers. |
| [OPS-4 Switches and launch](ops.md#ops-4) | The Five team | Stop anything at once, and start with care. |
| [OPS-5 Jobs, runs and quality](ops.md#ops-5) | The Five team | Find a problem before a customer does. |
| [OPS-6 Help chat and tickets](ops.md#ops-6) | Customers, visitors and The Five team | A true answer in seconds, or a person who answers. |
| [OPS-7 Status page](ops.md#ops-7) | Everyone | See in one look if Workplace works. |

### Marketing site and legal

| Feature | For | What it gives |
|---|---|---|
| [SITE-1 The site](site.md#site-1) | Visitors | Show the real product, honestly. |
| [SITE-2 Compare and contact](site.md#site-2) | Visitors | Decide, or ask us. |
| [SITE-3 Legal pages](site.md#site-3) | Visitors, owners | Clear terms and a list of who helps us. |
| [SITE-4 Ask how it was](site.md#site-4) | Everyone, once a week during the pilot | Learn what to fix first. |

## Work without a screen

These stories carry all features. They have no design of their own.

- **Data and platform:** [WP-1 #13](https://github.com/bassam1998new-ops/the-five-workplace/issues/13) · [WP-2 #14](https://github.com/bassam1998new-ops/the-five-workplace/issues/14) · [WP-7 #19](https://github.com/bassam1998new-ops/the-five-workplace/issues/19) · [WP-9 #21](https://github.com/bassam1998new-ops/the-five-workplace/issues/21) · [OFF-2 #30](https://github.com/bassam1998new-ops/the-five-workplace/issues/30) · [WP-95 #52](https://github.com/bassam1998new-ops/the-five-workplace/issues/52) · [WP-38 #53](https://github.com/bassam1998new-ops/the-five-workplace/issues/53) · [WP-94 #94](https://github.com/bassam1998new-ops/the-five-workplace/issues/94) · [#145](https://github.com/bassam1998new-ops/the-five-workplace/issues/145) · [#146](https://github.com/bassam1998new-ops/the-five-workplace/issues/146)
- **Checks and tests:** [WP-3 #15](https://github.com/bassam1998new-ops/the-five-workplace/issues/15) · [OFF-13 #41](https://github.com/bassam1998new-ops/the-five-workplace/issues/41) · [WP-37 #51](https://github.com/bassam1998new-ops/the-five-workplace/issues/51) · [WP-46 #60](https://github.com/bassam1998new-ops/the-five-workplace/issues/60) · [WP-90 #90](https://github.com/bassam1998new-ops/the-five-workplace/issues/90) · [QA-1 #114](https://github.com/bassam1998new-ops/the-five-workplace/issues/114) · [QA-2 #115](https://github.com/bassam1998new-ops/the-five-workplace/issues/115) · [QA-3 #116](https://github.com/bassam1998new-ops/the-five-workplace/issues/116)
- **Running the product:** [WP-184 #317](https://github.com/bassam1998new-ops/the-five-workplace/issues/317) · [WP-185 #318](https://github.com/bassam1998new-ops/the-five-workplace/issues/318) · [WP-189 #322](https://github.com/bassam1998new-ops/the-five-workplace/issues/322)
- **Office engine:** [OFF-1 #29](https://github.com/bassam1998new-ops/the-five-workplace/issues/29) · [OFF-14 #42](https://github.com/bassam1998new-ops/the-five-workplace/issues/42) · [OFF-15 #43](https://github.com/bassam1998new-ops/the-five-workplace/issues/43)
- **AI behind the screens:** [#120](https://github.com/bassam1998new-ops/the-five-workplace/issues/120)
- **Removing the old Workplace:** [WP-92 #92](https://github.com/bassam1998new-ops/the-five-workplace/issues/92) · [WP-93 #93](https://github.com/bassam1998new-ops/the-five-workplace/issues/93)

## In the prototype only

- `work-reset-data`: Puts the sample data back. Never in the product.
- `home-hr-reset`: Puts the sample HR events back. Never in the product.
