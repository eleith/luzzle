# Your archive

A folder of Markdown files. SQLite is an index you can rebuild, not a second archive to
maintain.

## Start small

[Install the CLI](cli.md#install). In a new folder:

```sh
mkdir -p .luzzle/schemas .assets
```

Save as `.luzzle/schemas/notes.json`:

```json
{
	"title": "notes",
	"type": "object",
	"properties": {
		"title": { "type": "string", "default": "Untitled" },
		"date_published": { "type": "string", "format": "date" },
		"attachment": { "type": "string", "format": "asset" }
	},
	"required": ["title"]
}
```

Save as `hello.notes.md`:

```markdown
---
title: Hello
date_published: 2026-01-15
---

A first note.
```

The schema filename, schema `title` and piece suffix must agree. Schemas go directly in
`.luzzle/schemas/`; notes can go in subfolders. Add fields to the schema if you want
them indexed. Extra frontmatter can stay in the file.

[Validate and index it](cli.md#a-first-run).

## Attach a file

```sh
luzzle -c ./cli.yaml attach ./hello.notes.md /path/to/manual.pdf
```

This copies the file into `.assets/` and prints its path. Add that path to the
`attachment` field yourself. A `format: asset` field tracks the file; an ordinary
Markdown link doesn't. **Back up before `sync --prune`: it deletes unreferenced
assets.**
