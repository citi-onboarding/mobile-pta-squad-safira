## ADDED Requirements

### Requirement: Brand type scale

The app SHALL show text only in the five sizes of the brand type scale, each with its line height: title 1 at 32/40 px, title 2 at 24/32 px, title 3 at 16/24 px, body at 15/24 px and caption at 12/16 px.

#### Scenario: Only the scale sizes are available

- **WHEN** the text sizes available to the app are read
- **THEN** they are exactly title 1, title 2, title 3, body and caption, with the sizes and line heights above

#### Scenario: No text leaves the scale

- **WHEN** the app's source is checked for text sizes
- **THEN** every text uses one of the five scale sizes and none uses another size

### Requirement: Bold titles

The app SHALL load Inter Bold together with the other Inter faces, before the splash hides, and SHALL show screen titles and headline figures in Inter Bold.

#### Scenario: Inter Bold loads before the first screen

- **WHEN** the app starts
- **THEN** it loads Inter in the light, regular, medium, semibold and bold faces
- **AND** the splash is hidden only after they have loaded

#### Scenario: Bold is a face, not a weight

- **WHEN** a text is shown in Inter Bold
- **THEN** it selects the bold face by its own class name, which does not also set a font weight

### Requirement: Visible field outlines

Text fields SHALL be outlined in a color with a contrast of at least 3:1 against both the surface and the page background, and a field in error SHALL be outlined in Pitanga.

#### Scenario: Outline contrast

- **WHEN** the contrast of the field outline color is measured against the surface and against the page background
- **THEN** each ratio is at least 3:1

#### Scenario: Field in error

- **WHEN** the email is left empty and the person tries to sign in
- **THEN** the email field is outlined in Pitanga `#C62839`
- **AND** the field without an error keeps the outline color

### Requirement: Disabled buttons

A disabled button SHALL show a Névoa fill and Ardósia text, whatever its variant, with a contrast of at least 4.5:1 between them, and MUST NOT respond to presses.

#### Scenario: Disabled colors

- **WHEN** a primary, secondary or ghost button is disabled
- **THEN** its fill is Névoa `#D6DFEE` and its text is Ardósia `#4A5A78`

#### Scenario: Disabled text is readable

- **WHEN** the contrast of the disabled text on the disabled fill is measured
- **THEN** it is at least 4.5:1

#### Scenario: Disabled button ignores presses

- **WHEN** a disabled button is pressed
- **THEN** nothing happens and the button is announced as disabled

### Requirement: Home Screen icon on the web

On the web, the app SHALL declare a Home Screen icon and title, so that adding it to the Home Screen of an iPhone shows the DistriLux logo on Marinho and the name "DistriLux".

#### Scenario: Icon declared

- **WHEN** the web version's page is served
- **THEN** it declares a touch icon and the Home Screen title "DistriLux"

#### Scenario: Icon image

- **WHEN** the touch icon image is read
- **THEN** it is 180 × 180 pixels, square, with a Marinho `#0E2A5C` background
