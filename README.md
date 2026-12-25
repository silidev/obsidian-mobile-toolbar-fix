# Mobile Toolbar Fix (Obsidian Plugin)

Obsidian 1.16 enabled the new **Native Interface** by default on mobile. If you relied on a multi-row mobile toolbar (with the **Commander** plugin), the update broke your setup in two ways: the native toolbar ignores Commander's multi-row styling, and even after switching Native Interface off, Obsidian's built-in **Toggle keyboard (`X`)** button steals an entire column on the right while wide default padding pushes 30 commands onto 5 cramped rows.

I built **Mobile Toolbar Fix** to restore my 3-row, 30-command mobile toolbar on Android in one tap — and to make it easy for anyone else to either get their multi-row toolbar back or migrate their command list into Obsidian 1.16's Native Interface.

## Tested Setting

- **Underlying fix & CSS snippet verified on:** Obsidian Mobile v1.16.2 on Android (Samsung Galaxy S24+, One UI) with [Commander](https://github.com/phibr0/obsidian-commander) (`cmdr`) v0.7.0 (`advancedToolbar.rowCount: 3`)
- **Plugin wrapper:** Built with strict TypeScript and unit-tested (`5/5` logic tests), but **not yet tested directly inside Obsidian** — feedback and bug reports are welcome.
- **Desktop:** Safe to keep enabled on desktop (compact CSS only applies on `.is-mobile`)

## What It Does

- **Restore legacy multi-row toolbar (one click / command):**
  - Backs up `app.json` to `app.json.mtf-backup.json` before changing anything.
  - Sets `mobileNativeInterface` to `false`.
  - Strips the 4 native-only 1.16 buttons (`editor:formatting-keyboard`, `editor:block-keyboard`, `editor:contextual-options`, `editor:toolbar-commands`).
  - Mirrors your command list into both `mobileToolbarCommands` and `mobileToolbarButtons`.
- **Migrate to Obsidian 1.16 Native Interface (optional):**
  - If you prefer the new single-row Native Interface, one button copies `mobileToolbarCommands` into `mobileToolbarButtons` and sets `mobileNativeInterface: true` (optionally keeping the 4 new 1.16 buttons).
- **Compact multi-row layout (configurable CSS):**
  - Hides the right-side **Toggle keyboard (`X`)** button to eliminate dead vertical space.
  - Uses full screen width with zero side padding and evenly sized icons.
  - Slider for **Icons per row** (6–12, default `10` → 30 icons fit in exactly 3 rows without scrolling) and **Icon padding (px)** (0–8, default `0`).
- **Status overview & backup restore:**
  - Shows current `mobileNativeInterface` state, counts for both toolbar keys, sync status, and detected Commander `rowCount`.
  - One-click **Restore backup** reverts `app.json` from `app.json.mtf-backup.json`.

> Restart Obsidian after running a migration so the UI reloads `app.json`.

## Installation

### Option 1: BRAT (recommended until listed in the Community Store)

1. Install **BRAT** from Obsidian Community Plugins.
2. Open **Settings → BRAT → Add Beta plugin**.
3. Enter: `https://github.com/silidev/obsidian-mobile-toolbar-fix`
4. Enable **Mobile Toolbar Fix** in **Settings → Community plugins**.

### Option 2: Manual install

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest GitHub release](https://github.com/silidev/obsidian-mobile-toolbar-fix/releases/latest).
2. Copy them into `<your-vault>/<configDir>/plugins/mobile-toolbar-fix/`.
3. Enable **Mobile Toolbar Fix** in **Settings → Community plugins**.

> For a **multi-row** toolbar, install [Commander](https://github.com/phibr0/obsidian-commander) and set its mobile toolbar **Row count** (e.g., `3`).

## Fallback: Standalone CSS Snippet (No Plugin)

If you only want the compact layout without installing a plugin, save this as `mobile-toolbar-compact.css` in `<configDir>/snippets/` and enable it under **Settings → Appearance → CSS snippets**:

```css
/* Hide the right-side "Toggle keyboard" (X) button */
.mobile-toolbar-floating-options,
.mobile-toolbar-floating-button,
.mobile-toolbar button[aria-label="Toggle keyboard"],
.mobile-toolbar-options-container > button:last-child:not(.mobile-toolbar-option) {
  display: none !important;
}

/* Use full width and fit 10 compact icons per row (30 icons = 3 rows) */
.is-mobile .mobile-toolbar-options-container,
.is-mobile .mobile-toolbar-options-list-container,
.is-mobile .mobile-toolbar-options-list {
  width: 100% !important;
  max-width: 100% !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
  gap: 0 !important;
}

.is-mobile .mobile-toolbar-option {
  flex: 0 0 10% !important;
  width: 10% !important;
  min-width: 0 !important;
  max-width: 10% !important;
  padding: 0 !important;
  margin: 0 !important;
  box-sizing: border-box !important;
}
```

## Fallback: Copy-Paste Prompt for an AI Assistant

```text
Fix my Obsidian 1.16 mobile toolbar configuration in <configDir>/app.json:
1. Back up app.json first. Make sure Obsidian is fully closed before editing.
2. Read `mobileToolbarCommands` (my full pre-1.16 list) and `mobileToolbarButtons` (new 1.16 key).
3. If I want my multi-row legacy toolbar back (for the Commander plugin):
   - Set `"mobileNativeInterface": false`.
   - Remove the 4 native-only 1.16 buttons (`editor:formatting-keyboard`, `editor:block-keyboard`, `editor:contextual-options`, `editor:toolbar-commands`).
   - Mirror the remaining commands in order into BOTH `mobileToolbarCommands` and `mobileToolbarButtons`.
   - Optionally add and enable `mobile-toolbar-compact.css` to hide the right-side "Toggle keyboard" (X) button and fit 10 icons per row.
4. If I want to keep Obsidian 1.16's Native Interface instead (single-row horizontal scroll):
   - Keep `"mobileNativeInterface": true`.
   - Copy all commands from `mobileToolbarCommands` into `mobileToolbarButtons` (deduplicated, preserving order) and keep the 4 native-only buttons at the end.
5. Restart Obsidian and confirm `app.json` was not overwritten.
```

## License

MIT-Style License with AI Training & TDM Opt-Out — see [LICENSE](LICENSE).

## More Tools

Browse more open-source tools and utilities at [silidev.github.io](https://silidev.github.io/).
