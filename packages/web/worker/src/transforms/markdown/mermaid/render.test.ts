import { expect, test } from 'vitest'
import { renderMermaid } from './render.js'

const idPrefix = 'luzzle-mermaid-test-body-1'

test('renders a left-to-right flowchart with prefixed accessible metadata', () => {
	const result = renderMermaid(
		'flowchart LR\naccTitle: Publishing\naccDescr: Review the draft, then publish it.\nA[Review] --> B[Publish]',
		idPrefix
	)

	if (!result.ok) throw new Error(`Diagram failed: ${result.reason}`)
	expect(result.type).toBe('flowchart')
	expect(result.width).toBeGreaterThan(result.height)
	expect(result.svg).toContain(`aria-labelledby="${idPrefix}-title"`)
	expect(result.svg).toContain(`<title id="${idPrefix}-title">Publishing</title>`)
	expect(result.svg).toContain(`aria-describedby="${idPrefix}-desc"`)
	expect(result.svg).toContain(`<desc id="${idPrefix}-desc">Review the draft, then publish it.</desc>`)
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
	expect(result.svg).toContain('Read more')
	expect(result.svg).not.toMatch(/<a\b|<image\b|https:\/\/example\.test/)
})

test('returns a syntax reason without exposing the diagram source', () => {
	expect(renderMermaid('flowchart LR\nA --> [', idPrefix)).toEqual({ ok: false, reason: 'syntax' })
})

test('uses Pele’s character limit rather than an additional byte limit', () => {
	const withComment = (comment: string) => `flowchart LR\n%% ${comment}\nA --> B`

	// Fewer than 16,384 characters, but more than 16,384 UTF-8 bytes.
	expect(renderMermaid(withComment('界'.repeat(6_000)), idPrefix)).toMatchObject({ ok: true })
	expect(renderMermaid(withComment('x'.repeat(17_000)), idPrefix)).toEqual({
		ok: false,
		reason: 'limit',
	})
})
