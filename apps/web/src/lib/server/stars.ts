// how many stars the repository has. asked from here and never from the page, so a token stays on the server
import { env } from "$env/dynamic/private";
import { repo } from "$lib/repo";

let stars: number | null = null;
let asked = 0;
let asking: Promise<void> | null = null;

async function ask() {
  const token = env.GITHUB_TOKEN;
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { accept: "application/vnd.github+json", "user-agent": "themequake", ...(token && { authorization: `Bearer ${token}` }) },
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) return console.warn(`stars: GitHub said ${r.status}${r.status === 404 && !token ? ". a private repository needs GITHUB_TOKEN" : ""}`);
    const n = ((await r.json()) as { stargazers_count?: unknown }).stargazers_count;
    if (typeof n === "number") stars = n;
  } catch (e) {
    console.warn("stars: GitHub did not answer", e instanceof Error ? e.message : e);
  }
}

/** The last count we were given, without waiting. */
export const known = () => stars;
/** The count, at most a minute old with a token. Without one GitHub allows 60 questions an hour, so five minutes. A failed answer keeps the last count. */
export async function count() {
  if (!asking && Date.now() - asked > (env.GITHUB_TOKEN ? 60_000 : 300_000)) {
    asked = Date.now();
    asking = ask().finally(() => (asking = null));
  }
  await asking;
  return stars;
}
