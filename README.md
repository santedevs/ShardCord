# ShardCord

A lightweight, zero-dependency Discord client mod and theme manager inspired by Vencord. **ShardCord** injects a native **Themes** tab straight into Discord User Settings with built-in themes, a visual custom theme builder, live Quick CSS, and hot-reloading `.theme.css` files.

## ⚠️ Keep in Mind

ShardCord is currently in **BETA** and is not intended for everyday use. Use it at your own risk.

**Note:** Don't worry about the missing `.bat` and `.exe` files. They will be included in the official release.

## Features

- **Native Discord Settings Tabs** — Adds a **SHARDCORD** section inside Discord User Settings (including the new 2025/2026 sidebar) with **Themes** and **Updates** tabs (plus **`Ctrl+Shift+T`** quick drawer anywhere).
- **Full-App Themes (6 Built-in)** — *Midnight Sand*, *AMOLED Void*, *Ocean Glass*, *Catppuccin Mocha*, *Nordic Frost*, and *Rose Pine* targeting both legacy Discord variables and Visual Refresh / Mana tokens plus structural app containers.
- **Updates & More Tab** — Check for updates (local or custom remote JSON URL), view Discord/Electron/Node diagnostics, open Themes/Data folders, export/import backups, reload Discord, or reset settings.
- **Custom Themes Support** — Create custom `.theme.css` themes directly in Discord, import `.css` files, duplicate & edit built-in themes, or drop files into `%APPDATA%\ShardCord\themes` with automatic live hot-reload.
- **Visual Theme Builder** — Pick colors, optional background image URL with blur & dim sliders, preview live, and save straight to a `.theme.css` file.
- **Quick CSS** — Instant live CSS editor stacked on top of active themes.
- **Zero External Dependencies** — Pure Node.js Electron ASAR packer, main-process injector, preload bridge, and renderer UI.

## Install onto Discord

### Option 1: Double-click launcher
1. Run **`Install-ShardCord.bat`** (closes Discord, backs up `app.asar`, installs ShardCord, and creates `%APPDATA%\ShardCord\themes`).
2. Start Discord.
3. Open **User Settings → Themes** (or press **`Ctrl+Shift+T`**).

### Option 2: CLI
```powershell
node installer/cli.js status             # Inspect detected Discord installs
node installer/cli.js install --chain    # Install on top of current app.asar
node installer/cli.js install --force    # Use original backup if another mod is present
node installer/cli.js uninstall          # Restore original Discord app.asar
node installer/cli.js build              # Build dist/app.asar only
```

> **Note:** When installing onto a Discord folder that already has another client mod (such as `casacord.app.asar`), `--chain` keeps that mod's backup untouched and chains ShardCord on top, while `--force` boots Discord's original archive directly.

## Uninstall

Double-click **`Uninstall-ShardCord.bat`** or run:

```powershell
node installer/cli.js uninstall
```

## Custom Themes

Themes are stored in:

```
%APPDATA%\ShardCord\themes\
```

Double-click **`Open-Themes-Folder.bat`** or click **Open Folder** inside **Settings → Themes**. Any `.css` or `.theme.css` file uses standard BetterDiscord/Vencord metadata headers:

```css
/**
 * @name My Custom Theme
 * @author You
 * @version 1.0.0
 * @description Custom colors for Discord
 * @accent #e5b869
 * @preview #111111,#1a1a1a,#262626,#e5b869
 */

:root {
  --brand-500: #e5b869;
  --background-primary: #1a1816;
}
```

## Browser Preview

Open `preview/index.html` in a browser to test the ShardCord **Themes** tab, Visual Builder, and Quick CSS without restarting Discord.

## Build & Verify

```powershell
node test/verify.js
```
