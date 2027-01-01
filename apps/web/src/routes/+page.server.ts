import { known } from "$lib/server/stars";
import type { PageServerLoad } from "./$types";

// only what is already known, so the page never waits for GitHub
export const load: PageServerLoad = () => ({ stars: known() });
