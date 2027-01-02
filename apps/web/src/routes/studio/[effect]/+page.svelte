<script lang="ts">
  import Studio from "$lib/studio/Studio.svelte";
  let { data } = $props();
  const hash = location.hash;
</script>

<svelte:head>
  <title>Customize {data.name} | Themequake</title>
  <meta name="description" content={data.line} />
</svelte:head>

{#key data.id}<Studio id={data.id} {hash} />{/key}
