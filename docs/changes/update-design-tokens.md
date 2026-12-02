---
change_id: update-design-tokens
date: 2026-12-02
status: in-progress # in-progress | shipped | deprecated
owners: [Beatriz]
tags: [mobile, design-system, accessibility]
related_adrs: [] # Not applicable: local, reversible token work; ADR-001 (web) still applies.
openspec_change: openspec/changes/update-design-tokens/
---

# Type scale, field outline, disabled button and Home Screen icon in the manager app

## Objective

Close the gaps between the app and the web `DESIGN.md` that the `distrilux-ui` review of MOB-01 reported: the field outline color, Inter Bold and the screen type scale. Give the web version a DistriLux icon when it is added to an iPhone Home Screen.

## Change made

- `src/styles/tokens.json`: new colors `input` (`#7C8BA8`), `disabled` (Névoa) and `on-disabled` (Ardósia); new face `sans-bold` (`Inter_700Bold`); new `fontSize` group with the scale of `DESIGN.md` (title-1 32/40, title-2 24/32, title-3 16/24, body 15/24, caption 12/16 px). `src/styles/tokens.ts` exports `fontSize`.
- `tailwind.config.js` sets `theme.fontSize` from the tokens, replacing Tailwind's default sizes, so `text-sm` and the other defaults are no longer generated (design D1).
- `src/providers/app-providers.tsx` and the font mock in `test/setup.ts` load `Inter_700Bold`.
- Button: disabled uses `bg-disabled` and `text-on-disabled` in every variant, at full opacity; the label uses the semibold body style (design D5).
- Sign-in, session check, header, weekly summary, card, error banner and field error moved onto the scale (mapping in design D2); fields are outlined with `border-input`.
- `src/app/+html.tsx` (web document) declares `apple-touch-icon` and `apple-mobile-web-app-title` "DistriLux"; `public/apple-touch-icon.png` is 180 × 180, the stacked negative logo on a full Marinho square, 112 px wide to keep the ½X clear space.
- `tests/tooling/type-scale.test.mjs` fails on any Tailwind default size class under `src/`.

## Resulting behavior

- Every text uses one of the five sizes of the brand scale; titles and headline figures are Inter Bold.
- Text fields are outlined in `#7C8BA8` (3.4:1 on white, 3.1:1 on Porcelana); a field in error is outlined in Pitanga.
- A disabled button shows a Névoa fill and Ardósia text (5.2:1) and ignores presses. The sign-in button reads "Entrando…" in these colors while signing in.
- On the web, adding the app to an iPhone Home Screen shows the DistriLux logo on Marinho, named "DistriLux".

## Impact

- **JavaScript and web assets only; no native build.** `app.json`, config plugins, permissions and native dependencies are unchanged. The bold face loads at runtime through `expo-font`.
- Platforms: Android, iOS and web for the tokens; the Home Screen icon applies to the web version only.
- Navigation and deep links: none. The web root document is added; routes are unchanged.
- API contract and environment: none.
- Sizes grow slightly (14 → 15 px for body text, 30 → 32 px for headline figures).
- Depends on MOB-01 (`feat/managerWeeklySummary`), which is not merged yet.

## Validations executed

- `jest --coverage`: 16 suites, 133 tests passed; coverage 96.99 % statements, 92.77 % branches, 93.1 % functions, 97.94 % lines.
- `node --test tests/tooling/*.test.mjs`: 32 tests passed, including `type-scale.test.mjs` and the Home Screen icon checks in `app-config.test.mjs`.
- `tsc --noEmit`: no errors.
- `openspec validate --all --strict --no-interactive`: 3 passed, 0 failed.
- Red phase: the new tests failed for the expected reasons before the implementation (missing tokens, button at 50 % opacity, `border-ink-muted`, eight files outside the scale, missing `+html.tsx` and icon).
- `pnpm verify` on macOS: typecheck, lint (no warnings), 16 suites and 133 tests, 32 tooling tests, strict OpenSpec validation (3 passed) and skills check all passed.
- `pnpm format:check`: passed.
- `pnpm build` on macOS: iOS, Android and web bundles exported; static web rendering with 6 routes, using `src/app/+html.tsx`.
- Manual check on an iPhone (Safari, web version): adding the app to the Home Screen shows the DistriLux logo on Marinho. The sign-in and weekly screens were not rechecked by hand after this change. Android: not checked (the developer has no Android device).
- `pnpm run doctor`: not applicable; no dependency or `app.json` change.

## Related artifacts

- Proposal: `openspec/changes/update-design-tokens/proposal.md`
- Design: `openspec/changes/update-design-tokens/design.md`
- Specification: `openspec/changes/update-design-tokens/specs/design-system/spec.md`
- Tasks: `openspec/changes/update-design-tokens/tasks.md`
- Web repository: `DESIGN.md` and the change `update-design-tokens` (visual proposal, charts and manager app sections).
- ADR: not applicable (local, reversible token work).

## Usage

- Text: `text-title-1`, `text-title-2`, `text-title-3`, `text-body`, `text-caption`, with the face by its own class (`font-sans`, `font-sans-semibold`, `font-sans-bold`). Titles use bold; labels and button text use semibold body.
- Field outline: `border-input`; in error, `border-danger`.
- Home Screen icon: `pnpm web`, open the address in Safari on the iPhone, Share → Add to Home Screen. Remove an older shortcut first: iOS keeps the icon it saw the first time.

## Implementation notes

- Under Jest, NativeWind leaves `className` as a prop, so component tests assert the token classes and the token tests assert their values and contrast (design D7).
- The `add-design-system` spec says Inter loads in four weights; when both changes are archived, that scenario becomes five faces.
- The light and medium Inter faces are still loaded but no text uses them; removing them is a separate clean-up.
- Text fields have no focus outline yet (`DESIGN.md` asks for a 2 px Capibaribe ring); this existed before and is left for a later change.
