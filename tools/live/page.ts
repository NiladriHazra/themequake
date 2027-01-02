// writes the page while it is being built, see build.mjs
import { render } from "svelte/server";
import Live from "./Live.svelte";

export const page = () => render(Live);
