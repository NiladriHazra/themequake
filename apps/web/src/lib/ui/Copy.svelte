<script lang="ts">
  let { text, label = "Copy", quiet = true }: { text: string; label?: string; quiet?: boolean } = $props();
  let said = $state("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      said = "Copied";
    } catch {
      said = "Select and copy";
    }
    setTimeout(() => (said = ""), 1600);
  }
</script>

<button class="pill" class:quiet onclick={copy} aria-live="polite">{said || label}</button>
