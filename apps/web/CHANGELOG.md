# @luzzle/web

## 0.0.259

### Patch Changes

- e543758: Center standalone Markdown images and Mermaid diagrams that fit on the page. Inline images stay in the text, and wide diagrams still scroll from the start. Republish existing pieces to center their standalone Markdown images. Horizontal scroll hints now appear below the content.

## 0.0.258

### Patch Changes

- ca1263d: Render Mermaid fences in piece Markdown as inline diagrams on public Pages and admin Page previews, without loading a diagram renderer in the browser. If Pele cannot render a fence, show its source and log a warning.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.257

### Patch Changes

- 9d10f83: Render TeX math in Markdown on public piece pages and admin Page previews. Load KaTeX styles and fonts only when the page displays math, and let wide equations scroll within the page.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.256

### Patch Changes

- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.255

### Patch Changes

- Fix changelog formatting and republish the aligned package set.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.254

### Patch Changes

- 2ed7b85: Render `templates.page.file` in the admin Published and Preview Page tabs without JavaScript. Preview uses the selected job’s draft and protected assets; Published uses the same design and assets as the public page.
- fed156b: Render configured icon files on the admin Published and Preview Icon tabs without JavaScript. Published icons use public assets; preview icons use the selected job’s draft data and protected asset URLs.
- dd30b29: Use `templates.opengraph.file` for a trusted Svelte share card in both admin Share tabs and worker-generated PNGs. The demo book now uses its own Open Graph template. Publish again or generate a fresh preview to update a recorded image.
- aff7524: Use the existing poster icon, film page, and poster share card as authored templates in the demo. The demo backdrops now have distinct filenames so publishing keeps both the poster and the backdrop. The Open Graph title-sizing helper is now `helpers.getTitleSizeRem(title)`; its sizing thresholds are unchanged.
- ee696d8: Use authored Svelte files for the existing icon, page, and Open Graph designs for demo snippets, words, articles, recipes, music, video games, and tabletop games. The generic piece type still uses the built-in defaults.
- cf85174: Consolidate listing icon fallback coverage in the renderer test. It checks that a broken icon is logged and leaves its own slot empty without shifting the next icon.
- 95ef423: Simplify template configuration tests: verify a local file and its mapping for each role, then check shared file and mapping restrictions once. Accepted configurations are unchanged.
- a86207a: Remove a duplicate browser visit for a Share card without a recorded PNG. Browser tests still distinguish an absent image from a recorded image that fails to load.
- 1f2079c: The demo book icon is a local Svelte template, not a built-in design.
- c460c37: Use the generic icon when a row falls back. Public piece and search responses report the `default` name and its supported fields.

  Use one standalone `content/templates/props.d.ts` from the demo to author local templates without a source checkout or installed Luzzle packages. The demo keeps the field types for its own YAML mappings in a separate `fields.d.ts`. Both files support editor completion without adding runtime dependencies.

