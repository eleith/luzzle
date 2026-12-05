import { expect, test, vi } from 'vitest'
import { validateConfig } from '@luzzle/web.config'
import rehypeRaw from 'rehype-raw'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import { processMarkdown } from '../engine.js'
import type { ReportMarkdownWarning } from '../context.js'

const themes = validateConfig({}).theme.markdown.code
const fragment = { pieceKey: 'test' }
const flowchart = 'flowchart LR\naccTitle: Publishing flow\nA[Draft] --> B[Publish]'
const fence = ['```mermaid', flowchart, '```'].join('\n')

function render(markdown: string, warn?: ReportMarkdownWarning) {
	return processMarkdown(markdown, themes, { fragment, warn })
}

test('keeps a Mermaid example literal when written in a text fence', async () => {
	const html = await render(['```text', flowchart, '```'].join('\n'))

	expect(html).toContain('flowchart LR')
	expect(html).not.toMatch(/<svg\b/)
})

test('replaces a Mermaid fence in place without changing math or other code fences', async () => {
	const markdown = ['Before $x^2$.', fence, 'After.', '```js\nconst value = 1\n```'].join('\n\n')
	const html = await render(markdown)

	expect(html).toMatch(/<figure data-luzzle-mermaid><svg\b/)
	expect(html).toMatch(/aria-labelledby="(luzzle-mermaid-[a-f0-9]+-1-title)"[^>]*><title id="\1">Publishing flow<\/title>/)
	expect(html.indexOf('<figure data-luzzle-mermaid>')).toBeLessThan(html.indexOf('<p>After.</p>'))
	expect(html).not.toContain('flowchart LR')
	expect(html).not.toContain('data-luzzle-mermaid-fence')
	expect(html).toContain('class="katex-mathml"')
	expect(html.match(/data-rehype-pretty-code-figure/g)).toHaveLength(1)
})

test('renders tilde fences nested in a blockquote', async () => {
	const markdown = ['~~~mermaid', ...flowchart.split('\n'), '~~~']
		.map((line) => `> ${line}`)
		.join('\n')
	const html = await render(markdown)

	expect(html).toMatch(/<blockquote>\s*<figure data-luzzle-mermaid><svg\b/)
})

test('gives repeated sidenote diagrams distinct IDs that are stable across renders', async () => {
	const definition = fence.split('\n').map((line) => `    ${line}`).join('\n')
	const markdown = `First[^shared] and again[^shared].\n\n[^shared]: A publishing diagram.\n\n${definition}`
	const html = await render(markdown)

	const occurrences = [...html.matchAll(/aria-labelledby="luzzle-mermaid-[a-f0-9]+-(\d+)-title"/g)]
		.map(([, ordinal]) => ordinal)
	expect(occurrences).toEqual(['1', '2'])
	expect(await render(markdown)).toBe(html)
})

test('leaves author HTML and inline code alone and scrubs inert template markers', async () => {
	const raw = '<pre><code class="language-mermaid" data-luzzle-mermaid-fence="author">Raw code</code></pre>'
	const template = ['<template>', '<template>', fence, '</template>', '</template>'].join('\n\n')
	const warn = vi.fn()
	const html = await render([raw, '`mermaid`', template].join('\n\n'), warn)

	expect(html).toContain(raw)
	expect(html).toContain('<code>mermaid</code>')
	expect(html).toContain('<template>')
	expect(html).toContain('<pre><code>flowchart LR')
	expect(html.match(/data-luzzle-mermaid-fence/g)).toHaveLength(1)
	expect(html).not.toMatch(/<svg\b/)
	expect(warn).not.toHaveBeenCalled()
})

test('does not render a fence swallowed by raw HTML parsing', async () => {
	const warn = vi.fn()
	const html = await render(['<iframe>', fence, '</iframe>'].join('\n\n'), warn)

	expect(html).toContain('<iframe>')
	expect(html).not.toMatch(/<svg\b|data-luzzle-mermaid/)
	expect(warn).not.toHaveBeenCalled()
})

test('warns at the opening fence, preserves the exact source, and renders the next diagram', async () => {
	const invalid = 'flowchart LR\nA --> [\n<em>Not HTML</em>'
	const brokenFence = ['```mermaid', invalid, '```'].join('\n')
	const markdown = ['Before.', brokenFence, fence].join('\n\n')
	const warn = vi.fn()
	const html = await render(markdown, warn)
	expect(await processMarkdown(markdown, themes, { fragment })).toBe(html)

	const tree = unified().use(rehypeRaw).runSync({
		type: 'root',
		children: [{ type: 'raw', value: html }],
	})
	const fallback: string[] = []
	visit(tree, 'element', (node) => {
		if (node.tagName !== 'code') return
		for (const child of node.children) if (child.type === 'text') fallback.push(child.value)
	})
	expect(fallback).toEqual([`${invalid}\n`])
	expect(html).toMatch(/<p>Diagram unavailable<\/p><pre>[\s\S]*<figure data-luzzle-mermaid><svg\b/)
	expect(html).not.toContain('<em>Not HTML</em>')
	expect(html).not.toContain('data-luzzle-mermaid-fence')
	expect(warn).toHaveBeenCalledExactlyOnceWith({ feature: 'Mermaid', reason: 'syntax', line: 3, column: 1 })
})
