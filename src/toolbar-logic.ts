import {
  NATIVE_ONLY_BUTTONS,
  type AppConfigShape,
  type ConfigStatus,
  type MigrationResult,
  type ToolbarFixSettings,
} from "./types.ts";

const NATIVE_SET = new Set<string>(NATIVE_ONLY_BUTTONS);

function normalizeStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

function dedupe(items: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    if (!seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

/**
 * Picks the fullest command list to use as the source of truth.
 * Prefers `mobileToolbarCommands` when non-empty; falls back to `mobileToolbarButtons`.
 */
function pickSourceCommands(config: AppConfigShape): string[] {
  const legacy = normalizeStringList(config.mobileToolbarCommands);
  if (legacy.length > 0) {
    return dedupe(legacy);
  }
  return dedupe(normalizeStringList(config.mobileToolbarButtons));
}

/**
 * Restores the pre-1.16 WebView mobile toolbar (`mobileNativeInterface: false`),
 * strips native-only 1.16 buttons, and mirrors commands into both keys.
 */
export function computeLegacyMigration(config: AppConfigShape): MigrationResult {
  const source = pickSourceCommands(config);
  const cleaned = source.filter((id) => !NATIVE_SET.has(id));
  const removedNativeCount = source.length - cleaned.length;

  const nextConfig: AppConfigShape = {
    ...config,
    mobileNativeInterface: false,
    mobileToolbarCommands: [...cleaned],
    mobileToolbarButtons: [...cleaned],
  };

  return {
    nextConfig,
    commandCount: cleaned.length,
    removedNativeCount,
    addedNativeCount: 0,
  };
}

/**
 * Migrates legacy `mobileToolbarCommands` into Obsidian 1.16's `mobileToolbarButtons`
 * and enables `mobileNativeInterface: true`.
 */
export function computeNativeMigration(
  config: AppConfigShape,
  appendNativeButtons: boolean,
): MigrationResult {
  const source = pickSourceCommands(config);
  const existingButtons = normalizeStringList(config.mobileToolbarButtons);
  const existingSet = new Set<string>(source);

  let addedNativeCount = 0;
  const buttons = [...source];

  if (appendNativeButtons) {
    const candidates = existingButtons.filter((id) => NATIVE_SET.has(id));
    const toAppend = candidates.length > 0 ? candidates : NATIVE_ONLY_BUTTONS;
    for (const id of toAppend) {
      if (!existingSet.has(id)) {
        buttons.push(id);
        existingSet.add(id);
        addedNativeCount += 1;
      }
    }
  }

  const nextConfig: AppConfigShape = {
    ...config,
    mobileNativeInterface: true,
    mobileToolbarCommands: [...source],
    mobileToolbarButtons: buttons,
  };

  return {
    nextConfig,
    commandCount: buttons.length,
    removedNativeCount: 0,
    addedNativeCount,
  };
}

export function summarizeConfigStatus(config: AppConfigShape): ConfigStatus {
  const legacy = normalizeStringList(config.mobileToolbarCommands);
  const buttons = normalizeStringList(config.mobileToolbarButtons);
  const keysInSync =
    legacy.length === buttons.length && legacy.every((id, idx) => id === buttons[idx]);

  return {
    nativeInterface:
      typeof config.mobileNativeInterface === "boolean"
        ? config.mobileNativeInterface
        : undefined,
    legacyCount: legacy.length,
    buttonCount: buttons.length,
    keysInSync,
  };
}

export function computeCssVars(settings: ToolbarFixSettings): {
  iconWidth: string;
  iconPadding: string;
} {
  const clampedIcons = Math.min(16, Math.max(4, Math.round(settings.iconsPerRow)));
  const clampedPadding = Math.min(12, Math.max(0, Math.round(settings.iconPaddingPx)));
  const widthPct = (100 / clampedIcons).toFixed(4).replace(/\.?0+$/, "");
  return {
    iconWidth: `${widthPct}%`,
    iconPadding: `${clampedPadding}px`,
  };
}
