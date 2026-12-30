// Afterdark: dependency-free browser module. All resources resolve beside this file.
export const effects = ["ink", "cat", "eclipse", "tide", "vortex", "flock"];
const asset = (file) => new URL(file, import.meta.url);
let core,
  source,
  cat,
  ivory,
  running = false,
  renderer;
async function prepare(id) {
  core ??= fetch(asset("motion.wasm"))
    .then((r) => r.arrayBuffer())
    .then((b) => WebAssembly.instantiate(b))
    .then(({ instance: { exports: w } }) => {
      const ptr = w.noise(137871);
      return { w, noise: new Uint8Array(w.memory.buffer, ptr, 262144) };
    });
  if (id === 1) {
    if (!cat) {
      cat = new Image();
      cat.src = asset("cat.webp");
    }
    await cat.decode();
    if (!ivory) {
      ivory = document.createElement("canvas");
      ivory.width = cat.width;
      ivory.height = cat.height;
      const ink = ivory.getContext("2d");
      ink.drawImage(cat, 0, 0);
      // Feather the fur recoloring around eyes, nose and mouth, once per session.
      const pixels = ink.getImageData(0, 0, cat.width, cat.height),
        d = pixels.data;
      for (let k = 0; k < d.length; k += 4) {
        if (!d[k + 3]) continue;
        const x = ((k / 4) % cat.width) / cat.width,
          y = Math.floor(k / 4 / cat.width) / cat.height;
        let f = 1;
        if (x < 0.28 && y < 0.5) {
          const eye = Math.hypot(
            (Math.abs(x - 0.144) - 0.034) * 1.5,
            y - 0.281,
          );
          const mouth = Math.hypot((x - 0.144) * 1.5, y - 0.36);
          f = Math.max(
            0,
            Math.min(1, (eye - 0.019) * 70, (mouth - 0.024) * 46),
          );
        }
        const v = 255 - d[k + 1] * 0.77;
        d[k] += (v - d[k]) * f;
        d[k + 1] += (v * 0.965 - d[k + 1]) * f;
        d[k + 2] += (v * 0.9 - d[k + 2]) * f;
      }
      ink.putImageData(pixels, 0, 0);
    }
  } else if (id !== 5) {
    source ??= fetch(asset("screen.frag")).then((r) => r.text());
    await source;
  }
  return core;
}
function surface(limit) {
  const c = document.createElement("canvas"),
    s = Math.min(devicePixelRatio, limit / Math.max(innerWidth, innerHeight));
  c.width = Math.round(innerWidth * s);
  c.height = Math.round(innerHeight * s);
  c.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647;";
  return c;
}
function gpu(fragment, noise) {
  const c = surface(1152),
    g = c.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
    });
  if (!g) return null;
  const program = g.createProgram();
  function shader(type, src) {
    const s = g.createShader(type);
    g.shaderSource(s, src);
    g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS))
      throw Error(g.getShaderInfoLog(s));
    g.attachShader(program, s);
    g.deleteShader(s);
  }
  shader(
    g.VERTEX_SHADER,
    "attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}",
  );
  shader(g.FRAGMENT_SHADER, fragment);
  g.linkProgram(program);
  if (!g.getProgramParameter(program, g.LINK_STATUS))
    throw Error(g.getProgramInfoLog(program));
  g.useProgram(program);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(
    g.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    g.STATIC_DRAW,
  );
  const a = g.getAttribLocation(program, "pos");
  g.enableVertexAttribArray(a);
  g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture());
  g.texImage2D(
    g.TEXTURE_2D,
    0,
    g.RGBA,
    256,
    256,
    0,
    g.RGBA,
    g.UNSIGNED_BYTE,
    noise,
  );
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
  const u = Object.fromEntries(
    ["res", "origin", "paper", "phase", "clock", "kind"].map((k) => [
      k,
      g.getUniformLocation(program, k),
    ]),
  );
  return {
    c,
    g,
    draw(id, x, y, dark, t, p) {
      g.uniform2f(u.res, c.width, c.height);
      g.uniform2f(u.origin, x, 1 - y);
      g.uniform3fv(u.paper, dark ? [0.067, 0.065, 0.06] : [0.98, 0.975, 0.95]);
      g.uniform1f(u.kind, id);
      g.uniform1f(u.phase, p);
      g.uniform1f(u.clock, t);
      g.drawArrays(g.TRIANGLES, 0, 3);
    },
  };
}
function walk(ctx, t, dark) {
  const { width: W, height: H } = ctx.canvas;
  // Stretch only the midriff. The head and tail stay at their natural aspect.
  const h = Math.max(H * 1.02, W * 0.48),
    w = h * 1.5,
    extra = W * 1.1,
    travel = W + w + extra;
  const left = W - travel * t,
    y = (H - h) * 0.5 + Math.sin(t * 34) * h * 0.021;
  ctx.save();
  const slice = (a, b, x, width, dy) =>
    ctx.drawImage(
      dark ? cat : ivory,
      cat.width * a,
      0,
      (b - a) * cat.width,
      cat.height,
      x,
      y + dy,
      width + 1,
      h,
    );
  slice(0, 0.38, left, w * 0.38, 0);
  const span = w * 0.2 + extra;
  for (let i = 0; i < 60; i++)
    slice(
      0.38 + (0.2 * i) / 60,
      0.38 + (0.2 * (i + 1)) / 60,
      left + 0.38 * w + (span * i) / 60,
      span / 60,
      Math.sin(i * 0.105) * Math.sin(t * 21) * h * 0.022,
    );
  slice(0.58, 1, left + 0.58 * w + extra, w * 0.42, 0);
  ctx.restore();
}
function flock(ctx, t, dark, w) {
  const { width: W, height: H } = ctx.canvas;
  ctx.fillStyle = dark ? "#121110" : "#fffaf0";
  for (let i = 0; i < 460; i++) {
    const x = w.bird(i, t, 0) * W,
      y = w.bird(i, t, 1) * H,
      s = w.bird(i, t, 2) * Math.max(W, H),
      b = w.bird(i, t, 3);
    if (x < -s || x > W + s) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.rotate(-0.32 + 0.39 * Math.sin(t * 6 + i));
    ctx.beginPath();
    ctx.moveTo(0.55, 0);
    ctx.quadraticCurveTo(0.24, -0.15, 0.11, -0.1);
    ctx.quadraticCurveTo(-0.22, -b * 0.83, -0.68, -b);
    ctx.lineTo(-0.13, 0);
    ctx.lineTo(-0.7, 0.26);
    ctx.lineTo(-0.43, 0.06);
    ctx.lineTo(-0.77, -0.02);
    ctx.lineTo(-0.08, 0.08);
    ctx.quadraticCurveTo(-0.15, b * 0.44, -0.6, b * 0.85);
    ctx.lineTo(0.21, 0.1);
    ctx.fill();
    ctx.restore();
  }
}
/** Apply a synchronous DOM theme change at the point of maximum cover. */
export async function switchTheme({
  effect = "ink",
  duration,
  origin = [0.5, 0.5],
  dark = document.documentElement.dataset.theme !== "dark",
  apply = () => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  },
} = {}) {
  const id = effects.indexOf(effect);
  if (id < 0) throw RangeError("Unknown Afterdark effect");
  if (running) return false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply(dark);
    return true;
  }
  running = true;
  let c,
    changed = false;
  const commit = () => {
    if (!changed) {
      changed = true;
      apply(dark);
    }
  };
  try {
    const { w, noise } = await prepare(id);
    let draw;
    if (id !== 1 && id !== 5) {
      if (renderer?.g.isContextLost()) renderer = null;
      renderer ??= gpu(await source, noise);
      if (renderer) {
        c = renderer.c;
        const s = Math.min(
          devicePixelRatio,
          1152 / Math.max(innerWidth, innerHeight),
        );
        c.width = Math.round(innerWidth * s);
        c.height = Math.round(innerHeight * s);
        renderer.g.viewport(0, 0, c.width, c.height);
        const [x, y] = id === 0 ? origin : [0.5, 0.5];
        draw = (t, p) => renderer.draw(id, x, y, dark, t, p);
      }
    }
    if (!draw) {
      c = surface(1500);
      const ctx = c.getContext("2d");
      draw = (t, p) => {
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.fillStyle = dark ? "#11110f" : "#faf9f2";
        if (id === 1) {
          ctx.globalAlpha = Math.min(1, p ** 5 * 1.25);
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.globalAlpha = 1;
          walk(ctx, t, dark);
        } else if (id === 5) {
          ctx.globalAlpha = p ** 3;
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.globalAlpha = 1;
          flock(ctx, t, dark, w);
        } else {
          ctx.beginPath();
          ctx.arc(
            c.width / 2,
            c.height / 2,
            p * Math.hypot(c.width, c.height) * 0.52,
            0,
            7,
          );
          ctx.fill();
        }
      };
    }
    document.body.append(c);
    const ms = Math.min(
      30000,
      Math.max(
        120,
        Number(duration) || [1620, 2480, 1440, 1550, 1300, 1760][id],
      ),
    );
    await new Promise((resolve, reject) => {
      let start;
      function tick(now) {
        try {
          start ??= now;
          const t = Math.min(1, (now - start) / ms),
            mid = id === 1 || id === 5 ? 0.5 : 0.64;
          const p = w.sweep(Math.min(t / mid, (1 - t) / (1 - mid)), id);
          draw(t, p);
          if (t >= mid) commit();
          if (t < 1) requestAnimationFrame(tick);
          else resolve();
        } catch (e) {
          reject(e);
        }
      }
      requestAnimationFrame(tick);
    });
  } catch (e) {
    if (changed) throw e;
    console.warn("Afterdark: switching without motion", e);
    commit();
  } finally {
    c?.remove();
    running = false;
  }
  return true;
}
