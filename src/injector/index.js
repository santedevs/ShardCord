"use strict";

/**
 * ShardCord Main-Process Injector (loaded as Discord's resources/app.asar/index.js).
 * - Patches electron.BrowserWindow to inject ShardCord's preload wrapper.
 * - Registers IPC handlers for themes, plugins, hot-reload, real auto-updates & diagnostics.
 * - Strips CSP headers on Discord origins so custom themes & @imports work smoothly.
 * - Delegates execution to the backed-up original Discord app.asar.
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const https = require("https");
const http = require("http");
const Module = require("module");
const electron = require("electron");

const { app, BrowserWindow, ipcMain, shell, dialog, session } = electron;

// Load config bundled inside ShardCord's app.asar
let config = {
  version: "2.0.0",
  originalAsar: "_shardcord_app.asar",
  updateUrl: "",
};
try {
  const cfgPath = path.join(__dirname, "shardcord.config.json");
  if (fs.existsSync(cfgPath)) {
    config = Object.assign(config, JSON.parse(fs.readFileSync(cfgPath, "utf8")));
  }
} catch (err) {
  console.error("[ShardCord] Failed to read config:", err);
}

const builtinThemes = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, "builtin-themes.json"), "utf8"));
  } catch {
    return [];
  }
})();

// Paths inside %APPDATA%\ShardCord
const dataDir = path.join(app.getPath("appData"), "ShardCord");
const themesDir = path.join(dataDir, "themes");
const settingsPath = path.join(dataDir, "settings.json");
const resourcesDir = path.dirname(__dirname);

function ensureDirs() {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(themesDir, { recursive: true });
}

ensureDirs();

const DEFAULT_SETTINGS = {
  enabledThemes: ["builtin:shard-blue"],
  quickCssEnabled: true,
  quickCss: "",
  autoCheckUpdates: true,
  quickDrawerShortcut: true,
  updateUrl: "",
  lastUpdateCheck: null,
  themeOrder: [],
};

function readSettings() {
  try {
    if (fs.existsSync(settingsPath)) {
      const parsed = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
      return Object.assign({}, DEFAULT_SETTINGS, parsed);
    }
  } catch (err) {
    console.error("[ShardCord] Failed reading settings:", err);
  }
  return Object.assign({}, DEFAULT_SETTINGS);
}

function writeSettings(next) {
  ensureDirs();
  const merged = Object.assign({}, DEFAULT_SETTINGS, next);
  fs.writeFileSync(settingsPath, JSON.stringify(merged, null, 2), "utf8");
  return merged;
}

function parseThemeMeta(css, fallbackName) {
  const meta = {
    name: fallbackName || "Untitled Theme",
    author: "Custom",
    version: "1.0.0",
    description: "",
    accent: "#4b83d8",
    preview: [],
  };
  const headerMatch = String(css || "").match(/^\s*\/\*[\s\S]*?\*\//);
  if (!headerMatch) return meta;
  const tagRegex = /@([a-zA-Z]+)\s+([^\r\n*]+)/g;
  let match;
  while ((match = tagRegex.exec(headerMatch[0])) !== null) {
    const key = match[1].toLowerCase().trim();
    const val = match[2].trim();
    if (!val) continue;
    if (key === "name") meta.name = val;
    else if (key === "author") meta.author = val;
    else if (key === "version") meta.version = val;
    else if (key === "description") meta.description = val;
    else if (key === "accent") meta.accent = val;
    else if (key === "preview") {
      meta.preview = val
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return meta;
}

function sanitizeFileName(name) {
  const cleaned = String(name || "custom-theme")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || "custom-theme";
}

function compareSemver(a, b) {
  const pa = String(a || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
  const pb = String(b || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

/**
 * HTTP/HTTPS GET returning a Buffer, with redirect support (required for GitHub Releases).
 */
