import { error } from "@sveltejs/kit";
import { find } from "$lib/effects";

export function load({ params }: { params: { effect: string } }) {
  if (!find(params.effect)) error(404, "There is no effect by that name");
  return { id: params.effect };
}
