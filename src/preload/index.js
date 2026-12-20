"use strict";

/**
 * ShardCord Preload Bridge.
 * - Exposes a safe `window.ShardCordNative` API into Discord's renderer world.
 * - Loads ShardCord's redesigned blue CSS, fast plugins, and settings renderer.
 * - Chains to Discord's original preload script.
 */

const fs = require("fs");
const path = require("path");
const { ipcRenderer, contextBridge, webFrame } = require("electron");

const preloadInfo = ipcRenderer.sendSync("shardcord:getPreload") || {};

const nativeApi = {
  version: preloadInfo.version || "2.0.0",
  themesDir: preloadInfo.themesDir || "",
  dataDir: preloadInfo.dataDir || "",
  getState: () => ipcRenderer.invoke("shardcord:getState"),
  getThemes: () => ipcRenderer.invoke("shardcord:getThemes"),
  getDiagnostics: () => ipcRenderer.invoke("shardcord:getDiagnostics"),
  saveState: (settings) => ipcRenderer.invoke("shardcord:saveState", settings),
  resetSettings: () => ipcRenderer.invoke("shardcord:resetSettings"),
  saveTheme: (payload) => ipcRenderer.invoke("shardcord:saveTheme", payload),
  deleteTheme: (fileName) => ipcRenderer.invoke("shardcord:deleteTheme", fileName),
  openThemesFolder: () => ipcRenderer.invoke("shardcord:openThemesFolder"),
  openDataFolder: () => ipcRenderer.invoke("shardcord:openDataFolder"),
  reloadWindow: () => ipcRenderer.invoke("shardcord:reloadWindow"),
  restartDiscord: () => ipcRenderer.invoke("shardcord:restartDiscord"),
  checkUpdates: (customUrl) => ipcRenderer.invoke("shardcord:checkUpdates", customUrl),
  applyUpdate: (payload) => ipcRenderer.invoke("shardcord:applyUpdate", payload),
  installLocalUpdate: () => ipcRenderer.invoke("shardcord:installLocalUpdate"),
  importThemeFile: () => ipcRenderer.invoke("shardcord:importThemeFile"),
  exportBackup: () => ipcRenderer.invoke("shardcord:exportBackup"),
  importBackup: () => ipcRenderer.invoke("shardcord:importBackup"),
  onThemesChanged: (callback) => {
    if (typeof callback !== "function") return;
    ipcRenderer.on("shardcord:themesChanged", (_event, themes) => callback(themes));
  },
  onStateChanged: (callback) => {
    if (typeof callback !== "function") return;
    ipcRenderer.on("shardcord:stateChanged", (_event, settings) => callback(settings));
  },
};

try {
  contextBridge.exposeInMainWorld("ShardCordNative", nativeApi);
} catch {
  window.ShardCordNative = nativeApi;
}

function injectShardCordRenderer() {
  try {
    const cssPath = path.join(__dirname, "renderer", "shardcord.css");
    const pluginsPath = path.join(__dirname, "renderer", "shardcord-plugins.js");
    const jsPath = path.join(__dirname, "renderer", "shardcord.js");
    const uiCss = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
    const pluginsCode = fs.existsSync(pluginsPath) ? fs.readFileSync(pluginsPath, "utf8") : "";
    const jsCode = fs.existsSync(jsPath) ? fs.readFileSync(jsPath, "utf8") : "";

    if (uiCss) {
      webFrame.executeJavaScript(`
        (() => {
          const id = "shardcord-ui-styles";
          let el = document.getElementById(id);
          if (!el) {
            el = document.createElement("style");
            el.id = id;
            (document.head || document.documentElement).appendChild(el);
          }
          el.textContent = ${JSON.stringify(uiCss)};
        })();
      `).catch(() => {});
    }

    if (pluginsCode) {
      webFrame.executeJavaScript(pluginsCode).catch((err) => {
        console.error("[ShardCord] Plugins execution failed:", err);
      });
    }

    if (jsCode) {
      webFrame.executeJavaScript(jsCode).catch((err) => {
        console.error("[ShardCord] Renderer execution failed:", err);
      });
    }
  } catch (err) {
    console.error("[ShardCord] Failed injecting renderer:", err);
  }
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", injectShardCordRenderer, { once: true });
} else {
  injectShardCordRenderer();
}

if (preloadInfo.originalPreload && preloadInfo.originalPreload !== __filename) {
  try {
    require(preloadInfo.originalPreload);
  } catch (err) {
    console.error("[ShardCord] Failed to load original Discord preload:", err);
  }
}
