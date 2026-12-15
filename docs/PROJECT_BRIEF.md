# Project brief — JSON Doctor

## Name

JSON Doctor (`json-doctor`)

## One-line description

Format, validate, and understand why a JSON document is broken.

## What is the project about?

A fast local JSON formatter and validator that explains syntax errors with line and column locations.

## User problem

Developers frequently receive invalid or minified JSON and need to find a missing comma, quote, bracket, or malformed value quickly.

## Proposed idea

Provide format, minify, validate, copy, and download actions with clear parser feedback and no upload requirement.

## Target users

- Frontend and backend developers
- Students learning APIs
- QA engineers debugging payloads

## MVP scope

- [ ] Format and minify JSON.
- [ ] Validate syntax and show useful error locations.
- [ ] Copy or download formatted output.
- [ ] Support large inputs without freezing the page.
- [ ] Keep all input local in the browser.

## Out of scope for the first version

- User accounts, cloud sync, and paid plans unless a later issue demonstrates a real need.
- Unreviewed destructive actions or automatic submission of user data.
- Unsupported claims about accuracy, legal compliance, or guaranteed output quality.
- Mandatory third-party AI services where a useful local or manual workflow is possible.

## Proposed technology stack

| TypeScript + React + Vite | interface |
| Native JSON.parse/stringify | core parsing |
| Web Workers | large payload processing |
| Monaco Editor or CodeMirror | optional editor |
| Vitest + Playwright | parser and UI tests |

## Acceptance criteria for the MVP

- A first-time user can understand the purpose and use the core workflow from the documentation.
- Input validation and failure states are clear.
- Output is verified before the application reports success.
- Automated tests cover the main transformation or workflow.
- Privacy-sensitive data is not collected or transmitted without explicit user action.
- Setup instructions are tested on at least one documented development environment.

## First contribution candidates

- **Build format/minify actions with error display**
- **Add a Web Worker for large payloads**
- **Create tests for malformed JSON examples**

## Project status

Documentation and product definition scaffold. Implementation has not yet been completed. Maintainers should update this section as working features land.
