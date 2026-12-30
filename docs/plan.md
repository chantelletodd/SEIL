# Seil: first version build plan

## Scope
People can choose up to three crystals, do one small thing, and feel fine coming back.
It ships as an installable web app (PWA) that people open from a link. About 150 to 180 hours: 12 weeks at 15 hours a week, from 4 January 2027.

In: three skippable welcome cards and the stones guide; altar with up to three focus crystals; daily habits and up to three goals; your own habits and goals; journal prompts with private entries behind a passcode; progress by area; gentle check-in after two weeks.

Later: guided crystal ritual, breathing, meditation, affirmations, tarot, library, seasons, sleep tracker, focus timer, accounts, sync, payments, screen blocker.

Product rules:
- No streaks, scores, countdowns or catch-up messages.
- One thing at a time. Nothing piles up.
- At most three focus crystals and three open goals.
- Every completed action gets a confirmation with undo.
- Journal words are private and stay on the device.

## Tech stack
One Expo (React Native) app in TypeScript, released as a web app first, everything stored on the device. The same code can become an iPhone or Android app later.
Expo SDK 58, which needs Node 22.13 or newer. Expo Router with web output, expo-sqlite (needs extra setup on web), react-native-svg, react-dom, react-native-web, Jest with React Native Testing Library.
PWA manifest and offline support; hosted on EAS Hosting. Private entries use an in-app passcode screen (hides entries, not strong security). No native-only libraries for now.
Fonts: Cormorant Garamond for headings, Nunito Sans for text.

```bash
npx create-expo-app@latest seil
cd seil
npx expo install expo-sqlite react-native-svg react-dom react-native-web
npx expo start --web
```

## Screens and navigation
Bottom bar in this version: One thing, Altar (raised, centre), Progress. Mindfulness and Library join when built.

| Screen | What it does | Mockup |
| --- | --- | --- |
| Welcome (3 cards) | Explains the app, picks up to three crystals, every card skippable | Onboarding |
| Altar | Focus crystals together, the rest on a slim shelf | Main, First altar |
| Stones guide | Names all seven, lets you change focus | Stones |
| Crystal | One reflect prompt, quick-tap words, its habits | Crystal, Reflect |
| One thing | One habit or goal, with "Show me something else" | Intentions, Goals |
| Done | Confirmation with undo; optional feelings after a goal | DidIt, GoalDone |
| Add your own | Writes a habit or goal in place of a suggestion | AddHabit, AddGoal |
| Progress | Recent activity per area, no totals to chase | Progress, AreaProgress |
| Locked entries | Private journal words after the passcode | Private |
| You | Replays the guide, shows privacy, exports or deletes all data | Profile |

## Data model
Crystal content ships with the app as a fixed file.

| Table | Fields |
| --- | --- |
| settings | onboarded, focus_chosen_on, last_checkin_on |
| focus | pillar_id, position (at most 3 rows) |
| custom_item | id, pillar_id, type (habit or goal), text, replaces |
| goal | id, pillar_id, text, status (held, done, let go), created_at |
| completion | id, pillar_id, type, text, done_at, felt_during, felt_after |
| journal_entry | id, pillar_id, prompt, chip, text, locked, created_at |

| Stone, area | Colour | Prompt and words | Habits | Goal |
| --- | --- | --- | --- | --- |
| Bloodstone, Physical Health | #2F7A5A | How does your body feel today? Rested, Tense, Achy, Tired | Drink a glass of water; Move for 20 minutes; Stretch before bed | Walk three mornings this week |
| Amethyst, Mental Clarity | #9B72CF | What is taking up space in your mind? Work, People, Money, A worry | Write a short to-do list; Take a screen break; Read 10 pages | Keep one evening free of screens |
| Rose Quartz, Relationships | #E59BB0 | Who would you like to feel closer to? Family, A friend, Partner, Myself | Send a kind message; Listen without planning a reply; Thank someone | Arrange time with a friend |
| Citrine, Purpose & Work | #E5B23C | What work felt meaningful recently? Helping, Making, Learning, A win | Choose one priority; Focus for 25 minutes; Note one win | Finish the first draft of a project |
| Aventurine, Financial Wellbeing | #8FD6A8 | What did you spend on that felt worth it? Food, Home, Fun, A gift | Check your balance; Log today's spending; Pause before buying | Set aside a little this week |
| Carnelian, Joy & Creativity | #D96B3B | What made you smile lately? People, Nature, Play, Music | Make something small; Step outside; Play a favourite song | Try one new thing this month |
| Clear Quartz, Spirit | #CFE0EA | What are you grateful for today? People, Rest, Home, Nature | Sit in quiet; Name three gratitudes; Look at the sky | Keep a weekly reflection ritual |

## Design tokens
```ts
export const colors = {
  background: '#17131F',
  surface: '#221D2E',
  raised: '#2B2339',
  cream: '#E9DCC3',        // main buttons, selected tabs
  popup: '#F6EFE3',        // brief pop-ups
  pearlTop: '#EFE6E4',     // large card gradient
  pearlBottom: '#E4D8DC',
  pearlFrame: '#EBE1E1',
  pearlLine: 'rgba(150,118,88,0.45)', // fine inset line
  text: '#F3EDE4',
  textMuted: '#B9AFC4',
  textOnLight: '#2A2233',
  textOnLightMuted: '#5C5064',
  outline: '#8A7FA0',
};
export const radius = { card: 26, button: 26, panel: 20 };
export const minTapTarget = 44;
```

## Week-by-week tasks
Testers get the link before week 11; public launch at the end of March. No app store account needed. Ask testers to add the app to their home screen, which protects saved data from Safari's 7-day clear-out.

- [x] Week 1, from 4 Jan: project, theme file, fonts, bottom bar. Done when it runs on your phone.
- [x] Week 2, from 11 Jan: crystal component, content file, database. Publish a first link and check saving works on your iPhone.
- [x] Week 3, from 18 Jan: altar with shelf, stones guide, choosing focus. Done when focus survives a restart.
- [x] Week 4, from 25 Jan: welcome cards and crystal screen with reflect prompt.
- [x] Week 5, from 1 Feb: One thing for habits, confirmation and undo.
- [x] Week 6, from 8 Feb: goals, limit of three, feelings, your own habits and goals.
- [x] Week 7, from 15 Feb: journal saving, passcode for private entries, export.
- [x] Week 8, from 22 Feb: progress screens, two-week check-in, delete all data.
- [x] Week 9, from 1 Mar: add the manifest, icon and offline support.
- [ ] Before week 11: settle the name and web address, then find 3 to 5 testers or more and send them the link. Include someone who uses VoiceOver if possible: week 10 was checked with automatic scans and a keyboard, but never by ear.
- [x] Week 10, from 8 Mar: accessibility pass: screen reader, large text, contrast, tap sizes.
- [ ] Week 11, from 15 Mar: fix what testers report. Privacy page and portfolio case study.
- [ ] Week 12, from 22 Mar: screenshots, final checks, share the public link.