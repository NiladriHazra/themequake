// the live page has no address of its own to write to
export const replaceState = () => {};
/** Every page is already here. */
export const preloadCode = async () => {};
/** Live.svelte listens for this. */
export const goto = async (to) => void dispatchEvent(new CustomEvent("go", { detail: to }));