- a252d88: Add a copyable Svelte icon example and local TypeScript prop definitions to the web demo. The example does not change the demo's configured icons.
- 5f944e6: Remove exact pixel-width measurements from the icon viewer browser test. The test still checks that published and preview icons use the correct images without JavaScript.
- 7403c40: Set `pieces.<type>.templates.icon.file` to use a trusted Svelte icon on listings. Omit the role to use the generic default.
- 7ebd145: Render configured external icons at 80px in the homepage’s Latest and Random collections. Rows without an external icon keep their built-in fallback.
- f17be29: Make individual error-page HTTP tests runnable by name. Each scenario prepares its own configuration and Markdown files while sharing one fixture build per suite run.
- 6dbc711: Configure `pieces` as a map keyed by archive type, with `fields` and `templates` under each type. Duplicate keys are rejected.
- 5f4af4a: Render configured external icons on the mixed `/pieces` listing. Configured types without an icon file keep their built-in behavior. Pieces whose type is no longer configured are omitted so the listing does not link to missing pages.
- 6cb99b5: Clarify that the piece template mappers supply fields for the generic defaults, not the authored designs. The worker reads the default Open Graph fields directly; the public `piece.templates` response is unchanged.
- 44a8a13: Rename the web integration test command from `test:templates` to `test:http` to describe how it checks the built application. CI still reuses the production app build for browser tests.
- 5150f94: Support trusted local Svelte designs for public piece detail pages via `templates.page.file`. The demo books use a local page.
- 7687e55: Serve published files at `/assets/pieces/`, leaving `assets` available as a piece type. Private previews use their own URLs.
- 5d72610: Consolidate browser coverage for piece listings around mixed icons without JavaScript and preservation of the server-rendered icon during hydration. Listing behavior is unchanged.
- 06bad1f: Refresh the local archive index from the admin dashboard so Markdown created or edited outside Luzzle appears under Pending publication without publishing anything. The table now shows up to ten pieces. Admin job endpoints share the `/api/admin/jobs/` namespace and progress stream.
- 287caf9: Remove `helpers.getPieceUrl()` from authored templates. The demo article designs display only the mapped source URL, leaving the address field blank when none is supplied. Public piece routes are unchanged.
- c25fa7c: Remove the standalone default icon schema test. The icon schema and its validation behavior are unchanged.
- b98952a: Remove the compiler’s duplicate ID-prefix test. The icon renderer test still checks that two placements of the same icon receive distinct IDs.
- 969d4e2: Remove two preview Share unit tests already covered in the browser: displaying the authored card and keeping the recorded PNG accessible when the card fails to render.
- fc8ed7f: Use a trusted local Svelte file for a custom template or omit the role to get the built-in `default`. See `apps/web/demo/content/templates` for examples. Public piece and search responses report `default` names and supported fields.
- 234950d: Render configured external icons in search results, including type-filtered searches. Results without a configured icon file keep their existing fallback. Search excludes pieces of unconfigured types and preserves filters when redirecting an invalid or empty results page to the first page.
- 5793644: Add a server-side renderer for individual Svelte piece icons. It passes mapped fields and asset helpers to the template and returns scoped CSS for reuse across icons. Existing listings and configuration are unchanged.
- e79fe44: Add a Node-only compiler for trusted, self-contained Svelte templates and include its matching runtime in the production web deployment. The web app now requires Node.js 26 or newer. No routes or configuration options change.
- 1a9685d: Use the same bundled Noto Sans and Noto Sans Mono fonts in the browser and generated Open Graph cards. Sites can override either face with a local WOFF2 file. Share PNGs respect the configured root size and preserve highlighted snippet lines without extra gaps.
- 44c8f46: Replace the template migration guide with a short reference for configuring authored designs and applying edits.
- ac8a8d1: Render configured icons on tag listings and replace the “more” button with bookmarkable previous and next pages that work without JavaScript. Tag-filtered `/api/pieces` requests now exclude unconfigured piece types just like the listing.
- 19bf56f: Add a server-side file cache for trusted Svelte templates. Concurrent loads of the same file share one compilation, and callers can opt to reload edited templates.
- cdf89d4: Reduce repeated status and Accept-header combinations in the error-page HTTP tests. Keep distinct checks for matched pages, unmatched URLs, exceptions, endpoints, framework data, and form actions.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.253

### Patch Changes

- b64a869: Let short sidenotes fit their content on narrow screens. Add a quiet “Sidenote X” label and a separate close button, while keeping longer notes scrollable. Republish existing pieces to regenerate their sidenote controls.
- c60b040: Show formatted sidenotes with clickable links in the desktop margin. Click a superscript to jump to and highlight its note without moving it out of the margin. Notes with more content after the first paragraph expand in place with Read more. These interactions work without application JavaScript. Republish existing pieces to regenerate their sidenotes.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.252

### Patch Changes

- 7245f3e: Add a direct Public page link to the editor’s View menu, alongside Preview draft and Published details.
- 27ffc5b: Polish recipe cards and refine the share image templates for recipes, snippets, and notes.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.251

### Patch Changes

