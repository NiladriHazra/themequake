<svg width="17" height="24" viewBox="0 0 17 24" aria-hidden="true">
  <rect width="17" height="24" rx="5" fill="currentColor" />
  <rect class="top" x="4.5" y="4.5" width="8" height="7.5" rx="2" />
  <rect class="low" x="4.5" y="12" width="8" height="7.5" rx="2" />
</svg>

<style>
  .top {
    fill: var(--lit);
  }
  .low {
    fill: var(--ground);
    opacity: 0.28;
  }
  :global(.dark) .top {
    fill: var(--ground);
    opacity: 0.28;
  }
  :global(.dark) .low {
    fill: var(--lit);
    opacity: 1;
  }
</style>
