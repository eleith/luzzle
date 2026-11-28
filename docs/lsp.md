# Editor support

Luzzle checks Markdown frontmatter. Keep your usual Markdown server for the rest. You'll
need Node.js 24+ and an [archive with schemas](archive.md), not a web app or SQLite.

```sh
npm install -g @luzzle/lsp yaml-language-server
```

## Neovim 0.11+

```lua
vim.lsp.config('luzzle_lsp', {
  cmd = { 'luzzle-lsp', '--stdio' },
  filetypes = { 'markdown' },
  root_markers = { '.luzzle' },
})
vim.lsp.enable('luzzle_lsp')
```

Other editors: run `luzzle-lsp --stdio` for Markdown with the archive as the workspace
root.

No squiggles? Check your editor's `PATH` for both executables and make sure `*.notes.md`
matches `.luzzle/schemas/notes.json`. Frontmatter starts on line one. Restart the server
after adding schemas. Set `LUZZLE_DEV=true` for logs.
