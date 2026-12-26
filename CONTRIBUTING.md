# Contributing to DevDock

Thanks for helping improve DevDock. Small, focused changes are easier to review and maintain.

## Before opening an issue

For a bug, include:

- What you were doing
- What you expected to happen
- What happened instead
- Your browser and operating system, when relevant

Do not include passwords, access tokens, private JWTs, or other secrets in issues or screenshots.

For a feature idea, describe the developer task it solves and a concrete example. DevDock prioritizes useful local tools over adding cards just to increase the count.

## Development

1. Use Node.js 22.6 or newer.
2. Install dependencies with npm ci.
3. Start the app with npm run dev.
4. Run npm run check before submitting a pull request. It runs lint, tests, and the production build.

The project uses browser APIs and Node's built-in test runner. Please avoid adding a dependency when the platform already provides the needed capability.

## Pull requests

- Keep each pull request focused on one improvement.
- Add or update tests for behavior changes.
- Update the README when user-visible behavior changes.
- Explain what changed and include the check results.
- For UI changes, include a screenshot when practical.

Do not include generated build output, node_modules, credentials, or real user data.
