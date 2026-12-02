import { config } from '#lib/server/config.js'
import { renderPiecePage } from '#lib/server/templates/page.js'
import type { PageServerLoad } from './$types'

export const load = (async ({ parent }) => {
	const { status, piece, tags, job } = await parent()
	if (status !== 'completed' || !piece) return { renderedPage: null, pageUnavailable: true }

	return renderPiecePage(piece, tags ?? [], config, {
		mode: 'preview',
		appUrl: config.url.app,
		job
	})
}) satisfies PageServerLoad
