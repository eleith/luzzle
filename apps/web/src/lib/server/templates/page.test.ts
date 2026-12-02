import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { validateConfig } from '@luzzle/web.config'
import { configSchema } from '@luzzle/web.templates/config'
import { expect, test } from 'vitest'
import { publishedPiece } from '#lib/pieces/viewer/fixtures/published.js'
import { preloadAuthoredPages, renderPiecePage } from './page.js'

const markedHtml =
	'<section class="markdown" data-luzzle-math><span class="katex">x</span></section>'

function markdown(content: string, transformation = 'markdown') {
	return {
		asset_key: publishedPiece.key,
		transformation,
		asset_path: null,
		mime_type: 'text/html',
		content
	}
}

const noteWithMath = { ...publishedPiece, note: 'Raw note', assets: [markdown(markedHtml)] }
const fallbackWithMath = { ...publishedPiece, note: markedHtml }

test.each([
	{ name: 'detects math in the generated note', piece: noteWithMath, hasMath: true },
	{
		name: 'ignores math in a metadata field',
		piece: { ...noteWithMath, assets: [markdown(markedHtml, 'markdown.description')] },
		hasMath: false
	},
	{
		name: 'ignores stale assets for an empty note',
		piece: { ...noteWithMath, note: '' },
		hasMath: false
	},
	{ name: 'checks the raw fallback note', piece: fallbackWithMath, hasMath: true },
	{
		name: 'prefers the generated note over the raw fallback',
		piece: { ...fallbackWithMath, assets: [markdown('<p>Generated note</p>')] },
		hasMath: false
	}
])('the built-in page $name', async ({ piece, hasMath }) => {
	const config = validateConfig({})
	expect(await renderPiecePage(piece, [], config)).toEqual({ renderedPage: null, hasMath })
})

test('a stateful page cannot leak draft data or job assets into a public render', async ({
	onTestFinished
}) => {
	const dir = await mkdtemp(join(tmpdir(), 'page-cache-'))
	onTestFinished(() => rm(dir, { recursive: true, force: true }))
	const file = join(dir, 'page.svelte')
	await writeFile(
		file,
		`<script module>let firstTitle;</script>
		<script>let { piece, helpers } = $props(); firstTitle ??= piece.title;</script>
		<a href={helpers.getPieceAssetUrl('cover', 'image.original')}>{firstTitle}</a>
		{#if piece.title === 'Draft'}{@html helpers.getPieceAssetContent(piece.key, 'markdown.description')}{/if}`
	)
	const config = validateConfig(
		{
			url: { app: 'https://app.example', luzzle_assets: 'https://cdn.example' },
			pieces: {
				books: {
					fields: { title: 'title', date_consumed: 'date' },
					templates: { page: { file: relative(process.cwd(), file) } }
				}
			}
		},
		{},
		{ schema: configSchema }
	)
	await preloadAuthoredPages(config)
	const piece = {
		...publishedPiece,
		assets: [...publishedPiece.assets, markdown(markedHtml, 'markdown.description')]
	}
	const { renderedPage: preview, hasMath: draftHasMath } = await renderPiecePage(
		{ ...piece, title: 'Draft' },
		[],
		config,
		{
			mode: 'preview',
			appUrl: config.url.app,
			job: 'private-job'
		}
	)
	expect(preview?.html).toContain('Draft')
	expect(preview?.html).toContain('/admin/preview/private-job/asset/published/cover.jpg')

	expect(draftHasMath).toBe(true)

	const { renderedPage: published, hasMath: publicHasMath } = await renderPiecePage(
		{ ...piece, title: 'Public' },
		[],
		config
	)
	expect(publicHasMath).toBe(false)
	expect(published?.html).toContain('Public')
	expect(published?.html).not.toContain('Draft')
	expect(published?.html).toContain('href="https://cdn.example/')
	expect(published?.html).not.toContain('private-job')
})