- cd78d70: Show HTML and Image sections in Share views for comparing the selectively loaded browser Open Graph composition with the responsive recorded Takumi PNG. Keep the generated image available without JavaScript, clickable for full-size inspection, with publication versioning and private preview asset URLs preserved. Use centered, theme-colored loading spinners for Page, Icon, and Share previews, with accessible labels and reduced-motion support.
- 4cd4f1d: Load only the selected Page and Icon templates in authenticated admin viewers. Published and job-based Preview views now have dedicated URLs; their Page/Icon content requires JavaScript, while Overview, PNG Share, and public pages retain server rendering.
- 654ce61: Simplify the development launcher and remove its unused production build-at-startup path and obsolete piece-type environment-file script. Production continues to start prebuilt output through its existing launcher. Consolidate overlapping launcher tests while retaining origin validation, startup ordering, and configuration replacement coverage.
- 307ed3b: Give each mounted editor its own language-assistance connection, await initialization before attaching it, and close pending connections when navigating away. Retry once automatically, provide a local Retry action after failure, and reconnect using the current unsaved buffer without recreating the editor or changing Save behavior.
- 190badb: Show recorded Open Graph PNGs alongside the browser HTML composition in published and preview Share views. Images fit mobile and desktop screens and open directly in a new tab when clicked. Published image URLs include the publication timestamp so republishing does not reuse a stale browser-cached image. Report missing images independently of the browser composition.
- 3126e96: Generate public page and icon route adapters from the template package's existing catalogs before development, builds, and type checks. Keep generated adapters out of version control while preserving direct component imports, shared server loaders, public URLs, and runtime template selection without reading site configuration during generation. Provide a cleanup command that removes only marked generated adapters, preserving shared layouts and handwritten files.
- 1fa700f: Load only the icon templates used by the mixed all-pieces index and the home page's latest/random collections in the browser, while preserving server-rendered titles, links, pagination, and home Markdown. Reserve card space so icons can load without shifting surrounding content. Show a small, static puzzle-piece placeholder until each icon loads. Type-specific listings and individual public piece pages retain their server-rendered designs.
- 66d7548: Load search-result icon templates in the browser instead of importing the full icon catalog. Preserve server-rendered forms, titles, links, filters and pagination, with the existing static puzzle placeholder for loading, failure and no-JavaScript browsing.
- 589e608: Load tagged-piece icon templates lazily while retaining server-rendered titles and links. Preserve hover behavior without remounting icons.
- 7c1ae7d: Move client template loading and shared component contracts into the template package. Keep application loading/error UI, navigation and asset policies in web, with unchanged template selection and rendering behavior. Replace template style checks and duplicated rendering matrices with focused package content tests and application behavior checks.
- 15bf951: Use a transparent, theme-colored navbar on snippet pages, matching note pages.
- 84907f1: Remove the legacy public page entrypoint and unused eager template renderers now that configured piece URLs use generated, template-specific server-rendered routes. Preserve metadata and loading behavior, and keep the public edit-source shortcut in application chrome rather than template routing. Unknown or malformed public paths continue to use framework error handling.
- e6ca883: Restore HTTP(S) URL shorthand in editor asset fields on Save using the existing attachment machinery. Ordinary saves remain unchanged; URL-converting saves rewrite frontmatter with local asset paths while preserving the body. Update an unchanged editor with saved text, leave newer drafts alone, and preserve the draft when downloads fail.
- 1fa700f: Render type-specific piece listings through dedicated icon-template routes so SvelteKit delivers only the selected icon styles while preserving server-rendered cards, public URLs, and pagination. Derive icon routing from runtime YAML using the same selection rules as field hydration, and redirect direct internal route visits to the canonical public listing.
- 4cd4f1d: Load only the required icon styles on individual public piece pages through native component dependency splitting. Small styles remain automatically inlined by SvelteKit.
- 646a103: Centralize public piece and listing data loaders for reuse by template layouts instead of repeated per-template server adapters. Preserve public URLs, canonical redirects, metadata, and listing filters while keeping direct component imports in each template route.
- 4c8d000: Use dedicated routes for public page templates so SvelteKit selects their assets while preserving public URLs and runtime YAML selection. Pass the YAML-derived public template-name map through SvelteKit's runtime bootstrap, avoiding routing lookup requests and custom browser metadata. Upgrade Vite to fix stylesheet readiness during client navigation.
- 0ec97bd: Allow an optional server-side ai.model setting for metadata and body generation. Omitted or blank values use core's shared default, and model changes require only a web restart. Keep model selection out of browser requests and public configuration.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.250

