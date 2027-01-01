<script lang="ts">
  // the code for what is on the switch, in the framework you picked
  import { code, files } from "$lib/code";
  import Button from "$lib/kit/Button.svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import Tools from "$lib/kit/Tools.svelte";
  import { iconOf } from "$lib/kinds";
  import { prefs } from "$lib/prefs.svelte";
  import Cover from "$lib/site/Cover.svelte";
  import { stage } from "$lib/stage.svelte";

  let { swap }: { swap: () => void } = $props();
  const text = $derived(code(stage.e, stage.opts, null, prefs.how));
</script>

<section id="install">
  <div class="say">
    <h2 class="serif">Put it on your own button</h2>
    <ol>
      <li><Icon name="get" /><span>Download the library and put the folder in your site. There is nothing to install.</span></li>
      <li><Icon name="copy" /><span>Copy this next to your theme button. Every component on this page gives you the same few lines.</span></li>
      <li><Icon name="tune" /><span>Change its colours, speed and the rest with Customize, and the code changes with it.</span></li>
    </ol>
    <Button kind="main" size="l" icon="get" href="/themequake.zip" download>Download all</Button>
  </div>
  <div class="box">
    <div class="bar"><Tools /></div>
    <div class="file"><Icon name="file" size={16} /><span>{files[prefs.how]}</span><Copy {text} /></div>
    <Code {text} word={stage.e.code} icon={iconOf(stage.e.set)} />
    <div class="with">
      <button onclick={(ev) => stage.show(stage.id, ev)} aria-label="Play {stage.e.name} on this page"><Cover id={stage.id} sizes="80px" /></button>
      <span>{stage.e.name}</span>
      <Button size="s" kind="bare" icon="tune" onclick={() => stage.tune(stage.id)}>Customize</Button>
      <Button size="s" kind="bare" icon="dice" onclick={swap} aria-label="Another one" />
    </div>
  </div>
</section>

<style>
  section {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    align-items: start;
    gap: 40px clamp(32px, 6vw, 110px);
    scroll-margin-top: calc(var(--bar-h) + 24px);
  }
  h2 {
    font-size: clamp(42px, 5.2vw, 88px);
    line-height: 0.95;
    letter-spacing: -0.05em;
    text-wrap: balance;
  }
  ol {
    display: grid;
    gap: 18px;
    margin: clamp(28px, 5svh, 48px) 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: 20px minmax(0, 40em);
    gap: 14px;
    text-wrap: pretty;
  }
  .box {
    min-width: 0;
    border-radius: 12px;
    background: var(--soft);
  }
  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 10px 0;
  }
  .file {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 10px 0 20px;
    color: var(--muted);
  }
  .file span {
    flex: 1;
  }
  .box :global(pre) {
    padding: 14px 20px 20px 14px;
    min-height: 330px;
  }
  .with {
    display: flex;
    align-items: center;
    padding: 10px;
    border-top: 1px solid var(--line);
  }
  .with button {
    width: 80px;
    aspect-ratio: 16 / 9;
    border-radius: 6px;
    overflow: hidden;
  }
  .with span {
    flex: 1;
    padding-left: 14px;
  }
  @media (max-width: 480px) {
    .bar :global(label) {
      padding: 0 8px;
    }
  }
  @media (max-width: 860px) {
    section {
      grid-template-columns: minmax(0, 1fr);
    }
    .box :global(pre) {
      font-size: 11.5px;
      min-height: 0;
    }
  }
</style>
