// The worker marks each generated Markdown fragment that needs the KaTeX stylesheet.
const mathWrapper = '<section class="markdown" data-luzzle-math>'

export function hasRenderedMath(html: string | undefined): boolean {
	return html?.includes(mathWrapper) ?? false
}
