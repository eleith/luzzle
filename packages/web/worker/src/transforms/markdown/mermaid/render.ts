import { PeleError, render } from 'pele'
import type { DiagramType, PeleErrorCode } from 'pele'

const maxSourceLength = 16 * 1024
const maxSvgLength = 256 * 1024
const maxEdges = 200

type RenderedDiagram = {
	ok: true
	svg: string
	width: number
	height: number
	type: DiagramType
}

type RenderFailure = {
	ok: false
	reason: PeleErrorCode | 'render-error'
}

type RenderResult = RenderedDiagram | RenderFailure

// Treat Pele’s SVG like author-supplied Markdown HTML.
export function renderMermaid(source: string, idPrefix: string): RenderResult {
	try {
		const { svg, width, height, type } = render(source, {
			idPrefix,
			responsive: false,
			autoDirection: false,
			links: false,
			images: false,
			limit: maxSourceLength,
			outputLimit: maxSvgLength,
			maxEdges,
		})
		return { ok: true, svg, width, height, type }
	} catch (error) {
		// Pele's error text may contain excerpts from the diagram.
		return { ok: false, reason: error instanceof PeleError ? error.code : 'render-error' }
	}
}
