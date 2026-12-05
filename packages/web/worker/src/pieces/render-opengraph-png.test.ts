import { describe, test, expect, afterAll, beforeAll, beforeEach, vi } from 'vitest'
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import type * as FileSystem from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { validateConfig } from '@luzzle/web.config'
import type { TemplateConfig } from '@luzzle/web.templates/config'
import type { PublicWebPiece, PublicWebPieceAsset } from '@luzzle/web.pieces'
import { loadOpengraphFonts } from './opengraph-fonts.js'
import { renderOpengraphPng } from './render-opengraph-png.js'
import { processMarkdown } from '../transforms/markdown/engine.js'
import { ImageResponse } from 'takumi-js/response'
import type * as TakumiResponse from 'takumi-js/response'

vi.mock('takumi-js/response', async (importOriginal) => {
	const actual = await importOriginal<typeof TakumiResponse>()
	return {
		...actual,
		ImageResponse: vi.fn(function (...args: ConstructorParameters<typeof actual.ImageResponse>) {
			return new actual.ImageResponse(...args)
		}),
	}
})

vi.mock('node:fs', async (importOriginal) => {
	const actual = await importOriginal<typeof FileSystem>()
	return { ...actual, readFileSync: vi.fn(actual.readFileSync) }
})

const TEMP_DIR = path.join(import.meta.dirname, 'temp-render-fixtures')

const makeConfig = (): TemplateConfig => {
	const config: TemplateConfig = validateConfig({
		pieces: { books: { fields: { title: 'title', date_consumed: 'date' } } },
	})
	config.paths.config = path.join(TEMP_DIR, 'config.yaml')
	config.paths.assets = './assets'
	config.paths.static = './static'
	config.pieces.books.templates = {
		icon: { name: 'default' },
		page: { name: 'default' },
		opengraph: {
			name: 'default',
			mapping: { image: 'cover', backdrop: 'background', director: 'author', dateReleased: 'released', runtime: 'minutes' },
		},
	}
	return config
}

const onePixelPng = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
	'base64'
)

const makePiece = (assets: PublicWebPieceAsset[] = []): PublicWebPiece => ({
	id: '1',
	key: 'k1',
	title: 'Luzzle Book',
	slug: 'luzzle-book',
	type: 'books',
	date_added: 1,
	metadata: { title: 'Luzzle Book', cover: 'img-key', background: 'backdrop-key', author: 'Ada' },
	assets,
})

