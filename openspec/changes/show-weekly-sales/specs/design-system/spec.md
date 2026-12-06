## ADDED Requirements

### Requirement: Web document loads the app

On the web, the app's custom document SHALL render the stylesheets, scripts, and document attributes that Expo Router supplies, with the stylesheets in the head and the client script after the page content, so that the exported web app starts instead of opening blank.

#### Scenario: Stylesheet and client script in the web document

- **WHEN** the web document is rendered with a stylesheet and a client script supplied by Expo Router
- **THEN** the stylesheet is in the head and the client script comes after the page content in the body
