# Obsidian Community Plugin Submission (`obsidianmd/obsidian-releases`)

Ready-to-use entry and PR description for submitting **Mobile Toolbar Fix** to `https://github.com/obsidianmd/obsidian-releases`.

## 1. Entry for `community-plugins.json`

Add this object to the end of `community-plugins.json` (in alphabetical order if required):

```json
{
  "id": "mobile-toolbar-fix",
  "name": "Mobile Toolbar Fix",
  "author": "silidev",
  "description": "Restore and compact Obsidian's multi-row mobile toolbar after the 1.16 Native Interface update. Syncs legacy and new command keys and hides the space-wasting toggle-keyboard button.",
  "repo": "silidev/obsidian-mobile-toolbar-fix"
}
```

## 2. Pull Request Title

```text
Add Mobile Toolbar Fix
```

## 3. Pull Request Body

```markdown
- [x] I am adding a new plugin.
- [ ] I have tested this plugin on mobile (the underlying `app.json` fix and CSS rules were verified on Obsidian 1.16.2 / Android S24+ with Commander v0.7.0; the packaged plugin wrapper has not yet been loaded on a device).
- [x] The repository contains `README.md`, `LICENSE`, `manifest.json`, and `versions.json`.
- [x] The latest GitHub release (`1.0.0`) includes `main.js`, `manifest.json`, and `styles.css`.
- [x] The plugin does not contain telemetry, obfuscated code, or network requests.

### Summary
Obsidian 1.16 enabled Native Interface by default on mobile, which prevents multi-row WebView styling (e.g., via Commander) and separates `mobileToolbarCommands` from `mobileToolbarButtons`. **Mobile Toolbar Fix** provides:
1. One-click backup and sync between `mobileToolbarCommands` and `mobileToolbarButtons` (to either restore legacy multi-row mode or migrate into Native Interface).
2. Opt-in, body-class-scoped mobile CSS to hide the right-side "Toggle keyboard" (`X`) button and configure icons per row (default: 10 per row).

### Note for Reviewers
- All `app.json` edits are **explicitly user-triggered** via button or command and always create `app.json.mtf-backup.json` first, with a one-click restore button.
- No internal keys are modified automatically on load.
- Repository: https://github.com/silidev/obsidian-mobile-toolbar-fix
```

## 4. Pre-Submission Note on License
- Obsidian Community Plugins accept most permissive open-source licenses; if a reviewer questions the EU TDM / AI-training opt-out clause in `LICENSE`, you can either clarify that human use/modification/forks are fully permitted (MIT-style) or decide whether to switch this plugin to standard MIT.
