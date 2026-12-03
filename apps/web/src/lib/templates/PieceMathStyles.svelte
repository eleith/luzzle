<script lang="ts">
	import { afterNavigate } from '$app/navigation'
	import { onDestroy } from 'svelte'
	import katexCssUrl from './katex.css?url'

	let hintTemplate: HTMLTemplateElement
	let stopObserving: (() => void) | undefined

	afterNavigate(({ shallow }) => {
		if (shallow) return
		stopObserving?.()
		stopObserving = observeEquations()
	})

	onDestroy(() => stopObserving?.())

	function observeEquations() {
		const hintSample = hintTemplate?.content.firstElementChild
		if (!hintSample) return

		const displays = document.querySelectorAll<HTMLElement>(
			'main .markdown[data-luzzle-math] .katex-display'
		)
		const displaysWithHints = Array.from(displays, (display) => ({
			display,
			hint: document.importNode(hintSample, true)
		}))

		const observer = new ResizeObserver(() => {
			for (const { display, hint } of displaysWithHints) {
				if (needsScrollHint(display)) {
					if (!hint.parentNode) display.before(hint)
				} else {
					hint.remove()
				}
			}
		})

		for (const { display } of displaysWithHints) {
			observer.observe(display)
			// Font loading can change the formula width without resizing its scroller.
			const formula = display.firstElementChild
			if (formula) observer.observe(formula)
		}

		return () => {
			observer.disconnect()
			for (const { hint } of displaysWithHints) hint.remove()
		}
	}

	function needsScrollHint(display: HTMLElement) {
		return display.clientWidth > 0 && display.scrollWidth > display.clientWidth
	}
</script>

<svelte:head>
	<link rel="stylesheet" href={katexCssUrl} />
</svelte:head>

<template bind:this={hintTemplate}>
	<span class="math-scroll-hint">Scroll horizontally to see the full equation.</span>
</template>
