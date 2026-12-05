import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkMath from 'remark-math'
import {
	rehypeReportMathWarnings,
	rehypeTagMarkdownMath,
	rehypeTypesetMarkdownMath,
	rehypeWrapMarkdown,
	remarkKeepInlineMathOutOfCodeHighlighting,
} from './math.js'
import { rehypeRenderMermaid, remarkMarkMermaidFences } from './mermaid/markdown.js'
import type { MarkdownFragment, ReportMarkdownWarning } from './context.js'
import remarkGfm from './remark-gfm.js'
import { remarkSidenoteSyntax, remarkResolveSidenotes } from './remark-sidenotes.js'
import { sidenoteHandler, rehypePlaceSidenotes, rehypePresentSidenotes } from './sidenotes/html.js'
import { rehypeSidenoteHeadingIds } from './sidenotes/heading-ids.js'
import remarkGemoji from 'remark-gemoji'
import remarkDirective from 'remark-directive'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import { rehypeTaskListLabels } from './rehype-task-list-labels.js'
import { rehypeStandaloneImages } from './rehype-standalone-images.js'
import { rehypeAssetUrls, type AssetUrls } from './rehype-asset-urls.js'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeStringify from 'rehype-stringify'
import type { Config } from '@luzzle/web.config'

export type CodeThemes = Config['theme']['markdown']['code']

type MarkdownOptions = {
	assets?: AssetUrls
	fragment: MarkdownFragment
	warn?: ReportMarkdownWarning
}

export async function processMarkdown(
	markdown: string,
	themes: CodeThemes,
	{ assets, fragment, warn = () => undefined }: MarkdownOptions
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
		.use(remarkMarkMermaidFences)
		.use(remarkRehype, {
			allowDangerousHtml: true,
			handlers: {
				sidenote: sidenoteHandler,
			},
		})
		// Classify Markdown images before author HTML is parsed into elements.
		.use(rehypeStandaloneImages)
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
		.use(rehypeReportMathWarnings, warn)
		.use(rehypeRenderMermaid, fragment, warn)
		.use(rehypeWrapMarkdown)
		.use(rehypeStringify, { allowDangerousHtml: true })

	const file = await processor.process(markdown)
	return String(file)
}
