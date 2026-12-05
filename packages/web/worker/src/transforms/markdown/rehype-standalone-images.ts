import type { Element, Root } from 'hast'
import { visit } from 'unist-util-visit'

function onlyContentElement(parent: Element): Element | undefined {
	const children = parent.children.filter((child) => child.type !== 'text' || child.value.trim() !== '')
	const [child] = children
	return children.length === 1 && child?.type === 'element' ? child : undefined
}

function isStandaloneImageParagraph(node: Element): boolean {
	if (node.tagName !== 'p') return false
	const child = onlyContentElement(node)
	const image = child?.tagName === 'a' ? onlyContentElement(child) : child
	return image?.tagName === 'img'
}

export function rehypeStandaloneImages() {
	return (tree: Root) => {
		visit(tree, 'element', (node) => {
			if (isStandaloneImageParagraph(node)) node.properties.dataLuzzleStandaloneImage = true
		})
	}
}
