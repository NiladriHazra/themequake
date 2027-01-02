// one model by itself on a clear canvas, for a tile, an icon or a loading screen. small, and nothing to do with the page
import { compiled, FULL, gently, HEAD, mesh, program, quad, target } from "$themequake/core/gl.js";
import { sculpt } from "$themequake/core/clay.js";

const halton = (i, b) => {
  let [f, r] = [1, 0];
  for (i++; i; i = Math.floor(i / b)) r += (f /= b) * (i % b);
  return r;
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

/** Gives back a function that draws the model. show: how it likes to be seen: yaw, pitch, roll, size, joints, up.
 *  nth: the how manieth picture of the same pose this is. Each one looks between the dots of the last and is added to
 *  them, so something that holds still ends up with perfectly smooth edges. */
export function portrait(canvas, model) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true });
  if (!gl) return () => false;
  const own = model.paint && program(gl, FULL, `${HEAD}uniform float u_j[16],u_yaw,u_pitch; in vec2 v_uv; out vec4 o; ${model.paint}`);
  const full = own && mesh(gl, [2]).fill(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const body = own ? null : sculpt(gl, model);
  const s = model.show || {};
  const lay = quad(gl, "uniform sampler2D u_a; void main(){ o=texture(u_a,vec2(v_uv.x,1.-v_uv.y)); }");
  let one, sheet, sum;
  const draw = ({ yaw = s.yaw || 0, pitch = s.pitch || 0, roll = s.roll || 0, j = s.j || [], x = 0, up = 0, big = 1, sec = 1, floor = s.floor, under, nth } = {}) => {
    const [w, h] = [canvas.width, canvas.height];
    // a model is always drawn into the same kind of sheet, or the graphics card has to get its big shader ready twice
    const apart = nth !== undefined || (body && !under);
    if (apart) {
      one ??= mesh(gl, [2]).fill(new Float32Array([-1, -1, 3, -1, -1, 3]));
      if (sheet?.w !== w || sheet.h !== h) {
        for (const t of [sheet, sum]) t?.free();
        gl.getExtension("EXT_color_buffer_float");
        [sheet, sum] = [target(gl, w, h), target(gl, w, h)];
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, sheet.fbo);
    }
    if (nth !== undefined) {
      x += (halton(nth, 2) - 0.5) / w;
      up += (halton(nth, 3) - 0.5) / h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // something of your own to stand on, drawn first. a texture given back is what glass will bend
    const seen = under?.(gl, w, h);
    const base = { u_size: [w, h], u_o: [w / 2, h / 2], u_t: 0, u_sec: sec, u_unit: h / 600, u_px: 1, u_new: seen || undefined };
    if (own) gl.enable(gl.BLEND), gl.blendFunc(gl.ONE, model.add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA), own({ ...base, u_yaw: yaw, u_pitch: pitch, u_j: Float32Array.from({ length: 16 }, (_, i) => j[i] || 0) }), full.draw(), gl.disable(gl.BLEND);
    else body(base, { x: w * (0.5 + (s.x || 0) + x), y: h * (0.5 - (s.up || 0) - up), z: 0, size: h * (s.size || 0.3) * big, yaw, pitch, roll, j, floor: floor ? floor + up / (s.size || 0.3) / big : 0, shadow: floor ? 1 : 0, bg: seen ? [-1, 0, 0] : hex(s.bg || "#dddddd"), rim: s.rim || [0, 0, 0] });
    if (nth !== undefined) {
      // the average is kept in fine numbers, and only then put on the canvas
      gl.bindFramebuffer(gl.FRAMEBUFFER, sum.fbo);
      gl.viewport(0, 0, w, h);
      gl.enable(gl.BLEND);
      gl.blendColor(0, 0, 0, 1 / (nth + 1));
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      lay({ u_a: sheet.tex });
      one.draw();
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      lay({ u_a: sum.tex });
      one.draw();
    } else if (apart) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      lay({ u_a: sheet.tex });
      one.draw();
    }
    return true;
  };
  /** Draws it for the first time, without holding up the page. rank: its place in the queue. */
  draw.ready = async (pose, rank = 1) => {
    await compiled(gl, { rank });
    await gently(gl, () => draw(pose), { rank });
  };
  return draw;
}
