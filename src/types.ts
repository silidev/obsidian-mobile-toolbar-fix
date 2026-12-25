export interface ToolbarFixSettings {
  hideToggleKeyboard: boolean;
  compactGrid: boolean;
  iconsPerRow: number;
  iconPaddingPx: number;
  appendNativeButtonsOnMigrate: boolean;
}

export const DEFAULT_SETTINGS: ToolbarFixSettings = {
  hideToggleKeyboard: true,
  compactGrid: true,
  iconsPerRow: 10,
  iconPaddingPx: 0,
  appendNativeButtonsOnMigrate: true,
};

/** Native-only buttons introduced in Obsidian 1.16's Native Interface. */
export const NATIVE_ONLY_BUTTONS: readonly string[] = [
  "editor:formatting-keyboard",
  "editor:block-keyboard",
  "editor:contextual-options",
  "editor:toolbar-commands",
];

export interface AppConfigShape {
  mobileNativeInterface?: boolean;
  mobileToolbarCommands?: string[];
  mobileToolbarButtons?: string[];
  [key: string]: unknown;
}

export interface MigrationResult {
  nextConfig: AppConfigShape;
  commandCount: number;
  removedNativeCount: number;
  addedNativeCount: number;
}

export interface ConfigStatus {
  nativeInterface: boolean | undefined;
  legacyCount: number;
  buttonCount: number;
  keysInSync: boolean;
}
