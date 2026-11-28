# Development

Make a small change. Make it work. Stop there.

## Set up

Use the Node and pnpm versions in `mise.toml`.

```sh
pnpm install --frozen-lockfile
pnpm build
```

Working on the web app? [Run the demo](web/development.md).

## Checks

Run `pnpm test`, `pnpm check`, `pnpm lint` and `pnpm build` for the packages you
changed. Exercise Docker or publishing if you change that path. A unit test isn't a
running container.

Use the cheapest test that proves what might break. Don't write three versions of the
same test. Check visual changes by looking at them.

## Conventions

Markdown is the source of truth; SQLite is a rebuildable index. Keep archive parsing in
`@luzzle/core`, asset generation in the worker and user docs in `docs/`.

## Releases

Runtime changes need a changeset (`pnpm changeset`). Docs alone don't.

```sh
pnpm version:apps
pnpm tag:apps
```

Commit and push the version changes, then push release tags individually. Bulk tag
pushes can skip GitHub workflows.
