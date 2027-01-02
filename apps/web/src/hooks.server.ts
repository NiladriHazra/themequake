import type { Handle } from "@sveltejs/kit";

// the pages are written anew for everyone and would go out at their full size. the files beside them are packed when the site is built
export const handle: Handle = async ({ event, resolve }) => {
  const page = await resolve(event);
  if (!page.body || !page.headers.get("content-type")?.startsWith("text/html") || page.headers.has("content-encoding")) return page;
  const headers = new Headers(page.headers);
  headers.append("vary", "accept-encoding");
  if (!/\bgzip\b(?!;\s*q=0(\.0*)?(,|$))/.test(event.request.headers.get("accept-encoding") ?? "")) return new Response(page.body, { status: page.status, headers });
  headers.delete("content-length");
  headers.set("content-encoding", "gzip");
  // the packed page is another set of bytes than the one this was worked out from
  const tag = headers.get("etag");
  if (tag && !tag.startsWith("W/")) headers.set("etag", `W/${tag}`);
  return new Response(page.body.pipeThrough(new CompressionStream("gzip")), { status: page.status, headers });
};
