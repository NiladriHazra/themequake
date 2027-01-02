<script lang="ts">
  import Button from "./Button.svelte";
  let { text, label = "Copy", kind = "soft", size = "s", name, after }: { text: string; label?: string; kind?: "main" | "soft" | "bare"; size?: "s" | "m" | "l"; name?: string; after?: () => void } = $props();
  let said = $state("");
  let timer = 0;
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      said = "Copied";
      after?.();
    } catch {
      said = "Couldn't copy";
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => (said = ""), 1600);
  }
</script>

<Button {kind} {size} icon={said === "Copied" ? "check" : "copy"} onclick={copy} aria-label={name}>{#if label}<span aria-live="polite">{said || label}</span>{/if}</Button>
