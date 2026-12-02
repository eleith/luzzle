import { randomUUID } from 'node:crypto'
import type { Element, Root as HtmlRoot } from 'hast'
import { h } from 'hastscript'
import type { Root as MarkdownRoot } from 'mdast'
import rehypeKatex from 'rehype-katex'
import type { Transformer } from 'unified'
import { EXIT, visit } from 'unist-util-visit'

export type MathWarning = { reason: string; line?: number; column?: number }

type MarkdownFile = Parameters<Transformer<HtmlRoot>>[1]
type RenderMessage = MarkdownFile['messages'][number]
const mathTokenByFile = new WeakMap<MarkdownFile, string>()
const mathClasses = new Set(['language-math', 'math-display', 'math-inline'])

export function remarkKeepInlineMathOutOfCodeHighlighting() {
	return (tree: MarkdownRoot) => {
		visit(tree, 'inlineMath', (node) => {
			// Shiki interprets some inline code suffixes as language hints.
			if (node.data) node.data.hName = 'span'
		})
	}
}

export function rehypeTagMathPlaceholders(): Transformer<HtmlRoot> {
	return (tree, file) => {
		let token: string | undefined
		// Before rehype-raw, only Markdown can produce these element nodes.
		visit(tree, 'element', (node) => {
			const classes = node.properties.className
			if (!Array.isArray(classes) || !classes.some(isMathClass)) return

			// Use an internal per-file token so author HTML cannot be mistaken for a placeholder.
			token ??= randomUUID()
			node.properties.dataLuzzleMathPlaceholder = token
		})
		if (token) mathTokenByFile.set(file, token)
	}
}

function isMathClass(name: string | number) {
	return typeof name === 'string' && mathClasses.has(name)
}

function removeMathPlaceholder(node: Element, token: string): boolean {
	if (node.properties.dataLuzzleMathPlaceholder !== token) return false
	delete node.properties.dataLuzzleMathPlaceholder
	return true
}

function clearInertMathPlaceholders(content: HtmlRoot, token: string) {
	visit(content, 'element', (node) => {
		removeMathPlaceholder(node, token)
		if (node.content) clearInertMathPlaceholders(node.content, token)
	})
}

function hideRawHtmlMathClasses(tree: HtmlRoot, token: string) {
	const originalClasses = new Map<Element, Array<string | number>>()
	visit(tree, 'element', (node) => {
		// The raw parser keeps inert template content outside the regular child tree.
		if (node.content) clearInertMathPlaceholders(node.content, token)
		if (removeMathPlaceholder(node, token)) return

		const classes = node.properties.className
		if (!Array.isArray(classes) || !classes.some(isMathClass)) return

		// rehype-katex also recognizes these classes on raw HTML. Hide them for this pass only.
		originalClasses.set(node, classes)
		node.properties.className = classes.filter((name) => !isMathClass(name))
	})
	return originalClasses
}

export function rehypeTypesetMarkdownMath(): Transformer<HtmlRoot> {
	const typeset = rehypeKatex({ output: 'htmlAndMathml', trust: false })
	return (tree, file) => {
		const token = mathTokenByFile.get(file)
		if (!token) return

		const originalClasses = hideRawHtmlMathClasses(tree, token)
		try {
			typeset(tree, file)
		} finally {
			for (const [node, classes] of originalClasses) node.properties.className = classes
		}
	}
}

function isTypesetMath(node: Element): boolean {
	const classes = node.properties.className
	// rehype-katex inserts fresh markup without Markdown source positions.
	return (
		!node.position && node.tagName === 'span' && Array.isArray(classes) && classes.includes('katex')
	)
}

function containsTypesetMath(tree: HtmlRoot): boolean {
	let found = false
	visit(tree, 'element', (node) => {
		if (!isTypesetMath(node)) return undefined
		found = true
		return EXIT
	})
	return found
}

export function rehypeWrapMarkdown() {
	return (tree: HtmlRoot) => {
		const needsMathStyles = containsTypesetMath(tree)
		const section = h('section.markdown', tree.children)
		if (needsMathStyles) section.properties.dataLuzzleMath = true
		tree.children = [section]
	}
}

function getMathWarningLocation(message: RenderMessage) {
	// The last ancestor is the math node. If it has no position, use its enclosing fence.
	const fenceStart = message.ancestors?.at(-2)?.position?.start
	return {
		line: message.line ?? fenceStart?.line,
		column: message.column ?? fenceStart?.column,
	}
}

export function rehypeReportMathWarnings(
	warnMath?: (warning: MathWarning) => void
): Transformer<HtmlRoot> {
	return (_tree, file) => {
		if (!warnMath) return

		for (const message of file.messages) {
			if (message.source !== 'rehype-katex') continue
			const reason = message.cause instanceof Error ? message.cause.message : message.reason
			const location = getMathWarningLocation(message)
			warnMath({ reason, ...location })
		}
	}
}
