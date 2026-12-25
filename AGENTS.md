# AGENTS.md — `obsidian-mobile-toolbar-fix` (`MTF`)

- **Project code:** `MTF`
- **Source:** `L:\Dropbox\Prog\antigravity\obsidian-mobile-toolbar-fix`
- **Git dir:** `D:\helge\git-repos\obsidian-mobile-toolbar-fix.git`
- **Build mirror:** `D:\helge\Prog\obsidian-mobile-toolbar-fix` (keeps `node_modules` off Dropbox)
- **Public repo:** `https://github.com/silidev/obsidian-mobile-toolbar-fix`

## Build & Test
- `WHEN` building, typechecking, or testing -> run `pwsh -NoProfile -File "L:\Dropbox\Prog\antigravity\obsidian-mobile-toolbar-fix\scripts\build-on-d.ps1"` (mirrors to `D:`, runs `tsc --noEmit`, `node --experimental-strip-types --test tests/toolbar-logic.test.ts`, and `esbuild`, copies `main.js` back to `L:`).
- `main.js` is gitignored; attach `main.js`, `manifest.json`, and `styles.css` to every GitHub Release (required for BRAT and Obsidian Community Plugin directory).

## Obsidian 1.16 Domain Notes
- Native Interface toggle key in `<configDir>/app.json`: `mobileNativeInterface` (`boolean`).
- Pre-1.16 toolbar command list: `mobileToolbarCommands` (`string[]`).
- Obsidian 1.16 toolbar button list: `mobileToolbarButtons` (`string[]`).
- Native-only 1.16 button IDs: `editor:formatting-keyboard`, `editor:block-keyboard`, `editor:contextual-options`, `editor:toolbar-commands`.
- **Why legacy mode is needed:** Obsidian 1.16 Native Interface renders the toolbar as native Android UI instead of WebView, so Commander (`cmdr`, tested v0.7.0, latest v0.7.3 as of 2026-12) cannot apply `advancedToolbar.rowCount` multi-row styling there.
- **Why `mobile-toolbar-compact.css` is needed:** Even with `mobileNativeInterface: false`, Obsidian 1.16's right-side "Toggle keyboard" (`X`) button occupies an entire column and default padding limits rows to ~7 icons (pushing 30 commands to 5 rows). Hiding that button and forcing `10%` width restores 10 icons/row (30 commands = 3 rows).
- CSS classes on `document.body` (`mtf-hide-toggle-keyboard`, `mtf-compact-grid`) and vars (`--mtf-icon-width`, `--mtf-icon-padding`) are removed cleanly in `onunload()`.
