declare global {
  namespace App {}
  interface Window {
    /** Switches that were pressed before the library had loaded, and the choice that was pressed on them. */
    early?: Map<Element, string | undefined>;
  }
}

export {};
