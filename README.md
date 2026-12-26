# DevDock

DevDock is a free, open-source collection of small developer tools. It runs as a static web app and processes tool input in your browser.

**Live app:** [qwertyclo.github.io/DevDock](https://qwertyclo.github.io/DevDock/)


**Source:** [github.com/qwertyclo/DevDock](https://github.com/qwertyclo/DevDock)

## Tools

- **JSON Formatter** — validate JSON and format or minify it.
- **Base64 Converter** — encode and decode UTF-8 text.
- **Password Generator** — generate 8–64 character passwords with browser Web Crypto and rejection sampling.
- **URL Encoder** — encode and decode URL components.
- **Text Case Converter** — convert text to uppercase, lowercase, title case, or sentence case.

Your favorites are stored in this browser. Tool input is handled locally by the app and is not sent to a DevDock server. The password generator has not been independently security audited.

## Run locally

Requirements: Node.js 22.6 or newer and npm.

Install dependencies with **npm ci**, then start the development server with **npm run dev**. Vite prints the local address after it starts.

## Check the project

Run **npm test**, **npm run build**, and **npm run lint**. Tests use Node's built-in test runner; no additional test dependency is required.

## Project structure

- src/lib/tool-utils.ts — shared tool logic
- src/App.tsx — dashboard and tool workspace
- src/App.css — dashboard styles
- src/index.css — global styles
- tests/tool-utils.test.mjs — utility behavior tests
- .github/workflows/deploy.yml — test, build, and publish GitHub Pages

## Contributing

Bug reports and focused pull requests are welcome. Please include steps to reproduce bugs and run the checks above before opening a pull request.

## License

DevDock is available under the MIT License. See [LICENSE](LICENSE).
