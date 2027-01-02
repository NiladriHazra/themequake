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
    left: '<path d="M16 10H4.500M9 5.300 4.300 10 9 14.700"/>',
    right: '<path d="M4 10h11.500M11 5.300 15.700 10 11 14.700"/>',
    down: '<path d="m5.5 8 4.5 4.5L14.5 8"/>',
    loop: '<path d="M3.2 9.4A4.6 4.6 0 0 1 7.8 5H16M13.3 2.3 16 5l-2.7 2.7M16.8 10.6A4.6 4.6 0 0 1 12.2 15H4M6.7 17.7 4 15l2.7-2.7"/>',
    dice: '<rect x="3.2" y="3.2" width="13.6" height="13.6" rx="3.8"/><g fill="currentColor" stroke="none"><circle cx="7" cy="7" r="1.25"/><circle cx="13" cy="7" r="1.25"/><circle cx="10" cy="10" r="1.25"/><circle cx="7" cy="13" r="1.25"/><circle cx="13" cy="13" r="1.25"/></g>',
    undo: '<path d="M7 4 3.5 7.5 7 11M4 7.5h7.2a4.3 4.3 0 0 1 0 8.6H8"/>',
    redo: '<path d="m13 4 3.5 3.5L13 11M16 7.5H8.8a4.3 4.3 0 0 0 0 8.6H12"/>',
    get: '<path d="M10 3v9M6 8.5l4 4 4-4M3.5 16.5h13"/>',
    star: '<path d="m10 2.6 2.25 4.75 5.15.68-3.77 3.6.94 5.17L10 14.3l-4.57 2.5.94-5.17L2.6 8.03l5.15-.68Z" fill="currentColor" stroke="none"/>',
    github: '<path transform="translate(1 1) scale(1.125)" fill="currentColor" stroke="none" d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/>',
    search: '<circle cx="9" cy="9" r="5.6"/><path d="m13.2 13.2 3.9 3.9"/>',
    grid: '<rect x="3" y="3" width="5.8" height="5.8" rx="1.6"/><rect x="11.2" y="3" width="5.8" height="5.8" rx="1.6"/><rect x="3" y="11.2" width="5.8" height="5.8" rx="1.6"/><rect x="11.2" y="11.2" width="5.8" height="5.8" rx="1.6"/>',
    file: '<path d="M11.4 2.8H6.2a1.9 1.9 0 0 0-1.9 1.9v10.6a1.9 1.9 0 0 0 1.9 1.9h7.6a1.9 1.9 0 0 0 1.9-1.9V7.1Z"/><path d="M11.2 3v4.3h4.3"/>',
    bolt: '<path d="M11.2 2.6 4.6 11.3h4.8l-.7 6.1 6.7-8.8h-4.9Z"/>',
    paw: '<path d="M10 10.2c-2.5 0-4.4 2.3-4.4 4.3 0 1.4 1 2.2 2.2 2.2.9 0 1.3-.4 2.2-.4s1.3.4 2.2.4c1.2 0 2.2-.8 2.2-2.2 0-2-1.9-4.3-4.4-4.300Z"/><ellipse cx="7.5" cy="5.2" rx="1.4" ry="2"/><ellipse cx="12.5" cy="5.2" rx="1.4" ry="2"/><ellipse cx="3.7" cy="9" rx="1.2" ry="1.7"/><ellipse cx="16.3" cy="9" rx="1.2" ry="1.7"/>',
    planet: '<circle cx="10" cy="10" r="4.7"/><path d="M5.8 12.200c-2.6 2-3.9 3.6-3.4 4.2.7.9 4.7-1.3 8.9-4.800s7.1-7.1 6.4-8c-.5-.6-2.4.1-4.9 1.7"/>',
    drop: '<path d="M10 2.700c2.9 3.4 5 6 5 8.900a5 5 0 0 1-10 0c0-2.9 2.1-5.5 5-8.900Z"/><path d="M10 14a2.3 2.3 0 0 0 2.3-2.3"/>',
    box: '<path d="m10 2.8 6.4 3.500v7.400L10 17.200l-6.4-3.500V6.300Z"/><path d="M3.8 6.4 10 9.800l6.2-3.400M10 9.800v7.2"/>',
    sun: '<circle cx="10" cy="10" r="3.5"/><path d="M10 2.200v1.700M10 16.100v1.700M2.2 10h1.700M16.1 10h1.700M4.5 4.500l1.2 1.200M14.3 14.300l1.2 1.200M4.5 15.500l1.2-1.200M14.3 5.700l1.2-1.2"/>',
    fold: '<path d="M3 4.2 17 2.800l-4.6 14.4-3.2-6.400Z"/><path d="M17 2.8 9.2 10.8"/>',
    pad: '<rect x="2.3" y="5.4" width="15.4" height="9.2" rx="4.3"/><path d="M6.8 8.200v3.600M5 10h3.6"/><g fill="currentColor" stroke="none"><circle cx="12.3" cy="11.3" r="1"/><circle cx="14.5" cy="8.8" r="1"/></g>',
    leaf: '<path d="M4.6 15.400C2.6 8.6 7.6 3.4 16.8 3.200c.3 9.2-4.4 14.6-12.2 12.200Z"/><path d="M3 17c2.2-4 5-6.8 8.8-8.7"/>',
    sweet: '<circle cx="10" cy="10" r="3.9"/><path d="m12.9 7.3 1-3.7 2.5 2.5-3.7 1M7.1 12.700l-1 3.7-2.5-2.5 3.7-1"/>',
    brush: '<path d="M8.6 10.4 15 3.600a1.5 1.5 0 0 1 2 2l-6.8 6.4"/><path d="M8.4 10.300a3 3 0 0 1 1.9 1.900c.6 2.9-3 5.1-7 4.1 1.5-.7 1.5-1.7 1.7-3a3 3 0 0 1 3.4-3Z"/>',
    back: '<path d="M16.5 10H4M9 4.5 3.5 10 9 15.5"/>',
    once: '<path d="M3.2 9.4A4.6 4.6 0 0 1 7.8 5H16M13.3 2.3 16 5l-2.7 2.7M16.8 10.6A4.6 4.6 0 0 1 12.2 15H4M6.7 17.7 4 15l2.7-2.7" opacity=".55"/><path d="m3.400 2.600 13.200 14.800"/>',
    list: '<rect x="2.800" y="3.600" width="14.400" height="12.800" rx="2.600"/><path d="M8 3.800v12.400"/>',
    screen: '<rect x="2.6" y="3.6" width="14.8" height="10" rx="2"/><path d="M7 17h6"/>',
    phone: '<rect x="5.6" y="2.4" width="8.8" height="15.2" rx="2.4"/><path d="M9.2 14.800h1.6"/>',
    grow: '<path d="M12 3.500h4.5V8M8 16.500H3.500V12M16.200 3.800l-4.700 4.700M3.800 16.200l4.700-4.700"/>',
    shrink: '<path d="M16.500 8H12V3.500M3.500 12H8v4.500M12.300 7.700l4.200-4.200M7.700 12.300l-4.200 4.200"/>',
    start: '<path d="M5 4.800v10.400"/><path d="M15 5.300v9.400a.6.6 0 0 1-.95.5l-6.300-4.700a.6.6 0 0 1 0-1l6.300-4.700a.6.6 0 0 1 .95.5Z" fill="currentColor" stroke="none"/>',
    half: '<circle cx="10" cy="10" r="6.8"/><path d="M10 3.2a6.8 6.8 0 0 1 0 13.6Z" fill="currentColor"/>',
    side: '<rect x="2.8" y="3.8" width="14.4" height="12.4" rx="2.6"/><path d="M7.9 3.8v12.4"/>',
    next: '<path d="M3.5 10H16M11.5 5.5 16 10l-4.5 4.5"/>',
    moon: '<path d="M16.400 11.900A7 7 0 1 1 8.100 3.600a5.600 5.600 0 0 0 8.300 8.300Z"/>',
  };
  export type IconName = keyof typeof paths;
</script>

<script lang="ts">
  let { name, size = 20 }: { name: IconName; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html paths[name]}</svg>
