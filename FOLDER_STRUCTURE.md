# Folder structure

One folder per feature in `src/modules`; everything used by two or more
features lives in the shared folders next to it.

```
src/
├── modules/                    # Features. One person can own one folder
│   ├── home  courses  quiz  video-player  statistics
│   ├── auth  profile  purchases  news  chat  saved  app-update
│   └── <feature>/
│       ├── index.ts            # Public entry, the only file others import
│       ├── screens/<Name>/
│       │   ├── index.tsx       # The screen: wires data to components
│       │   └── components/     # Used only by this screen
│       ├── components/         # Shared by this feature's screens
│       ├── hooks/              # Data and state
│       ├── services/           # API calls only this feature makes
│       ├── context/  constants/  utils/
├── components/                 # Shared UI
│   ├── layout/                 # Screen: gradient header, sheet, footer
│   ├── ui/                     # Primitives: AppText, Button, Card, Art, Appear, Icon…
│   ├── feedback/               # Loading, empty, error, no connection
│   ├── splash/                 # Launch animation, continues the native splash
│   ├── alert/  dialog/  modals/  results/  pdf/  tab-bar/  system/
├── hooks/                      # Shared hooks: useQuiz, useStatistics, useScreenProtection…
├── services/                   # Shared API, by domain: api, auth, chat, media, quiz, statistics
├── navigation/                 # Navigators and route params
├── context/                    # Session, theme, bookmarks
├── theme/                      # Palette, tones, s(), illustrations, subject looks
├── providers/  types/  utils/
```

## Rules

1. **Module boundary.** Outside a module import only `@/src/modules/<feature>`.
   Inside a module use relative paths. Shared folders never import a module.
   ESLint fails on both.
2. **Where does a file go?** Used by one screen: that screen's folder. By one
   feature: the module. By two or more features: a shared folder.
3. **Screens** read hooks and lay out components. ESLint warns at 250 lines;
   move logic to a hook and parts to components.
4. **Lazy screens.** `index.ts` exports loaders (`quizScreens.QuizScreen`) for
   `getComponent`, so a screen's code runs when it is first opened.
5. **Every screen** is `<Screen>` from `@/src/components/layout`: the
   gradient header, the white sheet over it and an optional footer.
   Navigators keep `headerShown: false`.
6. **Colors** come from `usePalette()`, sizes from `s()` and
   `src/theme/tokens.ts`. Text is `AppText`, icons are `Icon`, pictures are
   `Art`. No raw hex colors in screens.
7. **Lists and cards** are `memo` components with stable callbacks. Animations
   run in Reanimated and touch only `transform` and `opacity`.

## Add a screen

1. Create `modules/<feature>/screens/<Name>/index.tsx` with a default export.
2. Add its loader to the module's `index.ts`.
3. Add its params to `navigation/rootTypes.ts` and the `Stack.Screen` to
   `navigation/MainStackNavigator.tsx`.

## Commands

| Command | What it does |
|---|---|
| `yarn check` | Types, lint and tests: run before every pull request |
| `yarn lint:fix` | Fix what ESLint can |
| `yarn format` | Prettier |

## Libraries

- Expo packages: `npx expo install <name>`, which picks the version for our SDK.
- React Navigation is pinned: newer releases are built for a newer
  `react-native-screens` than SDK 53 ships. Update both together with the SDK.
- `react-native-gesture-image-viewer` is pinned to 2.0.1 because of the patch
  in `patches/`.
