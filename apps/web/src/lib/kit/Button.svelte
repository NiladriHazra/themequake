<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
  import Icon, { type IconName } from "./Icon.svelte";

  type Props = Omit<HTMLButtonAttributes & HTMLAnchorAttributes, "children" | "type"> & {
    kind?: "main" | "soft" | "bare";
    size?: "s" | "m" | "l";
    icon?: IconName;
    on?: boolean;
    children?: Snippet;
  };
  let { kind = "soft", size = "m", icon, on, children, href, class: extra = "", ...rest }: Props = $props();
  const look = $derived(["b", kind, size, !children && "only", on && "on", extra].filter(Boolean).join(" "));
</script>

{#if href}
  <a {href} class={look} {...rest}>{#if icon}<Icon name={icon} size={size === "s" ? 18 : 20} />{/if}{@render children?.()}</a>
{:else}
  <button type="button" class={look} aria-pressed={on} {...rest}>{#if icon}<Icon name={icon} size={size === "s" ? 18 : 20} />{/if}{@render children?.()}</button>
{/if}

<style>
  .b {
    --h: 40px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: var(--h);
    padding: 0 15px;
    border-radius: 12px;
    font-weight: 560;
    white-space: nowrap;
    flex: none;
    user-select: none;
    transition: background-color 0.14s, color 0.14s, box-shadow 0.14s, scale 0.35s var(--spring);
  }
  .s {
    --h: 34px;
    padding: 0 12px;
    border-radius: 10px;
    font-size: 14px;
  }
  .l {
    --h: 50px;
    padding: 0 22px;
    border-radius: 15px;
    font-size: 16px;
  }
  .only {
    width: var(--h);
    padding: 0;
  }
  .b:active {
    scale: 0.955;
    transition-duration: 0.14s, 0.14s, 0.14s, 0.08s;
  }
  .main {
    background: var(--ink);
    color: var(--ground);
    box-shadow: inset 0 1px #ffffff40, inset 0 -1px #00000040, 0 1px 2px #0b0e1a40;
  }
  .soft {
    background: var(--soft);
  }
  .bare {
    color: var(--muted);
  }
  .on {
    background: var(--lamp);
    color: #0b0e1a;
    box-shadow: inset 0 1px #ffffff80;
  }
  .b:disabled {
    opacity: 0.35;
    pointer-events: none;
  }
  @media (hover: hover) {
    .main:hover {
      background: color-mix(in oklab, var(--ink) 86%, var(--ring));
    }
    .soft:hover {
      background: var(--press);
    }
    .bare:hover {
      background: var(--soft);
      color: var(--ink);
    }
    .on:hover {
      background: color-mix(in oklab, var(--lamp) 86%, #fff);
      color: #0b0e1a;
    }
  }
  @media (pointer: coarse) {
    .s {
      --h: 40px;
    }
  }
</style>
