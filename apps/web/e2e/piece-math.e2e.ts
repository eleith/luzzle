import type { Page } from '@playwright/test'
import { expect, test } from './support/test.js'
import { fieldGuide, forest, notebook } from './support/fixture.js'

async function waitForHydration(page: Page) {
	const search = page
		.getByRole('navigation', { name: 'Global' })
		.getByLabel('search', { exact: true })
	await search.click()
	await expect(page.getByRole('dialog', { name: 'Search', exact: true })).toBeVisible()
	await page.keyboard.press('Escape')
}

async function clickInjectedNavigationLink(page: Page, href: string) {
	// The fixture piece pages do not normally link to each other.
	await page.evaluate((url) => {
		const link = document.createElement('a')
		link.href = url
		link.textContent = 'Open next piece'
		link.id = 'piece-math-test-link'
		document.body.append(link)
	}, href)
	await page.locator('#piece-math-test-link').click()
	await expect(page).toHaveURL(new URL(href, page.url()).href)
	await page.locator('#piece-math-test-link').evaluate((link) => link.remove())
}

test('only oversized equations show a scroll hint after client navigation and resizing', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 800 })
	const katexRequests: string[] = []
	page.on('request', (request) => {
		if (/katex/i.test(new URL(request.url()).pathname)) katexRequests.push(request.url())
	})
	await page.goto('/pieces/notes')
	await waitForHydration(page)
	await page.evaluate(() => {
		document.documentElement.dataset.mathNavigation = 'same-document'
	})
	const stylesheet = page.locator('head link[rel="stylesheet"][href*="katex"]')
	await expect(stylesheet).toHaveCount(0)
	expect(katexRequests).toHaveLength(0)

	await page.getByRole('link', { name: forest.title, exact: true }).click()
	await expect(page).toHaveURL(new RegExp(`${forest.publicUrl}$`))
	await expect(page.locator('html')).toHaveAttribute('data-math-navigation', 'same-document')
	await expect(stylesheet).toHaveCount(1)
	const displays = page.locator('.katex-display')
	const hints = page.locator('main .math-scroll-hint')
	await expect(displays).toHaveCount(2)
	await expect(hints).toHaveCount(1)
	await expect(hints).toHaveText('Scroll horizontally to see the full equation.')
	await expect(page.locator('.math-scroll-hint + .katex-display math annotation')).toContainText(
		'x = 100'
	)

	await page.setViewportSize({ width: 1000, height: 800 })
	await expect(hints).toHaveCount(0)
	await page.setViewportSize({ width: 320, height: 800 })
	await expect(hints).toHaveCount(1)

	await clickInjectedNavigationLink(page, notebook.publicUrl)
	await expect(page.locator('html')).toHaveAttribute('data-math-navigation', 'same-document')
	await expect(stylesheet).toHaveCount(1)
	await expect(displays).toHaveCount(1)
	await expect(hints).toHaveCount(1)
	await expect(page.locator('.math-scroll-hint + .katex-display math annotation')).toContainText(
		'y = 200'
	)

	await clickInjectedNavigationLink(page, fieldGuide.publicUrl)
	await expect(page.locator('html')).toHaveAttribute('data-math-navigation', 'same-document')
	await expect(stylesheet).toHaveCount(0)
	await expect(hints).toHaveCount(0)

	await page.goBack()
	await expect(page).toHaveURL(new RegExp(`${notebook.publicUrl}$`))
	await expect(stylesheet).toHaveCount(1)
	await expect(hints).toHaveCount(1)
})

test('without JavaScript wide equations scroll natively without widening the page', async ({
	browser,
	baseURL
}) => {
	const context = await browser.newContext({
		baseURL,
		javaScriptEnabled: false,
		viewport: { width: 320, height: 800 }
	})
	try {
		const page = await context.newPage()
		await page.goto(forest.publicUrl)
		await expect(page.locator('main .math-scroll-hint')).toHaveCount(0)
		await expect
			.poll(() =>
				page.evaluate(() =>
					Array.from(document.fonts).some(
						(face) => face.family === 'KaTeX_Main' && face.status === 'loaded'
					)
				)
			)
			.toBe(true)
		const fraction = page.locator('.katex-display').filter({ has: page.locator('mfrac') })
		expect(await fraction.evaluate((display) => display.scrollHeight - display.clientHeight)).toBe(
			0
		)
		const equation = page.locator('.katex-display').filter({ has: page.locator('.tag') })
		await expect(equation).toHaveCSS('overflow-x', 'auto')
		await equation.hover()
		const scrollStart = await equation.evaluate((display) => display.scrollLeft)
		await page.mouse.wheel(2000, 0)
		await expect
			.poll(() => equation.evaluate((display) => display.scrollLeft))
			.toBeGreaterThan(scrollStart)
		await expect
			.poll(() =>
				equation.evaluate((display) =>
					Math.abs(display.scrollWidth - display.clientWidth - display.scrollLeft)
				)
			)
			.toBeLessThan(2)
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
		expect(
			await equation.evaluate((display) => {
				const tag = display.querySelector('.katex-html > .tag')!
				const finalTerm = tag.previousElementSibling!
				const tagBounds = tag.getBoundingClientRect()
				return (
					tagBounds.left >= finalTerm.getBoundingClientRect().right &&
					tagBounds.right <= display.getBoundingClientRect().right + 1
				)
			})
		).toBe(true)
	} finally {
		await context.close()
	}
})
