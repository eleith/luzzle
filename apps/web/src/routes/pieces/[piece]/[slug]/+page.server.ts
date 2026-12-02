import { withDefaultTemplateData } from '#lib/pieces/assets.server.js'
import { config } from '#lib/server/config.js'
import { loadPublicPiece } from '#lib/server/load/piece.js'
import { renderPiecePage } from '#lib/server/templates/page.js'
import type { PageServerLoad } from './$types'

export const load = (async (event) => {
	const detail = await loadPublicPiece(event)
	const { renderedPage, hasMath } = await renderPiecePage(detail.piece, detail.tags, config)
	if (!renderedPage) {
		return {
			piece: withDefaultTemplateData(detail.piece),
			tags: detail.tags,
			meta: detail.meta,
			renderedPage,
			hasMath
		}
	}
	const { type, slug } = detail.piece
	return { piece: { type, slug }, meta: detail.meta, renderedPage, hasMath }
}) satisfies PageServerLoad
