# Web configuration

Copy [config.example.yaml](config.example.yaml) to `config/config.yaml`. The editor
schema lives at your site's `/schema.json` (or use the
[repository copy](../../packages/web/templates/config.schema.json)). Omitted settings
use defaults. Typos are errors, not suggestions.

## Files and URLs

Set `url.app` to the public URL. Use Compose service names for `network.internal`.
Relative paths start at `/app` in the sample deployment. Keep web and worker on the same
archive, database and piece assets.

| Setting          | Default                |
| ---------------- | ---------------------- |
| `storage.root`   | `./archive`            |
| `paths.database` | `./data/luzzle.sqlite` |
| `paths.assets`   | `./assets/pieces`      |

Set `url.luzzle_assets` to serve `/assets/pieces/` from a CDN. `url.app_assets` is for
app assets such as the bundled favicon. Private previews and framework JS/CSS stay on
the app origin. Keep `assets.salt` stable so published asset URLs don't change.

Reference `.env` variables with `${VAR}` (required) or `${VAR:-fallback}` (only if
unset, not if empty). `$$` escapes a dollar sign. See
[when to restart](deployment.md#when-something-is-off).

## Sign-in

No `auth`, no admin access. Choose `credentials` (see the example) or `oidc`, not both.
Use a secret of at least 32 characters (`openssl rand -hex 32`). Changing it signs
everyone out.

For OIDC, set `issuer`, `clientId` and `clientSecret` under `auth.oidc`. Register
`/api/auth/callback/oidc` on your public HTTPS origin.

## Piece types

`pieces` is keyed by archive type. For `*.notes.md` files:

```yaml
pieces:
  notes:
    fields:
      title: title
      date_consumed: date_published
      tags: tags
```

`title` and `date_consumed` are required mappings. `title: title` reads a frontmatter
field; it doesn't print the word “title.” `media` and `attachments` take lists of
selectors. To change how pieces look, see [templates](templates.md).

## Site content

- `content.text.title` and `.description`: the site name and description.
- `pages.home.body` and `pages.feed.about`: local Markdown files.
- `pages.error."404"`, `."4xx"`, `."500"`: set a Markdown `body` or `home: false` to
  hide the home link. Exact `404` takes precedence. Missing copy uses the default; the
  status code stays the same.
- `theme.light`, `.dark`, `.globals`: theme tokens. Quote hex colors, or YAML eats them.
- `ai`: omit to disable generation. With `provider: google`, set `api_key` and
  optionally `model` (default `gemini-3.5-flash-lite`).
- `sync`: see [remote sync](deployment.md#optional-remote-sync).

## Site images

Set `content.images.favicon` (PNG, SVG or ICO) or `.opengraph` (PNG, JPEG, WebP or GIF)
to a readable file under `content/`, up to 5 MiB. Omit either for the bundled image. A
missing custom file returns 404. Piece share images take precedence over the site image.

## Fonts

The browser and worker use Noto Sans and Noto Sans Mono by default. Override either with
a licensed WOFF2 file up to 5 MiB:

```yaml
content:
  fonts:
    mono: ./content/fonts/my-code-font.woff2
theme:
  globals:
    font-mono-name: '"My Code Font"'
    font-mono-weight: "400"
```

Use the font's family and weight (`font-sans-*` for sans). Give different files
different names: the browser sees only `/assets/fonts/<filename>`. Use the exact same
configured path if both roles share a file. A local file overrides the theme's font URL.
Republish to update old PNGs.
