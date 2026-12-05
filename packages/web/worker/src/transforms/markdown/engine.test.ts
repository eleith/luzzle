import { expect, test } from 'vitest'
import { unified } from 'unified'
import rehypeRaw from 'rehype-raw'
import { visit } from 'unist-util-visit'
import type { Element } from 'hast'
import { validateConfig } from '@luzzle/web.config'
import { processMarkdown } from './engine.js'

const themes = validateConfig({}).theme.markdown.code

const mathWrapper = '<section class="markdown" data-luzzle-math>'

function renderMarkdown(markdown: string) {
	return processMarkdown(markdown, themes, { fragment: { pieceKey: 'test' } })
}

test('keeps the existing wrapper and HTML for ordinary Markdown', async () => {
	const html = await renderMarkdown('Plain text\n\n<!-- comment -->\n\n<em>Raw HTML</em>')
	expect(html).toBe(
		'<section class="markdown"><p>Plain text</p>\n<!-- comment -->\n<p><em>Raw HTML</em></p></section>'
	)
})

test('marks standalone Markdown images and leaves inline images and author HTML alone', async () => {
	const tree = await renderMarkdownTree([
		'![Standalone](/alone.png)',
		'[ ![Linked][photo] ](/full-size)',
		'An image ![Inline](/inline.png) in a sentence.',
		'[Read ![Badge](/badge.png)](/more)',
		'<p><img src="/raw.png" alt="Author HTML"></p>',
		'[photo]: /photo.png',
	].join('\n\n'))
	const markedImages: unknown[] = []
	visit(tree, 'element', (paragraph) => {
		if (paragraph.tagName !== 'p' || !Object.hasOwn(paragraph.properties, 'dataLuzzleStandaloneImage')) return
		visit(paragraph, 'element', (child) => {
			if (child.tagName === 'img') markedImages.push(child.properties.alt)
		})
	})

	expect(markedImages).toEqual(['Standalone', 'Linked'])
})

test.each([
	['an inline equation', 'The answer is $x_{:m}$.', false],
	['a dollar-fenced display', '$$\nx^2\n$$', true],
	['a math code fence', '```math\nx^2\n```', true],
	['a nested math code fence', '> ~~~math\n> x^2\n> ~~~', true],
	['a math fence with an encoded separator', '```math&nbsp;\nx^2\n```', true],
] as const)('typesets %s with both visual HTML and MathML', async (_name, markdown, display) => {
	const html = await renderMarkdown(markdown)
	expect(html).toContain(mathWrapper)
	expect(html).not.toContain('data-luzzle-math-placeholder')
	expect(html).toContain('class="katex-html"')
	expect(html).toContain('class="katex-mathml"')
	expect(html).toMatch(/<math\b/)
	expect(/<math\b[^>]* display="block"/.test(html)).toBe(display)
	if (!display) expect(html).toContain('>x_{:m}</annotation>')
})

test('keeps escaped currency and code literal and still highlights non-math fences', async () => {
	const html = await renderMarkdown(
		[
			'Prices are \\$5 and \\$10. Show `$x$` as code.',
			'',
			'```js',
			'const price = "$10"',
			'```',
		].join('\n')
	)
	expect(html).toContain('Prices are $5 and $10. Show <code>$x$</code> as code.')
	expect(html).toContain('data-rehype-pretty-code-figure')
	expect(html).not.toContain(mathWrapper)
})

test('uses stock dollar parsing, including an unclosed display fence', async () => {
	const currency = await renderMarkdown('Prices are $5 and $10.')
	expect(currency).toContain('>5 and </annotation>')

	const unclosed = await renderMarkdown('$$\nx^2\n\n## After')
	expect(unclosed).not.toContain('<h2')
	expect(unclosed).toContain('## After')
})

test('typesets after assigning heading links and renders math inside sidenotes', async () => {
	const html = await renderMarkdown(
		'# Energy $E=mc^2$[^1]\n\nAlso see this[^2].\n\n[^1]: Inline $x^2$.\n\n[^2]: A block follows.\n\n    $$\n    y^2\n    $$'
	)
	const id = 'energy-emc211-inline-x2sidenote-111-inline-x2'
	expect(html).toContain(`<h1 id="${id}">`)
	expect(html).toContain(`href="#${id}"`)
	expect(html.match(/<math\b/g)).toHaveLength(3)
	expect(html).toContain('>y^2</annotation>')
})

test.each([
	'<span class="katex">An author-supplied class</span>',
	'<span class="math-inline glossary" id="glossary"><a href="/explain">See the glossary</a></span>',
	'<pre><code class="language-math" id="example">Raw example</code></pre>',
	'<div class="math-display" id="notes"><em>Notes</em></div>',
])('preserves raw HTML without typesetting its classes: %s', async (raw) => {
	const html = await renderMarkdown(raw)
	expect(html).toContain(raw)
	expect(html).not.toContain(mathWrapper)
})

