# Piece templates

Choose a local Svelte file for `icon` (listings), `page` (detail) or `opengraph` (Share
HTML and PNG). Leave out any role you don't want to customize. The built-in fallback is
`default`.

```yaml
pieces:
  books:
    fields:
      title: title
      date_consumed: date_read
      media: [cover]
    templates:
      icon:
        file: ./content/templates/book/icon.svelte
        mapping: { image: cover }
```

`fields` on the piece type tells Luzzle what to process. The role's `mapping` tells the
template what to display: here `fields.image` gets the `cover` value. Use the asset
helpers so previews work too.

Templates run on the server. Use files you trust. **Type-only imports are allowed;
runtime imports, including other Svelte components, are not.** No custom build. Mount
files in web, and mount Open Graph files at the same path in worker. Relative file paths
start at the service's working directory (`/app` in Docker).

Copy the demo's [props.d.ts](../../apps/web/demo/content/templates/props.d.ts) for
editor types. See the [demo config](../../apps/web/demo/config/config.yaml) and
[templates](../../apps/web/demo/content/templates) for working designs.

## Applying edits

Restart web for icon or page changes. Restart web and worker for Open Graph or YAML
changes. [Clear cached public pages](deployment.md#clear-cached-public-pages) when those
pages change. Generate a fresh preview or republish to replace a recorded PNG.
