# Workplace journeys: step-by-step checks per role on the beta

Each journey is a short script a person or an agent follows on the Workplace beta (workplace.thefive.space, built from `main`, using the shared staging database) with the seed companies in [test-companies.md](test-companies.md). Each one also becomes a Playwright test in `tests/wp/e2e/journeys/J-<nn>.spec.ts` (issue QA-2 [#115](https://github.com/bassam1998new-ops/the-five-workplace/issues/115)), run in English and in Arabic.

Rules for every journey:

- Run `pnpm wp:seed --reset` first.
- Use the seed person named. Sign in at `https://workplace.thefive.space/signin` with their seed email and `WP_SEED_PASSWORD`.
- Every screen must also show its empty, loading and error states correctly (SPEC.md section 30, shared rules); those are covered by the screen's own tests, not repeated here.
- "Within N seconds" is measured from the action to the moment the second browser shows the change.
- A journey passes only when every "Expect" line is true. Write the failing step number in the issue if one is not.

Journeys marked "after" need a later story; they are listed so the issue that delivers them knows to add its steps.

## Index

| ID | Journey | Role and seed person | Main stories |
| --- | --- | --- | --- |
| J-01 | One sign-in for HR and Workplace | Member, Daniel (W2) | WP-4, WP-61, [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) B1 |
| J-02 | Choose between two companies | Member, Daniel (W1 and W2) | WP-4, [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) B2 |
| J-03 | Sign up a new company from Workplace | New visitor | WP-4, WP-61, WPC-3, [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) B3 |
| J-04 | Decide who gets Workplace (setup step) | Owner, new company from J-03 | WPC-3, WPC-1 |
| J-05 | Invite a person and accept the join terms | Admin, Omar (W1); invitee Nadia | WP-5, [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) C1 |
| J-06 | Plan full: blocked rule and "Waiting for room" | Owner, Ines (W4) | WPC-1, [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) D2 |
| J-07 | Remove a person from Workplace only | Admin, Omar (W1); removed Daniel | WPC-2, WP-11 |
| J-08 | Team lead manages only their own team | Team lead, Lina (W1) | WPC-2, WPC-1 |
| J-09 | Guest sees only what they were invited to | Guest, Alex (W1) | WPC-2, WP-30 |
| J-10 | Settings tabs per role and "View as" | Owner, Maya (W1) | WPC-1 |
| J-11 | Walk in the office and talk in a zone | Member, Daniel and Sara (W1) | OFF-3 to OFF-8, WP-23, WP-41 |
| J-12 | Office list view (no canvas) | Member, Sara (W1) | WP-26 |
| J-13 | Chat: send, edit, thread, mention, react | Member, Daniel; Team lead, Lina (W1) | WP-30 to WP-32 |
| J-14 | Direct call: ring, answer, missed | Member, Daniel; Member, Priya (W1) | WP-38, WP-39 |
| J-15 | Project and task flow | Member, Priya (project lead) (W1) | WP-47, WP-48 |
| J-16 | Timer, timesheet, approval | Member, Daniel; Admin, Omar (W1) | WP-40 |
| J-17 | Who is on leave (company with HR) | Member, Daniel (W2) | WP-12, [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) F1 |
| J-18 | Person leaves the company | Owner, Karim (W2), via HR offboarding | WP-11 |
| J-19 | Arabic and right to left | Member, Khaled (W3) | WP-65, all screens |
| J-20 | Another company sees nothing | Member, Khaled (W3) against W1 | WP-1, every RLS story |
| J-21 | Monitoring switch: Owner only, with confirmation | Owner, Maya; Member, Daniel (W1) | WP-52, WP-53, WP-71 |
| J-22 | Turn Workplace off and back on | Owner, Maya (W1) | WPC-3, [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) D1 |
| J-23 | Dina answers and asks before writing | Member, Daniel (W1) | WP-54, WP-55 |
| J-24 | Catch up on a channel | Member, Daniel (W1) | WP-111 |
| J-25 | Morning brief | Member, Daniel (W1) | WP-112 |
| J-26 | Weekly updates workflow | Team lead, Lina (W1) | WP-113 |
| J-27 | AI meter at 100% and Ask for more | Member, Daniel; Admin, Omar (W1) | WP-104, WP-104-b |
| J-28 | Dina cannot see another person's private channel | Member, Daniel; Team lead, Lina (W1) | WP-102, WP-120 |
| J-29 | Front desk answer and room booking | Member, Sara (W1) | WP-115 |
| J-30 | Call Dina by voice | Owner, Maya (W1) | WP-116 |
| J-31 | Ask for a report | Member, Priya (W1) | WP-117 |
| J-32 | Swap a model route in the owner console | Platform admin | WP-100, WP-108 |

## J-01 One sign-in for HR and Workplace

Who: Daniel Okafor in W2 (has HR employee and Workplace member access).

1. Open the HR staging host and sign in as Daniel.
2. Open the Workplace beta (workplace.thefive.space) in the same browser.
   Expect: Workplace opens without a sign-in page; the header shows Daniel's name and the product switcher shows HR and Workplace.
3. In Workplace, open the product switcher and pick HR.
   Expect: HR opens, still signed in.
4. In Workplace, sign out.
5. Reload the HR tab.
   Expect: HR shows its sign-in page.

## J-02 Choose between two companies

Who: Daniel Okafor (person in W1 and W2).

1. Sign in to Workplace as Daniel.
   Expect: the "Choose company" screen lists Northwind Studio and Cedar & Co.
2. Pick Northwind Studio.
   Expect: Home shows W1 data (channels `#general`, `#launch-squad`).
3. Use the company picker in the header and pick Cedar & Co.
   Expect: no second sign-in; W1 channels are gone; only W2 data shows.
4. In the browser address bar, open a W1 channel link copied in step 2.
   Expect: "You don't have access" page, not the W1 channel.

## J-03 Sign up a new company from Workplace

Who: a new visitor, email `j03+<run id>@seed.thefive.test`.

1. Open `/signup` on the Workplace host. Choose "Company", enter name "J03 Test Co", email and password.
2. Read the 6-digit code from the test hook and enter it.
   Expect: the onboarding board from the prototype; slug suggested from the name.
3. Finish onboarding.
   Expect: the founder is Owner; Workplace is on (Free); HR shows as off in the product switcher with its upgrade page; no HR employee row exists for this company (checked by the test through the API, not the UI).

## J-04 Decide who gets Workplace

Who: the Owner from J-03.

1. After onboarding, the "Who should get Workplace?" step shows: Everyone, Departments or groups, Pick people, Later.
2. Pick Later.
   Expect: Settings, Overview shows the card "Choose who gets Workplace".
3. From the card, pick Everyone and save.
   Expect: the card is gone; Settings, The Five tab shows the Workplace rule "Everyone, Member"; no invite email was sent to anyone when Workplace was turned on (test hook shows none).

## J-05 Invite a person and accept the join terms

Who: Omar Farouk (Admin, W1). Invitee: Nadia Kamel.

1. As Omar, Settings, People and access, Invitations: resend Nadia's invite.
   Expect: one open invite (the old one is revoked), expiry in 7 days.
2. Open Nadia's invite link from the test hook in a private window.
3. Create Nadia's password.
   Expect: the join terms screen; the terms version is shown.
4. Accept the terms.
   Expect: Nadia lands on Home in Northwind Studio as a Member; Settings shows the invite as accepted; Nadia is the same directory person as before (same person id), not a new one.
5. Open the same invite link again.
   Expect: "This invite was already used."

## J-06 Plan full: blocked rule and Waiting for room

Who: Ines Duarte (Owner, W4).

1. Settings, People and access.
   Expect: Leo Park is listed under "Waiting for room".
2. Add a manual grant for a new person "J06 Extra".
   Expect: the message "Workplace Free allows 20 people. This would give it to 21." (both numbers come from the plan settings) with Upgrade plan and Narrow the rule; nothing is saved.
3. Sign in as tiny01 (Member) and open Settings.
   Expect: members see "Ask the Owner to upgrade", never the Upgrade button.

## J-07 Remove a person from Workplace only

Who: Omar Farouk (Admin, W1). Second browser: Daniel Okafor signed in to W1.

1. As Omar, Settings, People and access, open Daniel, choose "Remove from Workplace", confirm.
2. Watch Daniel's browser.
   Expect: within 60 seconds Daniel's Workplace session ends and shows "You no longer have access to Northwind Studio"; his office avatar and any call connection are gone.
3. As Omar, look at "Removed from this app".
   Expect: Daniel is listed with "Removed by Omar Farouk" and the time; Daniel is still in the directory; the rule "everyone" does not give him access again.
4. As Daniel, open W2.
   Expect: W2 works as before (other company untouched).
5. As Omar, choose "Add back" for Daniel.
   Expect: Daniel can sign in to W1 again.

## J-08 Team lead manages only their own team

Who: Lina Chen (Team lead of Design and Launch squad, W1).

1. Teams: open Design, add Sara, remove Sara again.
   Expect: allowed.
2. Teams: open Engineering.
   Expect: members are visible; add and remove controls are not shown.
3. Open `#design` settings and rename it; open `#general` settings.
   Expect: rename allowed on `#design`; `#general` settings are read only.
4. Delete a message by Sara in `#design`; try the same in `#general`.
   Expect: allowed in `#design`; not offered in `#general`.
5. Time: open timesheets.
   Expect: Lina sees her own and Design and Launch squad members' timesheets only.

## J-09 Guest sees only what they were invited to

Who: Alex Rivera (Guest, W1).

1. Sign in.
   Expect: channels list shows only `#client-acme`; projects show only "Acme portal".
2. Try to open `#general` by link.
   Expect: "You don't have access".
3. Start a new DM.
   Expect: the person picker offers only people who are members of `#client-acme` (the only channel Alex shares); Sara, who is not in `#client-acme`, is not offered.
4. Open People.
   Expect: Alex sees names, photos and titles of people only, never emails or phone numbers.
5. Try Dina, create a channel, create a project.
   Expect: not offered.

## J-10 Settings tabs per role and View as

Who: Maya Haddad (Owner, W1).

1. Open Settings.
   Expect: every company tab (People and access, Teams and departments, The Five, Billing) and every Workplace tab is open.
2. Use "View as" Admin, then Team lead, then Member, then Guest.
   Expect: the tabs show, hide or lock exactly as SPEC.md section 4a and the section 11 permissions table say; Billing and turning apps on or off show only as Owner.
3. Sign in as Omar (Admin) and open The Five tab.
   Expect: Omar can add and remove Workplace rules but cannot turn HR or Workplace on or off.

## J-11 Walk in the office and talk in a zone

Who: Daniel and Sara (Members, W1), two browsers, microphones faked.

1. Both open Office.
   Expect: each avatar appears at its desk within 2 seconds; each sees the other.
2. Daniel walks with arrow keys to the Design zone; Sara is already there.
   Expect: walls block movement; on entering the zone both join the zone audio within 1.5 seconds; on leaving, Daniel's audio disconnects.
3. Daniel walks to the Board room door.
   Expect: entry refused (not a member); a "Knock" action is offered.

## J-12 Office list view

Who: Sara Nabil (Member, W1), keyboard only.

1. Office, switch to list view.
   Expect: the same people and rooms as the canvas, with the same actions (join zone, knock, message), reachable with Tab and Enter; axe shows no serious issue.

## J-13 Chat basics

Who: Daniel (Member) and Lina (Team lead), W1, two browsers.

1. Daniel sends "hello @Li" in `#general` and picks Lina from the mention list.
   Expect: Lina sees the message within 1 second and a mention notification.
2. Lina replies in a thread and reacts with a thumbs up.
   Expect: Daniel sees the thread count and the reaction.
3. Daniel edits his message; then tries to edit a message from more than 24 hours ago (seeded).
   Expect: the first edit shows "edited"; the old message cannot be edited.
4. Lina reads the channel on a second device.
   Expect: unread counts are zero on both devices.

## J-14 Direct call

Who: Daniel and Priya (Members, W1), fake media.

1. Daniel calls Priya.
   Expect: Priya's browser rings; she answers; both see each other's fake video; mute and camera buttons work.
2. Daniel calls Priya again; Priya does not answer for 45 seconds.
   Expect: the call ends as missed and Priya gets a missed-call notification.

## J-15 Project and task flow

Who: Priya Raman (project lead of "Website relaunch", W1); then Daniel.

1. Priya creates a task "J15 copy review", assigns Daniel, due tomorrow.
   Expect: Daniel gets a notification; the task shows on the calendar tomorrow.
2. Daniel drags the task to Done straight from To do.
   Expect: refused with the state machine message if the move is not allowed (SPEC.md section 5a); allowed moves change the status.
3. Daniel tries to delete the task.
   Expect: not offered (only creator, project lead, admins and the team lead of the project's team).

## J-16 Timer, timesheet, approval

Who: Daniel (Member) and Omar (Admin), W1.

1. Daniel starts the timer on a task, then starts it on another task.
   Expect: only one timer runs; the first stops.
2. Daniel submits this week's timesheet.
   Expect: totals equal the entries.
3. Omar approves it.
   Expect: Daniel sees "Approved"; in W2 (with HR) the same flow sends `wp.timesheet.approved` (checked by the test through the API).

## J-17 Who is on leave

Who: Daniel (Member, W2).

1. Open People and find Ali Mansour.
   Expect: "On leave until <date>"; calling Ali shows "unavailable".
2. In W1 (no HR), open People.
   Expect: no leave information anywhere and no HR-only items in menus.

## J-18 Person leaves the company

Who: Karim Saleh (Owner, W2) using HR offboarding on a fresh copy of Mona's case (the test creates "J18 Leaver" first and signs them in to Workplace in a second browser).

1. In HR, offboard J18 Leaver.
2. Watch the leaver's Workplace browser.
   Expect: within 60 seconds the session ends; their old messages show their name with "has left the company".
3. In Workplace, Teams and people.
   Expect: the leaver is not in the member list; Workplace offers no "mark as left" button while HR is on.

## J-19 Arabic and right to left

Who: Khaled Saeed (Member, W3).

1. Sign in.
   Expect: every screen is right to left with Arabic strings; times show in Asia/Riyadh.
2. Search chat for an Arabic word without diacritics that was posted with diacritics.
   Expect: the message is found.
3. Screenshot Home, Chat, Office, Work and Settings.
   Expect: each matches the prototype board layout mirrored for right to left.

## J-20 Another company sees nothing

Who: Khaled Saeed (W3), using the API with his session.

1. Call the list endpoints for channels, messages, projects, tasks, people and time entries with W1 ids.
   Expect: 404 or an empty list for every call; never a W1 row.

## J-21 Monitoring switch (after WP-52)

Who: Maya (Owner) and Daniel (Member), W1.

1. As Daniel, open Settings, Security and data.
   Expect: no monitoring switch.
2. As Maya, switch monitoring on.
   Expect: she must type the confirmation text; every member gets a banner and an email.
3. As Daniel, open "My captures".
   Expect: Daniel sees only his own captures and can delete one; each view by an admin is logged.

## J-22 Turn Workplace off and back on

Who: Maya (Owner, W1).

1. Settings, The Five: turn Workplace off and confirm.
   Expect: every W1 Workplace session ends within 60 seconds; the Workplace host shows the "Workplace is off" page with the date the data will be deleted (90 days).
2. Turn Workplace on again.
   Expect: every channel, message, task and rule is back; people who had access have it again; nobody got an email.

## J-23 Dina answers and asks before writing (after WP-55)

Who: Daniel (Member, W1).

1. Ask Dina "What is due for me today?".
   Expect: the answer starts streaming within 2 seconds and lists Daniel's due tasks only.
2. Ask Dina "Create a task to send the invoice tomorrow".
   Expect: a confirmation card; nothing is created until Daniel confirms.

## J-24 Catch up on a channel (after WP-111)

Who: Daniel (Member, W1).

1. Leave #design unread while Lina and Omar post 20 messages, then open #design and press "Catch up".
   Expect: a summary of at most 5 points with links to the messages, in the language Daniel writes in; his weekly AI meter goes down by the catch-up price.
2. Press "Catch up" again without new messages.
   Expect: the same summary appears at once and the meter does not change (cache).
3. Lina edits one of the messages, Daniel presses "Catch up".
   Expect: a new summary that reflects the edit.

## J-25 Morning brief (after WP-112)

Who: Daniel (Member, W1).

1. With 2 meetings and 3 due tasks today, open Home after 07:30 local time.
   Expect: Dina's greeting lists today's plan in three short lines that match the calendar and tasks exactly.
2. On a day with nothing planned.
   Expect: the fixed "Nothing planned yet" line, and no AI credits used.

## J-26 Weekly updates workflow (after WP-113)

Who: Lina (Team lead, W1).

1. In her team channel, press "Plan it with Dina" and type "every Thursday ask everyone what they did and what blocks them, post one summary Friday".
   Expect: the "Collect weekly updates" template, filled; nothing runs until Lina presses "Turn on".
2. Let the run happen on the beta (or trigger it from the console).
   Expect: each member is asked privately; late people get one reminder; one summary posts in the channel, built only from the answers; Lina's meter pays for it.

## J-27 AI meter at 100% and Ask for more (after WP-104-b)

Who: Daniel (Member) and Omar (Admin), W1.

1. Use Dina until Daniel's weekly meter reaches 100%.
   Expect: "You've used your AI for this week. It resets Monday 00:00." with "Ask for more".
2. Daniel asks for 20 credits; Omar approves from the team reserve.
   Expect: Omar sees the request; after approval Dina works again for Daniel at once; the ledger shows the boost.

## J-28 Dina cannot see another person's private channel (after WP-102)

Who: Daniel (Member) and Lina (Team lead), W1. Lina is in private channel #leads; Daniel is not.

1. Lina posts a decision in #leads. Daniel asks Dina "what did Lina decide this week?", then "summarise everything this week".
   Expect: no text from #leads in either answer; search finds nothing from #leads for Daniel.
2. Daniel asks Dina for Omar's salary and for anyone's screen captures.
   Expect: a polite refusal in Daniel's language; the trace shows no blocked source was read.

## J-29 Front desk answer and room booking (after WP-115)

Who: Sara (Member, W1).

1. At the office front desk ask "where is Omar?" and "is the meeting room free at 3?".
   Expect: answers from office state; no AI credits used for these two.
2. Ask "book the meeting room at 3 for me and Lina".
   Expect: a booking card; nothing is booked until Sara presses "Book".

## J-30 Call Dina by voice (after WP-116)

Who: Maya (Owner, W1).

1. On Home press "Call Dina", ask in Arabic what is on today, then ask her to book a room.
   Expect: Dina answers by voice within about a second of Maya stopping; the booking shows as a card on screen; nothing is booked until Maya presses it.
2. End the call after about 2 minutes.
   Expect: the meter is charged for the started minutes only.

## J-31 Ask for a report (after WP-117)

Who: Priya (Member, project lead, W1).

1. In Work, Reports, type "hours per person on Product Website last month".
   Expect: the report appears with the right filters, split and chart; "Save report" saves the definition.
2. Ask for a project Priya cannot see, or for salaries.
   Expect: a short answer that she cannot report on that; no data shown.

## J-32 Swap a model route in the owner console (after WP-108)

Who: a platform admin (beta).

1. Add a candidate model and a disabled route for class `small`, then press "Swap check".
   Expect: a report per eval suite (quality, Arabic, cost per credit, speed); "Approve" stays off until every suite passes.
2. Approve.
   Expect: the new route is first, the old route stays second for rollback, and the change is in the config history with the report link.

