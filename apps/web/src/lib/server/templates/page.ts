import { getPieceConfig } from '@luzzle/web.config'
import { resolve } from 'node:path'
import {
	formatPieceDate,
	getPieceNoteHtml,
	interpolate,
	safeExternalUrl,
	type PublicWebPiece
} from '@luzzle/web.pieces'
import type { PageNavbarProps, ServerPageProps } from '@luzzle/web.templates/pages/props'
import { resolveTemplateFields } from '@luzzle/web.templates/mapping'
import { createAuthoredTemplateCaches } from './cache.js'
import { hasRenderedMath } from './math.js'
import { createRenderHelpers, type RenderContext } from '#lib/pieces/helpers/render.js'
import type { AppConfig } from '#lib/server/config.js'

const pages = createAuthoredTemplateCaches()

function getAuthoredPageConfig(pieceConfig: AppConfig['pieces'][string] | undefined) {
	const page = pieceConfig?.templates?.page
	if (page && 'file' in page) return page
}

export async function preloadAuthoredPages(config: AppConfig) {
	for (const piece of Object.values(config.pieces)) {
		const authoredPage = getAuthoredPageConfig(piece)
		if (!authoredPage) continue
		const filename = resolve(authoredPage.file)
		await Promise.all([pages.published.load(filename), pages.preview.load(filename)])
	}
}

export async function renderPiecePage(
	piece: PublicWebPiece,
	tags: ServerPageProps<unknown>['tags'],
	config: AppConfig,
	context: RenderContext = {
		mode: 'published',
		appUrl: config.url.app,
		assetBaseUrl: config.url.luzzle_assets
	}
) {
	const pieceConfig = getPieceConfig(config.pieces, piece.type)
	const authoredPage = getAuthoredPageConfig(pieceConfig)
	if (!authoredPage) {
		const noteHtml = getPieceNoteHtml(piece)
		const hasMath = hasRenderedMath(noteHtml)
		return { renderedPage: null, hasMath }
	}

	const template = await pages[context.mode].load(resolve(authoredPage.file))
	let requestedNavBar: PageNavbarProps | undefined
	const fields = resolveTemplateFields(piece.metadata, authoredPage.mapping)
	const assetHelpers = createRenderHelpers(piece, context)
	const helpers: ServerPageProps<unknown>['helpers'] = {
		...assetHelpers,
		formatPieceDate,
		interpolate,
		safeExternalUrl,
		requestNavBar(options) {
			requestedNavBar = options
		}
	}
	const html = template.render({ piece, fields, tags, helpers }, { idPrefix: 'piece-page' })
	const hasMath = hasRenderedMath(html)
	return { renderedPage: { html, css: template.css, requestedNavBar }, hasMath }
}
