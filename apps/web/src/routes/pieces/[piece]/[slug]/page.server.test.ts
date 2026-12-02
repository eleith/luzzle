import { expect, test, vi } from 'vitest'
import { load } from './+page.server.js'

const detail = {
	piece: { type: 'records', slug: 'album', raw: 'private source', assets: [] },
	tags: [{ slug: 'music', tag: 'Music' }],
	meta: { title: 'Album' }
}
const event = { params: { piece: 'records', slug: 'album' } } as Parameters<typeof load>[0]
const renderedPage = { html: '<h1>Album</h1>', css: '' }
const mapped = { ...detail.piece, templates: { page: { fields: { image: 'cover-key' } } } }
const { config, renderPiecePage, withDefaultTemplateData } = vi.hoisted(() => ({
	config: { pieces: {} },
	renderPiecePage: vi.fn(),
	withDefaultTemplateData: vi.fn()
}))
vi.mock('#lib/pieces/assets.server.js', () => ({ withDefaultTemplateData }))
vi.mock('#lib/server/config.js', () => ({ config }))
vi.mock('#lib/server/load/piece.js', () => ({ loadPublicPiece: async () => detail }))
vi.mock('#lib/server/templates/page.js', () => ({ renderPiecePage }))

test('renders with the hydrated record but only sends identity, head data and the rendered page', async () => {
	renderPiecePage.mockResolvedValue({ renderedPage, hasMath: true })
	expect(await load(event)).toEqual({
		piece: { type: 'records', slug: 'album' },
		meta: detail.meta,
		renderedPage,
		hasMath: true
	})
	expect(renderPiecePage).toHaveBeenCalledExactlyOnceWith(detail.piece, detail.tags, config)
})

test('passes mapped public fields, tags and unchanged metadata to the native default', async () => {
	renderPiecePage.mockResolvedValue({ renderedPage: null, hasMath: false })
	withDefaultTemplateData.mockReturnValue(mapped)
	expect(await load(event)).toEqual({
		piece: mapped,
		tags: detail.tags,
		meta: detail.meta,
		renderedPage: null,
		hasMath: false
	})
	expect(withDefaultTemplateData).toHaveBeenCalledExactlyOnceWith(detail.piece)
})
