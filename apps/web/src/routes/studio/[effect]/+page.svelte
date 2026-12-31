<script lang="ts">
  import { effects, find } from "$lib/effects";
  import Studio from "$lib/ui/Studio.svelte";

  let { data }: { data: { id: string } } = $props();
  const e = $derived(find(data.id) ?? effects[0]!);
</script>

<svelte:head>
  <title>{e.name} in the Afterdark studio</title>
  <meta name="description" content="{e.line} Change it, scrub it and copy the code." />
</svelte:head>

{#key e.id}
  <Studio {e} />
{/key}
