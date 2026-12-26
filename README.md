# DevDock

DevDock is a free, open-source collection of practical developer tools. It runs as a static web app and processes tool input in your browser.

**Live app:** [qwertyclo.github.io/DevDock](https://qwertyclo.github.io/DevDock/)

**Source:** [github.com/qwertyclo/DevDock](https://github.com/qwertyclo/DevDock)

## Tools

- **JSON Formatter** — validate JSON and format or minify it.
- **Base64 Converter** — encode and decode UTF-8 text.
- **Password Generator** — generate 8–64 character passwords with browser Web Crypto and unbiased character selection.
- **URL Encoder** — encode and decode URL components.
- **Text Case Converter** — convert text to uppercase, lowercase, title case, or sentence case.
- **UUID Generator** — create UUID version 4 identifiers, with a batch size from 1 to 100.
- **Timestamp Converter** — convert Unix seconds, Unix milliseconds, and ISO 8601 dates.
- **Hash Generator** — compute SHA-256, SHA-384, and SHA-512 digests with Web Crypto.
- **JWT Decoder** — inspect a compact token's header and payload locally.

## Privacy and security

Tool input is processed in the browser and is not sent to a DevDock server. Favorites are stored in this browser's local storage. The app uses system fonts and does not request remote font files.

The JWT Decoder does not verify signatures or establish that a token is authentic. The SHA-2 tools are general-purpose digests, not password hashing. The password generator has not been independently security audited.

## Run locally

Requirements: Node.js 22.6 or newer and npm.

Install dependencies with **npm ci**, then start the development server with **npm run dev**. Vite prints the local address after it starts.

## Check the project

Run **npm run check** to execute lint, all tests, and the production build in one command. Individual scripts remain available for separate checks. Tests use Node's built-in test runner; no additional test dependency is required.

GitHub Actions runs lint, tests, and the production build before deploying GitHub Pages.

## Project structure

- src/lib/tool-utils.ts — browser-side tool logic
- src/lib/tool-catalog.ts — typed tool registry and modes
- src/components/ — sidebar, tool catalog, cards, and workspace UI
- src/App.tsx — dashboard state and tool actions
- src/App.css — dashboard styles
- src/index.css — global styles
- tests/tool-utils.test.mjs — utility behavior tests
- .github/workflows/deploy.yml — checks and GitHub Pages deployment
- CONTRIBUTING.md — contribution workflow

## Contributing

Bug reports and focused pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a change.

## License

DevDock is available under the MIT License. See [LICENSE](LICENSE).
