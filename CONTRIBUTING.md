# Contributing to JSON Doctor

Thank you for considering a contribution. **Anyone can contribute** — you do not need to work at Ghanex Tech or have prior open-source experience.

## Ways to help

- Report a bug with clear reproduction steps.
- Suggest a feature that solves a real user problem.
- Implement code, tests, accessibility improvements, or performance fixes.
- Improve README files, setup notes, examples, and translations.
- Test on another operating system, browser, or input format.
- Review a pull request constructively.

## First contribution

1. Read the [README](README.md) and [project brief](docs/PROJECT_BRIEF.md).
2. Search existing issues and pull requests before opening a new one.
3. Pick an issue labelled `good first issue` or `help wanted`, or ask to work on an open issue.
4. For a new feature or a major dependency change, open an issue first to agree on scope.
5. Fork the repository and create a branch such as `feat/add-json-doctor-workflow` or `fix/handle-invalid-input`.
6. Make a focused change and add tests or a reproducible manual test plan.
7. Run the checks documented in [Development setup](docs/DEVELOPMENT.md).
8. Open a pull request using the template and explain what changed, why, and how it was tested.

## Pull request checklist

- [ ] The change addresses an issue or explains the user problem.
- [ ] Code is focused and reasonably documented.
- [ ] Tests or manual verification steps are included.
- [ ] User-facing documentation is updated where needed.
- [ ] No secrets, private files, or personal data are committed.
- [ ] Dependencies and models have compatible licenses.
- [ ] Any limitations or breaking changes are clearly described.

## Commit and branch conventions

Use short, descriptive branches. Conventional Commit prefixes are encouraged:

- `feat:` new functionality
- `fix:` bug fix
- `docs:` documentation-only update
- `test:` tests or fixtures
- `refactor:` internal restructuring
- `build:` dependencies or tooling

## Coding expectations

- Prefer small modules with clear responsibilities.
- Validate external input and handle failures explicitly.
- Avoid unnecessary dependencies.
- Keep the core workflow usable without paid services where practical.
- For AI features, make generated output reviewable and never invent facts.
- For file tools, preserve originals and verify exported output.
- Add accessible labels, keyboard support, and useful error messages.

## Issues and discussions

A good issue includes the problem, expected behaviour, actual behaviour (for bugs), steps to reproduce, environment details, and safe sample input. Remove passwords, API keys, personal information, and private documents before posting.

## Community standards

Participation is covered by the [Code of Conduct](CODE_OF_CONDUCT.md). By submitting a contribution, you agree that it is provided under the repository's Apache-2.0 license unless a separate written agreement applies.
