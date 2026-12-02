import { expect, test } from 'vitest'
import { hasRenderedMath } from './math.js'

const markedHtml =
	'<section class="markdown" data-luzzle-math><span class="katex">x</span></section>'

test('detects the exact worker marker within the rendered page', () => {
	expect(hasRenderedMath(`<main>${markedHtml}</main>`)).toBe(true)
})

test.each([
	'<section class="markdown"><span class="katex-error">Invalid TeX</span></section>',
	markedHtml.replace(' data-luzzle-math', ''),
	`<pre>${markedHtml.replaceAll('<', '&lt;')}</pre>`
])('does not request styles without the exact worker marker: %s', (html) => {
	expect(hasRenderedMath(html)).toBe(false)
})
