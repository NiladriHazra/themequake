<script lang="ts">
  // the name across the whole page, on a fault line. point at it and the ground moves
</script>

<div class="word serif" aria-hidden="true"><span class="up">Themequake</span><span class="down">Themequake</span></div>

<style>
  .word {
    position: relative;
    font-size: calc((100vw - 2 * var(--edge)) / 5.24);
    line-height: 1;
    letter-spacing: -0.055em;
    white-space: nowrap;
    user-select: none;
    margin-left: -0.02em;
  }
  span {
    display: block;
    transition: translate 0.7s var(--spring);
  }
  .up {
    clip-path: polygon(-5% -10%, 105% -10%, 105% 34%, 62% 47%, 58% 41%, 36% 62%, 31% 56%, -5% 72%);
    translate: -0.018em 0;
  }
  .down {
    position: absolute;
    inset: 0;
    clip-path: polygon(-5% 72%, 31% 56%, 36% 62%, 58% 41%, 62% 47%, 105% 34%, 105% 125%, -5% 125%);
    translate: 0.018em 0.022em;
  }
  .word:hover .up {
    translate: -0.05em -0.012em;
  }
  .word:hover .down {
    translate: 0.05em 0.04em;
  }
</style>
