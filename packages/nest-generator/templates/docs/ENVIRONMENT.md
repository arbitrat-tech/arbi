# Environment Variables

Registry of environment variables used by this NestJS service. Add new variables to the table below when they are introduced.

Contribution rules for requesting Infisical access and documenting variables: [CONTRIBUTING.md](../CONTRIBUTING.md). Local token setup: [SETUP.md](../SETUP.md).

## Required Variables

| Variable | Description | Development Source | Production Source |
| --- | --- | --- | --- |
| `INFISICAL_TOKEN` | Local machine token used by `dotenv -- infisical run --`. Never commit it. | Local `.env` only | Not used in the same way |
| `PORT` | HTTP listen port (default **{{PORT}}**). | Local `.env` / Infisical | Infisical / platform env |

Create a local `.env` with at least `INFISICAL_TOKEN`. Other secrets belong in Infisical.

## Secret Source

- **Development:** Infisical `development` environment.
- **Production:** Infisical `production` environment (and deployment platform env as required).

Never commit secrets to the repository. Do not invent Infisical keys; request exact key names from an authorized administrator.

<!-- GENERATED:ADDONS:START -->
<!-- GENERATED:ADDONS:END -->
