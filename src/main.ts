import { Notice, Plugin } from "obsidian";
import {
  applyToolbarCss,
  backupAppConfig,
  clearToolbarCss,
  readAppConfig,
  writeAppConfig,
} from "./config-io";
import { MobileToolbarFixSettingTab } from "./settings-tab";
import { computeLegacyMigration, computeNativeMigration } from "./toolbar-logic";
import { DEFAULT_SETTINGS, type AppConfigShape, type ToolbarFixSettings } from "./types";

export default class MobileToolbarFixPlugin extends Plugin {
  settings: ToolbarFixSettings = { ...DEFAULT_SETTINGS };

  async onload(): Promise<void> {
    await this.loadSettings();
    applyToolbarCss(this.settings);

    this.addSettingTab(new MobileToolbarFixSettingTab(this.app, this));

    this.addCommand({
      id: "restore-legacy-toolbar",
      name: "Restore legacy multi-row toolbar (disable Native Interface)",
      callback: () => {
        void this.runLegacyMigration();
      },
    });

    this.addCommand({
      id: "migrate-to-native-toolbar",
      name: "Migrate commands to Obsidian 1.16 Native Interface toolbar",
      callback: () => {
        void this.runNativeMigration();
      },
    });
  }

  onunload(): void {
    clearToolbarCss();
  }

  async loadSettings(): Promise<void> {
    const loaded: unknown = await this.loadData();
    if (typeof loaded === "object" && loaded !== null) {
      this.settings = Object.assign({}, DEFAULT_SETTINGS, loaded as Partial<ToolbarFixSettings>);
    } else {
      this.settings = { ...DEFAULT_SETTINGS };
    }
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    applyToolbarCss(this.settings);
  }

  async readCurrentConfig(): Promise<AppConfigShape> {
    return readAppConfig(this.app);
  }

  async runLegacyMigration(): Promise<void> {
    try {
      await backupAppConfig(this.app);
      const current = await readAppConfig(this.app);
      const result = computeLegacyMigration(current);
      await writeAppConfig(this.app, result.nextConfig);
      new Notice(
        `Legacy toolbar restored (${result.commandCount} commands synced, ${result.removedNativeCount} native buttons removed). Restart Obsidian to apply.`,
        8000,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      new Notice(`Legacy toolbar restore failed: ${msg}`, 8000);
    }
  }

  async runNativeMigration(): Promise<void> {
    try {
      await backupAppConfig(this.app);
      const current = await readAppConfig(this.app);
      const result = computeNativeMigration(current, this.settings.appendNativeButtonsOnMigrate);
      await writeAppConfig(this.app, result.nextConfig);
      new Notice(
        `Migrated to Native Interface (${result.commandCount} buttons, ${result.addedNativeCount} native buttons added). Restart Obsidian to apply.`,
        8000,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      new Notice(`Native migration failed: ${msg}`, 8000);
    }
  }
}
