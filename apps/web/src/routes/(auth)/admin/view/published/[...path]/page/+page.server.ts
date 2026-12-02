import { config } from '#lib/server/config.js'
import { renderPiecePage } from '#lib/server/templates/page.js'
import type { PageServerLoad } from './$types'

export const load = (async ({ parent }) => {
	const { piece, tags } = await parent()
	return renderPiecePage(piece, tags, config)
}) satisfies PageServerLoad
