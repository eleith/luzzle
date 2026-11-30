<script lang="ts">
	import type { OpengraphProps } from '../props'

	let { piece, helpers }: OpengraphProps<Record<string, never>> = $props()
	const paperWidth = 800
	const paperHeight = paperWidth * (11 / 8.5)
	const paperScale = Math.round((paperWidth / (375 * 2)) * 100) / 100
	const titleSize = $derived(helpers.getTitleSizeRem(piece.title))
	const byline = $derived.by(() => {
		const parts: string[] = []
		const minutes = Math.floor((piece.note?.length || 0) / 5 / 250)
		if (minutes > 0) parts.push(`${minutes} min read`)
		const consumed = helpers.formatPieceDate(piece.date_consumed)
		if (consumed) parts.push(consumed)
		return parts.join(' · ')
	})
</script>

<section class="container" data-theme="dark">
	<h1 style="--title-size: {titleSize}rem">{piece.title}</h1>

	<section
		class="paper"
		inert
		style="
			--page-scale: {paperScale};
			--page-width: {paperWidth}px;
			--page-height: {paperHeight}px;"
	>
		<div class="red-line"></div>
		<div class="hole-3"></div>
		<p class="summary">{piece.summary}</p>
	</section>

	{#if byline}
		<div class="byline-bar">
			<p class="byline">{byline}</p>
		</div>
	{/if}
</section>

<style>
	section.container {
		/* Card-only palette: light backdrop, full-strength accent, dark byline bar. */
		--og-backdrop: color-mix(in oklab, var(--color-surface-inverse), var(--color-primary) 20%);
		--og-title-text: var(--color-on-surface-inverse);
		--og-border-accent: var(--color-primary);
		--og-byline-background: color-mix(in oklab, var(--color-surface), var(--color-primary) 15%);
		--og-byline-text: var(--color-on-surface);

		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		height: 100%;
		background: var(--og-backdrop);
		border-bottom: 10px solid var(--og-border-accent);
		overflow: hidden;
		padding-top: 30px;
		gap: 30px;
	}

	h1 {
		flex-shrink: 0;
		font-size: var(--title-size);
		font-weight: 700;
		margin: 0;
		color: var(--og-title-text);
		text-align: center;
		padding: 0 60px;
		max-width: 90%;
		overflow: hidden;
		text-overflow: ellipsis;
		line-clamp: 2;
		-webkit-line-clamp: 2;
		display: -webkit-box;
		-webkit-box-orient: vertical;
	}

	.paper {
		--top-margin-height: calc(0.5in * var(--page-scale));
		--bottom-margin-height: calc(0.5in * var(--page-scale));
		--line-height: calc(36px * var(--page-scale));
		--paper-rule-color: lightblue;
		--line-thickness: 1px;
		--left-margin-width: calc(1.25in * var(--page-scale));
		--left-margin-color: #e88484;
		--left-margin-thickness: 1px;
		--hole-radius: calc(3.5mm * var(--page-scale));
		--hole-offset-left: 8%;
		--hole-offset-top-first: calc(1.5in * var(--page-scale));
		width: var(--page-width);
		height: var(--page-height);
		background-color: white;
		position: relative;
		box-shadow: 2.6px 5.3px 5.3px var(--color-shadow);
		flex-shrink: 0;
		overflow: hidden;
		background-image: repeating-linear-gradient(
			to bottom,
			var(--paper-rule-color) 0,
			var(--paper-rule-color) var(--line-thickness),
			transparent var(--line-thickness),
			transparent var(--line-height)
		);
		background-position: 0 var(--top-margin-height);
		background-size: 100%
			calc(var(--page-height) - var(--top-margin-height) - var(--bottom-margin-height));
		background-repeat: repeat-x;
		border-radius: calc(9px * var(--page-scale));
	}

	.paper .summary {
		margin: 0;
		padding: var(--top-margin-height) 5% 0 20%;
		color: #333;
		font-size: calc(var(--line-height) * 0.72);
		line-height: var(--line-height);
		font-weight: 400;
		overflow-wrap: anywhere;
	}

	.paper .red-line {
		position: absolute;
		top: 0;
		left: var(--left-margin-width);
		width: var(--left-margin-thickness);
		height: var(--page-height);
		background-color: var(--left-margin-color);
	}

	.paper .hole-3 {
		position: absolute;
		top: var(--hole-offset-top-first);
		left: var(--hole-offset-left);
		width: calc(var(--hole-radius) * 2);
		height: calc(var(--hole-radius) * 2);
		background-color: var(--og-backdrop);
		border-radius: 50%;
		transform: translateX(-50%);
	}

	.byline-bar {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		background: var(--og-byline-background);
		padding: 15px 30px;
		text-align: right;
		z-index: 2;
	}

	.byline {
		font-size: 1.3rem;
		margin: 0;
		color: var(--og-byline-text);
	}
</style>
