export interface Pose {
  yaw?: number;
  pitch?: number;
  roll?: number;
  x?: number;
  up?: number;
  big?: number;
  j?: number[];
  sec?: number;
  floor?: number;
  /** How many pictures of this very pose came before. They are averaged, which smooths the edges. */
  nth?: number;
  /** Draws what stands behind it. Give back a texture of it and glass bends that. */
  under?: (gl: WebGL2RenderingContext, w: number, h: number) => WebGLTexture | void;
}
export function portrait(canvas: HTMLCanvasElement, model: object): ((pose?: Pose) => boolean) & { ready(pose?: Pose, rank?: number | (() => number)): Promise<void> };