### Patch Changes

- a151058: Stop loading application YAML and secrets during Vite/Svelte configuration discovery. Preserve configured Docker development networking through the existing startup manager, without changing production startup.
- 3798150: Let page templates own navbar rendering and colors through a required helpers.navBar render function. Note pages, including words pieces, use a continuous theme background; other templates retain their palette-based navigation.
- e8bcf3f: Split the admin dashboard's recent pieces into recently published and pending publication lists, with a status column distinguishing drafts from unpublished Markdown changes.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.249

### Patch Changes

- e666e04: Share a compact step-log layout between Publish and Preview, with step/status in the header and line count, elapsed seconds and a compact scroll lock below the output. Keep Publish logs visible without a disclosure.
- 2be09b7: Clarify saved and published editor states in the bottom status bar, with a grouped More menu on desktop and an accessible bottom sheet on phones. Share Publish/Unpublish progress and non-destructive status refresh, retain explicit Save and Publish, and toggle Vim through the menu instead of a keyboard shortcut. Save preserves the exact source without reloading the editor; an explicit Format action edits the buffer without saving.
- 86cfa8c: Require fields.highlight selectors for attachment highlighting. Skip oversized, NUL-containing or invalid UTF-8 sources and oversized generated HTML, leaving original attachments downloadable.
- d00bfe0: Let inline code flow with prose without forced italics, retaining its background, padding, and rounded corners. Fenced code blocks are unchanged.
- ad1ff19: Show clickable, three-line desktop sidenote previews with viewport-fitted native popovers. Keep scrollable bottom sheets on phones and tablets, with native keyboard controls, Escape and outside-click dismissal, and no application JavaScript.
- eed0a54: Show sidenotes as native bottom sheets on phones and tablets, with whole-sheet scrolling, a subtle backdrop, and the note number as a close button. Keep visible margin notes on wide screens without application JavaScript.
- 0766d05: Connect Published and Preview overviews and offer fresh saved-source previews when a preview fails or expires.
- f97e032: Preserve paragraph breaks in Markdown quotes, leave italics to authored emphasis, and use a thinner border with body-relative padding while retaining the background, rounded corners, and shadow.
- 8af42a2: Resolve registered asset links and images in Markdown to preview or public original-file URLs.
- 9446be6: Restore configured responsive browser font sizing while keeping Open Graph typography fixed.
- d9f21ef: Keep fenced code and wide tables within the reading column and let readers scroll them horizontally without widening the page. Tables use their natural width, capped at the column width.
- 72647d8: Give rendered Markdown shared prose typography and simplify the note page's headline scale and reading-column gutters.
- 73615eb: Share one filename-based publishing pipeline for individual pieces and archive selections. Read saved Markdown when the worker runs. Publish one piece through the existing endpoint without publishing or pruning unrelated pieces, copying only its generated files.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.248

### Patch Changes

