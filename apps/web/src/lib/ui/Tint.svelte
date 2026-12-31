<script lang="ts">
  let { label, value, onset }: { label: string; value: string; onset: (v: string) => void } = $props();
  function say(el: HTMLInputElement) {
    let v = el.value.trim().replace(/^#?/, "#").toLowerCase();
    if (/^#[0-9a-f]{3}$/.test(v)) v = `#${[...v.slice(1)].map((c) => c + c).join("")}`;
    if (/^#[0-9a-f]{6}$/.test(v)) onset(v);
    el.value = value.slice(1).toUpperCase();
  }
</script>

<div class="tint">
  <label><input type="color" {value} oninput={(e) => onset(e.currentTarget.value)} />{label}</label>
  <input class="hex" aria-label="{label}, hex" spellcheck="false" maxlength="7" value={value.slice(1).toUpperCase()} onblur={(e) => say(e.currentTarget)} onkeydown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
</div>

<style>
  .tint {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 82px;
    gap: 6px;
  }
  label,
  .hex {
    height: 34px;
    border-radius: 9px;
    background: var(--sunk);
  }
  label {
    display: flex;
    align-items: center;
    gap: 9px;
    padding-left: 6px;
    font-weight: 500;
    cursor: pointer;
  }
  [type="color"] {
    appearance: none;
    width: 23px;
    height: 23px;
    padding: 0;
    border: 0;
    background: none;
    border-radius: 6px;
    cursor: pointer;
  }
  [type="color"]::-webkit-color-swatch-wrapper {
    padding: 0;
  }
  [type="color"]::-webkit-color-swatch {
    border: 0;
    border-radius: 6px;
    box-shadow: inset 0 0 0 1px #80808055;
  }
  .hex {
    width: 100%;
    border: 0;
    text-align: center;
    font: 450 13px var(--mono);
  }
  @media (pointer: coarse) {
    label,
    .hex {
      height: 44px;
    }
    .hex {
      font-size: 16px;
    }
  }
</style>
