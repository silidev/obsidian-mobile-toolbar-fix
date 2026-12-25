import { Notice, PluginSettingTab, Setting, type App } from "obsidian";
import { hasBackup, inspectCommander, restoreBackup } from "./config-io";
import { summarizeConfigStatus } from "./toolbar-logic";
import type MobileToolbarFixPlugin from "./main";

export class MobileToolbarFixSettingTab extends PluginSettingTab {
  private readonly plugin: MobileToolbarFixPlugin;

  constructor(app: App, plugin: MobileToolbarFixPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "Mobile Toolbar Fix" });
    const statusEl = containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "Reading toolbar status…",
    });
    void this.renderStatus(statusEl);

    new Setting(containerEl).setName("Toolbar migration").setHeading();

    new Setting(containerEl)
      .setName("Restore legacy multi-row toolbar")
      .setDesc(
        "Creates a backup of app.json, disables Native Interface, removes native-only 1.16 buttons, and mirrors your commands into both mobileToolbarCommands and mobileToolbarButtons. Restart Obsidian afterward.",
      )
      .addButton((btn) =>
        btn
          .setButtonText("Restore legacy")
          .setCta()
          .onClick(async () => {
            await this.plugin.runLegacyMigration();
            this.display();
          }),
      );

    new Setting(containerEl)
      .setName("Migrate to Obsidian 1.16 Native Interface")
      .setDesc(
        "Copies mobileToolbarCommands into mobileToolbarButtons and enables Native Interface (single-row horizontal scroll).",
      )
      .addButton((btn) =>
        btn.setButtonText("Migrate to native").onClick(async () => {
          await this.plugin.runNativeMigration();
          this.display();
        }),
      );

    new Setting(containerEl)
      .setName("Include 1.16 native buttons when migrating")
      .setDesc(
        "Appends formatting-keyboard, block-keyboard, contextual-options, and toolbar-commands to mobileToolbarButtons during native migration.",
      )
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.appendNativeButtonsOnMigrate)
          .onChange(async (value) => {
            this.plugin.settings.appendNativeButtonsOnMigrate = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Restore app.json backup")
      .setDesc("Reverts app.json to the snapshot saved before the last migration.")
      .addButton((btn) =>
        btn.setButtonText("Restore backup").onClick(async () => {
          try {
            if (!(await hasBackup(this.app))) {
              new Notice("No app.json backup found.");
              return;
            }
            await restoreBackup(this.app);
            new Notice("Restored app.json from backup. Please restart Obsidian.");
            this.display();
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            new Notice(`Backup restore failed: ${msg}`);
          }
        }),
      );

    new Setting(containerEl).setName("Compact mobile layout").setHeading();

    new Setting(containerEl)
      .setName("Hide right-side toggle-keyboard (X) button")
      .setDesc("Frees up an entire column of dead space on the right side of the mobile toolbar.")
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.hideToggleKeyboard).onChange(async (value) => {
          this.plugin.settings.hideToggleKeyboard = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName("Compact full-width icon grid")
      .setDesc("Removes side padding and sizes each toolbar icon evenly across the full screen width.")
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.compactGrid).onChange(async (value) => {
          this.plugin.settings.compactGrid = value;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName("Icons per row")
      .setDesc("10 icons per row fits 30 commands in exactly 3 rows without scrolling.")
      .addSlider((slider) =>
        slider
          .setLimits(6, 12, 1)
          .setValue(this.plugin.settings.iconsPerRow)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.iconsPerRow = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Icon padding (px)")
      .setDesc("Set to 0 for the most compact multi-row layout.")
      .addSlider((slider) =>
        slider
          .setLimits(0, 8, 1)
          .setValue(this.plugin.settings.iconPaddingPx)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.iconPaddingPx = value;
            await this.plugin.saveSettings();
          }),
      );
  }

  private async renderStatus(target: HTMLParagraphElement): Promise<void> {
    try {
      const config = await this.plugin.readCurrentConfig();
      const status = summarizeConfigStatus(config);
      const cmdr = await inspectCommander(this.app);

      const ifaceLabel =
        status.nativeInterface === true
          ? "Native Interface ON"
          : status.nativeInterface === false
            ? "Legacy Interface (Native OFF)"
            : "Default (Native Interface)";
      const syncLabel = status.keysInSync ? "in sync" : "out of sync";
      const cmdrLabel = cmdr.installed
        ? cmdr.rowCount !== null
          ? `Commander installed (rowCount: ${cmdr.rowCount})`
          : "Commander installed"
        : "Commander not detected (install Commander for multi-row toolbar)";

      target.setText(
        `${ifaceLabel} • mobileToolbarCommands: ${status.legacyCount} • mobileToolbarButtons: ${status.buttonCount} (${syncLabel}) • ${cmdrLabel}.`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      target.setText(`Could not read app.json: ${msg}`);
    }
  }
}
