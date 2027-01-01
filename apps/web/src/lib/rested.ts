// building a shader takes a moment that a page on the move does not have. what is not needed yet waits for a pause
let last = -Infinity;
if (typeof window !== "undefined") addEventListener("scroll", () => (last = performance.now()), { passive: true, capture: true });
/** Once nothing has scrolled for a while. */
export async function rested(ms = 500) {
  for (let left: number; (left = last + ms - performance.now()) > 0; ) await new Promise((ok) => setTimeout(ok, left));
}
