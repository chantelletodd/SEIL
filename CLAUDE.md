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
Expo SDK 58, Expo Router (static web output), TypeScript, react-native-web, react-native-svg, Jest with React Native Testing Library. `expo-sqlite` arrives in week 2 and needs extra setup on web. Needs Node 22.13 or newer.

Add packages with `npx expo install <name>` so versions match the SDK. Expo changes between versions, so check the SDK 58 docs before using an API.

## Commands
- `npm start`: run in the browser
- `npm run phone`: run so a phone on the same Wi-Fi can open it
- `npm run typecheck`, `npm test`, `npx expo-doctor`: run all three before calling work done
- `npm run build:web`: build into `dist/`

Also check visual changes in a browser at 390×844 against the mockup. Passing tests do not show missing styles.

## Code
- `src/app/`: routes. `(tabs)` holds the bottom bar: One thing, Altar (raised, centre, opens first), Progress.
- `src/app/+html.tsx`: the web page around the app. It must keep rendering `headNodes` and `bodyNodes`, or the build loses its styles and scripts.
- `src/components/`: shared pieces. Wrap screens in `Screen`, and use `Heading` and `Body` for text.
- `src/theme.ts`: every colour, size and font. No raw hex values in screens.
- Choose a font family from `fonts` instead of setting `fontWeight`.
- Tests live in `src/__tests__/`, never in `src/app/`, where files become routes.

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
