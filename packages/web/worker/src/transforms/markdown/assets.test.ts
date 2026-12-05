import { expect, test, vi } from 'vitest'
import type { Pieces } from '@luzzle/core'
import { validateConfig } from '@luzzle/web.config'
import type { TransformInput } from '../utils/types.js'
import { makeLogger } from '../../../test/logger.js'
import { run } from './index.js'

function makeInput(overrides: Partial<TransformInput> = {}): TransformInput {
	return {
		webPiece: {
			id: 'essay',
			key: 'piece-key',
			type: 'words',
			slug: 'essay',
			title: 'Essay',
			file_path: 'essay.words.md',
			date_added: 1,
			json_metadata: '{}',
		},
		config: validateConfig(
			{
				pieces: { words: { fields: { title: 'title', date_consumed: 'date' } } },
			},
			{}
		),
		outDir: '/out',
		pieces: {
			getPiece: vi.fn().mockResolvedValue({
				fields: [{ name: 'description', type: 'string', format: 'markdown' }],
			}),
		} as unknown as Pieces,
		assetKeyToPath: new Map(),
		buildAssetUrl: (path) => `/resolved/${encodeURI(path)}`,
		logger: makeLogger(),
		...overrides,
	}
}

test('renders registered originals in body and metadata Markdown using public URLs', async () => {
	const input = makeInput({
		assetKeyToPath: new Map([
			['diagram', '.assets/essay/diagram 雪.png'],
			['manual', '.assets/essay/C++.pdf'],
		]),
		priorAssets: [
			{
				asset_key: 'diagram',
				transformation: 'image.xl.jpg',
				asset_path: 'words/piece-key/diagram.xl.jpg',
				mime_type: 'image/jpeg',
			},
			{
				asset_key: 'diagram',
				transformation: 'image.original',
				asset_path: 'words/piece-key/diagram 雪.png',
				mime_type: 'image/png',
			},
			{
				asset_key: 'manual',
				transformation: 'attachment',
				asset_path: 'words/piece-key/C++.pdf',
				mime_type: 'application/pdf',
			},
		],
	})
	input.webPiece.note = [
		'![Diagram](<.assets/essay/diagram 雪.png>)',
		'[Download][manual]',
		'[manual]: .assets/essay/C++.pdf',
		'[Elsewhere](https://example.com)',
		'`[Manual](.assets/essay/C++.pdf)`',
	].join('\n\n')
	input.webPiece.json_metadata = JSON.stringify({
		description: '[Manual](.assets/essay/C++.pdf)',
	})

	const records = await run(input)

	const body = records.find((record) => record.transformation === 'markdown')?.content
	expect(body).toContain(
		'src="/resolved/words/piece-key/diagram%20%E9%9B%AA.png"'
	)
	expect(body).toContain('href="/resolved/words/piece-key/C++.pdf"')
	expect(body).toContain('href="https://example.com"')
	expect(body).toContain('<code>[Manual](.assets/essay/C++.pdf)</code>')
	expect(
		records.find((record) => record.transformation === 'markdown.description')?.content
	).toContain('href="/resolved/words/piece-key/C++.pdf"')
	expect(input.logger.warn).not.toHaveBeenCalled()
})

test('marks styled math and warns about invalid formulas in the note and nested Markdown', async () => {
	const input = makeInput({
		pieces: {
			getPiece: vi.fn().mockResolvedValue({
				fields: [
					{
						name: 'meta',
						type: 'object',
						properties: { caption: { type: 'string', format: 'markdown' } },
					},
					{ name: 'label', type: 'string' },
				],
			}),
		} as unknown as Pieces,
	})
	const note = ['Plain note.', '', '$$', String.raw`\frac{1}`, '$$'].join('\n')
	const jsonMetadata = JSON.stringify({
		meta: { caption: String.raw`Caption with unknown $\unknowncmd$.` },
		label: '$y^2$',
	})
	input.webPiece.note = note
	input.webPiece.json_metadata = jsonMetadata

	const records = await run(input)

	expect(records.map(({ transformation }) => transformation)).toEqual([
		'markdown',
		'markdown.meta.caption',
	])
	expect(records[0].content).toMatch(/class="katex-error"[^>]*>\\frac\{1\}<\/span>/)
	expect(records[0].content).not.toContain('data-luzzle-math')
	expect(records[1].content).toContain('<section class="markdown" data-luzzle-math>')
	expect(records[1].content).toContain('<math')
	expect(input.logger.warn).toHaveBeenCalledTimes(2)
	expect(input.logger.warn).toHaveBeenNthCalledWith(1, 'Could not render Markdown math', {
		file: 'essay.words.md',
		part: 'body',
		field: undefined,
		reason: expect.stringContaining('\\frac'),
		markdownLine: 3,
		markdownColumn: 1,
	})
	expect(input.logger.warn).toHaveBeenNthCalledWith(2, 'Could not render Markdown math', {
		file: 'essay.words.md',
		part: 'field',
		field: 'meta.caption',
		reason: expect.stringContaining('\\unknowncmd'),
		markdownLine: 1,
		markdownColumn: 22,
	})
	expect(input.webPiece.note).toBe(note)
	expect(input.webPiece.json_metadata).toBe(jsonMetadata)
})

