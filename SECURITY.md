# Security Policy — JSON Doctor

## Supported versions

Until the first tagged release, security fixes are handled on the default branch. After releases begin, supported versions will be listed here.

## Reporting a vulnerability

Please do not publish exploitable details, credentials, personal data, or proof-of-concept files in a public issue. Use GitHub's private vulnerability reporting feature for this repository when available, or contact the maintainers through the Ghanex Tech GitHub profile: https://github.com/ghanextech.

Include the affected version or commit, impact, steps to reproduce, and any suggested mitigation. Allow maintainers reasonable time to investigate before public disclosure.

## Security expectations

- Never commit API keys, passwords, private keys, or real user documents.
- Validate file type, size, and parser input before processing.
- Keep dependencies updated and review package/model licenses.
- Do not log secrets or raw user content.
- Destructive file operations must require explicit user confirmation.
- External AI or storage providers must be opt-in and clearly disclosed.
