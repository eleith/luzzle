# @luzzle/web.proxy

## 0.0.259

## 0.0.258

## 0.0.257

## 0.0.256

## 0.0.255

## 0.0.254

### Patch Changes

- 7687e55: Serve published files at `/assets/pieces/`, leaving `assets` available as a piece type. Private previews use their own URLs.

## 0.0.253

## 0.0.252

## 0.0.251

## 0.0.250

## 0.0.249

## 0.0.248

## 0.0.247

### Patch Changes

- 3495dda: Support local WOFF2 via `content.fonts.sans` for browser text and worker OG images. Serve configured images and fonts at `/assets/{role}/{filename}` using URL-encoded basenames and revalidation. Reread files on use; only config changes need a restart. Preserve bundled defaults when omitted.

## 0.0.246

### Patch Changes

- da9f190: Cache public font files in browsers for one year in production, while keeping development fonts uncached. Rename font files and update their configured URLs when replacing them.

## 0.0.245

### Patch Changes

- 09d3171: Replace Auth.js with stateless Better Auth for YAML credentials and OIDC. Keep
  protected pages, APIs, preview assets and LSP authorization private and uncached;
  return JSON authentication errors for non-navigation requests and preserve
  validated local sign-in destinations.

  **Upgrade:** existing sessions require signing in again. Configure a resolved
  auth secret of at least 32 characters and register `/api/auth/callback/oidc` with
  the OIDC provider. Sessions last seven days without rolling renewal. `url.app`
  is the sole public-origin authority; separate auth URL environment overrides
  are no longer used. Deploy matching web/proxy versions: session verification
  moves to `/api/session/verify`. Public-only sites still need no auth secret.

## 0.0.244

## 0.0.243

### Patch Changes

- 039bec5: Generate one or more metadata fields, or append to the Markdown body, directly from the source editor. Metadata generation starts with all fields selected and the field picker focused. Generation shows inline progress and applies one undoable, unsaved document update. Creation stays a simple create-and-edit flow; the separate generator page is retired.

  The core generation APIs are `generatePieceFrontmatter` and `generatePieceBody`, with `FrontmatterGenerationRequest` describing a metadata request. The CLI assistant calls `generatePieceFrontmatter` directly; the obsolete `pieceFrontMatterFromPrompt` export is removed. Command options and final-only output are unchanged.

  Allow HTTP(S) asset URLs in generated content and resolve them on Save. Preserve strict stored-piece validation. Share SSE transport without sharing generation and workflow progress screens.

- b194368: Set a five-minute Google SDK request timeout and a seven-minute Nginx read timeout for admin generation routes so SDK timeouts can display an application error instead of a gateway timeout page.

## 0.0.242

## 0.0.241

## 0.0.240

## 0.0.239

## 0.0.238

### Patch Changes

- Include @luzzle/web.proxy and @luzzle/web.lsp in the synchronized release group.