test('renders Mermaid in the body and indexed Markdown fields with distinct, stable IDs', async () => {
	const input = makeInput({
		pieces: {
			getPiece: vi.fn().mockResolvedValue({
				fields: [
					{
						name: 'sections',
						type: 'array',
						items: { type: 'object', properties: { caption: { type: 'string', format: 'markdown' } } },
					},
				],
			}),
		} as unknown as Pieces,
	})
	const diagram = '```mermaid\nflowchart LR\naccTitle: A route\nA --> B\n```'
	const broken = '```mermaid\nflowchart LR\nA --> [\n```'
	input.webPiece.note = diagram
	input.webPiece.json_metadata = JSON.stringify({
		sections: [{ caption: diagram }, { caption: `${diagram}\n\n${broken}` }],
	})

	const records = await run(input)
	const titleRefs = records.map(({ content }) => content?.match(/aria-labelledby="([^"]+)"/)?.[1])

	expect(records.map(({ transformation }) => transformation)).toEqual([
		'markdown',
		'markdown.sections.0.caption',
		'markdown.sections.1.caption',
	])
	expect(titleRefs).toEqual(
		Array.from({ length: 3 }, () => expect.stringMatching(/^luzzle-mermaid-[a-f0-9]+-1-title$/))
	)
	expect(new Set(titleRefs).size).toBe(3)
	expect(records[2].content).toContain('Diagram unavailable')
	expect(input.logger.warn).toHaveBeenCalledExactlyOnceWith('Could not render Markdown Mermaid', {
		file: 'essay.words.md',
		part: 'field',
		field: 'sections.1.caption',
		reason: 'syntax',
		markdownLine: 7,
		markdownColumn: 1,
	})
	expect(await run(input)).toEqual(records)
	const [otherBody] = await run({ ...input, webPiece: { ...input.webPiece, key: 'other-piece' } })
	const otherTitleRef = otherBody.content?.match(/aria-labelledby="([^"]+)"/)?.[1]
	expect(otherTitleRef).toMatch(/^luzzle-mermaid-[a-f0-9]+-1-title$/)
	expect(otherTitleRef).not.toBe(titleRefs[0])
})

test('warns and preserves destinations without a registered, generated original', async () => {
	const input = makeInput({
		assetKeyToPath: new Map([['variant', '.assets/variant-only.png']]),
		priorAssets: [
			{
				asset_key: 'variant',
				transformation: 'image.xl.jpg',
				asset_path: 'words/piece-key/variant-only.xl.jpg',
				mime_type: 'image/jpeg',
			},
			{
				asset_key: 'foreign',
				transformation: 'attachment',
				asset_path: 'words/another-piece/foreign.pdf',
				mime_type: 'application/pdf',
			},
		],
	})
	const destinations = ['.assets/missing.png', '.assets/variant-only.png', '.assets/foreign.pdf']
	input.webPiece.note = destinations.map((path) => `[File](${path})`).join('\n\n')

	const records = await run(input)

	for (const destination of destinations) {
		expect(records[0].content).toContain(`href="${destination}"`)
		expect(input.logger.warn).toHaveBeenCalledWith(
			'Markdown asset has no generated original file',
			{ file: 'essay.words.md', asset: destination }
		)
	}
	expect(input.logger.warn).toHaveBeenCalledTimes(destinations.length)
})
