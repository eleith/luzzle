# CLI configuration

Save as `cli.yaml` at the archive root and pass `-c ./cli.yaml`. Luzzle doesn't look up
the directory tree for it.

```yaml
storage:
  type: filesystem
database:
  type: sqlite
```

With no paths set, the archive is the config directory and the index is `luzzle.sqlite`
beside it. Explicit relative `storage.root` and `database.path` start from the working
directory. Use absolute paths if in doubt. YAML doesn't expand `~` or environment
variables.

Set `api_keys.google` for the optional Gemini assistant and `ai.model` to override
`gemini-3.5-flash-lite`. Keep the file private.

```sh
luzzle -c ./cli.yaml config path
luzzle -c ./cli.yaml config storage.root /absolute/path/to/archive
```

Plain `config` prints everything, including keys. Config commands can open and migrate
SQLite; edit the YAML directly if storage is broken.

## Without `-c`

- Linux: `${XDG_CONFIG_HOME:-~/.config}/@luzzle/cli/config.yaml`
- macOS: `~/Library/Preferences/@luzzle/cli/config.yaml`
- Windows: `%APPDATA%\@luzzle\cli\Config\config.yaml`
