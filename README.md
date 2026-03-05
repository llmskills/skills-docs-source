# LLM Skills Docs Source

Source repository for the `llmskills.github.io` documentation app.

## What this app includes

- Architecture and authoring standards for LLM skills
- Validation/testing framework for skill reliability
- Catalog lifecycle management and ownership practices
- Governance/security controls and rollout runbooks
- Search and track-based filtering for fast navigation

## Local development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Publish to `llmskills.github.io` locally

```bash
npm run publish:site
```

This command builds the app and syncs `dist/` into the sibling repo `../llmskills.github.io`.

## Automated deployment (GitHub Actions)

Workflow file: `.github/workflows/deploy.yml`

Required repository secret in `llmskills/skills-docs-source`:

- `GH_PAGES_DEPLOY_TOKEN`: PAT with write access to `llmskills/llmskills.github.io`

After the secret is set, each push to `main` in this source repo deploys to `llmskills.github.io`.
