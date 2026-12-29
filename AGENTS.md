This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Architecture

Dependencies point inward: UI → hooks/providers → `lib`. Inner layers never import outer ones.

| Layer | Folder | Responsibility |
| --- | --- | --- |
| Domain and data | `src/lib/` | Business rules as pure functions, and SQLite access. No React and no UI. |
| State | `src/providers/` | Holds app state and persists it through `lib`. Components never touch the database directly. |
| Shared logic | `src/hooks/` | Use cases shared by more than one component, including pending state and error feedback. |
| Interface | `src/components/`, `src/app/` | Rendering and user interaction only. Business rules live in `lib`. |
| Presentation | `src/styles/`, `src/theme/` | Styles per screen and shared tokens. No hardcoded colors or fonts in components. |

## Clean Code

- One responsibility per function, component and file. Extract a component when a screen grows a self-contained block.
- Reuse before writing: check `lib`, `hooks` and `components/ui` for existing behavior.
- Names in code are in English and say what the thing does. User-facing text is in Portuguese (pt-BR).
- Comments are in Portuguese and explain why, not what.
- No `any`. Handle async errors and show the user a message when an action fails.
- Keep changes scoped to the request. No speculative abstractions or new dependencies without need.
- New business rules and user flows come with tests in the nearest `__tests__/` folder.
- Buttons and inputs have `accessibilityRole` and, when the visible text is not enough, `accessibilityLabel`.
- Update `README.md` when user-visible behavior changes.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