function expectPng(buffer: Buffer) {
	expect(Buffer.isBuffer(buffer)).toBe(true)
	expect(buffer.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
	expect(buffer.readUInt32BE(16)).toBe(1200)
	expect(buffer.readUInt32BE(20)).toBe(630)
}

beforeAll(() => {
	mkdirSync(TEMP_DIR, { recursive: true })
})

beforeEach(() => {
	vi.clearAllMocks()
})

afterAll(() => {
	rmSync(TEMP_DIR, { recursive: true, force: true })
})

describe('pieces/render-opengraph-png', () => {
	test('keeps configured fonts and fixed root sizing in the PNG renderer', async () => {
		const config = makeConfig()
		const bundledDir = path.resolve(import.meta.dirname, '../../../../../apps/web/static/fonts')
		const sans = readFileSync(path.join(bundledDir, 'noto-sans.woff2'))
		const mono = readFileSync(path.join(bundledDir, 'noto-sans-mono.woff2'))
		writeFileSync(path.join(TEMP_DIR, 'local-sans.woff2'), sans)
		writeFileSync(path.join(TEMP_DIR, 'local-mono.woff2'), mono)
		config.content.fonts = { sans: './local-sans.woff2', mono: './local-mono.woff2' }
		Object.assign(config.theme.globals, {
			'font-sans-name': "'Custom Sans'",
			'font-mono-name': "'Custom Mono'",
			'font-sans-url': "'/ignored-sans.woff2'",
			'font-mono-url': "'/ignored-mono.woff2'",
		})

		expectPng(await renderOpengraphPng(makePiece(), [], config))
		expect(vi.mocked(ImageResponse).mock.calls.at(-1)![1]).toEqual(
			expect.objectContaining({
				fonts: [
					{ name: 'Custom Sans', generic: 'sans-serif', data: sans },
					{ name: 'Custom Mono', generic: 'monospace', data: mono },
				],
				css: expect.arrayContaining([
					':root { font-size: calc(var(--font-size-root) * 1px); }',
				]),
			})
		)
	})

	test('loads a custom static URL before bundled fonts and skips unavailable configured files', async () => {
		const config = makeConfig()
		mkdirSync(path.join(TEMP_DIR, 'static'), { recursive: true })
		writeFileSync(path.join(TEMP_DIR, 'static', 'custom.woff2'), 'static mono')
		config.theme.globals['font-mono-url'] = '"/custom.woff2"'
		config.content.fonts.sans = './missing.woff2'
		expect(await loadOpengraphFonts(config)).toEqual([
			{ name: 'Noto Sans Mono', generic: 'monospace', data: Buffer.from('static mono') },
		])
	})

	test('isolates authored card module state and local covers between preview and publish', async () => {
		const config = makeConfig()
		const file = path.join(TEMP_DIR, 'card.svelte')
		writeFileSync(
			file,
			`<script module>let firstTitle;</script>
			<script>let { piece, fields, helpers } = $props(); firstTitle ??= piece.title;</script>
			{#if firstTitle === piece.title}
				<div style:background-image={'url(' + helpers.getPieceImageUrl(fields.jacket, 500, 'jpg') + ')'}></div>
			{/if}
			<style>div { width:300px; height:300px; background-size:cover }</style>`
		)
		config.pieces.books.templates!.opengraph = { name: 'default', file, mapping: { jacket: 'cover' } }
		const assets = [
			{
				asset_key: 'img-key',
				transformation: 'image.original',
				asset_path: 'cover.png',
				mime_type: 'image/png',
			},
		]
		const piece = makePiece(assets)
		async function writeCover(dir: string, color: string) {
			mkdirSync(dir, { recursive: true })
			await sharp({ create: { width: 8, height: 8, channels: 3, background: color } })
				.png()
				.toFile(path.join(dir, 'cover.png'))
		}
		const previewDir = path.join(TEMP_DIR, 'draft')
		await writeCover(previewDir, '#cc2299')
		await writeCover(path.join(TEMP_DIR, 'assets'), '#22bb66')

		const preview = await renderOpengraphPng(
			{ ...piece, title: 'Draft' },
			assets,
			config,
			previewDir,
			'preview'
		)
		const published = await renderOpengraphPng(piece, assets, config)
		const coverPixel = (png: Buffer) =>
			sharp(png)
				.extract({ left: 100, top: 100, width: 1, height: 1 })
				.removeAlpha()
				.raw()
				.toBuffer()
		expect((await coverPixel(preview)).toString('hex')).toBe('cc2299')
		expect((await coverPixel(published)).toString('hex')).toBe('22bb66')
	})

	test('renders an authored Share PNG with Mermaid in body and field Markdown', async () => {
		const config = makeConfig()
		const file = path.join(TEMP_DIR, 'markdown-card.svelte')
		writeFileSync(file, `<script>let { piece, helpers } = $props();</script>
			{@html piece.assets.find((asset) => asset.transformation === 'markdown').content}
			{@html helpers.getPieceAssetContent(piece.key, 'markdown.caption')}`)
		config.pieces.books.templates!.opengraph = { file }
		const flowchart = [
			'```mermaid',
			'flowchart LR',
			'A[Collect notebook ideas] --> B[Select one useful thread]',
			'B --> C[Arrange the paragraphs]',
			'C --> D[Write a first draft]',
			'D --> E[Read the draft aloud]',
			'E --> F[Review the saved preview]',
			'F --> G[Publish to the garden]',
			'```',
		].join('\n')
		const sankey = '```mermaid\nsankey-beta\nDraft,Preview,5\nPreview,Published,3\n```'
		const themes = config.theme.markdown.code
		const body = await processMarkdown(`Body before.\n\n${flowchart}\n\nBody after.`, themes, {
			fragment: { pieceKey: 'k1' },
		})
		const field = await processMarkdown(`${sankey}\n\nCaption after.`, themes, {
			fragment: { pieceKey: 'k1', fieldPath: 'caption' },
		})
		const assets: PublicWebPieceAsset[] = [
			{ asset_key: 'k1', transformation: 'markdown', mime_type: 'text/html', content: body },
			{ asset_key: 'k1', transformation: 'markdown.caption', mime_type: 'text/html', content: field },
		]
		const piece = makePiece(assets)

		expectPng(await renderOpengraphPng(piece, assets, config))
		const [html] = vi.mocked(ImageResponse).mock.calls.at(-1)!
		expect(html).toContain('class="pele pele-flowchart"')
		expect(html).toContain('class="pele pele-sankey"')
		expect(html).toContain('<linearGradient')
		const svg = /<svg\b[\s\S]*?<\/svg>/g
		expect(html.match(svg)).toEqual([...(body.match(svg) ?? []), ...(field.match(svg) ?? [])])
		expect(html).toContain('Body after.')
		expect(html).toContain('Caption after.')
	})

	test('renders the packaged default component to a PNG without a piece configuration', async () => {
		const config = makeConfig()
		config.pieces = {}
		expectPng(await renderOpengraphPng(makePiece(), [], config))
	})

	test('renders the mapped cover in the published PNG and preloads the backdrop', async () => {
		const config = makeConfig()
		const mockImgDir = path.join(TEMP_DIR, 'assets/books/k1')
		mkdirSync(mockImgDir, { recursive: true })
		const coverColor = { r: 246, g: 27, b: 218 }
		await sharp({ create: { width: 8, height: 8, channels: 3, background: coverColor } })
			.png()
			.toFile(path.join(mockImgDir, 'cover &amp;&#%2F?é".png'))
		writeFileSync(path.join(mockImgDir, 'backdrop.png'), onePixelPng)
		const assets: PublicWebPieceAsset[] = [
			{
				asset_key: 'img-key',
				transformation: 'image.original',
				asset_path: 'books/k1/cover &amp;&#%2F?é".png',
				mime_type: 'image/png',
			},
			{
				asset_key: 'backdrop-key',
				transformation: 'image.l.jpg',
				asset_path: 'books/k1/backdrop.png',
				mime_type: 'image/png',
			},
		]

		const piece = makePiece(assets)
		piece.date_consumed = Date.UTC(2025, 0, 2)
		piece.metadata = { ...piece.metadata, released: '2024-01-01', minutes: 0 }
		const png = await renderOpengraphPng(piece, assets, config)
		expect(vi.mocked(ImageResponse).mock.calls.at(-1)![0]).toContain('2024 · 0 min · 1.2.2025')
		const pixels = await sharp(png).removeAlpha().raw().toBuffer()
		const hasCoverColor = pixels.some((r, i) =>
			i % 3 === 0 && r === coverColor.r && pixels[i + 1] === coverColor.g && pixels[i + 2] === coverColor.b
		)
		expect(hasCoverColor).toBe(true)
		expect(readFileSync).toHaveBeenCalledWith(path.join(mockImgDir, 'backdrop.png'))
	})
})
