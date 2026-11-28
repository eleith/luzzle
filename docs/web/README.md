# Luzzle on the web

Your Markdown archive, with a front door and an editor.

- [Deployment](deployment.md) — get it running.
- [Configuration](config.md) — make it your site.
- [Templates](templates.md) — make it look like your site.
- [Development](development.md) — change Luzzle itself.

## Edit and publish

Set up [sign-in](config.md#sign-in) and open `/admin`.

- **Save** writes Markdown. It does not publish. URLs in asset fields are downloaded and
  replaced with local paths; that can rewrite the frontmatter formatting.
- **More → View → Preview draft** renders the saved file privately. Save first.
- **Publish** in the editor publishes just that piece. Use **More → Publish** to rebuild
  a piece whose Markdown hasn't changed.
- **Refresh index** on `/admin` finds Markdown added or edited outside Luzzle. It
  doesn't publish or sync with a remote. The table shows the ten most recent pending
  pieces at most.

Use `/admin/publish` for a batch. **Check** looks at the local archive. **Sync & Check**
syncs with the remote first. Neither publishes. Select the additions and edits you want,
then publish. The worker reads the saved files when it runs, not when you checked.

**Batch publishing also applies all pending removals and schema changes**, regardless of
selection. A rename counts as a removal and an addition.

## Share

In the **Share** tab, **HTML** uses the current template and **Image** shows the PNG
recorded at preview or publish time. Changed the template? Generate a new preview or
republish. HTML and the PNG are rendered by different engines; they won't always look
identical.

Prefer Vim? Turn it on under **More**. `:w` and `:wq` both save without leaving the
editor.
