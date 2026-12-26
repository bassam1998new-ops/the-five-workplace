---
name: compare-screen
description: Compare a built screen with its frozen design, state by state, before the pull request. Use for every story that changes a screen on web, desktop, Android or marketing.
---

# Compare a screen with its design

1. **List the states.** The issue's "Frozen design" part names them; [ISSUE-SCREENS.md](../../../docs/ISSUE-SCREENS.md) has the full list. Count them and write the number down.
2. **Pull `main` first**, so you compare with the current design.
3. **For each state, in Day and in Night:** open the design picture and your screen at the same window size, with the same data on both.
4. **Look at each of these:** place and size of every part, words, colours, spacing, icons, which button is the main one, numbers, movement, and what happens on hover, on focus and with the keyboard.
5. **Open every pop-up, menu and window** of the screen and do the same.
6. **Press every control.** It does with real data what the prototype does.
7. **Write the result as a table on the issue:** state, day, night, same or what differs. Fix each difference and look again.
8. **Finished** means: as many rows as states, and every row says "same".

Sample people, sample numbers, the Test hub and the States list stay out of the product.

Rules behind this: [AGENTS.md, "build the prototype as it is"](../../../AGENTS.md#hard-rule-build-the-prototype-as-it-is).
