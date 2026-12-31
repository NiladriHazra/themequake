// the studio lives on the home page now, so old links land there
import { redirect } from "@sveltejs/kit";
export const GET = ({ params }) => redirect(308, `/#e=${params.effect}`);
