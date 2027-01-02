import { error } from "@sveltejs/kit";
import { find } from "$lib/effects";
import "$lib/resting";

// it draws with the browser alone, so there is nothing to make on the server
export const ssr = false;
export const load = ({ params }) => {
  const e = find(params.effect);
  if (!e) error(404, "There is no effect with that name");
  return { id: e.id, name: e.name, line: e.line };
};
