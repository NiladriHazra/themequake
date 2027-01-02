<script lang="ts">
  // search, always within reach. it takes you to what it found
  import Icon from "$lib/kit/Icon.svelte";
  import { effects } from "$lib/effects";
  import { prefs } from "$lib/prefs.svelte";

  let field: HTMLInputElement;
  function look() {
    const list = document.getElementById("components");
    if (list && Math.abs(list.getBoundingClientRect().top - 64) > 4) list.scrollIntoView({ behavior: "instant" });
  }
  function keys(ev: KeyboardEvent) {
    if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || (ev.target as HTMLElement).closest("input, textarea")) return;
    ev.preventDefault();
    field.focus();
  }
</script>

<svelte:window onkeydown={keys} />

<label>
  <Icon name="search" size={18} />
  <input type="text" inputmode="search" enterkeyhint="search" placeholder="Search" aria-label="Search components" autocomplete="off" spellcheck="false" bind:this={field} bind:value={prefs.find} oninput={look} onkeydown={(ev) => ev.key === "Escape" && prefs.find && (ev.stopPropagation(), (prefs.find = ""))} />
  {#if prefs.find}
    <button type="button" aria-label="Clear the search" onclick={() => ((prefs.find = ""), field.focus())}><Icon name="close" size={16} /></button>
  {:else}
    <kbd aria-hidden="true">/</kbd>
  {/if}
</label>

<style>
  label {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    height: 40px;
    padding: 0 6px 0 12px;
    border-radius: 6px;
    background: var(--soft);
    color: var(--muted);
    cursor: text;
  }
  label:focus-within {
    outline: 2px solid var(--ring);
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    outline: none;
    text-overflow: ellipsis;
  }
  input::placeholder {
    color: var(--muted);
    opacity: 1;
  }
  button,
  kbd {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    font: inherit;
  }
  button:hover {
    background: var(--press);
    color: var(--ink);
  }
  label:focus-within kbd {
    visibility: hidden;
  }
  @media (max-width: 420px) {
    kbd {
      display: none;
    }
  }
  @media (pointer: coarse) {
    /* anything smaller and a phone zooms in on the field */
    input {
      font-size: 16px;
    }
    kbd {
      display: none;
    }
  }
</style>