function fetchBuffer(url, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("https://") ? https : http;
    const req = client.get(
      url,
      {
        timeout: 15000,
        headers: { "User-Agent": `ShardCord/${config.version}` },
      },
      (res) => {
        if (
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location &&
          redirectsLeft > 0
        ) {
          res.resume();
          const nextUrl = new URL(res.headers.location, url).toString();
          resolve(fetchBuffer(nextUrl, redirectsLeft - 1));
          return;
        }
        if (res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => resolve(Buffer.concat(chunks)));
      }
    );
    req.on("timeout", () => req.destroy(new Error("Request timed out")));
    req.on("error", reject);
  });
}

async function fetchJson(url) {
  const buf = await fetchBuffer(url);
  return JSON.parse(buf.toString("utf8"));
}

function loadCustomThemes() {
  ensureDirs();
  const list = [];
  let files = [];
  try {
    files = fs.readdirSync(themesDir);
  } catch (err) {
    console.error("[ShardCord] Error reading themesDir:", err);
    return list;
  }

  for (const fileName of files) {
    if (!fileName.toLowerCase().endsWith(".css")) continue;
    const fullPath = path.join(themesDir, fileName);
    try {
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) continue;
      const css = fs.readFileSync(fullPath, "utf8");
      const fallback = fileName.replace(/\.theme\.css$/i, "").replace(/\.css$/i, "");
      const meta = parseThemeMeta(css, fallback);
      list.push({
        id: `custom:${fileName}`,
        fileName,
        name: meta.name,
        author: meta.author,
        version: meta.version,
        description: meta.description,
        accent: meta.accent || "#4b83d8",
        preview: meta.preview.length ? meta.preview : ["#141820", "#1b212b", meta.accent || "#4b83d8"],
        builtin: false,
        css,
        updatedAt: stat.mtimeMs,
      });
    } catch (err) {
      console.error("[ShardCord] Failed loading theme:", fileName, err);
    }
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

function getAllThemes() {
  return [...builtinThemes, ...loadCustomThemes()];
}

function getDiagnostics() {
  let discordVersion = "Unknown";
  try {
    discordVersion = app.getVersion() || "Unknown";
  } catch {
    // ignore
  }
  const origExists = fs.existsSync(path.join(resourcesDir, config.originalAsar || "_shardcord_app.asar"));
  return {
    version: config.version,
    builtAt: config.builtAt || null,
    discordVersion,
    electronVersion: process.versions.electron || "Unknown",
    chromeVersion: process.versions.chrome || "Unknown",
    nodeVersion: process.versions.node || "Unknown",
    platform: `${process.platform} (${process.arch})`,
    dataDir,
    themesDir,
    resourcesDir,
    originalAsar: config.originalAsar || "_shardcord_app.asar",
    backupIntact: origExists,
    customThemeCount: loadCustomThemes().length,
    builtinThemeCount: builtinThemes.length,
  };
}

function broadcast(channel, payload) {
  for (const win of BrowserWindow.getAllWindows()) {
    try {
      if (!win.isDestroyed()) {
        win.webContents.send(channel, payload);
      }
    } catch {
      // ignore closed windows
    }
  }
}

let lastOriginalPreload = "";

if (!global.__shardcordIpcRegistered) {
  global.__shardcordIpcRegistered = true;

  ipcMain.on("shardcord:getPreload", (event) => {
    event.returnValue = {
      originalPreload: lastOriginalPreload,
      version: config.version,
      themesDir,
      dataDir,
    };
  });

  ipcMain.handle("shardcord:getThemes", () => getAllThemes());

  ipcMain.handle("shardcord:getState", () => ({
    settings: readSettings(),
    themesDir,
    dataDir,
    version: config.version,
    themes: getAllThemes(),
    diagnostics: getDiagnostics(),
  }));

  ipcMain.handle("shardcord:getDiagnostics", () => getDiagnostics());

  ipcMain.handle("shardcord:saveState", (_event, nextSettings) => {
    const saved = writeSettings(nextSettings);
    broadcast("shardcord:stateChanged", saved);
    return saved;
  });

  ipcMain.handle("shardcord:resetSettings", () => {
    const saved = writeSettings(DEFAULT_SETTINGS);
    broadcast("shardcord:stateChanged", saved);
    return saved;
  });

  ipcMain.handle("shardcord:saveTheme", (_event, payload) => {
    ensureDirs();
    const rawName = payload.fileName || `${sanitizeFileName(payload.name)}.theme.css`;
    const safeName = path.basename(rawName).endsWith(".css")
      ? path.basename(rawName)
      : `${path.basename(rawName)}.theme.css`;
    const targetPath = path.join(themesDir, safeName);
    fs.writeFileSync(targetPath, String(payload.css || ""), "utf8");
    const themes = getAllThemes();
    broadcast("shardcord:themesChanged", themes);
    return {
      ok: true,
      id: `custom:${safeName}`,
      fileName: safeName,
      themes,
    };
  });

  ipcMain.handle("shardcord:deleteTheme", (_event, fileName) => {
    const safeName = path.basename(String(fileName || ""));
    if (!safeName || !safeName.toLowerCase().endsWith(".css")) {
      return { ok: false, error: "Invalid theme filename" };
    }
    const targetPath = path.join(themesDir, safeName);
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    const settings = readSettings();
    const id = `custom:${safeName}`;
    settings.enabledThemes = (settings.enabledThemes || []).filter((t) => t !== id);
    writeSettings(settings);
    const themes = getAllThemes();
    broadcast("shardcord:themesChanged", themes);
    broadcast("shardcord:stateChanged", settings);
    return { ok: true, themes, settings };
  });

  ipcMain.handle("shardcord:openThemesFolder", async () => {
    ensureDirs();
    await shell.openPath(themesDir);
    return { ok: true, themesDir };
  });

  ipcMain.handle("shardcord:openDataFolder", async () => {
    ensureDirs();
    await shell.openPath(dataDir);
    return { ok: true, dataDir };
  });

  ipcMain.handle("shardcord:reloadWindow", (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win && !win.isDestroyed()) win.reload();
    return { ok: true };
  });

  ipcMain.handle("shardcord:restartDiscord", () => {
    app.relaunch();
    app.exit(0);
    return { ok: true };
  });

  ipcMain.handle("shardcord:checkUpdates", async (_event, customUrl) => {
    const settings = readSettings();
    const now = new Date().toISOString();
    const updateUrl = String(customUrl || settings.updateUrl || config.updateUrl || "").trim();

    if (!updateUrl) {
      settings.lastUpdateCheck = now;
      writeSettings(settings);
      return {
        ok: true,
        source: "local",
        checkedAt: now,
        currentVersion: config.version,
        latestVersion: config.version,
        updateAvailable: false,
        message: `Running ShardCord v${config.version}. Paste your update.json URL below to enable remote auto-updates.`,
        backupIntact: fs.existsSync(path.join(resourcesDir, config.originalAsar || "_shardcord_app.asar")),
      };
    }

    try {
      const payload = await fetchJson(updateUrl);
      const latestVersion = String(payload.version || payload.tag_name || config.version).replace(/^v/i, "");
      const updateAvailable = compareSemver(latestVersion, config.version) > 0;
      settings.lastUpdateCheck = now;
      writeSettings(settings);
      return {
        ok: true,
        source: "remote",
        checkedAt: now,
        currentVersion: config.version,
        latestVersion,
        updateAvailable,
        notes: payload.notes || payload.body || "",
        asarUrl: payload.asarUrl || payload.downloadUrl || "",
        sha256: payload.sha256 || "",
        message: updateAvailable
          ? `Update available: v${latestVersion} (current: v${config.version})`
          : `ShardCord v${config.version} is up to date.`,
      };
    } catch (err) {
      return {
        ok: false,
        source: "remote",
        checkedAt: now,
        currentVersion: config.version,
        error: err.message,
        message: `Could not check for updates: ${err.message}`,
      };
    }
  });

  ipcMain.handle("shardcord:applyUpdate", async (_event, payload) => {
    const asarUrl = String((payload && payload.asarUrl) || "").trim();
    const expectedSha = String((payload && payload.sha256) || "").trim().toLowerCase();
    if (!asarUrl) {
      return { ok: false, error: "Manifest is missing asarUrl." };
    }

    const tmpPath = path.join(resourcesDir, ".shardcord-update.tmp.asar");
    const targetAsar = path.join(resourcesDir, "app.asar");
    try {
      const buf = await fetchBuffer(asarUrl);
      if (buf.length < 16 || buf.readUInt32LE(0) !== 4) {
        return { ok: false, error: "Downloaded file is not a valid Electron ASAR archive." };
      }
      if (expectedSha) {
        const actualSha = crypto.createHash("sha256").update(buf).digest("hex").toLowerCase();
        if (actualSha !== expectedSha) {
          return { ok: false, error: "SHA-256 checksum mismatch! Update aborted for safety." };
        }
      }
      fs.writeFileSync(tmpPath, buf);
      fs.renameSync(tmpPath, targetAsar);
      return {
        ok: true,
        size: buf.length,
        message: "Update installed! Restart Discord to apply.",
      };
    } catch (err) {
      if (fs.existsSync(tmpPath)) {
        try { fs.unlinkSync(tmpPath); } catch { /* ignore */ }
      }
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("shardcord:installLocalUpdate", async () => {
    const result = await dialog.showOpenDialog({
      title: "Select ShardCord Update (app.asar)",
      properties: ["openFile"],
      filters: [{ name: "Electron ASAR", extensions: ["asar"] }],
    });
    if (result.canceled || !result.filePaths.length) return { ok: false, canceled: true };
    const src = result.filePaths[0];
    const tmpPath = path.join(resourcesDir, ".shardcord-local.tmp.asar");
    const targetAsar = path.join(resourcesDir, "app.asar");
    try {
      const buf = fs.readFileSync(src);
      if (buf.length < 16 || buf.readUInt32LE(0) !== 4) {
        return { ok: false, error: "Selected file is not a valid ASAR archive." };
      }
      fs.writeFileSync(tmpPath, buf);
      fs.renameSync(tmpPath, targetAsar);
      return { ok: true, message: "Local update installed! Restart Discord to apply." };
    } catch (err) {
      if (fs.existsSync(tmpPath)) {
        try { fs.unlinkSync(tmpPath); } catch { /* ignore */ }
      }
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle("shardcord:importThemeFile", async () => {
    ensureDirs();
    const result = await dialog.showOpenDialog({
      title: "Import ShardCord Theme (.css)",
      properties: ["openFile", "multiSelections"],
      filters: [{ name: "CSS Themes", extensions: ["css"] }],
    });
    if (result.canceled || !result.filePaths.length) {
      return { ok: false, canceled: true };
    }
    const importedIds = [];
    for (const src of result.filePaths) {
      const base = path.basename(src);
      const dest = path.join(themesDir, base);
      fs.copyFileSync(src, dest);
      importedIds.push(`custom:${base}`);
    }
    const themes = getAllThemes();
    broadcast("shardcord:themesChanged", themes);
    return { ok: true, importedIds, themes };
  });

  ipcMain.handle("shardcord:exportBackup", async () => {
    const result = await dialog.showSaveDialog({
      title: "Export ShardCord Backup",
      defaultPath: `shardcord-backup-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: "JSON Backup", extensions: ["json"] }],
    });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };
    const backup = {
      app: "ShardCord",
      version: config.version,
      exportedAt: new Date().toISOString(),
      settings: readSettings(),
      customThemes: loadCustomThemes().map((t) => ({ fileName: t.fileName, css: t.css })),
    };
    fs.writeFileSync(result.filePath, JSON.stringify(backup, null, 2), "utf8");
    return { ok: true, filePath: result.filePath };
  });

  ipcMain.handle("shardcord:importBackup", async () => {
    const result = await dialog.showOpenDialog({
      title: "Import ShardCord Backup",
      properties: ["openFile"],
      filters: [{ name: "JSON Backup", extensions: ["json"] }],
    });
    if (result.canceled || !result.filePaths.length) return { ok: false, canceled: true };
    try {
      const raw = JSON.parse(fs.readFileSync(result.filePaths[0], "utf8"));
      if (raw.customThemes && Array.isArray(raw.customThemes)) {
        for (const t of raw.customThemes) {
          if (!t.fileName) continue;
          const safe = path.basename(t.fileName);
          if (!safe.toLowerCase().endsWith(".css")) continue;
          fs.writeFileSync(path.join(themesDir, safe), String(t.css || ""), "utf8");
        }
      }
      const settings = raw.settings ? writeSettings(raw.settings) : readSettings();
      const themes = getAllThemes();
      broadcast("shardcord:themesChanged", themes);
      broadcast("shardcord:stateChanged", settings);
      return { ok: true, themes, settings };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  try {
    let debounceTimer = null;
    fs.watch(themesDir, () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        broadcast("shardcord:themesChanged", getAllThemes());
      }, 300);
    });
  } catch (err) {
    console.warn("[ShardCord] Could not watch themesDir:", err.message);
  }
}

app.whenReady().then(() => {
  try {
    const filter = {
      urls: [
        "https://discord.com/*",
        "https://*.discord.com/*",
        "https://*.discordapp.com/*",
      ],
    };
    session.defaultSession.webRequest.onHeadersReceived(filter, (details, callback) => {
      const headers = Object.assign({}, details.responseHeaders || {});
      for (const key of Object.keys(headers)) {
        const lower = key.toLowerCase();
        if (lower === "content-security-policy" || lower === "content-security-policy-report-only") {
          delete headers[key];
        }
      }
      callback({ responseHeaders: headers });
    });
  } catch (err) {
    console.warn("[ShardCord] CSP header patch skipped:", err.message);
  }
});

const preloadWrapperPath = path.join(__dirname, "preload.js");
const OriginalBrowserWindow = BrowserWindow;

class ShardCordBrowserWindow extends OriginalBrowserWindow {
  constructor(options) {
    if (options && options.webPreferences) {
      const origPreload = options.webPreferences.preload;
      if (origPreload && origPreload !== preloadWrapperPath) {
        lastOriginalPreload = origPreload;
      }
      options.webPreferences.preload = preloadWrapperPath;
    }
    super(options);
  }
}

for (const key of Object.getOwnPropertyNames(OriginalBrowserWindow)) {
  if (key === "prototype" || key === "name" || key === "length") continue;
  try {
    const desc = Object.getOwnPropertyDescriptor(OriginalBrowserWindow, key);
    if (desc) Object.defineProperty(ShardCordBrowserWindow, key, desc);
  } catch {
    // ignore
  }
}

const electronPath = require.resolve("electron");
delete require.cache[electronPath].exports;
require.cache[electronPath].exports = new Proxy(electron, {
  get(target, prop) {
    if (prop === "BrowserWindow") return ShardCordBrowserWindow;
    return target[prop];
  },
});

const originalAppPath = path.join(resourcesDir, config.originalAsar || "_shardcord_app.asar");
if (!fs.existsSync(originalAppPath)) {
  throw new Error(
    `[ShardCord] Could not find original Discord archive at: ${originalAppPath}\n` +
      `Run "node installer/cli.js uninstall" or reinstall Discord.`
  );
}

try {
  app.setAppPath(originalAppPath);
} catch {
  // ignore
}

let origPkg = {};
try {
  origPkg = JSON.parse(fs.readFileSync(path.join(originalAppPath, "package.json"), "utf8"));
  if (origPkg.name) app.setName(origPkg.name);
} catch {
  // ignore
}

const origMain = path.join(originalAppPath, origPkg.main || "index.js");
require.main.filename = origMain;
Module._load(origMain, null, true);
