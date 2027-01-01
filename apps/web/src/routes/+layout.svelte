<script lang="ts">
  import type { Snippet } from "svelte";
  import { dev } from "$app/environment";
  import "../app.css";

  interface LayoutProps {
    children: Snippet;
  }

  let { children }: LayoutProps = $props();
</script>

<svelte:head>
  <!-- Keep this when you rewrite the layout: in dev only it loads Runable's preview script, which the site tab needs for Annotate and error reports. -->
  {#if dev}
    <script src="https://media.runable.work/preview.js"></script>
  {/if}
</svelte:head>

{@render children()}