test('preserves raw links and displays with math classes alongside actual Markdown math', async () => {
	const link = '<a class="language-math" href="/proof">Proof</a>'
	const display = '<div class="math-display" id="proof"><em>Proof notes</em></div>'
	const html = await renderMarkdown(`${link} and $x^2$.\n\n${display}`)
	expect(html).toContain(mathWrapper)
	expect(html).toContain(link)
	expect(html).toContain(display)
	expect(html.match(/<math\b/g)).toHaveLength(1)
})

test('recognizes parser math and preserves raw links in BOM-prefixed Markdown', async () => {
	const math = await renderMarkdown('\uFEFF$x$')
	expect(math).toContain(mathWrapper)
	expect(math).toContain('<math')

	const rawLink = '<a class="language-math" href="/proof">Proof</a>'
	const rawHtml = await renderMarkdown(`\uFEFF\`x\`${rawLink} and $y$.`)
	expect(rawHtml).toContain(rawLink)
	expect(rawHtml.match(/<math\b/g)).toHaveLength(1)
})

test('keeps raw HTML classes when list indentation shifts raw source offsets', async () => {
	const raw = '<span class="math-inline">r</span>'
	const markdown = `- <div>\n${'\ttext\n'.repeat(41)}\t${raw}</div>\n\n$x$`
	const html = await renderMarkdown(markdown)
	expect(html).toContain(raw)
	expect(html.match(/<math\b/g)).toHaveLength(1)
})

test('cleans up internal markers in inert HTML templates without typesetting them', async () => {
	const markdown = '<template>\n\n<template>\n\n$x$\n\n</template>\n\n</template>'
	const html = await renderMarkdown(markdown)

	expect(html).toContain('<template>')
	expect(html).toContain('>x</span>')
	expect(html).not.toContain('data-luzzle-math')
	expect(html).not.toMatch(/<math\b/)
	expect(await renderMarkdown(markdown)).toBe(html)
})

test('does not allow TeX commands to add external resources or arbitrary HTML attributes', async () => {
	const html = await renderMarkdown(
		String.raw`$\includegraphics{https://example.test/image.png}$ $\htmlId{author-id}{x}$ $\href{https://example.test/link}{link}$`
	)
	expect(html).not.toContain('<img')
	expect(html).not.toContain('id="author-id"')
	expect(html).not.toMatch(/<a\b[^>]*href=/)
})

const inlineDefinition =
	'First **para**graph. A [link](https://example.com), <em>in</em>line, and `code`.'

async function renderMarkdownTree(markdown: string) {
	const html = await renderMarkdown(markdown)
	return unified()
		.use(rehypeRaw)
		.runSync({
			type: 'root',
			children: [{ type: 'raw', value: html }],
		})
}

function textContent(element: Element): string {
	const text: string[] = []
	visit(element, 'text', (node) => {
		text.push(node.value)
	})
	return text.join('')
}

