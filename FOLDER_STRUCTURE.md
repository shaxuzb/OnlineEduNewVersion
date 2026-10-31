# Folder structure

The app is moving to a feature-module layout, adapted from the ERP client
(`modules/<feature>` + shared `components`, `hooks`, `theme`). Screens are
migrated one at a time; until a screen moves, it stays where it is under
`src/screens`.

```
src/
├── modules/                 # One folder per feature
│   └── <feature>/
│       ├── screens/<Name>/  # index.tsx = the screen; only composes components
│       ├── components/      # UI used only inside this feature
│       ├── hooks/           # Data + derived state for the feature
│       ├── constants/       # Static config, layout numbers, mappings
│       └── index.ts         # Public entry: what navigation imports
├── components/              # Shared across features
│   ├── ui/                  # Primitives (PressableScale, ProgressRing, SkeletonBlock…)
│   └── tab-bar/             # App chrome, like the ERP navbar/sidebar
├── theme/                   # Brand palette (light + dark) and design tokens
├── hooks/                   # Shared hooks (useResponsiveLayout…)
├── navigation/              # Navigators and route param types
├── services/                # API clients
├── context/                 # App-wide providers state
├── types/                   # Shared types
└── screens/                 # Not migrated yet
```

## Rules

- A screen file only wires data to components. Anything over ~150 lines is
  split into components inside the module.
- Navigators import a feature through its `index.ts`, never a deep path.
- Colors come from `useTheme()` (surfaces, text) and `useBrandPalette()`
  (brand gradients, glass, tab bar) so every screen works in dark mode.
- Sizes come from `src/theme/tokens.ts` and `useResponsiveLayout()`; no
  hard-coded phone widths.
- List items and cards are `memo` components with stable callbacks
  (`useCallback`); derived data is computed once with `useMemo`.
- Animations run on the UI thread (Reanimated) and touch only `transform`
  and `opacity`.

## Migration status

| Area | Status |
|---|---|
| Home (`modules/home`) | Migrated |
| Bottom tab bar (`components/tab-bar`) | Migrated |
| Statistics, Courses detail, Quiz, Profile, Purchases, Chat, Save, News | Pending |
