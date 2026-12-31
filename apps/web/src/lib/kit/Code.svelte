<script lang="ts">
  // small colouring: strings, numbers, tags and the words that hold it together
  let { text }: { text: string } = $props();
  const parts = $derived([...text.matchAll(/("[^"\n]*")|(\b(?:import|from|export|function|const|return)\b)|(\b\d+(?:\.\d+)?\b)|([^"\d]+?(?=\b(?:import|from|export|function|const|return)\b|"|\b\d)|[\s\S])/g)].map((m) => ({ s: m[0], k: m[1] ? "s" : m[2] ? "w" : m[3] ? "n" : "" })));
</script>

<pre><code>{#each parts as p}<span class={p.k}>{p.s}</span>{/each}</code></pre>

<style>
  pre {
    font: 400 12.5px/1.7 var(--mono);
    letter-spacing: 0;
    overflow: auto;
    tab-size: 2;
  }
  .s,
  .n {
    color: var(--lamp);
  }
  :global(:root:not(.dark)) .s,
  :global(:root:not(.dark)) .n {
    color: #b0432a;
  }
  .w {
    color: var(--muted);
  }
</style>
