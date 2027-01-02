<script lang="ts">
  // the sheet that lies over the page while the opening plays, see lib/veil.ts. without its script it is never shown, and that only runs in a page that is sent whole
  import { VEIL } from "$lib/veil";
</script>

<div class="veil" aria-hidden="true"><canvas></canvas><canvas></canvas></div>
{@html `<script>${VEIL}</${"script"}>`}
