# Web development

Running your own archive? Use [deployment](deployment.md). This page is for working on
Luzzle.

## Run the demo

From `apps/web`, put `LUZZLE_AUTH_SECRET` and `LUZZLE_AUTH_PASSWORD` in an untracked
`.env`. Use `openssl rand -hex 32` for the secret. Set `GOOGLE_API_KEY` or remove the
`ai` block in `demo/config/config.yaml`.

Create an untracked `docker-compose.dev.local.yml`:

```yaml
services:
  luzzle-dev-web:
    env_file: .env
  luzzle-dev-worker:
    env_file: .env
```

```sh
mkdir -p demo/assets/pieces demo/assets/previews demo/data nginx/cache nginx/logs
docker compose -f docker-compose.dev.yml -f docker-compose.dev.local.yml up --build
```

Open <http://localhost:8080>. Sign in as `admin` with your password. Web and worker
reload source; restart after changing YAML and rebuild after changing dependencies or
Dockerfiles.

Outside Docker, use `node scripts/manager.js` from `apps/web` with `config.yaml` in
place. For an existing production build use `node scripts/start-server.js`. Both load
the startup settings that plain Vite or `node build/index.js` would skip.

## Test a production build

Stop the dev stack first. The stacks share ports and demo data. From `apps/web`, create
`docker-compose.prod.local.yml` with `services: {}` if using `.env`. Run
`mise docker-prod up --build` or
`docker compose -f docker-compose.yml -f docker-compose.prod.local.yml up --build`. If
using fnox rather than `.env`, list the YAML's variables under `environment` for both
`luzzle-web` and `luzzle-worker` in the override. Don't pass `LUZZLE_DEV`. Image builds
use `$HOME/.npmrc` as a BuildKit secret. No hot reload here.

## Checks

Build shared packages first. Then from `apps/web`:

```sh
pnpm test
pnpm test:http
pnpm exec playwright install --with-deps --only-shell chromium
pnpm test:e2e
```

`test:http` builds web and checks HTTP responses; the browser suite reuses that build.
It doesn't run the worker or prove live publishing. Failed browser runs leave traces in
`test-results/`. For the rest, see [development checks](../development.md).
