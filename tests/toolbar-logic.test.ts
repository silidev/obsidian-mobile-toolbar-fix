import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeCssVars,
  computeLegacyMigration,
  computeNativeMigration,
  summarizeConfigStatus,
} from "../src/toolbar-logic.ts";
import { DEFAULT_SETTINGS, NATIVE_ONLY_BUTTONS } from "../src/types.ts";

test("computeLegacyMigration disables native interface and strips native-only buttons", () => {
  const input = {
    alwaysUpdateLinks: true,
    mobileNativeInterface: true,
    mobileToolbarCommands: ["editor:undo", "editor:redo", "editor:formatting-keyboard"],
    mobileToolbarButtons: ["editor:block-keyboard"],
  };

  const result = computeLegacyMigration(input);

  assert.strictEqual(result.nextConfig.mobileNativeInterface, false);
  assert.strictEqual(result.nextConfig.alwaysUpdateLinks, true);
  assert.deepStrictEqual(result.nextConfig.mobileToolbarCommands, ["editor:undo", "editor:redo"]);
  assert.deepStrictEqual(result.nextConfig.mobileToolbarButtons, ["editor:undo", "editor:redo"]);
  assert.strictEqual(result.commandCount, 2);
  assert.strictEqual(result.removedNativeCount, 1);
});

test("computeLegacyMigration falls back to mobileToolbarButtons when legacy list is empty", () => {
  const input = {
    mobileNativeInterface: true,
    mobileToolbarButtons: ["editor:undo", "editor:toolbar-commands", "editor:redo"],
  };

  const result = computeLegacyMigration(input);

  assert.deepStrictEqual(result.nextConfig.mobileToolbarCommands, ["editor:undo", "editor:redo"]);
  assert.deepStrictEqual(result.nextConfig.mobileToolbarButtons, ["editor:undo", "editor:redo"]);
  assert.strictEqual(result.removedNativeCount, 1);
});

test("computeNativeMigration copies legacy commands and appends native buttons without duplicates", () => {
  const input = {
    mobileNativeInterface: false,
    mobileToolbarCommands: ["editor:undo", "editor:redo", "editor:undo"],
    mobileToolbarButtons: [],
  };

  const result = computeNativeMigration(input, true);

  assert.strictEqual(result.nextConfig.mobileNativeInterface, true);
  assert.deepStrictEqual(result.nextConfig.mobileToolbarButtons, [
    "editor:undo",
    "editor:redo",
    ...NATIVE_ONLY_BUTTONS,
  ]);
  assert.strictEqual(result.addedNativeCount, NATIVE_ONLY_BUTTONS.length);
});

test("summarizeConfigStatus reports sync state accurately", () => {
  const synced = summarizeConfigStatus({
    mobileNativeInterface: false,
    mobileToolbarCommands: ["a", "b"],
    mobileToolbarButtons: ["a", "b"],
  });
  assert.strictEqual(synced.keysInSync, true);
  assert.strictEqual(synced.nativeInterface, false);

  const unsynced = summarizeConfigStatus({
    mobileNativeInterface: true,
    mobileToolbarCommands: ["a", "b"],
    mobileToolbarButtons: ["a"],
  });
  assert.strictEqual(unsynced.keysInSync, false);
  assert.strictEqual(unsynced.legacyCount, 2);
  assert.strictEqual(unsynced.buttonCount, 1);
});

test("computeCssVars clamps values and computes exact percentages", () => {
  assert.deepStrictEqual(computeCssVars({ ...DEFAULT_SETTINGS, iconsPerRow: 10, iconPaddingPx: 0 }), {
    iconWidth: "10%",
    iconPadding: "0px",
  });
  assert.deepStrictEqual(computeCssVars({ ...DEFAULT_SETTINGS, iconsPerRow: 2, iconPaddingPx: -5 }), {
    iconWidth: "25%",
    iconPadding: "0px",
  });
});
