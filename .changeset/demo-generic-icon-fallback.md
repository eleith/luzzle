---
'@luzzle/web': patch
---

Use the generic icon when a row falls back. Public piece and search responses report the `default` name and its supported fields.

Use one standalone `content/templates/props.d.ts` from the demo to author local templates without a source checkout or installed Luzzle packages. The demo keeps the field types for its own YAML mappings in a separate `fields.d.ts`. Both files support editor completion without adding runtime dependencies.
