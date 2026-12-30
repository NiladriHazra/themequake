// Serves the built site, compressed once at start. Usage: bun crates/site/serve.ts <folder>
import { brotliCompressSync, constants } from "node:zlib";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2];
if (!root) throw new Error("Pass the folder to serve");
const squeeze = /\.(wasm|js|html|svg|json|ttf)$/;
const files = new Map(
  readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => {
    const path = join(e.parentPath, e.name);
    const raw = readFileSync(path);
    const small = squeeze.test(e.name) ? brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }) : null;
    return ["/" + path.slice(join(root, "/").length), { raw, small, type: Bun.file(path).type, etag: `"${Bun.hash(raw).toString(36)}"` }];
  }),
);

const server = Bun.serve({
  port: Number(process.env.PORT ?? 8080),
  hostname: process.env.HOST ?? "0.0.0.0",
  fetch(request) {
    const { pathname } = new URL(request.url);
    const file = files.get(pathname === "/" ? "/index.html" : pathname);
    if (!file) return new Response("Not found", { status: 404 });
    const headers: Record<string, string> = { "content-type": file.type, "cache-control": "no-cache", etag: file.etag, vary: "accept-encoding" };
    if (request.headers.get("if-none-match")?.includes(file.etag)) return new Response(null, { status: 304, headers });
    // The preview proxy replaces the browser's header with a bare "gzip" and unpacks gzip itself,
    // so the full file would go down the wire. No browser sends exactly that, and all of them read brotli.
    const wants = request.headers.get("accept-encoding") ?? "";
    const br = file.small && (wants === "gzip" || /\bbr\b/.test(wants));
    if (br) headers["content-encoding"] = "br";
    return new Response(br ? file.small : file.raw, { headers });
  },
});
console.log(`Afterdark on ${server.url}`);
