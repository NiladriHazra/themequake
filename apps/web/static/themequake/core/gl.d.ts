export function stage(): { gl: WebGL2RenderingContext; canvas: HTMLCanvasElement };
export function picture(gl: WebGL2RenderingContext, source: TexImageSource, old?: WebGLTexture): WebGLTexture;
export const HEAD: string;
export const FULL: string;
export function program(gl: WebGL2RenderingContext, vs: string, fs: string): any;
export function mesh(gl: WebGL2RenderingContext, parts: number[] | Record<string, unknown>, how?: Record<string, unknown>): any;
export function compiled(gl: WebGL2RenderingContext, how?: { rank?: number; tag?: string | null }): Promise<void>;
export function through(gl: WebGL2RenderingContext, exact?: boolean, most?: number): Promise<number>;
