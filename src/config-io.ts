import type { App } from "obsidian";
import { computeCssVars } from "./toolbar-logic";
import type { AppConfigShape, ToolbarFixSettings } from "./types";

const BODY_CLASS_HIDE_X = "mtf-hide-toggle-keyboard";
const BODY_CLASS_COMPACT = "mtf-compact-grid";
const BACKUP_SUFFIX = "app.json.mtf-backup.json";

export interface CommanderInfo {
  installed: boolean;
  rowCount: number | null;
}

function getAppJsonPath(app: App): string {
  return `${app.vault.configDir}/app.json`;
}

function getBackupPath(app: App): string {
  return `${app.vault.configDir}/${BACKUP_SUFFIX}`;
}

export async function readAppConfig(app: App): Promise<AppConfigShape> {
  const raw = await app.vault.adapter.read(getAppJsonPath(app));
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("app.json does not contain a JSON object.");
  }
  return parsed as AppConfigShape;
}

export async function backupAppConfig(app: App): Promise<string> {
  const path = getAppJsonPath(app);
  const backupPath = getBackupPath(app);
  const raw = await app.vault.adapter.read(path);
  await app.vault.adapter.write(backupPath, raw);
  return backupPath;
}

export async function hasBackup(app: App): Promise<boolean> {
  return app.vault.adapter.exists(getBackupPath(app));
}

export async function restoreBackup(app: App): Promise<void> {
  const backupPath = getBackupPath(app);
  const exists = await app.vault.adapter.exists(backupPath);
  if (!exists) {
    throw new Error("No backup file found.");
  }
  const raw = await app.vault.adapter.read(backupPath);
  JSON.parse(raw);
  await app.vault.adapter.write(getAppJsonPath(app), raw);
}

export async function writeAppConfig(app: App, config: AppConfigShape): Promise<void> {
  const json = JSON.stringify(config, null, 2);
  await app.vault.adapter.write(getAppJsonPath(app), json);
}

export async function inspectCommander(app: App): Promise<CommanderInfo> {
  const cmdrPath = `${app.vault.configDir}/plugins/cmdr/data.json`;
  const exists = await app.vault.adapter.exists(cmdrPath);
  if (!exists) {
    return { installed: false, rowCount: null };
  }
  try {
    const raw = await app.vault.adapter.read(cmdrPath);
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && "advancedToolbar" in parsed) {
      const adv = (parsed as { advancedToolbar?: unknown }).advancedToolbar;
      if (typeof adv === "object" && adv !== null && "rowCount" in adv) {
        const rc = (adv as { rowCount?: unknown }).rowCount;
        if (typeof rc === "number") {
          return { installed: true, rowCount: rc };
        }
      }
    }
    return { installed: true, rowCount: null };
  } catch {
    return { installed: true, rowCount: null };
  }
}

export function applyToolbarCss(settings: ToolbarFixSettings): void {
  const { body } = document;
  body.classList.toggle(BODY_CLASS_HIDE_X, settings.hideToggleKeyboard);
  body.classList.toggle(BODY_CLASS_COMPACT, settings.compactGrid);
  const vars = computeCssVars(settings);
  body.style.setProperty("--mtf-icon-width", vars.iconWidth);
  body.style.setProperty("--mtf-icon-padding", vars.iconPadding);
}

export function clearToolbarCss(): void {
  const { body } = document;
  body.classList.remove(BODY_CLASS_HIDE_X, BODY_CLASS_COMPACT);
  body.style.removeProperty("--mtf-icon-width");
  body.style.removeProperty("--mtf-icon-padding");
}
