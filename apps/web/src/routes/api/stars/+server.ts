import { json } from "@sveltejs/kit";
import { count } from "$lib/server/stars";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async () => json({ stars: await count() }, { headers: { "cache-control": "no-store" } });
