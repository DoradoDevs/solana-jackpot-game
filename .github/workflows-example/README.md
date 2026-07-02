# Example GitHub Actions workflows

Ready-to-use CI/CD workflows for this project. They are shipped under
`workflows-example/` (not `workflows/`) so they do not run until you opt in.

To enable them, copy the YAML files into `.github/workflows/`:

```bash
mkdir -p .github/workflows
cp .github/workflows-example/*.yml .github/workflows/
```

| Workflow | What it does |
|----------|--------------|
| `ci.yml` | Lint, type-check, run server + web tests, and build on push/PR |
| `pr-check.yml` | Enforce conventional-commit PR titles, PR size, dependency review |
| `deploy.yml` | Build and push Docker images to GHCR (customize the final deploy step) |

`deploy.yml` uses the built-in `GITHUB_TOKEN`; no additional secrets are needed
to push images. Configure your own deployment target in its final step.
