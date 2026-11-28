# CLI

Work on your archive from a terminal. No web stack needed.

## Install

Node.js 24 or newer:

```sh
npm install -g @luzzle/cli
luzzle --help
```

## A first run

Make a [tiny archive](archive.md#start-small). Put [cli.yaml](cli/config.md) beside
`hello.notes.md`, then run:

```sh
luzzle -c ./cli.yaml validate ./hello.notes.md
luzzle -c ./cli.yaml sync --verbose
```

`sync` creates or updates `luzzle.sqlite`. Run it again after editing. It doesn't watch
files or publish them. `init <dir>` initializes a database; it doesn't create schemas.

## Commands worth knowing

- `create "Second note" --piece notes --directory .` makes `second-note.notes.md` using
  schema defaults. The command's title names the file, not necessarily the `title`
  field.
- `field PATH FIELD` reads a value. Add a value to set it, or use `--remove` on an
  optional field.
- `attach PIECE FILE-OR-URL` copies an [attachment](archive.md#attach-a-file). It
  doesn't edit frontmatter.
- `sync --force` ignores modification times. `sync --prune` deletes unreferenced files.
  Back up first.

Use `luzzle COMMAND --help` for flags. The CLI can be quiet without `--verbose`; read
validation messages, not just the exit status. **`--dry-run` isn't a read-only
guarantee.** It can still initialize SQLite or write assets. `assistant` doesn't honor
it and sends your input to Google Gemini.
