## 1. SDD

- [x] 1.1 Write proposal, design, spec and tasks for `update-design-tokens`.
- [x] 1.2 Validate with `pnpm spec:validate` and get the developer's confirmation.

## 2. Red

- [x] 2.1 Developer writes the failing tests for every scenario:
  - tokens: the five scale sizes and line heights, `input` at 3:1 on surface and background, `on-disabled` on `disabled` at 4.5:1, `sans-bold` face (`src/styles/__tests__/tokens.test.ts`);
  - provider: Inter in five faces before the splash hides (`src/providers/__tests__/app-providers.test.tsx`);
  - button: disabled primary, secondary and ghost use `bg-disabled` and `text-on-disabled`; disabled ignores presses (`src/shared/components/__tests__/button.test.tsx`);
  - sign-in: the field in error uses `border-danger`, the other keeps `border-input` (`src/features/auth/__tests__/sign-in-screen.test.tsx`);
  - source: no text size outside the scale (`tests/tooling/type-scale.test.mjs`);
  - web: `+html.tsx` declares the touch icon and the title, and `public/apple-touch-icon.png` is 180 × 180 on Marinho (`tests/tooling/app-config.test.mjs`).
- [x] 2.2 Run the tests and confirm they fail for the expected reason.

## 3. Green

- [x] 3.1 Add `input`, `disabled`, `on-disabled`, `sans-bold` and `fontSize` to `tokens.json`; export `fontSize` from `tokens.ts`; set `theme.fontSize` in `tailwind.config.js` (D1, D3, D4).
- [x] 3.2 Load `Inter_700Bold` in the provider and in the font mock (D3).
- [x] 3.3 Apply the disabled colors to the button (D5).
- [x] 3.4 Move the shared components and the MOB-01 screens onto the scale and outline the fields with `input` (D2).
- [x] 3.5 Add `src/app/+html.tsx` and `public/apple-touch-icon.png` (D6).
- [x] 3.6 Run the tests and confirm they pass.

## 4. Refactor

- [x] 4.1 Run the `distrilux-ui` skill once and fix what it reports; review names and comments without changing behavior; tests stay green.

## 5. Consolidation

- [x] 5.1 Run `pnpm verify` (typecheck, lint, tests, tooling tests, strict OpenSpec validation, skills check) and `pnpm build` (assets and a web route document changed).
- [ ] 5.2 Check by hand on web at 390 px and on Android: sizes, field outlines, disabled button; add the web version to an iPhone Home Screen and check the icon.
- [x] 5.3 Write `docs/changes/update-design-tokens.md`.
- [x] 5.4 Note in the pull request that the `add-design-system` "Inter typeface" scenario becomes five faces when both changes are archived.

## 6. PM review (#9)

- [x] 6.1 Build the tooling tests' source root with `fileURLToPath`, so the scan works on Windows and on paths with accents or spaces.
- [x] 6.2 Extend the type scale check to arbitrary size classes (`text-[13px]`) and numeric `fontSize` in styles and SVG props.
- [x] 6.3 Correct the design's risk entry: the check on Android and web after the size change is still task 5.2.
