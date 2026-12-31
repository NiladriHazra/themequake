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
  /** Draws what stands behind it. Give back a texture of it and glass bends that. */
  under?: (gl: WebGL2RenderingContext, w: number, h: number) => WebGLTexture | void;
}
export function portrait(canvas: HTMLCanvasElement, model: object): (pose?: Pose) => boolean;
