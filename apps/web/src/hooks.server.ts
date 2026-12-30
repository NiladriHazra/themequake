import { createHmac, timingSafeEqual } from "node:crypto";
import { rename, stat, unlink } from "node:fs/promises";
import type { Handle } from "@sveltejs/kit";

const PASS_DIR = "/home/user/.runable/panel-passes";

const PASS_PARAM = "runable_pass";

const PASS_PATTERN = /^[\w-]{43}$/;

const PASS_LIFETIME_MS = 60_000;

const SESSION_COOKIE = "runable_panel";

const SESSION_LIFETIME_SECONDS = 43_200;

interface SignedInInput {
  key: string;
  cookie: string | undefined;
}

function signedIn({ key, cookie }: SignedInInput): boolean {
  const [expires = "", signature = ""] = (cookie ?? "").split(".");

  const expected = Buffer.from(
    createHmac("sha256", key).update(expires).digest("base64url"),
  );

  const given = Buffer.from(signature);
  const sameLength = expected.length === given.length;

  return (
    sameLength &&
    timingSafeEqual(expected, given) &&
    Number(expires) > Date.now()
  );
}

async function redeem(pass: string): Promise<boolean> {
  if (!PASS_PATTERN.test(pass)) return false;

  const claimed = `${PASS_DIR}/${pass}.claimed`;

  try {
    await rename(`${PASS_DIR}/${pass}`, claimed);

    const file = await stat(claimed);

    await unlink(claimed);

    return Date.now() - file.mtimeMs < PASS_LIFETIME_MS;
  } catch {
    return false;
  }
}

export const handle: Handle = async ({ event, resolve }) => {
  const key = process.env.RUNABLE_LOCAL_KEY;

  if (process.env.RUNABLE_PANEL_ONLY !== "true") return resolve(event);

  if (event.url.pathname === "/api/health") return resolve(event);

  if (!key)
    return new Response("RUNABLE_LOCAL_KEY is not set.", { status: 503 });

  if (event.request.headers.get("authorization") === `Bearer ${key}`)
    return resolve(event);

  if (signedIn({ key, cookie: event.cookies.get(SESSION_COOKIE) }))
    return resolve(event);

  const pass = event.url.searchParams.get(PASS_PARAM);

  if (pass === null)
    return new Response("Open this app from Runable.", { status: 401 });

  const redeemed = await redeem(pass);

  if (!redeemed) return new Response("This pass has expired.", { status: 401 });

  const expires = String(Date.now() + SESSION_LIFETIME_SECONDS * 1000);
  const location = new URL(event.url);

  location.searchParams.delete(PASS_PARAM);

  const cookie = event.cookies.serialize(
    SESSION_COOKIE,
    `${expires}.${createHmac("sha256", key).update(expires).digest("base64url")}`,
    {
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "none",
      partitioned: true,
      maxAge: SESSION_LIFETIME_SECONDS,
    },
  );

  return new Response(null, {
    status: 303,
    headers: {
      location: `${location.pathname}${location.search}`,
      "set-cookie": cookie,
    },
  });
};
