// the door to the Rust half of the library: glass, cloth and falling things

let loading = null;
export function loadCore() {
  return (loading ||= (async () => {
    const res = await fetch(new URL("./core.wasm", import.meta.url));
    const module = await WebAssembly.compile(await res.arrayBuffer());
    // every scene gets its own memory, so a film stays put while another one is made
    return () => open(new WebAssembly.Instance(module).exports);
  })().catch((e) => ((loading = null), Promise.reject(e))));
}

function open(x) {
  const read = (n) => new Float32Array(x.memory.buffer, x.result(), n);
  return {
    /** Solid pieces of glass: 9 numbers a vertex. */
    shatter: (seed, ox, oy, w, h, count, pull = 0.8) => read(x.shatter(seed, ox, oy, w, h, count, pull)).slice(),
    /** Works out the whole film of a sheet being pulled away, then gives any moment of it: 8 numbers a point. */
    cloth(w, h, ox, oy, stiff, flutter) {
      const size = x.cloth(w, h, ox, oy, stiff, flutter);
      return { nx: size >> 16, ny: size & 65535, at: (t) => read(x.cloth_at(t)) };
    },
    /** Boxes [x, y, half width, half height] falling into a pile: 3 numbers a box, in page heights. */
    pile(boxes, w, h, { gravity, bounce, kick, ox, oy }) {
      const at = x.room(boxes.length * 4);
      new Float32Array(x.memory.buffer, at, boxes.length * 4).set(boxes.flatMap((b) => [b.x, b.y, b.hx, b.hy]));
      x.pile(w, h, gravity, bounce, kick, ox, oy);
      return (t) => read(x.pile_at(t));
    },
  };
}
