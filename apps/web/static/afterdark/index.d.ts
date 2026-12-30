export type Effect = 'ink' | 'cat' | 'eclipse' | 'tide' | 'vortex' | 'flock';
export const effects: readonly Effect[];
export interface TransitionOptions {
  effect?: Effect;
  duration?: number;
  dark?: boolean;
  origin?: [number, number];
  apply?: (dark: boolean) => void;
}
export function switchTheme(options?: TransitionOptions): Promise<boolean>;
