import { createHash, randomUUID } from 'node:crypto'
import type { Element, Root as HtmlRoot } from 'hast'
import { h } from 'hastscript'
import type { Code, Root as MarkdownRoot } from 'mdast'
import type { Raw } from 'mdast-util-to-hast'
import type { Transformer } from 'unified'
import { SKIP, visit } from 'unist-util-visit'
import { renderMermaid } from './render.js'
import type { MarkdownFragment, ReportMarkdownWarning } from '../context.js'

type MarkdownFile = Parameters<Transformer<HtmlRoot>>[1]
type MermaidFencesByMarker = Map<string, Code>
const fencesByFile = new WeakMap<MarkdownFile, MermaidFencesByMarker>()

export function remarkMarkMermaidFences(): Transformer<MarkdownRoot> {
	return (tree, file) => {
		const fences: MermaidFencesByMarker = new Map()
		let token: string | undefined

		visit(tree, 'code', (node) => {
			if (node.lang !== 'mermaid') return

			// Remark sees actual fences only. The token keeps raw HTML from matching later.
			token ??= randomUUID()
			const key = `${token}-${fences.size}`
			fences.set(key, node)
			node.data ??= {}
			node.data.hProperties = { ...node.data.hProperties, dataLuzzleMermaidFence: key }
			// Let the normal code handler produce a plain <pre><code> block that Shiki skips.
			node.lang = null
			node.meta = null
		})

		if (fences.size) fencesByFile.set(file, fences)
	}
}

function removeMermaidFenceMarker(node: Element, fences: MermaidFencesByMarker): Code | undefined {
	const key = node.properties.dataLuzzleMermaidFence
	if (typeof key !== 'string') return
	const fence = fences.get(key)
	if (fence) delete node.properties.dataLuzzleMermaidFence
	return fence
}

function clearInertFences(tree: HtmlRoot, fences: MermaidFencesByMarker) {
	visit(tree, 'element', (node) => {
		removeMermaidFenceMarker(node, fences)
		if (node.content) clearInertFences(node.content, fences)
	})
}

function takeMermaidFenceFromCodeBlock(node: Element, fences: MermaidFencesByMarker) {
	const code = node.children[0]
	if (node.tagName !== 'pre' || code?.type !== 'element' || code.tagName !== 'code') return
	return removeMermaidFenceMarker(code, fences)
}

function renderDiagramFigure(svg: string, width: number): Element {
	const diagram: Raw = { type: 'raw', value: svg }
	const scrollRegion = h(
		'div',
		{
			role: 'region',
			tabIndex: 0,
			ariaLabel: 'Mermaid diagram',
			'aria-description': 'Scroll horizontally if the diagram does not fit.',
			style: `--mermaid-natural-width: ${width}px`,
		},
		[diagram]
	)
	return h('figure', { dataLuzzleMermaid: true }, [scrollRegion])
}

function mermaidIdPrefix({ pieceKey, fieldPath }: MarkdownFragment): string {
	// The body and each concrete field path get a distinct, SVG-safe namespace.
	const scope = createHash('sha256').update(JSON.stringify([pieceKey, fieldPath ?? null])).digest('hex')
	return `luzzle-mermaid-${scope}`
}

export function rehypeRenderMermaid(
	fragment: MarkdownFragment,
	warn: ReportMarkdownWarning
): Transformer<HtmlRoot> {
	return (tree, file) => {
		const fences = fencesByFile.get(file)
		if (!fences) return
		const idPrefix = mermaidIdPrefix(fragment)
		let occurrence = 0

		visit(tree, 'element', (node, index, parent) => {
			if (node.content) clearInertFences(node.content, fences)
			// Discard markers left on code outside a block after raw HTML parsing.
			if (node.tagName === 'code') removeMermaidFenceMarker(node, fences)
			const fence = takeMermaidFenceFromCodeBlock(node, fences)
			if (!fence || !parent || index === undefined) return

			// Use the live output order, not source positions that can repeat in sidenotes.
			const diagram = renderMermaid(fence.value, `${idPrefix}-${++occurrence}`)
			if (diagram.ok) {
				parent.children[index] = renderDiagramFigure(diagram.svg, diagram.width)
			} else {
				const start = fence.position?.start
				warn({ feature: 'Mermaid', reason: diagram.reason, line: start?.line, column: start?.column })
				parent.children[index] = h('div', [h('p', 'Diagram unavailable'), node])
			}
			return SKIP
		})
	}
}
