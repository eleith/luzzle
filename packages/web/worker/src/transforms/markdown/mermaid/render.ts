import { PeleError, render } from 'pele'
import type { DiagramType, PeleErrorCode } from 'pele'

const maxSourceBytes = 16 * 1024
const maxSvgBytes = 256 * 1024
const maxDimension = 8192
const maxEdges = 200

type RenderedDiagram = {
	ok: true
	uncheckedSvg: string
	width: number
	height: number
	type: DiagramType
}

type RenderFailure = {
	ok: false
	reason: PeleErrorCode | 'render-error'
}

type RenderResult = RenderedDiagram | RenderFailure

// Synchronous Pele boundary. The returned SVG still needs validation before HTML insertion.
export function renderMermaid(source: string, idPrefix: string): RenderResult {
	if (Buffer.byteLength(source) > maxSourceBytes) return { ok: false, reason: 'limit' }

	try {
		const { svg, width, height, type } = render(source, {
			idPrefix,
			responsive: false,
			autoDirection: false,
			links: false,
			images: false,
			limit: maxSourceBytes,
			outputLimit: maxSvgBytes,
			maxEdges,
		})
		if (Buffer.byteLength(svg) > maxSvgBytes || !validDimension(width) || !validDimension(height)) {
			return { ok: false, reason: 'limit' }
		}
		return { ok: true, uncheckedSvg: svg, width, height, type }
	} catch (error) {
		// Pele's error text may contain excerpts from the diagram.
		return { ok: false, reason: error instanceof PeleError ? error.code : 'render-error' }
	}
}

function validDimension(size: number): boolean {
	return Number.isFinite(size) && size > 0 && size <= maxDimension
}
