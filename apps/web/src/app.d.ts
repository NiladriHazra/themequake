declare global {
  namespace App {}
  interface Window {
    /** Cards whose switch was pressed before it was alive, and the choice that was pressed. See src/lib/early.ts. */
    early?: Map<Element, string | undefined>;
  }
}

export {};
