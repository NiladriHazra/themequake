import type { IconName } from "./kit/Icon.svelte";

/** What stands for each kind in the filter. One that is not here gets the grid. */
const icons: Record<string, IconName> = { everyday: "sun", heroes: "bolt", animals: "paw", space: "planet", light: "drop", things: "box", paper: "fold", arcade: "pad", nature: "leaf", sweets: "sweet", print: "brush" };
export const iconOf = (set: string): IconName => icons[set] ?? "grid";
