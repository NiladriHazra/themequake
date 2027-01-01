<script lang="ts">
  // code with small colouring. the name of the effect carries its icon, and the button it goes on shows the sun and the moon.
  // what gets copied is the text alone
  import Icon, { type IconName } from "./Icon.svelte";
  import Mark from "./Mark.svelte";

  let { text, word, icon, plain = false }: { text: string; word?: string; icon?: IconName; plain?: boolean } = $props();
  const WORDS = "import|from|export|function|const|let|return";
  type Part = { s: string; k: string };
  const lines = $derived.by(() => {
    const out: Part[][] = [[]];
    const rule = new RegExp(`("[^"\\n]*")|(</?[a-zA-Z]+|/?>)|\\b(${WORDS})\\b|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(${word ?? "\\0"})\\b|\\b(Theme)\\b|(\\n)|[A-Za-z_$][\\w$]*|[^\\w"<>\\n]+|[\\s\\S]`, "g");
    for (const m of text.matchAll(rule)) {
      if (m[7]) out.push([]);
      else out.at(-1)!.push({ s: m[0], k: m[1] ? "s" : m[2] ? "t" : m[3] ? "w" : m[4] ? "n" : m[5] ? "me" : m[6] ? "b" : "" });
    }
    return out;
  });
</script>

<pre><code>{#each lines as line}<span class="line">{#each line as p}{#if p.k === "me" && icon}<span class="me"><Icon name={icon} size={14} />{p.s}</span>{:else if p.k === "b" && !plain}<span class="b"><Mark size={12} />{p.s}</span>{:else}<span class={p.k === "me" || p.k === "b" ? `is-${p.k}` : p.k}>{p.s}</span>{/if}{/each}{"\n"}</span>{/each}</code></pre>

<style>
  pre {
    --str: #b5401f;
    --tag: #2f62c9;
    font: 400 12.5px/1.75 var(--mono);
    letter-spacing: 0;
    overflow: auto;
    tab-size: 2;
  }
  :global(.dark) pre {
    --str: #ffb38a;
    --tag: #8fb8ff;
  }
  code {
    font: inherit;
    counter-reset: line;
  }
  .line {
    display: block;
    counter-increment: line;
  }
  .line::before {
    content: counter(line);
    display: inline-block;
    width: 2ch;
    margin-right: 20px;
    color: var(--muted);
    opacity: 0.6;
    text-align: right;
  }
  .s,
  .n {
    color: var(--str);
  }
  .t {
    color: var(--tag);
  }
  .w {
    color: var(--muted);
  }
  .is-me {
    font-weight: 600;
  }
  .me,
  .b {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 20px;
    padding: 0 8px 0 6px;
    border-radius: 5px;
    background: var(--act);
    color: var(--act-on);
    font-weight: 500;
    vertical-align: middle;
    line-height: 1;
  }
  .b {
    background: var(--press);
    color: var(--ink);
  }
</style>
