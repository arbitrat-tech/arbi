# Project Setup Guide

Follow these steps to configure a local development environment for **{{PROJECT_NAME}}**.

Contribution standards, workflow, and links to architecture and feature documentation are in [CONTRIBUTING.md](./CONTRIBUTING.md).

This repository is maintained by **[Arbitrat](https://arbitrat.org)**.

---

## Prerequisites

- [Node.js (v20+)](https://nodejs.org/)
- npm
- Git
- `@infisical/cli` is installed with the project (`npm install`); you do not need a global Infisical binary

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a single local `.env` file containing only the `INFISICAL_TOKEN` provided by an authorized project administrator. The generator writes an empty `.env` for you; fill in the token. Do not add a `.env.example`.

Unless explicitly instructed, do not:

- Create additional `.env` files (for example `.env.local`, `.env.development`, `.env.production`)
- Modify, replace, or share the `INFISICAL_TOKEN` in your local `.env`
- Manually define project secrets in any `.env` file

All project secrets are managed through Infisical. Application scripts run as:

```bash
dotenv -- infisical run -- <command>
```

The registry of application environment variables is maintained in [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md).

### 3. Husky

`npm install` configures Husky automatically via the `prepare` script.

If Git hooks do not run, ensure `git config core.hooksPath` is set to `.husky/_`:

```bash
git config core.hooksPath .husky/_
```

If you reinitialize the local Git repository, run the same command again after reinitialization.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build

```bash
npm run build
npm start
```

---

## Optional Add-ons

Selected add-ons append generated sections below.

<!-- GENERATED:ADDONS:START -->
<!-- GENERATED:ADDONS:END -->

---

## Next Steps

- [CONTRIBUTING.md](./CONTRIBUTING.md) — standards, workflow, and documentation map
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — application structure and performance
- [docs/CACHING.md](./docs/CACHING.md) — caching and revalidation conventions
- [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) — environment variable registry
- [docs/INTEGRATIONS.md](./docs/INTEGRATIONS.md) — third-party integrations
