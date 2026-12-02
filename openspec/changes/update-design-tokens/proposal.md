## Why

The `distrilux-ui` review of task MOB-01 found that the app's tokens still miss three things the web repository's `DESIGN.md` asks for: the field outline color (`input`), Inter Bold (700) and the screen type scale. MOB-01 worked around them with the closest existing values, so the app screens do not match `DESIGN.md` yet, and every later app screen would inherit the gap. The squad manager approved closing it on 01/12/2026. Testing MOB-01 on an iPhone also showed that the web version, added to the Home Screen, gets a generic icon instead of the DistriLux logo.

## What Changes

- Add the `input` color, the disabled colors (Névoa fill, Ardósia text) and Inter Bold to the tokens, and the five-size type scale of `DESIGN.md`: title-1 32/40, title-2 24/32, title-3 16/24, body 15/24, caption 12/16 (px).
- Load Inter Bold before the splash hides.
- Move every text of the app onto the scale; no text keeps a size outside it.
- Outline text fields with the `input` color.
- Show disabled buttons with a Névoa fill and Ardósia text, whatever the variant.
- Give the web version a Home Screen icon (the DistriLux logo on Marinho) and title.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `design-system`: adds requirements for the type scale, bold titles, field outlines, disabled buttons and the web Home Screen icon. The capability was introduced by change `add-design-system`, which is not archived yet, so the requirements are written as additions.

## Impact

- Native build: **not needed.** No change to `app.json`, config plugins, permissions or native dependencies. The typeface loads at runtime through `expo-font`, and the Home Screen icon only exists in the web version. Ships as JavaScript and web assets.
- Navigation and deep links: none. The web root document is added, but no route changes.
- API contract: none.
- Environment: none. No new `EXPO_PUBLIC_*` variable.
- Security and privacy: none. Colors, sizes and the logo are public brand material.
- Accessibility: field outlines reach 3:1 against the surface and the page (Névoa only reached 1.3:1); disabled button text reaches 4.5:1; text sizes stay at 12 px or more.
- Documentation: `docs/changes/update-design-tokens.md`. The visual rules themselves live in the web repository's `DESIGN.md` (change `update-design-tokens` there).

### In scope

- Tokens, the font provider, the Tailwind config, the shared components (button, card, error banner, field error) and the MOB-01 screens (sign-in, session check, header, weekly summary).
- The web root document and the Home Screen icon image.

### Out of scope

- A dark theme for the app (it keeps the light appearance).
- New screens or components, and the gauge itself (already delivered in MOB-01).
- Removing the light and medium Inter faces from the tokens.
- Upgrading the project to Expo SDK 58.
