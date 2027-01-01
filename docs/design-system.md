# The design system

One look for The Five Workplace: colours, letters, shapes, movement and parts, and where each app keeps them. Read it before you build a screen.

**Which one wins when two differ:** the frozen screen, then the design page of that product, then this page. The code follows all three. A colour, size or part that none of them has: never choose one yourself, ask with the label `design-request`.

## Where it is

| | Computer, desktop app | Android | iPhone |
|---|---|---|---|
| Design page: colours, letters, shapes, movement, parts | [Design language](../prototype/screens/language.md#language-main) ([file](../prototype/project/Language.dc.html)) | "Colours and parts": [run the prototype](../prototype/README.md#run-it-offline) and open `android/index.html#parts` | The same: `ios/index.html#parts` |
| Frozen screens | [SCREENS.md](../prototype/SCREENS.md) | [android/SCREENS.md](../prototype/android/SCREENS.md) | [ios/SCREENS.md](../prototype/ios/SCREENS.md) |
| Values in code, the only place where one is typed | [`lib/wp/design/tokens.json`](../lib/wp/design/tokens.json), then `pnpm wp:tokens` | [`core/design`](https://github.com/bassam1998new-ops/five-workplace-android/tree/main/core/design): `Colours.kt`, `TextStyles.kt`, `Sizes.kt`, `CalmMotion.kt` | [`WPDesign/Tokens`](https://github.com/bassam1998new-ops/five-workplace-ios/tree/main/Packages/WPDesign/Sources/WPDesign/Tokens) |
| Ready parts | [`components/wp/ui`](../components/wp/ui) | The `Workplace…` files in `core/design` | [`WPDesign/Parts`](https://github.com/bassam1998new-ops/five-workplace-ios/tree/main/Packages/WPDesign/Sources/WPDesign/Parts) |
| See every part | `pnpm wp:storybook` | `PartsActivity` in the debug app | `WPPartsGallery` in the debug app |

The marketing site has its own look: [marketing/SCREENS.md](../prototype/marketing/SCREENS.md).

**Before you make a part,** look in the ready parts. It exists: use it. It is missing a state: add the state there. It is missing: add it there, with a sample of each state in Day, Night, English and Arabic. Never build a second one inside a page.

## Rules on every screen

1. **Colour means something.** What a person can open or join is a soft colour card. The rest stays paper and white, or dark at night.
2. **One main action in one area.** It is the strongest button. Never two side by side.
3. **Red means now:** live, leave, a problem, an alert. Never decoration.
4. **Words on a soft colour are ink,** never grey or white. Night on the phones has its own dark cards with light words.
5. **A room keeps its colour** in the list, the card, the chat and the booking.
6. **Who is here:** a dot and a word, never the colour alone.
7. **People have a picture or the person icon** on a soft circle. Never letters.
8. **Companies and apps have their real logo.**
9. **Choosing one of a few is a sliding pill.** Buttons in one row are equally wide.
10. **Nothing jumps.** Cards rise, pills slide, panels glide. A person who turned motion down gets less of it.
11. **Short words** that say what happens next: "Join quietly", not "Proceed". No line that explains a clear screen.
12. **Any number fits:** nothing, a few, and 40. No fixed number of places.
13. **Glow, gradient, outline and shine** only where a frozen screen draws them.

## Letters

| | English | Arabic |
|---|---|---|
| Computer | Inter Tight for titles, Poppins for the rest | Alexandria |
| Android | Google Sans Flex (`gsf.woff2` in [android/assets](../prototype/android/assets)) | Alexandria |
| iPhone | The phone's own font. The prototype shows Inter because a browser does not have it | Alexandria |

Arabic turns the layout around. The office map, pictures of people, the clock, Play and numbers stay as they are ([ARABIC.md](../prototype/ARABIC.md)). Arabic letters get no letter spacing: it breaks their joins.

## Colours

**The same in every app, by day:** butter `#F6D06A`, lime `#D5E39C`, sky `#C3D9F1`, lilac `#D3CDF6`, peach `#F5CBB6`, cloud `#E6E5DF`, mint `#CBE9D3` ([how they are shared](phone-apps.md#one-set-of-brand-colours)).

**Computer.** The Design language page has the colours of the main pages. Pop-ups, the guide and the newer pages (all that is inside `#xs` in the prototype) use this set:

| Job | Name there | Day | Night | In a call |
|---|---|---|---|---|
| Surface | `--s` | `#FFFFFF` | `#222224` | `#24223A` |
| Quiet surface, field | `--s2` | `#F4F3EF` | `#2D2D30` | `#302E49` |
| Stronger surface, quiet button | `--s3` | `#E9E7E0` | `#3A3A3E` | `#45426A` |
| Words | `--tx` | `#2B2B28` | `#EDEDE8` | `#EDEDE8` |
| Quiet words | `--q` | `#66655E` | `#A9A9A1` | `#B8B6CC` |
| Line | `--ln` | `#E4E2DA` | `#38383B` | `#3B395A` |
| Red, and its soft surface | `--red`, `--redb` | `#D6453A`, `#FBE2DE` | `#FF8577`, `#4A2824` | |
| Delete button (`bg-danger`) | `--red` | `#D44338`, so its white words reach 4.5 to 1 | `#FF8577` | |
| Green, and its soft surface | `--ok`, `--okb` | `#2F8F4E`, `#DDF2E2` | `#7FD39B`, `#213A2A` | |
| Main button, and its words | `--cta`, `--ctf` | `#111111`, `#FFFFFF` | `#F7CB57`, `#111111` | |

In the web code these are the same colour names, such as `bg-surface`. They take the values of this table inside an element with the class `wp-popup`, or `wp-call` for a call. `Dialog` and `Sheet` have it already.

A call sits on `#141322`, by day too. An empty cell: the colour of the look that is on.

**Phones.** Where the two differ, both are named.

| Job | Name there | Day | Night |
|---|---|---|---|
| Page | `--bg` | Android `#FBFAF7`, iPhone `#F4F2ED` | Android `#121211`, iPhone `#0E0E0F` |
| Card | `--c0` | `#FFFFFF` | Android `#1B1B19`, iPhone `#1D1D1F` |
| Stronger surface | `--c3` | Android `#E9E7E0`, iPhone `#E7E5DE` | Android `#2C2C29`, iPhone `#2A2A2D` |
| Quiet button, Android | `--c3` | `#E9E7E0` | `#2C2C29` |
| Quiet button, iPhone | `--fillb` | `#787880` at 12% | `#787880` at 32% |
| Quiet button on a soft colour | `.btn.white` | `#FFFFFF` at 53% | `#000000` at 27% |
| Words | `--ink` | `#1A1A17` | `#F1F0EA` |
| Quiet words | `--q` | Android `#5F5E57`, iPhone `#6B6A63` | Android `#B1AFA5`, iPhone `#A3A19B` |
| Main button, and its words | `--cta`, `--ctf` | `#121211`, `#FFFFFF` | `#F4F3EE`, `#121211` |
| Red: surface, then words | `--red`, `--redt` | `#D03F34`, `#C4352B` | `#F0766B`, `#FF8A80` |
| Green: surface, then words | `--grn`, `--grnt` | `#2FA365`, `#1F7A49` | `#5CCB8E`, `#5CCB8E` |
| Soft lilac, butter, mint | `--lilac`, `--butter`, `--mint` | The shared colours | `#4B4577`, `#6A5216`, `#2B5238` |
| Soft peach, sky | `--peach`, `--sky` | The shared colours | `#6B3E2A`, `#2B4B6B` |
| Soft lime, cloud | `--lime`, `--cloud` | The shared colours | `#4C561F`, `#3B3A35` |
| Words on a soft colour | `--on` | `#1A1A17` | `#F6F4EC` |

Every other value, such as sizes, corners and times, is on the design page of that product. Android sizes are also in its [build notes](../prototype/android/BUILD-NOTES.md#25-dec-round-10-the-whole-app-is-smaller-on-one-set-of-sizes).

## When something changes

Only the design agent changes the design ([the lock](../AGENTS.md#hard-rule-the-design-is-locked)). A new colour, letter or part changes the frozen screen, this page and the builders' tasks in one go. Then the builder changes the value in code, once per app.
