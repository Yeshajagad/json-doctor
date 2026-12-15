# Development setup — JSON Doctor

## Prerequisites

Node.js 20+ and npm.

## Clone the repository

```bash
git clone https://github.com/ghanextech/json-doctor.git
cd json-doctor
```

## Proposed local commands

```bash
npm install
npm run dev
npm test
```

> **Scaffold note:** This repository currently contains project documentation, not a completed app. The commands above describe the intended development toolchain. The first implementation pull request must add the corresponding package manifest, lockfile, and tested scripts before these commands should be treated as executable.

## Development practices

- Use a feature branch for each change.
- Keep business logic separate from UI components.
- Add tests for new behaviour and regression tests for bugs.
- Format and lint code before opening a pull request.
- Never commit `.env` files, secrets, private documents, or generated personal data.
- Add supported OS, runtime, and dependency versions to the README when implementation begins.

## Test expectations

A pull request should include at least one of the following, depending on the change:

- Automated unit or integration tests.
- A reproducible manual test plan for UI or platform-specific changes.
- A documentation-only verification note when no code is changed.

## Safe test data

Use synthetic documents, images, audio, and API payloads. If a real-world sample is necessary, confirm that it is licensed for redistribution and contains no personal or confidential information.
