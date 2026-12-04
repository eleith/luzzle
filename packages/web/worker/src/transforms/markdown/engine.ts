import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkMath from 'remark-math'
import {
	rehypeReportMathWarnings,
	rehypeTagMarkdownMath,
	rehypeTypesetMarkdownMath,
	rehypeWrapMarkdown,
	remarkKeepInlineMathOutOfCodeHighlighting,
	type MathWarning,
} from './math.js'
import { rehypeRenderMermaid, remarkMarkMermaidFences } from './mermaid/markdown.js'
import type { MermaidMarkdownOptions } from './mermaid/markdown.js'
import remarkGfm from './remark-gfm.js'
import { remarkSidenoteSyntax, remarkResolveSidenotes } from './remark-sidenotes.js'
import { sidenoteHandler, rehypePlaceSidenotes, rehypePresentSidenotes } from './sidenotes/html.js'
import { rehypeSidenoteHeadingIds } from './sidenotes/heading-ids.js'
import remarkGemoji from 'remark-gemoji'
import remarkDirective from 'remark-directive'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import { rehypeTaskListLabels } from './rehype-task-list-labels.js'
import { rehypeAssetUrls, type AssetUrls } from './rehype-asset-urls.js'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeStringify from 'rehype-stringify'
import type { Config } from '@luzzle/web.config'

export type CodeThemes = Config['theme']['markdown']['code']

type MarkdownOptions = {
	assets?: AssetUrls
	warnMath?: (warning: MathWarning) => void
	mermaid?: MermaidMarkdownOptions
}

export async function processMarkdown(
	markdown: string,
	themes: CodeThemes,
	{ assets, warnMath, mermaid }: MarkdownOptions = {}
): Promise<string> {
	const processor = unified()
		.use(remarkGfm, { plugins: { footnote: false } })
		.use(remarkSidenoteSyntax)
		.use(remarkParse)
		.use(remarkMath)
		.use(remarkKeepInlineMathOutOfCodeHighlighting)
		.use(remarkResolveSidenotes)
		.use(remarkGemoji)
		.use(remarkDirective)
		.use(remarkMarkMermaidFences, mermaid)
		.use(remarkRehype, {
			allowDangerousHtml: true,
			handlers: {
				sidenote: sidenoteHandler,
			},
		})
		.use(rehypePrettyCode, { theme: themes })
		.use(rehypeTagMarkdownMath)
		.use(rehypeRaw, { passThrough: ['sidenoteMarkup'] })
		.use(rehypePlaceSidenotes)
		.use(rehypeTaskListLabels)
		.use(rehypeAssetUrls, assets)
		.use(rehypeSidenoteHeadingIds)
		.use(rehypePresentSidenotes)
		.use(rehypeAutolinkHeadings)
		.use(rehypeTypesetMarkdownMath)
		.use(rehypeReportMathWarnings, warnMath)
		.use(rehypeRenderMermaid, mermaid)
		.use(rehypeWrapMarkdown)
		.use(rehypeStringify, { allowDangerousHtml: true })

	const file = await processor.process(markdown)
	return String(file)
}
