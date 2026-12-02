<script lang="ts">
	import TemplatePage from '#lib/templates/page.svelte'
	import RenderedPage from '#lib/templates/RenderedPage.svelte'
	import PieceMathStyles from '#lib/templates/PieceMathStyles.svelte'
	import type { PageProps } from './$types'
	let { data }: PageProps = $props()
</script>

{#if data.hasMath}
	<PieceMathStyles />
{/if}
{#if data.renderedPage}
	<RenderedPage page={data.renderedPage} />
{:else}
	<TemplatePage piece={data.piece} tags={data.tags} />
{/if}
