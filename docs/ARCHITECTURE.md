# Architecture proposal — JSON Doctor

## Goals

- Keep the core workflow small and understandable.
- Separate the user interface from file parsing, transformation, and export logic.
- Make processing steps testable independently.
- Prefer local processing for user files and secrets.
- Make optional external providers replaceable through adapters.

## Proposed components

1. **Input layer:** validate the selected files or user-entered data; enforce type and size limits.
2. **Core domain layer:** perform the primary JSON Doctor operation without UI dependencies.
3. **Adapter layer:** isolate optional engines, native libraries, models, or external providers.
4. **Presentation layer:** show progress, warnings, previews, and a verified result.
5. **Export layer:** generate output only after validation and allow the user to review it.

## Proposed stack

| TypeScript + React + Vite | interface |
| Native JSON.parse/stringify | core parsing |
| Web Workers | large payload processing |
| Monaco Editor or CodeMirror | optional editor |
| Vitest + Playwright | parser and UI tests |

## Data flow

```text
User input
   ↓
Validation and safe parsing
   ↓
Core processing logic
   ↓
Quality / correctness checks
   ↓
Preview and user confirmation
   ↓
Download or export
```

## Error handling

- Use actionable messages; do not expose stack traces or secrets in the UI.
- Distinguish unsupported input, invalid input, processing failure, and successful output.
- Never report success unless output validation passes.
- Keep original user files unchanged.

## Testing strategy

- Unit tests for parsing, transformation, and validation.
- Integration tests for the end-to-end core workflow.
- Small synthetic fixtures checked into the repository; never commit private customer files.
- Regression tests for every reported defect.

## Decisions still open

Architecture choices are proposals. Use GitHub issues to discuss substantial dependency, hosting, or data-storage changes before implementation.