- 79d3e90: Give sign-in a responsive branded card, consistent credential and single sign-on forms, clear error and pending states, and simple return/theme controls instead of the public search navbar. Keep client-side authentication and validated redirects unchanged.
- b89f433: Center custom homepage Markdown below the navigation when both latest and random sections are disabled, while preserving normal layouts when either section is enabled.
- 66dc919: Show dashboard piece types in a compact table while retaining their names, counts, browse links and type-specific create actions.
- e730e6f: Show a usable search form on unfiltered `/search` visits, sharing controls with the navbar dialog. Keep filtered pages results-only, preserve dialog drafts between openings, and skip querying and hydrating pieces until filters are provided.
- a9151cc: Start previews through an explicit POST action instead of page loading or link preloading. Merge replayed preview logs by identity and show the latest attempt of each phase so working previews do not fail with duplicate rendering keys.
- 4ec5e52: Keep asset editor drafts scoped to their file, reset tag pagination when loaded results change, and ignore obsolete pagination and health-probe responses. Make preview destinations reactive while preserving each job's live progress.
- 8f3f312: Share worker-generated preview files with the web service through a read-only preview mount in the production Compose examples. Document the directory setup and mount update required for existing deployments.
- 2c1c0e0: Use the shared up-left navigation icon instead of the sign-in page's text back link, preserving its home destination, accessible label and keyboard focus with a 44px hit target.
- 68c1dd6: Use compact sign-in typography, card sizing and form spacing while preserving themed colors and fonts, 16px credential inputs, 44px controls and existing authentication behavior. Leave public-site typography unchanged.
- 2c66a44: Use softer, near-white surface containers in the default light palette and the bundled demo. Preserve dark palettes, accent colors and existing focus behavior.
- 99f793f: Use the same responsive icon viewport for Preview and Published views, scaling each complete composition uniformly instead of shrinking its individual parts on narrow screens.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.247

### Patch Changes

- 3495dda: Support local WOFF2 via `content.fonts.sans` for browser text and worker OG images. Serve configured images and fonts at `/assets/{role}/{filename}` using URL-encoded basenames and revalidation. Reread files on use; only config changes need a restart. Preserve bundled defaults when omitted.
- 176970b: Serve the bundled, template-aware editor schema publicly at `/schema.json`, and point the configuration example at the deployed endpoint.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

## 0.0.246

### Patch Changes

- 71e9393: Load the optional search dialog after page load during idle time, retaining the normal search link until the dialog is ready or if loading fails.
- 64524a7: Allow runtime configuration of the site favicon and default Open Graph image without replacing bundled static files. Piece-specific Open Graph images remain unchanged.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
  - @luzzle/web.templates@0.0.1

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

- 65f2ffe: Customize distinct 404, remaining 4xx and server-error pages with Markdown through
  `pages.error`, including independent recovery-link controls. Use native Kit 3
  error handling, lazy selected-file caching and safe built-in fallback without
  changing HTTP statuses, API responses or healthy-page payloads.

  **Upgrade:** replace legacy `content.component.404` and `.error` source paths with
  `pages.error` settings. The `500` presentation covers all 5xx responses while
  preserving their actual status; 404 remains independent of other 4xx copy.

- 123b503: Simplify the editor toolbar to Save and More, with Publish/Attach in the menu,
  a Saved preview link and clear dirty/publication status. Fill the remaining
  viewport and scroll the document internally, including edge-to-edge mobile
  editing. Preserve newer drafts during saves, refreshes and publication updates.
  Keep creation fields and Combobox text editable as defaults change, and make
  recent dashboard rows fully clickable.
- 3dbf10c: Align development and CI on Node 26, pnpm 11.2.2, TypeScript 6 and Vitest 4.
  Keep web, worker and template Svelte versions aligned at 5.57.3. Preserve the
  LSP executable's `dist/index.js` layout and exclude CLI test mocks from production
  builds. Include untested production files in coverage without lowering thresholds.
  CLI command behavior, core APIs and the archive format are unchanged.
- b20ce15: Upgrade OpenWorkflow to 0.11.0, using native backend/lifecycle ownership and
  ordered worker resource shutdown. Schedule expired preview-file and application
  progress/log cleanup with durable cron jitter near 02:00 UTC instead of startup
  runs or process-local timers. Preserve active jobs and OpenWorkflow engine
  history; application cleanup does not purge engine job records.
