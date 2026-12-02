## Context

See proposal.md (Why). The tokens live in `src/styles/tokens.json` and reach the code through Tailwind (NativeWind 4) classes, plus `src/styles/tokens.ts` where a prop does not take a class (rule R6). The app has the MOB-01 screens (sign-in, session check, header, weekly summary) and four shared components (button, card, error banner, field error). Text sizes today use Tailwind's default scale (`text-xs` to `text-3xl`), which has a 14 px size the brand scale does not have. The values come from the web repository's `DESIGN.md` (front matter `typography` and `colors`).

## Goals / Non-Goals

**Goals:**

- One source for the scale and the new colors: `tokens.json`, read by Tailwind and by the tests.
- Every text of the app on the scale, enforced by a test so later screens cannot drift.

**Non-Goals:**

- Changing layout, spacing or content of the MOB-01 screens.
- Removing the light and medium Inter faces (no screen uses them after this change, but removing them is a separate clean-up).

## Decisions

### D1. The scale is a `fontSize` token group that replaces Tailwind's default sizes

`tokens.json` gets `fontSize` with `title-1`, `title-2`, `title-3`, `body` and `caption`, each as `[size, { lineHeight }]`, and `tailwind.config.js` sets `theme.fontSize` (not `extend`) from it. Classes become `text-title-1` … `text-caption`, and `text-sm`, `text-base` and the rest stop existing, so a size outside the scale does not compile into a style.

- Alternative rejected: `extend.fontSize`. It keeps the default sizes available, and only a test would catch them.
- A tooling test (`tests/tooling/type-scale.test.mjs`, same approach as `font-classes.test.mjs`) fails if any file under `src/` uses a Tailwind size class outside the scale. It covers the "No text leaves the scale" scenario.

### D2. Mapping of the current sizes

| Use                                             | Before                        | After                              |
| ----------------------------------------------- | ----------------------------- | ---------------------------------- |
| Screen title ("Comercial", "Esta semana")       | `text-2xl` semibold           | `text-title-2` bold                |
| Headline figure (week revenue, overdue clients) | `text-3xl` semibold           | `text-title-1` bold                |
| Risk figure ("2 alto · 1 médio")                | `text-xl` semibold            | `text-title-2` bold                |
| Card title                                      | `text-sm` medium              | `text-title-3` semibold            |
| Field label, variation, bar values, header name | `text-sm`/`text-base` medium  | `text-body` semibold (body-strong) |
| Body text, secondary lines, errors              | `text-sm`/`text-base` regular | `text-body` regular                |
| ERP data line                                   | `text-xs`                     | `text-caption` semibold            |
| Button label                                    | `text-base` medium            | `text-body` semibold (body-strong) |

Weights follow `DESIGN.md`: regular, semibold and bold. The medium face is no longer used by any text.

### D3. Inter Bold as its own face

`fontFamily` gets `sans-bold: ["Inter_700Bold"]` and the provider loads `Inter_700Bold`. The name avoids the `font-bold` weight class, for the reason recorded in `add-design-system` (a weight on top of a face can draw a synthetic bold on Android); `font-classes.test.mjs` keeps enforcing it.

### D4. New colors

- `input: #7C8BA8`, the value of `DESIGN.md`. Contrast 3.4:1 on white and 3.1:1 on Porcelana.
- `disabled: #D6DFEE` (Névoa) and `on-disabled: #4A5A78` (Ardósia), as in `DESIGN.md` (`button-primary-disabled`). Contrast 5.2:1.
- The token test's allowed list gains `#7C8BA8`, the only value outside the eight-color palette besides white and the error background, as `DESIGN.md` already allows it for field outlines.

### D5. Disabled and loading buttons

A disabled button drops its variant classes and uses `bg-disabled` and `text-on-disabled`, at full opacity (today it is the variant at 50% opacity, which lowers the text contrast below AA). A loading button that is not disabled keeps its variant colors and shows the spinner; the 3:1 spinner rule of `add-design-system` still holds. The sign-in button, disabled while signing in, reads "Entrando…" in the disabled colors.

### D6. Web Home Screen icon

Expo Router renders the web document from `src/app/+html.tsx` when it exists. It declares `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`, `apple-mobile-web-app-title` "DistriLux" and keeps `ScrollViewStyleReset` from the default document. The image is `public/apple-touch-icon.png`, which Expo serves at the site root: 180 × 180 px, the stacked negative logo on a full Marinho square (iOS applies its own corner mask), generated from the portal's favicon artwork, with the logo 112 px wide so it keeps the ½X clear space of `DESIGN.md` (34 px on each side, 24 px required).

- Alternative rejected: `web.favicon` in `app.json`. It sets the browser tab icon only; iOS ignores it for the Home Screen.

### D7. How the tests read colors

Under Jest, NativeWind leaves `className` as a prop and does not resolve it to a style. Component tests therefore assert the token class on the element (`border-danger`, `bg-disabled`), and the token tests assert the value and the contrast of each of those tokens. Together they cover the color scenarios.

## Risks / Trade-offs

- [The `add-design-system` spec says Inter loads in four weights] → This change adds the bold face as a separate requirement. Both changes are unarchived; when they are archived, the "Inter typeface" scenario of `add-design-system` must be updated to five faces. Recorded as a task.
- [Replacing Tailwind's default sizes breaks any class outside the scale] → Intended. The tooling test and the typecheck run before merge; no third-party component in `src/` relies on the default sizes.
- [Sizes grow slightly (14 → 15 px, 30 → 32 px)] → `AGENTS.md` asks for a check by hand on Android and web, on two screen sizes. Only the iPhone home screen icon was checked; the sign-in and weekly screens still need the check on Android and web after this change.
- [Branch depends on MOB-01 (`feat/managerWeeklySummary`), not merged yet] → The pull request lists the dependency; it is rebased on `develop` after MOB-01 merges.

## Migration Plan

JavaScript and web assets only: no native build, no data. Rollback is reverting the pull request.
