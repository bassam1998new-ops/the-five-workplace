---
name: change-frozen-design
description: Update a frozen prototype after the owner changed the design. Only for the design session, and only with the owner's own words.
---

# Change a frozen design

Only the owner changes a design. Without the owner's words for this change, stop here.

1. **Update the online page first**, and let the owner look at it.
2. **Copy the same files** into `prototype/` and give the design its next version number in its README and in `prototype/FROZEN.json`.
3. **Write the new fingerprints:** `node prototype/check-frozen.mjs --update`.
4. **Take the pictures on GitHub:** `gh workflow run prototype-pictures.yml --ref <branch> -f kinds='["<kind>"]'`. Look at each changed picture.
5. **Rebuild the screen lists:** `node prototype/tools/build-docs.mjs`.
6. **Pull request body:** the line `Owner approved: <date and the owner's own words>`.
7. **Tell the builders.** On each issue that builds a changed screen, list the screen, the state and what is different. A story that was closed as matching is opened again.
8. **Brand colours:** a soft brand colour also changes in both phone theme files ([phone-apps.md](../../../docs/phone-apps.md#one-set-of-brand-colours)).

Rules behind this: [AGENTS.md, "build the prototype as it is"](../../../AGENTS.md#hard-rule-build-the-prototype-as-it-is).