- 8ec14ec: Ship a prebuilt, author-independent web image that reads YAML at startup without
  rebuilding the application. Discover piece types at runtime, keep framework
  JavaScript/CSS same-origin, and apply configured asset prefixes to CSP without
  relaxing native CSRF checks. Development images need no host npm credentials;
  configuration-directory mounts support atomic saves without adding hot reload.

  **Upgrade:** use the published-image Compose/config examples and deploy the web
  stack together. `url.app_assets` affects app-owned static files, not framework
  chunks. Rebuild/recreate existing checkout-based containers for the new image
  and config-directory layout; config changes thereafter require restart, not an
  app build. Back up archive/data and let active jobs finish before upgrading.

- 44e8385: Choose pending additions and updates in a consistent publishing table with
  separate edit links, local/remote checks, retained results and a fresh check
  before retrying. Keep unselected work pending while still applying global
  removals and schema housekeeping. Capture audited selections and hashes across
  worker retries, and deduplicate replayed progress logs. Omitted selections retain
  publish-all behavior.
- 7af4430: Customize the home introduction and feed explanation with ordinary Markdown,
  with independent latest/random lists and subscription controls. Generate configured
  site/editor CSS once at startup and load configured editor palettes through
  Shiki's lazy registry without shipping Shiki to the browser.

  **Upgrade:** replace `content.component.root` and `.feed` Svelte source paths with
  `pages.home.body` and `pages.feed.about`. Markdown is server-rendered without raw
  HTML, authored helpers or asset processing. Paths follow the supplied config
  file; restart after changing configuration or cached Markdown.

- 18761d5: Migrate the web application to SvelteKit 3.1.1, adapter-node 6 and Vite 8. Use
  native configuration, error props, JSON responses and refresh APIs. Resolve
  internal navigation through typed routes while preserving encoded filenames,
  editor drafts and shallow-navigation state. Prepare the development image's
  Kit-generated directory for its configured non-root user.
- 55cb722: Select independent built-in icon, page and Open Graph templates through YAML,
  with nine named choices per role and poster-style defaults. Map metadata into
  template-owned fields, including structured lists and snippet assets; missing
  or null optional values use defaults without hiding invalid mappings. Archive
  types remain independent of presentation choices. The worker retains native
  runtime OG compilation, caching and PNG rendering.

  **Upgrade:** replace `pieces[].components` Svelte source paths with
  `pieces[].templates` selections and role-specific mappings. Executable author
  Svelte sources are no longer supported.
  Restart web/worker after changing mappings, then edit/save and republish affected
  pieces when regenerated OG assets are needed.

- 6458f9c: Add inline Unpublish to the editor's More menu, with progress and failure
  feedback that preserves drafts. Withdraw the public record and attempt exact
  local/configured-remote deletion of recorded, unshared generated files, including
  copy-mode assets. Preserve archive originals and assets still used by other
  pieces; retain configured rclone flags. Unpublish is one attempt, without
  automatic replay or rollback, and requires a fresh publication check afterward.
  Cleanup can fail after the public record has been removed.
- Internal dependency versions remain unchanged: `@luzzle/web.db`,
  `@luzzle/web.pieces` and `@luzzle/web.templates` remain at `0.0.1`.

## 0.0.244

### Patch Changes

- 9e5e21b: Generate attachment copies during preview and use only worker-generated attachment references, while preserving image fallbacks.
- 1ccb6d7: Reset Preview state, navigation links, and progress-stream observation when the job changes during client-side navigation, while preserving state across tabs of the same job.
- 7fae03e: Automatically focus the admin Markdown editor when it mounts.
- f245075: Add a Published piece viewer and align Preview with shared Overview and composition-only Share views, including inline output inspection. Replace legacy Live/OG navigation with View → Published / Preview and Share.

  Record successful per-piece publication times, sync saved Markdown to its index, and compare indexed and published hashes.

  Restrict public and Preview asset file access to validated directories, including resolved symlink targets.

- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1

## 0.0.243

### Patch Changes

