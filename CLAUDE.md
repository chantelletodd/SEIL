# Séil

A calm wellbeing app: choose up to three crystals, do one small thing, feel fine coming back.

- Full plan, data model and weekly tasks: `docs/plan.md`. It is the source of truth. If this file disagrees with it, follow the plan and fix this file.
- Screens: `docs/mockups/`. Some mockups show later features, such as Mindfulness and Library. Build only what the plan puts in the current week.

## Release
- Ships as an installable web app (PWA) first. Native apps may follow from the same code.
- **No native-only libraries.** Anything added must work in a phone browser, including Safari on iPhone.
- The manifest, app icon and offline support are week 9 work. Hosting is EAS Hosting.
- All data stays on the device. No accounts, sync or payments in this version.

## Stack
Expo SDK 58, Expo Router (static web output), TypeScript, react-native-web, react-native-svg, Jest with React Native Testing Library. Data is saved with `expo-sqlite`. Needs Node 22.13 or newer.

Add packages with `npx expo install <name>` so versions match the SDK. Expo changes between versions, so check the SDK 58 docs before using an API.

## Commands
- `npm start`: run in the browser
- `npm run phone`: run so a phone on the same Wi-Fi can open it
- `npm run typecheck`, `npm test`, `npx expo-doctor`: run all three before calling work done
- `npm run build:web`: build into `dist/`
- Publish to https://seil.expo.app: `npm run build:web`, then `npx eas-cli@latest deploy --prod`. Only when asked. Then compare the live page for a changed screen with its file in `dist/`, such as `/locked` with `dist/locked.html`. Twice, a new version only appeared after publishing again, so repeat the deploy if the old one is still there after two minutes.

Also check visual changes in a browser at 390×844 against the mockup. Passing tests do not show missing styles.

## Code
- `src/app/`: routes. `(tabs)` holds the bottom bar: One thing, Altar (raised, centre, opens first), Progress.
- `src/app/+html.tsx`: the web page around the app. It must keep rendering `headNodes` and `bodyNodes`, or the build loses its styles and scripts.
- `src/components/`: shared pieces. Wrap screens in `Screen`, and use `Heading` and `Body` for text.
- `src/theme.ts`: every colour, size and font. No raw hex values in screens.
- Choose a font family from `fonts` instead of setting `fontWeight`.
- `src/content/crystals.ts`: the seven stones. Their ids are saved in people’s data, so never rename one.
- The tabs forget which one was open when another screen covers them. Return with `router.dismissTo('/one-thing')`, not `back()`.
- In tests that open the app, `findBy` waits in pretend time. For real background work, such as checking a passcode, use `waitForReal()`. Change the date mid-test with `jest.setSystemTime()`, not `setTime()`.
- Tests live in `src/__tests__/`, never in `src/app/`, where files become routes.

## Saved data
- All database code stays in `src/db/`. Screens call its functions and never write SQL.
- Use only async SQLite calls. The `*Sync` ones need headers that iPhone Safari does not support.
- To change the tables, add a new entry to `migrations`. Never edit a released one.
- Saving needs https or localhost, so it does not work at the `http://192...` address.
- Saving works on iPhone (tested 24 December 2026). The home screen app and Safari keep separate data, so people should add Séil to their home screen before they start using it.
- Only one tab can use the database. `DatabaseNotice` handles the second one.
- Journal entries go through `useJournal()`. Unsaved words wait in `DraftsProvider`, in memory only.
- Load locked entries only after the passcode is checked, and drop them when the screen closes or the app is put away. Never show their words anywhere else.
- A new kind of saved data must also go into the copy people can save, in `src/db/copy.ts`.
- Read and change the focus crystals through `useFocus()`, never straight from the database.
- Read and change habits through `useHabits()` and goals through `useGoals()` in the same way.
- Read crystal light and past activity through `useProgress()`. Never show the number behind the light.
- After saving or removing a habit, finished goal or journal entry, call `announceSavedChange()`, or the light goes stale.
- `deleteEverything()` empties every table, so new tables are covered. Anything saved outside the database is not.
- The two-week check-in is noted as soon as it shows, so ignoring it counts as keeping the same crystals.
- Each crystal holds one goal at a time. Run several changes together with `inTransaction()`.
- Someone's own habit points to the suggestion it replaces by its text, so rewording a suggestion in `crystals.ts` needs a migration.
- A day runs from 4am to 4am on the phone's clock. Use `src/state/day.ts`, never midnight.
- Wrap buttons that swap for another button, or that undo on a second tap, in `useTapGuard()`.

## Design
- Dark plum background, pearl for large cards, cream for main buttons and tap targets.
- Cormorant Garamond for headings, Nunito Sans for everything else.
- Tap targets are at least 44px. Give controls a role, a label and a selected state.
- Never turn off pinch zoom.

## Product rules
- No streaks, scores, countdowns or catch-up messages.
- One thing at a time. Nothing piles up.
- At most three focus crystals and three open goals.
- Every completed action gets a confirmation with undo.
- Journal words are private and stay on the device. The passcode hides entries but is not strong security, so never describe it as encryption.