test.each([
	{
		kind: 'inline',
		definition: inlineDefinition,
	},
	{
		kind: 'block-rich',
		definition: [
			inlineDefinition,
			'',
			'    Second paragraph.',
			'',
			'    ```js',
			'    const preview = "text";',
			'    ```',
			'',
			'    <p>Raw<strong>para</strong>.</p><p>Last line<br>break.</p>',
		].join('\n'),
	},
])(
	'keeps repeated $kind sidenotes and their links intact with independent controls',
	async ({ definition }) => {
		const tree = await renderMarkdownTree(
			`First[^shared], then again[^shared].\n\n[^shared]: ${definition}`
		)
		const notes: Element[] = []
		const slots: Element[] = []
		const references: Element[] = []
		const locators: Element[] = []
		const section = tree.children.find((node): node is Element => node.type === 'element')
		const lead = section?.children.find((node): node is Element => node.type === 'element')
		visit(tree, 'element', (node) => {
			if (node.properties.ariaLabel === 'Locate sidenote shared') locators.push(node)
			if (node.properties.popover === 'auto') notes.push(node)
			const classes = node.properties.className
			if (!Array.isArray(classes)) return
			if (classes.includes('sidenote__slot')) slots.push(node)
			if (classes.includes('sidenote__button')) references.push(node)
		})

		expect(notes).toHaveLength(2)
		expect(slots).toHaveLength(2)
		expect(references).toHaveLength(2)
		expect(locators).toHaveLength(2)
		expect(new Set(notes.map((note) => note.properties.id)).size).toBe(2)
		for (const [index, slot] of slots.entries()) {
			const note = notes[index]
			expect(slot.children).toEqual([note])
			expect(references[index].properties.popoverTarget).toBe(note.properties.id)
			expect(locators[index].properties.href).toBe(`#${note.properties.id}`)

			const links: Element[] = []
			const closeButtons: Element[] = []
			const labels: Element[] = []
			const disclosures: Element[] = []
			visit(note, 'element', (node) => {
				if (node.tagName === 'a') links.push(node)
				if (node.tagName === 'button') closeButtons.push(node)
				if (node.tagName === 'details') disclosures.push(node)
				const classes = node.properties.className
				if (Array.isArray(classes) && classes.includes('sidenote__label')) labels.push(node)
			})
			expect(links).toHaveLength(1)
			expect(links[0].properties.href).toBe('https://example.com')
			expect(textContent(links[0])).toBe('link')
			expect(closeButtons).toHaveLength(1)
			expect(closeButtons[0].properties.popoverTarget).toBe(note.properties.id)
			expect(closeButtons[0].properties.popoverTargetAction).toBe('hide')
			expect(closeButtons[0].properties.ariaLabel).toBe('Close sidenote shared')
			expect(textContent(closeButtons[0])).toContain('×')
			expect(textContent(closeButtons[0])).not.toContain('Sidenote shared')
			expect(labels).toHaveLength(1)
			expect(textContent(labels[0])).toBe('Sidenote shared')
			expect(labels[0].properties.ariaHidden).toBe('true')
			expect(note.properties.tabIndex).toBe(-1)
			expect(textContent(note)).toContain('First paragraph.')
			if (definition.includes('Second paragraph.')) {
				expect(lead?.tagName).toBe('p')
				expect(lead && textContent(lead)).toBe('Firstsharedshared, then againsharedshared.')
				expect(section?.children).toContain(slot)
				expect(disclosures).toHaveLength(1)
				expect(disclosures[0].properties.open).toBeUndefined()
				expect(textContent(disclosures[0])).toContain('Second paragraph.')
				expect(textContent(disclosures[0])).not.toContain('First paragraph.')
			} else {
				expect(disclosures).toHaveLength(0)
			}
		}
	}
)

test.each(['[Before[^1] after](/article)', '<a href="/article">Before[^1] after</a>'])(
	'keeps the label and note links intact in %s',
	async (linkedLabel) => {
		const tree = await renderMarkdownTree(`${linkedLabel}\n\n[^1]: A [citation](/source).`)
		const links: Element[] = []
		const noteIds: unknown[] = []
		let referenceFollowsLink = false
		visit(tree, 'element', (node, index, parent) => {
			if (node.tagName === 'a') links.push(node)
			if (node.properties.popover === 'auto') noteIds.push(node.properties.id)
			if (node.tagName !== 'span' || !Array.isArray(node.properties.className)) return
			if (node.properties.className.includes('sidenote') && parent && index !== undefined) {
				referenceFollowsLink = parent.children[index - 1] === links[0]
			}
		})

		expect(links.map((link) => [link.properties.href, textContent(link)])).toEqual([
			['/article', 'Before after'],
			['#sidenote-1', '1'],
			['/source', 'citation'],
		])
		expect(noteIds).toEqual(['sidenote-1'])
		expect(referenceFollowsLink).toBe(true)
	}
)

test('preserves fragments on linked headings with inline and block notes', async () => {
	const tree = await renderMarkdownTree(
		[
			'# [Before[^1] after](/article)',
			'',
			'# [Read[^2] more](/notes)',
			'',
			'# [Before[^3] after](/article)',
			'',
			'[^1]: First paragraph.',
			'',
			'[^2]: A longer note.',
			'',
			'    Second paragraph.',
			'',
			'[^3]: A [citation](/source).',
		].join('\n')
	)
	const ids: Array<Element['properties']['id']> = []
	visit(tree, 'element', (node) => {
		if (node.tagName === 'h1') ids.push(node.properties.id)
	})

	expect(ids).toEqual([
		'before11-first-paragraphsidenote-111-first-paragraph-after',
		'read2-more',
		'before33-asidenote-333-a-citation-after',
	])
})

test('preserves the heading fragment and puts a raw HTML tail behind Read more', async () => {
	const tree = await renderMarkdownTree(
		'# Heading[^1]\n\n[^1]: First paragraph.\n\n    <p>Raw second paragraph.</p>'
	)
	const headings: Element[] = []
	const disclosures: Element[] = []
	visit(tree, 'element', (node) => {
		if (node.tagName === 'h1') headings.push(node)
		if (node.tagName === 'details') disclosures.push(node)
	})

	expect(headings.map((heading) => heading.properties.id)).toEqual(['heading1'])
	expect(disclosures).toHaveLength(1)
	expect(textContent(disclosures[0])).toContain('Raw second paragraph.')
	expect(textContent(disclosures[0])).not.toContain('First paragraph.')
})

