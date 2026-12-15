# JSON Doctor

> Format, validate, and understand why a JSON document is broken.

**An open-source utility by [Ghanex Tech](https://github.com/ghanextech).**

![Project status](https://img.shields.io/badge/status-active-brightgreen) ![License](https://img.shields.io/badge/license-Apache--2.0-green) ![Contributions](https://img.shields.io/badge/contributions-welcome-brightgreen)

## What is JSON Doctor?

A fast, 100% browser-local JSON formatter, minifier, and validator that pinpoints syntax errors with exact line and column numbers, contextual code snippets, and actionable hints.

## The Problem Being Solved

Developers frequently receive invalid or minified JSON and need to find a missing comma, unquoted key, single quote, trailing comma, or unclosed bracket quickly without pasting sensitive API payloads into third-party servers.

## Main Features

- **Format JSON** with configurable indentation (2 spaces, 4 spaces, or Tab) and optional recursive alphabetical key sorting.
- **Minify JSON** to strip whitespace and inspect size savings.
- **Real-time Validation & Diagnostics** showing exact line and column numbers, a code snippet with a caret pointer, and human-friendly syntax hints.
- **Payload Statistics** displaying raw bytes, minified bytes, savings percentage, total key count, max nesting depth, and root type.
- **File Upload, Copy & Download** for `.json` files, plus built-in valid and broken sample payloads.
- **100% Local Processing** — zero network requests, no accounts, no server uploads.

## Technology Stack

| Technology | Purpose |
|---|---|
| **React 18 + TypeScript** | Component-based UI and type-safe parser logic |
| **Vite 6** | Fast development server and production bundler |
| **Tailwind CSS v4** | Responsive utility-first styling |
| **Lucide React** | Crisp UI icons |
| **Native `JSON.parse` / `JSON.stringify`** | Zero-dependency, standards-compliant JSON parsing |
| **Vitest** | Unit testing for formatting, minification, and error diagnostics |

## Installation & Running Locally

Requirements: **Node.js 20+** and **npm**.

```bash
git clone https://github.com/ghanextech/json-doctor.git
cd json-doctor
npm install
npm run dev
```

### Build for Production

```bash
npm run build
npm run preview
```

### Run Tests

```bash
npm test
```

## Usage

1. Paste JSON into the **Input JSON** editor or click **Upload** to load a `.json` file.
2. Validation runs automatically as you type:
   - If valid, a green banner displays the root type, byte sizes, compression savings, key count, and depth.
   - If invalid, a red diagnostics panel shows the exact line and column, a hint explaining the likely mistake, and a snippet pointing to the error.
3. Click **Format** (with optional key sorting and indent selection) or **Minify**, then **Copy** or **Download** the result.

## Privacy & Security

- All JSON parsing, formatting, and validation happen strictly in your browser's memory.
- No input data is ever transmitted over the network or logged to external services.
- See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md) for full details.

## Current Implementation Status

- [x] Core JSON validation with line/column error reporting and hints
- [x] Format (2 spaces, 4 spaces, tab) and key sorting
- [x] Minify and payload statistics
- [x] File upload, copy to clipboard, and `.json` download
- [x] Responsive UI and Vitest unit test suite

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.

## Roadmap

- JSON diff comparison view
- Interactive JSONPath query explorer
- Web Worker offloading for multi-megabyte payloads

## License

Licensed under the [Apache License 2.0](LICENSE).