- 3735b03: Only rewrite `.assets/` Markdown destinations to the admin asset editor; keep other links pointed at their authored URLs.
- d931e3a: Recognize HTTP(S) asset URLs regardless of scheme capitalization when saving piece source, converting them to local assets before validation.
- 25e79ff: Offer a publish shortcut for new or stale pieces that opens the site-wide publish page and automatically checks for changes.
- 094e73c: Simplify the dashboard publish card to show a compact relative time or "never" above the "last published" label.
- 4ebf90d: Report YAML configuration syntax failures as `ConfigError` issues with the parser category and one-based line/column, without quoting source text.
- 71d40d3: Use the configured Shiki light/dark themes for source and asset editor palettes instead of fixed Gruvbox colors. Keep native CodeMirror highlighting and editing behavior, with a bounded Markdown/YAML color mapping and no Shiki tokenizer in the browser.
- 63f11c7: Keep the publish report on its loading state until the current run's results have refreshed, rather than briefly displaying results from a previous run.
- 039bec5: Generate one or more metadata fields, or append to the Markdown body, directly from the source editor. Metadata generation starts with all fields selected and the field picker focused. Generation shows inline progress and applies one undoable, unsaved document update. Creation stays a simple create-and-edit flow; the separate generator page is retired.

  The core generation APIs are `generatePieceFrontmatter` and `generatePieceBody`, with `FrontmatterGenerationRequest` describing a metadata request. The CLI assistant calls `generatePieceFrontmatter` directly; the obsolete `pieceFrontMatterFromPrompt` export is removed. Command options and final-only output are unchanged.

  Allow HTTP(S) asset URLs in generated content and resolve them on Save. Preserve strict stored-piece validation. Share SSE transport without sharing generation and workflow progress screens.

- 31a6865: Add opt-in Vim keybindings to source and text-asset editors, toggled with Ctrl+Alt+V and remembered in the browser. Keep Standard as the default, show the current keybinding mode in a quiet editor footer, retain configured editor colors, and finish Vim input before applying generated content. Saving and navigation continue to use the existing application controls.
- e940b09: Show generation failures in the admin UI without creating a piece when generation fails, preserve retry inputs, and report errors when saving reviewed generated content.
- b57b93b: Show the admin shortcut only on the home page, and use the home arrow as the sole left navigation icon on other public pages. Remove the redundant gear shortcut from piece listings.
- b194368: Set a five-minute Google SDK request timeout and a seven-minute Nginx read timeout for admin generation routes so SDK timeouts can display an application error instead of a gateway timeout page.
- a29898c: Upgrade OpenWorkflow to 0.9.2 and serialize publish and audit check-and-enqueue requests within one web process. Check the latest five runs per workflow through the SDK, retain active-run conflict responses and audit checks, and release admission on enqueue failure. Older active runs outside that window are not detected.
- 9510636: Include failed-piece details in publish results while continuing healthy work and CDN/cache phases. Report completed batches with asset failures as partial in progress streams and show an explicit error summary instead of Published successfully, including on reload. Preserve ordinary success and legacy outcomes; encode piece links correctly.
- 671a7db: Track successfully published Markdown content hashes so Check and Publish can find unfinished pieces after indexing has already advanced. Record success only after asset, CDN, and cache phases finish, leaving failed pieces pending for a later publish. Initialize existing web rows from their indexed hashes during migration. Deploy after existing publish jobs have finished; older interrupted jobs must not resume across this upgrade.
- e5d1b69: Remove the unused standalone `POST /api/admin/preview` endpoint. UI preview submission through the page loader and the preview progress stream remain unchanged.
- 13cfc5e: Use OpenWorkflow SDK APIs for workflow metadata reads in publish/preview pages, dashboard, connectivity checks and progress streams. Preserve existing payload shapes and step-attempt ordering, remove the unused numeric job-ID lookup and the web's raw queue connection, and keep retention cleanup SQL unchanged because the SDK has no purge API.
- 4bcfba2: Show only one left navigation icon in admin: the home arrow on the dashboard and the admin link on other pages.
- cc2940e: Migrate the shared `@luzzle/web.config` contract used by `@luzzle/web` to TypeBox-authored schemas, inferred TypeScript types, and runtime defaulting/validation. Remove config's AJV and json2ts machinery; core retains AJV for piece schemas. Keep one generated editor artifact at `src/lib/config/web.config.schema.json`, preserving existing YAML modelines, and remove the former strict `schema.json`.

  This is a breaking configuration migration in 0.x:

  - Omit `auth` for a public-only site with admin access disabled. When configured, remove `auth.enabled` and `auth.type`, select exactly one of `credentials` or `oidc`, and explicitly supply a nonempty `secret` plus nonempty provider credentials. OIDC `name` still defaults to `Single Sign-On`; no new session-secret length minimum is imposed.
  - Omit `ai` to disable generation, or explicitly supply `provider: google` and a nonempty `api_key`. Auth and AI environment references must be written explicitly in YAML.
  - Missing `${VAR}` references anywhere now fail loading with variable-name/field-path diagnostics rather than secret values. `${VAR:-fallback}`, `$$` escaping, single-pass string expansion, and empty environment values counting as present remain supported. Resolved values are validated at runtime; the editor cannot inspect deployment variables.

  Update configuration and deployment documentation for input defaults versus resolved types, authentication and AI migration, actual `storage.root`/sync settings (no `builder`), path resolution, and standalone editor-schema generation via `build:external-schema`.

  The release is recorded against `@luzzle/web` because repository Changesets policy excludes the internal-only `@luzzle/web.config` package from versioning.

- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1

## 0.0.242

### Patch Changes

- b6d238a: Fix keyboard navigation in the create form's directory/type combobox: arrow keys stopped working after typing a filter letter, caused by an upstream bits-ui bug (fixed in 2.19.1) where custom item filtering desynced the internal highlighted-item tracking. Also disable the input's browser autocomplete, which was competing with the combobox's own accessible listbox for arrow-key/Enter handling.
- 0ccbcb6: Fix the editor's kebab menu rendering behind other floating content (bits-ui was reading z-index off the wrong element) and add a "live" menu item that opens the piece's public page in a new tab when one exists. "preview" is now hidden once the draft matches what's already live, since there'd be nothing new to preview.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1

## 0.0.241

### Patch Changes

- fc467ac: Add an admin dashboard (`/admin`, replacing the old redirect to the create form) showing piece/asset stats, recently-edited pieces, and setup status, plus an `/admin/health` page with live checks (storage, worker, auth issuer, archive/cdn sync, AI key) that can each be re-run on demand. Archive/cdn checks run through a new `TestConnectivity` worker workflow since the web app has no rclone binary or credentials of its own.
- 12a291b: Replace the hardcoded ▼ arrow in the `Combobox` component and the search dialog's type `Select` with a shared `ph:caret-up-down` icon, and fix the combobox trigger button only showing the currently selected item instead of the full list.
- 28082fb: Replace the directory and type dropdowns on the piece create form with a searchable combobox (new shared `Combobox` component built on bits-ui), so directories and types can be filtered by typing instead of scrolling a plain select.
- f5940ed: Fix an intermittent bug where saving a newly generated/created piece and being redirected back to its source editor could show stale pre-save content (edits appeared lost, though they were saved correctly). Caused by SvelteKit reusing a hover-preloaded page fetched before the save completed; `invalidateAll()` is now called before navigating away on save.
- a75fe89: Manage local dev secrets and docker compose tasks with mise + fnox instead of a plain `.env` file, so dev credentials have safe placeholder defaults committed alongside the config.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1

## 0.0.240

### Patch Changes

- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1

## 0.0.239

### Patch Changes

- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1

## 0.0.238

### Patch Changes

- Include @luzzle/web.proxy and @luzzle/web.lsp in the synchronized release group.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1

## 0.0.237

### Patch Changes

- Fix Woodpecker CI YAML parsing for tag version extraction.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1

## 0.0.236

### Patch Changes

- 66f2919: Add support for configurable OIDC provider name (defaulting to "Single Sign-On"), state verification checks in OIDC provider, and updated signin page UI.
- @luzzle/web.db@0.0.1
  - @luzzle/web.pieces@0.0.1
