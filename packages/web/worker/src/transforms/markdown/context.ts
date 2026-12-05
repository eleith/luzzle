export type MarkdownFragment = {
	pieceKey: string
	fieldPath?: string
}

export type MarkdownWarning = {
	feature: string
	reason: string
	line?: number
	column?: number
}

export type ReportMarkdownWarning = (warning: MarkdownWarning) => void
