<script lang="ts" module>
  // one set, drawn on a 20 grid with a 1.7 line
  const paths = {
    play: '<path d="M6.6 4.4v11.2a.7.7 0 0 0 1.06.6l9-5.6a.7.7 0 0 0 0-1.2l-9-5.6a.7.7 0 0 0-1.06.6Z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="5" y="4" width="3.6" height="12" rx="1.2" fill="currentColor" stroke="none"/><rect x="11.4" y="4" width="3.6" height="12" rx="1.2" fill="currentColor" stroke="none"/>',
    tune: '<path d="M3 6.2h6.2M14 6.2h3M3 13.8h3M10.8 13.8H17"/><circle cx="11.6" cy="6.2" r="2.3"/><circle cx="8.4" cy="13.8" r="2.3"/>',
    code: '<path d="m7 5.5-4.5 4.5L7 14.5M13 5.5l4.5 4.5-4.5 4.5"/>',
    copy: '<rect x="7.2" y="7.2" width="9.6" height="9.6" rx="2.6"/><path d="M12.9 4.3A2.4 2.4 0 0 0 10.7 3H5.6A2.6 2.6 0 0 0 3 5.6v5.1c0 1 .5 1.8 1.3 2.2"/>',
    check: '<path d="m4 10.6 4 4 8-9"/>',
    close: '<path d="m5 5 10 10M15 5 5 15"/>',
    down: '<path d="m5.5 8 4.5 4.5L14.5 8"/>',
    loop: '<path d="M3.2 9.4A4.6 4.6 0 0 1 7.8 5H16M13.3 2.3 16 5l-2.7 2.7M16.8 10.6A4.6 4.6 0 0 1 12.2 15H4M6.7 17.7 4 15l2.7-2.7"/>',
    dice: '<rect x="3.2" y="3.2" width="13.6" height="13.6" rx="3.8"/><g fill="currentColor" stroke="none"><circle cx="7" cy="7" r="1.25"/><circle cx="13" cy="7" r="1.25"/><circle cx="10" cy="10" r="1.25"/><circle cx="7" cy="13" r="1.25"/><circle cx="13" cy="13" r="1.25"/></g>',
    undo: '<path d="M7 4 3.5 7.5 7 11M4 7.5h7.2a4.3 4.3 0 0 1 0 8.6H8"/>',
    redo: '<path d="m13 4 3.5 3.5L13 11M16 7.5H8.8a4.3 4.3 0 0 0 0 8.6H12"/>',
    get: '<path d="M10 3v9M6 8.5l4 4 4-4M3.5 16.5h13"/>',
    back: '<path d="M16.5 10H4M9 4.5 3.5 10 9 15.5"/>',
  };
  export type IconName = keyof typeof paths;
</script>

<script lang="ts">
  let { name, size = 20 }: { name: IconName; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html paths[name]}</svg>
