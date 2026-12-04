import { expect, test, vi } from 'vitest'
import { render } from 'pele'
import type * as Pele from 'pele'
import { renderMermaid } from './render.js'

vi.mock('pele', async (importOriginal) => {
	const pele = await importOriginal<typeof Pele>()
	return { ...pele, render: vi.fn(pele.render) }
})

const idPrefix = 'luzzle-mermaid-test-body-1'

test('renders a left-to-right flowchart with prefixed accessible metadata', () => {
	const result = renderMermaid(
		'flowchart LR\naccTitle: Publishing\naccDescr: Review the draft, then publish it.\nA[Review] --> B[Publish]',
		idPrefix
	)

	if (!result.ok) throw new Error(`Diagram failed: ${result.reason}`)
	expect(result.type).toBe('flowchart')
	expect(result.width).toBeGreaterThan(result.height)
	expect(result.uncheckedSvg).toContain(`aria-labelledby="${idPrefix}-title"`)
	expect(result.uncheckedSvg).toContain(`<title id="${idPrefix}-title">Publishing</title>`)
	expect(result.uncheckedSvg).toContain(`aria-describedby="${idPrefix}-desc"`)
	expect(result.uncheckedSvg).toContain(
		`<desc id="${idPrefix}-desc">Review the draft, then publish it.</desc>`
	)
})

test('renders without emitting links or image resources', () => {
	const result = renderMermaid(
		[
			'flowchart TD',
			'A[Read more] --> B@{ img: "https://example.test/picture.png", label: "Picture" }',
			'click A href "https://example.test/read-more"',
		].join('\n'),
		idPrefix
	)

	if (!result.ok) throw new Error(`Diagram failed: ${result.reason}`)
	expect(result.uncheckedSvg).toContain('Read more')
	expect(result.uncheckedSvg).not.toMatch(/<a\b|<image\b|https:\/\/example\.test/)
})

test('returns a syntax reason without exposing the diagram source', () => {
	expect(renderMermaid('flowchart LR\nA --> [', idPrefix)).toEqual({ ok: false, reason: 'syntax' })
})

test('limits source by UTF-8 bytes before calling Pele', () => {
	vi.mocked(render).mockClear()
	const source = `flowchart LR\n%% ${'界'.repeat(6000)}\nA --> B`
	expect(renderMermaid(source, idPrefix)).toEqual({ ok: false, reason: 'limit' })
	expect(render).not.toHaveBeenCalled()
})

test.each([
	['oversized UTF-8 output', { svg: `<svg><text>${'界'.repeat(90_000)}</text></svg>` }],
	['oversized width', { width: 9000 }],
	['zero height', { height: 0 }],
	['non-finite height', { height: Infinity }],
])('rejects %s even when Pele returns successfully', (_name, override) => {
	vi.mocked(render).mockReturnValueOnce({
		svg: '<svg></svg>',
		width: 100,
		height: 50,
		type: 'flowchart',
		mermaidType: 'flowchart-v2',
		links: [],
		...override,
	})

	expect(renderMermaid('flowchart LR\nA --> B', idPrefix)).toEqual({ ok: false, reason: 'limit' })
})
