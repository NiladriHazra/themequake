// the live page has no address of its own to write to
export const replaceState = () => {};
/** Live.svelte listens for this. */
export const goto = async (to) => void dispatchEvent(new CustomEvent("go", { detail: to }));