test('puts a plain-text tail after a raw lead paragraph behind Read more', async () => {
	const tree = await renderMarkdownTree('Citation[^1].\n\n[^1]: <p>Lead paragraph.</p>Actual tail')
	const disclosures: Element[] = []
	visit(tree, 'element', (node) => {
		if (node.tagName === 'details') disclosures.push(node)
	})

	expect(disclosures).toHaveLength(1)
	expect(textContent(disclosures[0])).toContain('Actual tail')
	expect(textContent(disclosures[0])).not.toContain('Lead paragraph.')
})

test.each([
	['Markdown', '| Source |\n| --- |\n| Citation[^1] |'],
	['raw HTML', '<table><tr><td>\n\nCitation[^1]\n\n</td></tr></table>'],
])('uses the native sheet for %s table sidenotes', async (_format, table) => {
	const tree = await renderMarkdownTree(`${table}\n\n[^1]: Lead.\n\n    [Second paragraph.](/source)`)
	const controls: Element[] = []
	const notes: Element[] = []
	visit(tree, 'element', (node) => {
		if (node.properties.ariaLabel === 'Sidenote 1' && node.tagName === 'button') controls.push(node)
		if (node.properties.popover === 'auto') notes.push(node)
		if (node.tagName === 'details' || node.properties.ariaLabel === 'Locate sidenote 1') {
			throw new Error('Table sidenotes should only use the native popover')
		}
	})

	expect(controls).toHaveLength(1)
	expect(notes).toHaveLength(1)
	expect(notes[0].properties.className).toContain('sidenote__content--sheet')
	expect(controls[0].properties.popoverTarget).toBe(notes[0].properties.id)
	expect(textContent(notes[0])).toContain('Second paragraph.')
})

test('labels tight, nested and loose tasks without changing their states', async () => {
	const tree = await renderMarkdownTree(
		[
			'- [x] Parent **ta**sk.',
			'  - [ ] Child `task`.',
			'- [ ] Before <span hidden>secret</span><span aria-hidden="true">decoration</span>after<br>break.',
			'- [ ] Task title',
			'  <p>Additional text</p>',
			'',
			'## Loose tasks',
			'',
			'- [ ] Loose *task*.',
			'',
			'  More details.',
			'',
			'- [x] Another loose task.',
		].join('\n')
	)
	const checkboxes: Element[] = []
	visit(tree, 'element', (node) => {
		if (node.tagName === 'input' && node.properties.type === 'checkbox') checkboxes.push(node)
	})

	expect(checkboxes.map((checkbox) => checkbox.properties.ariaLabel)).toEqual([
		'Parent task.',
		'Child task.',
		'Before after break.',
		'Task title Additional text',
		'Loose task.',
		'Another loose task.',
	])
	expect(checkboxes.map((checkbox) => Boolean(checkbox.properties.checked))).toEqual([
		true,
		false,
		false,
		false,
		false,
		true,
	])
	expect(checkboxes.every((checkbox) => checkbox.properties.disabled === true)).toBe(true)
})

test('preserves author-supplied task names while labeling unnamed raw tasks', async () => {
	const tree = await renderMarkdownTree(`
<label for="native-task">Explicit native name</label>

<ul>
<li class="task-list-item"><input type="checkbox" disabled aria-label="Explicit name">Different text</li>
<li class="task-list-item"><input type="checkbox" disabled aria-labelledby="task-name"><span id="task-name">Referenced name</span></li>
<li class="task-list-item"><input id="native-task" type="checkbox" disabled>Different native text</li>
<li class="task-list-item"><input type="checkbox" disabled>Derived <em>name</em>.</li>
</ul>
`)
	const checkboxes: Element[] = []
	const labels: Element[] = []
	visit(tree, 'element', (node) => {
		if (node.tagName === 'input' && node.properties.type === 'checkbox') checkboxes.push(node)
		if (node.tagName === 'label') labels.push(node)
	})

	expect(checkboxes).toHaveLength(4)
	expect(checkboxes[0].properties.ariaLabel).toBe('Explicit name')
	expect(checkboxes[1].properties.ariaLabel).toBeUndefined()
	expect(checkboxes[1].properties.ariaLabelledBy).toEqual(['task-name'])
	expect(checkboxes[2].properties.ariaLabel).toBeUndefined()
	expect(checkboxes[2].properties.id).toBe('native-task')
	expect(labels).toHaveLength(1)
	expect(labels[0].properties.htmlFor).toEqual(['native-task'])
	expect(textContent(labels[0])).toBe('Explicit native name')
	expect(checkboxes[3].properties.ariaLabel).toBe('Derived name.')
})
