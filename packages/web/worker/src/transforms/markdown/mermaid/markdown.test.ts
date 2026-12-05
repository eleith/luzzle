import { expect, test, vi } from 'vitest'
import { validateConfig } from '@luzzle/web.config'
import rehypeRaw from 'rehype-raw'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import type { Element } from 'hast'
import { processMarkdown } from '../engine.js'
import type { ReportMarkdownWarning } from '../context.js'

const themes = validateConfig({}).theme.markdown.code
const fragment = { pieceKey: 'test' }
const flowchart = 'flowchart LR\naccTitle: Publishing flow\nA[Draft] --> B[Publish]'
const fence = ['```mermaid', flowchart, '```'].join('\n')

function render(markdown: string, warn?: ReportMarkdownWarning) {
	return processMarkdown(markdown, themes, { fragment, warn })
}

function parseHtml(html: string) {
	return unified().use(rehypeRaw).runSync({
		type: 'root',
		children: [{ type: 'raw', value: html }],
	})
}

test('keeps a Mermaid example literal when written in a text fence', async () => {
	const html = await render(['```text', flowchart, '```'].join('\n'))

	expect(html).toContain('flowchart LR')
	expect(html).not.toMatch(/<svg\b/)
})

test('replaces a Mermaid fence in place without changing math or other code fences', async () => {
	const markdown = ['Before $x^2$.', fence, 'After.', '```js\nconst value = 1\n```'].join('\n\n')
	const html = await render(markdown)

	expect(html).toMatch(/<figure data-luzzle-mermaid><div\b[^>]*><svg\b/)
	expect(html).toMatch(/aria-labelledby="(luzzle-mermaid-[a-f0-9]+-1-title)"[^>]*><title id="\1">Publishing flow<\/title>/)
	expect(html.indexOf('<figure data-luzzle-mermaid>')).toBeLessThan(html.indexOf('<p>After.</p>'))
	expect(html).not.toContain('flowchart LR')
	expect(html).not.toContain('data-luzzle-mermaid-fence')
	expect(html).toContain('class="katex-mathml"')
	expect(html.match(/data-rehype-pretty-code-figure/g)).toHaveLength(1)
})

test('wraps the SVG in a named, keyboard-focusable region using its natural width', async () => {
	const html = await render(fence)
	const regions: Element[] = []
	visit(parseHtml(html), 'element', (node, _index, parent) => {
		if (parent?.type === 'element' && Object.hasOwn(parent.properties, 'dataLuzzleMermaid')) {
			regions.push(node)
		}
	})

	expect(regions).toHaveLength(1)
	const [region] = regions
	expect(region.properties).toMatchObject({
		role: 'region',
		tabIndex: 0,
		ariaLabel: expect.stringMatching(/\S/),
		'aria-description': expect.stringMatching(/\S/),
	})
	const svg = region.children[0]
	if (svg?.type !== 'element' || svg.tagName !== 'svg') throw new Error('Expected an inline SVG')
	expect(Number(svg.properties.width)).toBeGreaterThan(0)
	expect(region.properties.style).toBe(`--mermaid-natural-width: ${svg.properties.width}px`)
})

test('renders tilde fences nested in a blockquote', async () => {
	const markdown = ['~~~mermaid', ...flowchart.split('\n'), '~~~']
		.map((line) => `> ${line}`)
		.join('\n')
	const html = await render(markdown)

	expect(html).toMatch(/<blockquote>\s*<figure data-luzzle-mermaid><div\b[^>]*><svg\b/)
})

test('keeps Mermaid code blocks out of task checkbox names', async () => {
	const failedFence = ['```mermaid', 'flowchart LR', 'A --> [', '```'].join('\n')
	const indent = (block: string) => block.split('\n').map((line) => `  ${line}`).join('\n')
	const markdown = [
		'- [ ] Review the `draft`',
		indent(fence),
		'- [ ] Fix the diagram',
		indent(failedFence),
	].join('\n')
	const html = await render(markdown)
	const labels: unknown[] = []
	visit(parseHtml(html), 'element', (node) => {
		if (node.tagName === 'input' && node.properties.type === 'checkbox') {
			labels.push(node.properties.ariaLabel)
		}
	})

	expect(labels).toEqual(['Review the draft', 'Fix the diagram'])
	expect(html).toContain('<figure data-luzzle-mermaid>')
	expect(html).toContain('Diagram unavailable')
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

	const fallback: string[] = []
	visit(parseHtml(html), 'element', (node) => {
		if (node.tagName !== 'code') return
		for (const child of node.children) if (child.type === 'text') fallback.push(child.value)
	})
	expect(fallback).toEqual([`${invalid}\n`])
	expect(html).toMatch(/<p>Diagram unavailable<\/p><pre>[\s\S]*<figure data-luzzle-mermaid><div\b[^>]*><svg\b/)
	expect(html).not.toContain('<em>Not HTML</em>')
	expect(html).not.toContain('data-luzzle-mermaid-fence')
	expect(warn).toHaveBeenCalledExactlyOnceWith({ feature: 'Mermaid', reason: 'syntax', line: 3, column: 1 })
})
