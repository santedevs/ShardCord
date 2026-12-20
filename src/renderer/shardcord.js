(() => {
  "use strict";

  if (window.__SHARDCORD_LOADED__) return;
  window.__SHARDCORD_LOADED__ = true;

  const VERSION = "2.0.0";
  const STORAGE_KEY_SETTINGS = "shardcord_settings_v2";
  const STORAGE_KEY_CUSTOM_THEMES = "shardcord_custom_themes_v2";

  function buildFullThemeCss({
    name,
    author = "ShardCord",
    version = "2.0.0",
    description,
    accent,
    accentHover,
    accentDark,
    bgPrimary,
    bgSecondary,
    bgTertiary,
    bgSurface,
    bgFloating,
    bgInput,
    bgHover,
    bgSelected,
    textPrimary,
    textNormal,
    textMuted,
    textLink,
    borderSubtle,
    scrollbarThumb,
    bgImage = "",
    bgOpacity = 0.72,
    bgBlur = 6,
    extraCss = "",
  }) {
    const preview = [bgTertiary, bgSecondary, bgPrimary, accent].join(",");
    const hasBgImg = bgImage && bgImage.trim();
    const bgBlock = hasBgImg
      ? `
body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  background: linear-gradient(rgba(0,0,0,${bgOpacity}), rgba(0,0,0,${bgOpacity})), url("${bgImage.replace(/"/g, '\\"')}") center/cover no-repeat;
  filter: blur(${Number(bgBlur) || 0}px);
  transform: scale(1.04);
  pointer-events: none;
}`
      : "";

    return `/**
 * @name ${name}
 * @author ${author}
 * @version ${version}
 * @description ${description}
 * @accent ${accent}
 * @preview ${preview}
 */

:root,
.theme-dark,
.theme-darker,
.theme-midnight,
.theme-ash,
.visual-refresh {
  --shardcord-accent: ${accent};
  --shardcord-accent-hover: ${accentHover || accent};
  --brand-360: ${accentHover || accent};
  --brand-400: ${accentHover || accent};
  --brand-500: ${accent};
  --brand-560: ${accentDark || accent};
  --brand-600: ${accentDark || accent};
  --brand-experiment: ${accent};
  --control-brand-foreground: ${accent};

  --background-primary: ${bgPrimary};
  --background-secondary: ${bgSecondary};
  --background-secondary-alt: ${bgTertiary};
  --background-tertiary: ${bgTertiary};
  --background-accent: ${bgSurface || bgSecondary};
  --background-floating: ${bgFloating || bgSecondary};
  --background-modifier-hover: ${bgHover || "rgba(75,131,216,0.08)"};
  --background-modifier-active: ${bgSelected || "rgba(75,131,216,0.16)"};
  --background-modifier-selected: ${bgSelected || "rgba(75,131,216,0.16)"};
  --background-modifier-accent: ${borderSubtle || "rgba(255,255,255,0.07)"};
  --channeltextarea-background: ${bgInput || bgSurface || bgSecondary};
  --input-background: ${bgInput || bgSurface || bgSecondary};
  --modal-background: ${bgPrimary};
  --modal-footer-background: ${bgSecondary};
  --home-background: ${bgPrimary};
  --chat-background-default: ${bgPrimary};
  --__header-bar-background: ${bgPrimary};
  --custom-channel-members-bg: ${bgSecondary};

  --bg-base-primary: ${bgPrimary};
  --bg-base-secondary: ${bgSecondary};
  --bg-base-tertiary: ${bgTertiary};
  --bg-surface-raised: ${bgSurface || bgSecondary};
  --bg-surface-overlay: ${bgFloating || bgSecondary};
  --bg-overlay-app-frame: ${bgTertiary};
  --bg-overlay-chat: ${bgPrimary};
  --bg-overlay-floating: ${bgFloating || bgSecondary};
  --background-base-low: ${bgPrimary};
  --background-base-lower: ${bgSecondary};
  --background-base-lowest: ${bgTertiary};
  --background-surface-high: ${bgSurface || bgSecondary};
  --background-surface-higher: ${bgFloating || bgSecondary};
  --background-surface-highest: ${bgInput || bgSecondary};

  --border-subtle: ${borderSubtle || "rgba(255,255,255,0.07)"};
  --scrollbar-auto-thumb: ${scrollbarThumb || "#2c3444"};
  --scrollbar-auto-track: transparent;

  --header-primary: ${textPrimary || textNormal};
  --text-strong: ${textPrimary || textNormal};
  --text-normal: ${textNormal};
  --text-default: ${textNormal};
  --text-muted: ${textMuted || "#8d98ab"};
  --text-link: ${textLink || accent};
  --channels-default: ${textMuted || "#8d98ab"};
  --interactive-normal: ${textNormal};
  --interactive-hover: ${textPrimary || textNormal};
  --interactive-active: ${textPrimary || textNormal};
}

body, #app-mount, [class*="appMount_"], [class*="bg_"] {
  background-color: ${bgTertiary} !important;
  color: ${textNormal};
}
[class*="bar_"][class*="systemBar_"], [class*="titleBar_"], nav[class*="guilds_"], [class*="guilds_"] [class*="scroller_"] {
  background-color: ${bgTertiary} !important;
}
[class*="sidebar_"], [class*="sidebarList_"], [class*="privateChannels_"], [class*="panels_"], [class*="membersWrap_"], [class*="members_"] {
  background-color: ${bgSecondary} !important;
}
[class*="chat_"], [class*="chatContent_"], [class*="messagesWrapper_"], [class*="scrollerContent_"], [class*="container_"][class*="themed_"], section[class*="title_"], [class*="tabBody_"], [class*="peopleColumn_"] {
  background-color: ${bgPrimary} !important;
}
[class*="channelTextArea_"], [class*="scrollableContainer_"][class*="themedBackground_"] {
  background-color: ${bgInput || bgSurface || bgSecondary} !important;
}
[class*="standardSidebarView_"] [class*="sidebarRegion_"], [class*="standardSidebarView_"] [class*="sidebarRegionScroller_"] {
  background-color: ${bgSecondary} !important;
}
[class*="standardSidebarView_"] [class*="contentRegion_"], [class*="standardSidebarView_"] [class*="contentRegionScroller_"] {
  background-color: ${bgPrimary} !important;
}
[class*="lookFilled_"][class*="colorBrand_"] {
  background-color: ${accent} !important;
  color: #f4f7fb !important;
}
a[href], [class*="anchor_"] {
  color: ${textLink || accent};
}
::-webkit-scrollbar-thumb {
  background-color: ${scrollbarThumb || "#2c3444"} !important;
}
${bgBlock}
${extraCss ? "\n" + extraCss : ""}
`;
  }

  const FALLBACK_BUILTIN_THEMES = [
    {
      id: "builtin:shard-blue",
      fileName: "shard-blue.theme.css",
      name: "Shard Blue",
      author: "ShardCord",
      version: "2.0.0",
      description: "ShardCord's default theme — calm deep slate surfaces with muted sapphire blue accents.",
      accent: "#4b83d8",
      preview: ["#0f1217", "#141820", "#191e27", "#4b83d8"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Shard Blue",
        description: "ShardCord's default theme — calm deep slate surfaces with muted sapphire blue accents.",
        accent: "#4b83d8",
        accentHover: "#5e94e4",
        accentDark: "#3a6bb8",
        bgPrimary: "#181d26",
        bgSecondary: "#13171f",
        bgTertiary: "#0e1117",
        bgSurface: "#1f2531",
        bgFloating: "#151a23",
        bgInput: "#1d232e",
        textPrimary: "#eef2f8",
        textNormal: "#d5dce8",
        textMuted: "#8d98ab",
        textLink: "#6ca0ed",
        scrollbarThumb: "#2c3444",
      }),
    },
    {
      id: "builtin:midnight-slate",
      fileName: "midnight-slate.theme.css",
      name: "Midnight Slate",
      author: "ShardCord",
      version: "2.0.0",
      description: "Low-contrast blue-charcoal surfaces tuned for long night sessions.",
      accent: "#5a8fd6",
      preview: ["#0a0d12", "#10141b", "#141923", "#5a8fd6"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Midnight Slate",
        description: "Low-contrast blue-charcoal surfaces tuned for long night sessions.",
        accent: "#5a8fd6",
        bgPrimary: "#141923",
        bgSecondary: "#10141b",
        bgTertiary: "#0a0d12",
        bgSurface: "#1a202c",
        bgFloating: "#12161f",
        bgInput: "#191f2b",
        textPrimary: "#eaf0f7",
        textNormal: "#cdd6e3",
        textMuted: "#8390a3",
        textLink: "#75a8ea",
        scrollbarThumb: "#273040",
      }),
    },
    {
      id: "builtin:amoled-void",
      fileName: "amoled-void.theme.css",
      name: "AMOLED Blue",
      author: "ShardCord",
      version: "2.0.0",
      description: "Pure-black OLED backgrounds with understated steel-blue controls.",
      accent: "#4e7ac7",
      preview: ["#000000", "#05070a", "#0a0d12", "#4e7ac7"],
      builtin: true,
      css: buildFullThemeCss({
        name: "AMOLED Blue",
        description: "Pure-black OLED backgrounds with understated steel-blue controls.",
        accent: "#4e7ac7",
        bgPrimary: "#000000",
        bgSecondary: "#040609",
        bgTertiary: "#000000",
        bgSurface: "#0f131a",
        bgFloating: "#090c11",
        bgInput: "#11151d",
        textPrimary: "#f0f4fa",
        textNormal: "#d5dce8",
        textMuted: "#828ea1",
        textLink: "#73a1ea",
        scrollbarThumb: "#1f2530",
      }),
    },
    {
      id: "builtin:nordic-frost",
      fileName: "nordic-frost.theme.css",
      name: "Nordic Frost",
      author: "ShardCord",
      version: "2.0.0",
      description: "Clean Arctic blue-grey palette inspired by Nord.",
      accent: "#6ea4bf",
      preview: ["#1e222a", "#272c36", "#2e3440", "#6ea4bf"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Nordic Frost",
        description: "Clean Arctic blue-grey palette inspired by Nord.",
        accent: "#6ea4bf",
        bgPrimary: "#2e3440",
        bgSecondary: "#272c36",
        bgTertiary: "#1e222a",
        bgSurface: "#3b4252",
        bgFloating: "#252a33",
        bgInput: "#383f4d",
        textPrimary: "#f2f5f9",
        textNormal: "#e5e9f0",
        textMuted: "#9aa5b8",
        textLink: "#88c0d0",
        scrollbarThumb: "#4c566a",
      }),
    },
    {
      id: "builtin:steel-harbor",
      fileName: "steel-harbor.theme.css",
      name: "Steel Harbor",
      author: "ShardCord",
      version: "2.0.0",
      description: "Neutral cool grey surfaces with subtle denim-blue selection states.",
      accent: "#5b7fb0",
      preview: ["#14161a", "#191c22", "#1f232b", "#5b7fb0"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Steel Harbor",
        description: "Neutral cool grey surfaces with subtle denim-blue selection states.",
        accent: "#5b7fb0",
        bgPrimary: "#1f232b",
        bgSecondary: "#191c22",
        bgTertiary: "#14161a",
        bgSurface: "#262b35",
        bgFloating: "#1a1e25",
        bgInput: "#252a33",
        textPrimary: "#edf1f6",
        textNormal: "#d2d9e3",
        textMuted: "#8d96a5",
        textLink: "#7aa2d4",
        scrollbarThumb: "#333a47",
      }),
    },
    {
      id: "builtin:ice-obsidian",
      fileName: "ice-obsidian.theme.css",
      name: "Ice Obsidian",
      author: "ShardCord",
      version: "2.0.0",
      description: "Matte graphite surfaces with crisp glacial blue links and borders.",
      accent: "#6b9ed4",
      preview: ["#101318", "#151920", "#1b2029", "#6b9ed4"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Ice Obsidian",
        description: "Matte graphite surfaces with crisp glacial blue links and borders.",
        accent: "#6b9ed4",
        bgPrimary: "#1b2029",
        bgSecondary: "#151920",
        bgTertiary: "#101318",
        bgSurface: "#222934",
        bgFloating: "#161b23",
        bgInput: "#202631",
        textPrimary: "#eef3f8",
        textNormal: "#d3dce7",
        textMuted: "#8a96a8",
        textLink: "#82b1e3",
        scrollbarThumb: "#2e3746",
      }),
    },
  ];

  const state = {
    version: VERSION,
    themesDir: "",
    dataDir: "",
    themes: [],
    diagnostics: null,
    updateStatus: null,
    checkingUpdates: false,
    applyingUpdate: false,
    updateInstalled: false,
    settings: {
      enabledThemes: ["builtin:shard-blue"],
      quickCssEnabled: true,
      quickCss: "",
      autoCheckUpdates: true,
      quickDrawerShortcut: true,
      updateUrl: "",
      lastUpdateCheck: null,
    },
    activePage: "themes",
    activeSubtab: "themes",
    search: "",
    filter: "all",
    builder: {
      name: "My Custom Theme",
      author: "You",
      description: "Created with ShardCord Visual Builder",
      accent: "#4b83d8",
      bgPrimary: "#181d26",
      bgSecondary: "#13171f",
      bgTertiary: "#0e1117",
      textNormal: "#d5dce8",
      textLink: "#6ca0ed",
      bgImage: "",
      bgOpacity: 0.72,
      bgBlur: 6,
      extraCss: "",
    },
    livePreviewActive: false,
  };

  const native = window.ShardCordNative || null;

  function parseMeta(css, fallbackName) {
    const meta = {
      name: fallbackName || "Untitled Theme",
      author: "Custom",
      version: "1.0.0",
      description: "",
      accent: "#4b83d8",
      preview: [],
    };
    const match = String(css || "").match(/^\s*\/\*[\s\S]*?\*\//);
    if (!match) return meta;
    const re = /@([a-zA-Z]+)\s+([^\r\n*]+)/g;
    let m;
    while ((m = re.exec(match[0])) !== null) {
      const k = m[1].toLowerCase().trim();
      const v = m[2].trim();
      if (!v) continue;
      if (k === "name") meta.name = v;
      else if (k === "author") meta.author = v;
      else if (k === "version") meta.version = v;
      else if (k === "description") meta.description = v;
      else if (k === "accent") meta.accent = v;
      else if (k === "preview") meta.preview = v.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return meta;
  }

  function sanitizeFileName(name) {
    return (
      String(name || "custom-theme")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "custom-theme"
    );
  }

  function showToast(msg) {
    document.querySelectorAll(".shardcord-toast").forEach((el) => el.remove());
    const toast = document.createElement("div");
    toast.className = "shardcord-toast";
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTimestamp(iso) {
    if (!iso) return "Never";
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return String(iso);
    }
  }

  async function loadInitialState() {
    if (native) {
      const res = await native.getState();
      state.version = res.version || VERSION;
      state.themesDir = res.themesDir || "";
      state.dataDir = res.dataDir || "";
      state.themes = Array.isArray(res.themes) ? res.themes : [];
      state.settings = Object.assign(state.settings, res.settings || {});
      state.diagnostics = res.diagnostics || null;

      native.onThemesChanged((themes) => {
        state.themes = themes;
        applyStyles();
        rerenderAllPanels();
      });
      native.onStateChanged((settings) => {
        state.settings = Object.assign(state.settings, settings || {});
        applyStyles();
        rerenderAllPanels();
      });
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_SETTINGS) || "null");
        if (saved) state.settings = Object.assign(state.settings, saved);
      } catch { /* ignore */ }
      let customThemes = [];
      try {
        customThemes = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_THEMES) || "[]");
      } catch { /* ignore */ }
      state.themes = [...FALLBACK_BUILTIN_THEMES, ...customThemes];
      state.themesDir = "%APPDATA%\\ShardCord\\themes (Preview Mode)";
      state.dataDir = "%APPDATA%\\ShardCord (Preview Mode)";
      state.diagnostics = {
        version: VERSION,
        discordVersion: "Preview Browser",
        electronVersion: "—",
        chromeVersion: navigator.userAgent.match(/Chrome\/([\d.]+)/)?.[1] || "Browser",
        platform: navigator.platform || "Web",
        backupIntact: true,
      };
    }
    applyStyles();

    if (state.settings.autoCheckUpdates && state.settings.updateUrl) {
      setTimeout(() => runUpdateCheck(true), 2500);
    }
  }

  async function persistSettings() {
    if (native) {
      await native.saveState(state.settings);
    } else {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(state.settings));
    }
  }

  async function persistCustomTheme({ name, fileName, css }) {
    const safeName = fileName || `${sanitizeFileName(name)}.theme.css`;
    if (native) {
      const res = await native.saveTheme({ fileName: safeName, name, css });
      if (res && res.themes) state.themes = res.themes;
      return res.id || `custom:${safeName}`;
    }
    const meta = parseMeta(css, name || safeName);
    const id = `custom:${safeName}`;
    const entry = {
      id,
      fileName: safeName,
      name: meta.name,
      author: meta.author,
      version: meta.version,
      description: meta.description,
      accent: meta.accent || "#4b83d8",
      preview: meta.preview.length ? meta.preview : ["#13171f", "#181d26", meta.accent || "#4b83d8"],
      builtin: false,
      css,
    };
    const customList = state.themes.filter((t) => !t.builtin && t.id !== id);
    customList.push(entry);
    localStorage.setItem(STORAGE_KEY_CUSTOM_THEMES, JSON.stringify(customList));
    state.themes = [...FALLBACK_BUILTIN_THEMES, ...customList];
    return id;
  }

  async function removeCustomTheme(fileName) {
    if (native) {
      const res = await native.deleteTheme(fileName);
      if (res && res.themes) state.themes = res.themes;
      if (res && res.settings) state.settings = res.settings;
    } else {
      const id = `custom:${fileName}`;
      const customList = state.themes.filter((t) => !t.builtin && t.id !== id);
      localStorage.setItem(STORAGE_KEY_CUSTOM_THEMES, JSON.stringify(customList));
      state.themes = [...FALLBACK_BUILTIN_THEMES, ...customList];
      state.settings.enabledThemes = (state.settings.enabledThemes || []).filter((x) => x !== id);
      await persistSettings();
    }
    applyStyles();
  }

  function generateBuilderCss(b) {
    return buildFullThemeCss({
      name: b.name || "My Custom Theme",
      author: b.author || "You",
      version: "1.0.0",
      description: b.description || "Created with ShardCord Visual Builder",
      accent: b.accent,
      bgPrimary: b.bgPrimary,
      bgSecondary: b.bgSecondary,
      bgTertiary: b.bgTertiary,
      textNormal: b.textNormal,
      textLink: b.textLink,
      bgImage: b.bgImage,
      bgOpacity: b.bgOpacity,
      bgBlur: b.bgBlur,
      extraCss: b.extraCss,
    });
  }

  function applyStyles() {
    const head = document.head || document.documentElement;
    const enabledSet = new Set(state.settings.enabledThemes || []);

    head.querySelectorAll("style[data-shardcord-theme]").forEach((el) => {
      if (!enabledSet.has(el.getAttribute("data-shardcord-theme"))) el.remove();
    });

    for (const theme of state.themes) {
      if (!enabledSet.has(theme.id)) continue;
      let styleEl = head.querySelector(`style[data-shardcord-theme="${CSS.escape(theme.id)}"]`);
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.setAttribute("data-shardcord-theme", theme.id);
        head.appendChild(styleEl);
      }
      if (styleEl.textContent !== theme.css) styleEl.textContent = theme.css;
    }

    let quickEl = document.getElementById("shardcord-custom-css");
    if (state.settings.quickCssEnabled && state.settings.quickCss) {
      if (!quickEl) {
        quickEl = document.createElement("style");
        quickEl.id = "shardcord-custom-css";
        head.appendChild(quickEl);
      }
      quickEl.textContent = state.settings.quickCss;
    } else if (quickEl) {
      quickEl.remove();
    }

    let previewEl = document.getElementById("shardcord-builder-preview");
    if (state.livePreviewActive) {
      if (!previewEl) {
        previewEl = document.createElement("style");
        previewEl.id = "shardcord-builder-preview";
        head.appendChild(previewEl);
      }
      previewEl.textContent = generateBuilderCss(state.builder);
    } else if (previewEl) {
      previewEl.remove();
    }
  }

  async function toggleTheme(id) {
    const set = new Set(state.settings.enabledThemes || []);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    state.settings.enabledThemes = Array.from(set);
    applyStyles();
    await persistSettings();
    rerenderAllPanels();
  }

  async function runUpdateCheck(silent = false) {
    state.checkingUpdates = true;
    if (!silent) rerenderAllPanels();
    try {
      if (native) {
        state.updateStatus = await native.checkUpdates(state.settings.updateUrl);
      } else {
        const now = new Date().toISOString();
        state.updateStatus = {
          ok: true,
          source: "local",
          checkedAt: now,
          currentVersion: state.version,
          latestVersion: state.version,
          updateAvailable: false,
          message: `Running ShardCord v${state.version} (preview mode).`,
        };
      }
      if (state.updateStatus?.checkedAt) state.settings.lastUpdateCheck = state.updateStatus.checkedAt;
      if (state.updateStatus?.updateAvailable) {
        showToast(`ShardCord update available: v${state.updateStatus.latestVersion}`);
      } else if (!silent) {
        showToast(state.updateStatus?.message || "Update check complete");
      }
    } finally {
      state.checkingUpdates = false;
      rerenderAllPanels();
    }
  }

  async function applyRemoteUpdate() {
    if (!native || !state.updateStatus?.asarUrl) return;
    state.applyingUpdate = true;
    rerenderAllPanels();
    try {
      const res = await native.applyUpdate({
        asarUrl: state.updateStatus.asarUrl,
        sha256: state.updateStatus.sha256 || "",
      });
      if (res && res.ok) {
        state.updateInstalled = true;
        showToast("Update installed! Restart Discord to apply.");
      } else {
        showToast(`Update failed: ${(res && res.error) || "Unknown error"}`);
      }
    } finally {
      state.applyingUpdate = false;
      rerenderAllPanels();
    }
  }

  function openThemeModal({ title, name, author, description, accent, fileName, css, isNew }) {
    const backdrop = document.createElement("div");
    backdrop.className = "shardcord-modal-backdrop";

    const initialCss =
      css ||
      buildFullThemeCss({
        name: name || "My Custom Theme",
        author: author || "You",
        version: "1.0.0",
        description: description || "Custom Discord theme powered by ShardCord",
        accent: accent || "#4b83d8",
        bgPrimary: "#181d26",
        bgSecondary: "#13171f",
        bgTertiary: "#0e1117",
        textNormal: "#d5dce8",
        textLink: accent || "#6ca0ed",
      });

    backdrop.innerHTML = `
      <div class="shardcord-modal" role="dialog" aria-modal="true">
        <div class="shardcord-modal-header">
          <h3>${esc(title || (isNew ? "Create Custom Theme" : "Edit Theme"))}</h3>
          <button class="shardcord-btn shardcord-btn-sm" data-close>✕</button>
        </div>
        <div class="shardcord-modal-body">
          <div class="shardcord-field">
            <label>Filename</label>
            <input class="shardcord-input" data-filename value="${esc(fileName || "")}" placeholder="my-theme.theme.css" ${isNew ? "" : "readonly"} />
          </div>
          <div class="shardcord-field">
            <label>Theme CSS</label>
            <textarea class="shardcord-textarea" data-css spellcheck="false">${esc(initialCss)}</textarea>
          </div>
        </div>
        <div class="shardcord-modal-footer">
          <button class="shardcord-btn" data-close>Cancel</button>
          <button class="shardcord-btn shardcord-btn-primary" data-save>Save &amp; Apply</button>
        </div>
      </div>
    `;

    const close = () => backdrop.remove();
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    backdrop.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", close));

    backdrop.querySelector("[data-save]").addEventListener("click", async () => {
      const cssVal = backdrop.querySelector("[data-css]").value;
      const meta = parseMeta(cssVal, "custom-theme");
      let fn = backdrop.querySelector("[data-filename]").value.trim();
      if (!fn) fn = `${sanitizeFileName(meta.name)}.theme.css`;
      if (!fn.toLowerCase().endsWith(".css")) fn += ".theme.css";

      const id = await persistCustomTheme({ name: meta.name, fileName: fn, css: cssVal });
      if (!state.settings.enabledThemes.includes(id)) {
        state.settings.enabledThemes.push(id);
        await persistSettings();
      }
      applyStyles();
      rerenderAllPanels();
      showToast(`Saved "${meta.name}"`);
      close();
    });

    document.body.appendChild(backdrop);
  }

  function renderUpdatesPageHtml() {
    const d = state.diagnostics || {};
    const u = state.updateStatus;
    const statusClass = state.updateInstalled
      ? "ok"
      : !u
      ? ""
      : !u.ok
      ? "error"
      : u.updateAvailable
      ? "warn"
      : "ok";
    const statusTitle = state.updateInstalled
      ? "Update Installed — Restart Required"
      : state.checkingUpdates
      ? "Checking for updates..."
      : state.applyingUpdate
      ? "Downloading & verifying update..."
      : !u
      ? `ShardCord v${esc(state.version)}`
      : u.updateAvailable
      ? `Update available: v${esc(u.latestVersion)}`
      : u.ok
      ? `Up to date (v${esc(state.version)})`
      : "Update check failed";
    const statusDesc = state.updateInstalled
      ? "Restart Discord now to load the new ShardCord version."
      : !u
      ? `Last checked: ${esc(formatTimestamp(state.settings.lastUpdateCheck))}`
      : u.message;

    return `
      <div class="shardcord-status-card ${statusClass}">
        <div>
          <div style="font-size:16px;font-weight:700;color:var(--sc-text-strong);">${statusTitle}</div>
          <div class="shardcord-subtitle" style="margin-top:4px;">${esc(statusDesc)}</div>
          ${u && u.updateAvailable && u.notes ? `<div style="margin-top:8px;font-size:12.5px;color:var(--sc-text);">${esc(u.notes)}</div>` : ""}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${
            state.updateInstalled
              ? `<button class="shardcord-btn shardcord-btn-primary" data-restart-discord>Restart Discord</button>`
              : u && u.updateAvailable && u.asarUrl
              ? `<button class="shardcord-btn shardcord-btn-primary" data-apply-update ${state.applyingUpdate ? "disabled" : ""}>${state.applyingUpdate ? "Installing..." : "Download & Install"}</button>`
              : `<button class="shardcord-btn shardcord-btn-primary" data-check-updates ${state.checkingUpdates ? "disabled" : ""}>${state.checkingUpdates ? "Checking..." : "Check for Updates"}</button>`
          }
          <button class="shardcord-btn" data-install-local-update>Install .asar</button>
        </div>
      </div>

      <div class="shardcord-info-grid">
        <div class="shardcord-info-item">
          <div class="shardcord-info-label">ShardCord</div>
          <div class="shardcord-info-value">v${esc(d.version || state.version)}</div>
        </div>
        <div class="shardcord-info-item">
          <div class="shardcord-info-label">Discord</div>
          <div class="shardcord-info-value">${esc(d.discordVersion || "Unknown")}</div>
        </div>
        <div class="shardcord-info-item">
          <div class="shardcord-info-label">Electron / Chrome</div>
          <div class="shardcord-info-value">${esc(d.electronVersion || "—")} / ${esc(d.chromeVersion || "—")}</div>
        </div>
        <div class="shardcord-info-item">
          <div class="shardcord-info-label">Backup Status</div>
          <div class="shardcord-info-value">${d.backupIntact === false ? "Missing" : "Intact"}</div>
        </div>
      </div>

      <div class="shardcord-box" style="margin-bottom:12px;">
        <strong style="font-size:14px;">Auto-Update Manifest URL</strong>
        <div class="shardcord-setting-desc" style="margin-top:3px;">
          Upload <code>dist/app.asar</code> and <code>dist/update.json</code> (generated with <code>node installer/release.js</code>) to a GitHub Release or static host, then paste the <code>update.json</code> URL here.
        </div>
        <div style="display:flex;gap:6px;margin-top:10px;">
          <input class="shardcord-input" data-update-url value="${esc(state.settings.updateUrl || "")}" placeholder="https://raw.githubusercontent.com/USER/REPO/main/update.json" />
          <button class="shardcord-btn shardcord-btn-primary" data-save-update-url>Save</button>
        </div>
        <div class="shardcord-setting-row" style="margin-top:8px;">
          <div>
            <div class="shardcord-setting-title">Auto-check on startup</div>
            <div class="shardcord-setting-desc">Checks the manifest URL automatically when Discord opens.</div>
          </div>
          <label class="shardcord-toggle">
            <input type="checkbox" data-pref="autoCheckUpdates" ${state.settings.autoCheckUpdates ? "checked" : ""} />
            <span class="shardcord-toggle-slider"></span>
          </label>
        </div>
        <div class="shardcord-setting-row">
          <div>
            <div class="shardcord-setting-title">Quick Drawer shortcut (Ctrl+Shift+T)</div>
            <div class="shardcord-setting-desc">Open ShardCord quickly from anywhere inside Discord.</div>
          </div>
          <label class="shardcord-toggle">
            <input type="checkbox" data-pref="quickDrawerShortcut" ${state.settings.quickDrawerShortcut !== false ? "checked" : ""} />
            <span class="shardcord-toggle-slider"></span>
          </label>
        </div>
      </div>

      <div class="shardcord-box" style="margin-bottom:12px;">
        <strong style="font-size:14px;">Backup &amp; Maintenance</strong>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
          <button class="shardcord-btn" data-action="folder">Themes Folder</button>
          <button class="shardcord-btn" data-action="datadir">Data Folder</button>
          <button class="shardcord-btn" data-action="export-backup">Export Backup</button>
          <button class="shardcord-btn" data-action="import-backup">Import Backup</button>
          <button class="shardcord-btn" data-action="reload-discord">Reload Discord</button>
          <button class="shardcord-btn shardcord-btn-danger" data-action="reset-settings">Reset Settings</button>
        </div>
      </div>

      <div class="shardcord-box">
        <strong style="font-size:14px;">What's New in ShardCord v${esc(VERSION)}</strong>
        <ul class="shardcord-changelog">
          <li>Renamed from SandCord to <strong>ShardCord</strong> with a calm blue, flat, zero-neon redesign.</li>
          <li>Fixed DM Categories &amp; UI lag (state-diff rendering + self-ignoring observer).</li>
          <li>Real auto-updater with <code>dist/update.json</code>, SHA-256 verification, and one-click Download &amp; Install.</li>
        </ul>
      </div>
    `;
  }

  function renderThemesPageHtml() {
    if (state.activeSubtab === "themes") {
      const enabledSet = new Set(state.settings.enabledThemes || []);
      const q = state.search.trim().toLowerCase();
      const filtered = state.themes.filter((t) => {
        if (state.filter === "enabled" && !enabledSet.has(t.id)) return false;
        if (state.filter === "builtin" && !t.builtin) return false;
        if (state.filter === "custom" && t.builtin) return false;
        if (!q) return true;
        return (
          (t.name || "").toLowerCase().includes(q) ||
          (t.author || "").toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q)
        );
      });

      const cardsHtml = filtered.length
        ? `<div class="shardcord-grid">
            ${filtered
              .map((t) => {
                const isOn = enabledSet.has(t.id);
                const swatches = (t.preview && t.preview.length ? t.preview : ["#13171f", "#181d26", t.accent || "#4b83d8"])
                  .slice(0, 4)
                  .map((c) => `<div style="background:${esc(c)}"></div>`)
                  .join("");
                return `
                  <div class="shardcord-card ${isOn ? "enabled" : ""}" data-theme-id="${esc(t.id)}">
                    <div class="shardcord-swatch-bar">${swatches}</div>
                    <div class="shardcord-card-body">
                      <div class="shardcord-card-top">
                        <div>
                          <h4 class="shardcord-card-title">${esc(t.name)}</h4>
                          <div class="shardcord-card-meta">
                            by ${esc(t.author || "Unknown")} · v${esc(t.version || "1.0.0")}
                            <span class="shardcord-tag ${t.builtin ? "" : "shardcord-tag-custom"}">${t.builtin ? "Built-in" : "Custom"}</span>
                          </div>
                        </div>
                        <label class="shardcord-toggle" title="Toggle theme">
                          <input type="checkbox" data-toggle="${esc(t.id)}" ${isOn ? "checked" : ""} />
                          <span class="shardcord-toggle-slider"></span>
                        </label>
                      </div>
                      <p class="shardcord-card-desc">${esc(t.description || "No description provided.")}</p>
                      <div class="shardcord-card-footer">
                        <button class="shardcord-btn shardcord-btn-sm" data-edit="${esc(t.id)}">${t.builtin ? "Duplicate" : "Edit CSS"}</button>
                        ${
                          t.builtin
                            ? ""
                            : `<button class="shardcord-btn shardcord-btn-sm shardcord-btn-danger" data-delete="${esc(t.fileName)}">Delete</button>`
                        }
                      </div>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>`
        : `<div class="shardcord-empty">No themes match your filter.</div>`;

      return `
        <div class="shardcord-toolbar">
          <input class="shardcord-search" data-search placeholder="Search themes..." value="${esc(state.search)}" />
          <div class="shardcord-filter-pills">
            ${["all", "enabled", "builtin", "custom"]
              .map(
                (f) =>
                  `<button class="shardcord-pill ${state.filter === f ? "active" : ""}" data-filter="${f}">${
                    f.charAt(0).toUpperCase() + f.slice(1)
                  }</button>`
              )
              .join("")}
          </div>
        </div>
        ${cardsHtml}
      `;
    }

    if (state.activeSubtab === "builder") {
      const b = state.builder;
      return `
        <div class="shardcord-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
            <div>
              <strong style="font-size:14.5px;">Visual Custom Theme Builder</strong>
              <div class="shardcord-subtitle">Changes apply across the entire Discord app.</div>
            </div>
            <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer;">
              <input type="checkbox" data-live-preview ${state.livePreviewActive ? "checked" : ""} />
              Live Preview
            </label>
          </div>
          <div class="shardcord-builder">
            <div class="shardcord-field"><label>Theme Name</label><input class="shardcord-input" data-b="name" value="${esc(b.name)}" /></div>
            <div class="shardcord-field"><label>Author</label><input class="shardcord-input" data-b="author" value="${esc(b.author)}" /></div>
            <div class="shardcord-field"><label>Accent Color</label><div class="shardcord-color-row"><input type="color" data-b="accent" value="${esc(b.accent)}" /><input class="shardcord-input" data-b="accent" value="${esc(b.accent)}" /></div></div>
            <div class="shardcord-field"><label>Main Background</label><div class="shardcord-color-row"><input type="color" data-b="bgPrimary" value="${esc(b.bgPrimary)}" /><input class="shardcord-input" data-b="bgPrimary" value="${esc(b.bgPrimary)}" /></div></div>
            <div class="shardcord-field"><label>Sidebar / Members</label><div class="shardcord-color-row"><input type="color" data-b="bgSecondary" value="${esc(b.bgSecondary)}" /><input class="shardcord-input" data-b="bgSecondary" value="${esc(b.bgSecondary)}" /></div></div>
            <div class="shardcord-field"><label>Server Rail / Bar</label><div class="shardcord-color-row"><input type="color" data-b="bgTertiary" value="${esc(b.bgTertiary)}" /><input class="shardcord-input" data-b="bgTertiary" value="${esc(b.bgTertiary)}" /></div></div>
            <div class="shardcord-field"><label>Text Color</label><div class="shardcord-color-row"><input type="color" data-b="textNormal" value="${esc(b.textNormal)}" /><input class="shardcord-input" data-b="textNormal" value="${esc(b.textNormal)}" /></div></div>
            <div class="shardcord-field"><label>Link Color</label><div class="shardcord-color-row"><input type="color" data-b="textLink" value="${esc(b.textLink)}" /><input class="shardcord-input" data-b="textLink" value="${esc(b.textLink)}" /></div></div>
          </div>
          <div class="shardcord-builder">
            <div class="shardcord-field" style="grid-column:span 2;"><label>Background Image URL (optional)</label><input class="shardcord-input" data-b="bgImage" value="${esc(b.bgImage)}" placeholder="https://..." /></div>
            <div class="shardcord-field"><label>Image Dim (${Math.round(b.bgOpacity * 100)}%)</label><input type="range" min="0.1" max="0.95" step="0.05" data-b="bgOpacity" value="${b.bgOpacity}" /></div>
            <div class="shardcord-field"><label>Image Blur (${b.bgBlur}px)</label><input type="range" min="0" max="24" step="1" data-b="bgBlur" value="${b.bgBlur}" /></div>
          </div>
          <div style="display:flex;gap:6px;justify-content:flex-end;">
            <button class="shardcord-btn" data-builder-view-css>Preview CSS</button>
            <button class="shardcord-btn shardcord-btn-primary" data-builder-save>Save Custom Theme</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="shardcord-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div>
            <strong style="font-size:14.5px;">Quick CSS</strong>
            <div class="shardcord-subtitle">Live CSS overrides applied on top of active themes.</div>
          </div>
          <label class="shardcord-toggle">
            <input type="checkbox" data-quickcss-toggle ${state.settings.quickCssEnabled ? "checked" : ""} />
            <span class="shardcord-toggle-slider"></span>
          </label>
        </div>
        <textarea class="shardcord-textarea" data-quickcss spellcheck="false" placeholder="/* Custom CSS */">${esc(state.settings.quickCss || "")}</textarea>
        <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:10px;">
          <button class="shardcord-btn" data-quickcss-reset>Clear</button>
          <button class="shardcord-btn shardcord-btn-primary" data-quickcss-save>Save Quick CSS</button>
        </div>
      </div>
    `;
  }

  function renderPanelContent(panel) {
    const enabledSet = new Set(state.settings.enabledThemes || []);
    const activeCount = state.themes.filter((t) => enabledSet.has(t.id)).length;
    const isThemes = state.activePage === "themes";
    const isPlugins = state.activePage === "plugins";
    const pluginsApi = window.ShardCordPlugins || null;

    const headerActions = isThemes
      ? `
        <button class="shardcord-btn" data-action="folder">Folder</button>
        <button class="shardcord-btn" data-action="import">Import</button>
        <button class="shardcord-btn" data-action="reload">Reload</button>
        <button class="shardcord-btn shardcord-btn-primary" data-action="new">+ New Theme</button>
      `
      : isPlugins
      ? `
        <button class="shardcord-btn" data-page="themes">← Themes</button>
        <button class="shardcord-btn shardcord-btn-primary" data-open-emoji-picker>Emoji Picker</button>
      `
      : `
        <button class="shardcord-btn" data-page="themes">← Themes</button>
        <button class="shardcord-btn shardcord-btn-primary" data-check-updates ${state.checkingUpdates ? "disabled" : ""}>Check Updates</button>
      `;

    const subtabs = isThemes
      ? `
        <div class="shardcord-subtabs">
          <button class="shardcord-subtab ${state.activeSubtab === "themes" ? "active" : ""}" data-subtab="themes">Themes (${state.themes.length})</button>
          <button class="shardcord-subtab ${state.activeSubtab === "builder" ? "active" : ""}" data-subtab="builder">Custom Builder</button>
          <button class="shardcord-subtab ${state.activeSubtab === "quickcss" ? "active" : ""}" data-subtab="quickcss">Quick CSS</button>
          <button class="shardcord-subtab" data-page="plugins">Plugins</button>
          <button class="shardcord-subtab" data-page="updates" style="margin-left:auto;">Updates</button>
        </div>
      `
      : "";

    panel.innerHTML = `
      <div class="shardcord-header">
        <div class="shardcord-brand">
          <div class="shardcord-logo">S</div>
          <div>
            <h2 class="shardcord-title">
              ${isThemes ? "ShardCord Themes" : isPlugins ? "ShardCord Plugins" : "ShardCord Updates"}
              <span class="shardcord-version-pill">v${esc(state.version)}</span>
            </h2>
            <p class="shardcord-subtitle">${
              isThemes
                ? `${state.themes.length} themes · ${activeCount} active`
                : isPlugins
                ? `${pluginsApi ? pluginsApi.PLUGIN_DEFS.length : 0} plugins · ${pluginsApi ? pluginsApi.getEnabledCount() : 0} active`
                : "Auto-updates, backups & diagnostics"
            }</p>
          </div>
        </div>
        <div class="shardcord-header-actions">${headerActions}</div>
      </div>
      ${subtabs}
      ${isThemes ? renderThemesPageHtml() : isPlugins ? (pluginsApi ? pluginsApi.renderPluginsPageHtml() : "") : renderUpdatesPageHtml()}
    `;

    wirePanelEvents(panel);
    if (isPlugins && pluginsApi) pluginsApi.wirePluginsPageEvents(panel);
  }

  function wirePanelEvents(panel) {
    panel.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activePage = btn.getAttribute("data-page");
        syncSidebarActiveState();
        renderPanelContent(panel);
      });
    });

    panel.querySelectorAll("[data-check-updates]").forEach((btn) => {
      btn.addEventListener("click", () => runUpdateCheck(false));
    });
    panel.querySelector("[data-apply-update]")?.addEventListener("click", () => applyRemoteUpdate());
    panel.querySelector("[data-restart-discord]")?.addEventListener("click", () => {
      if (native) native.restartDiscord();
      else location.reload();
    });
    panel.querySelector("[data-install-local-update]")?.addEventListener("click", async () => {
      if (!native) return showToast("Local .asar updates work inside Discord desktop.");
      const res = await native.installLocalUpdate();
      if (res && res.ok) {
        state.updateInstalled = true;
        rerenderAllPanels();
        showToast("Local update installed! Restart Discord.");
      } else if (res && res.error) {
        showToast(`Failed: ${res.error}`);
      }
    });

    panel.querySelector('[data-action="new"]')?.addEventListener("click", () => openThemeModal({ isNew: true }));
    panel.querySelector('[data-action="folder"]')?.addEventListener("click", () => {
      if (native) native.openThemesFolder();
      else showToast(state.themesDir);
    });
    panel.querySelector('[data-action="datadir"]')?.addEventListener("click", () => {
      if (native) native.openDataFolder();
      else showToast(state.dataDir);
    });
    panel.querySelector('[data-action="reload-discord"]')?.addEventListener("click", () => {
      if (native) native.reloadWindow();
      else location.reload();
    });
    panel.querySelector('[data-action="export-backup"]')?.addEventListener("click", async () => {
      if (native) {
        const res = await native.exportBackup();
        if (res && res.ok) showToast("Backup exported!");
      } else showToast("Backup export works inside Discord desktop.");
    });
    panel.querySelector('[data-action="import-backup"]')?.addEventListener("click", async () => {
      if (native) {
        const res = await native.importBackup();
        if (res && res.ok) {
          state.themes = res.themes;
          state.settings = res.settings;
          applyStyles();
          rerenderAllPanels();
          showToast("Backup restored!");
        }
      } else showToast("Backup import works inside Discord desktop.");
    });
    panel.querySelector('[data-action="reset-settings"]')?.addEventListener("click", async () => {
      if (!confirm("Reset all ShardCord settings to defaults?")) return;
      if (native) state.settings = await native.resetSettings();
      else {
        state.settings = {
          enabledThemes: ["builtin:shard-blue"],
          quickCssEnabled: true,
          quickCss: "",
          autoCheckUpdates: true,
          quickDrawerShortcut: true,
          updateUrl: "",
          lastUpdateCheck: null,
        };
        await persistSettings();
      }
      applyStyles();
      rerenderAllPanels();
      showToast("Settings reset");
    });

    panel.querySelectorAll("[data-pref]").forEach((input) => {
      input.addEventListener("change", async () => {
        state.settings[input.getAttribute("data-pref")] = input.checked;
        await persistSettings();
        showToast("Saved");
      });
    });

    panel.querySelector("[data-save-update-url]")?.addEventListener("click", async () => {
      state.settings.updateUrl = (panel.querySelector("[data-update-url]")?.value || "").trim();
      await persistSettings();
      showToast("Update manifest URL saved");
    });

    panel.querySelector('[data-action="import"]')?.addEventListener("click", async () => {
      if (native) {
        const res = await native.importThemeFile();
        if (res && res.ok) {
          state.themes = res.themes;
          for (const id of res.importedIds || []) {
            if (!state.settings.enabledThemes.includes(id)) state.settings.enabledThemes.push(id);
          }
          await persistSettings();
          applyStyles();
          rerenderAllPanels();
          showToast(`Imported ${res.importedIds.length} theme(s)`);
        }
      } else showToast("Import works inside Discord desktop.");
    });

    panel.querySelector('[data-action="reload"]')?.addEventListener("click", async () => {
      if (native) state.themes = await native.getThemes();
      applyStyles();
      rerenderAllPanels();
      showToast("Themes reloaded");
    });

    panel.querySelectorAll("[data-subtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeSubtab = btn.getAttribute("data-subtab");
        if (state.activeSubtab !== "builder" && state.livePreviewActive) {
          state.livePreviewActive = false;
          applyStyles();
        }
        renderPanelContent(panel);
      });
    });

    const searchInput = panel.querySelector("[data-search]");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value;
        const pos = e.target.selectionStart;
        renderPanelContent(panel);
        const next = panel.querySelector("[data-search]");
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      });
    }

    panel.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.getAttribute("data-filter");
        renderPanelContent(panel);
      });
    });

    panel.querySelectorAll("[data-toggle]").forEach((input) => {
      input.addEventListener("change", () => toggleTheme(input.getAttribute("data-toggle")));
    });

    panel.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const theme = state.themes.find((t) => t.id === btn.getAttribute("data-edit"));
        if (!theme) return;
        openThemeModal({
          title: theme.builtin ? `Duplicate "${theme.name}"` : `Edit "${theme.name}"`,
          fileName: theme.builtin ? `${sanitizeFileName(theme.name)}-custom.theme.css` : theme.fileName,
          css: theme.css,
          isNew: theme.builtin,
        });
      });
    });

    panel.querySelectorAll("[data-delete]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const fn = btn.getAttribute("data-delete");
        if (!confirm(`Delete custom theme "${fn}"?`)) return;
        await removeCustomTheme(fn);
        rerenderAllPanels();
        showToast(`Deleted ${fn}`);
      });
    });

    panel.querySelector("[data-live-preview]")?.addEventListener("change", (e) => {
      state.livePreviewActive = e.target.checked;
      applyStyles();
    });

    panel.querySelectorAll("[data-b]").forEach((el) => {
      el.addEventListener("input", () => {
        const key = el.getAttribute("data-b");
        const val = key === "bgOpacity" || key === "bgBlur" ? Number(el.value) : el.value;
        state.builder[key] = val;
        panel.querySelectorAll(`[data-b="${key}"]`).forEach((peer) => {
          if (peer !== el && peer.value !== String(val)) peer.value = String(val);
        });
        if (state.livePreviewActive) applyStyles();
      });
    });

    panel.querySelector("[data-builder-view-css]")?.addEventListener("click", () => {
      openThemeModal({
        title: "Generated Theme CSS",
        fileName: `${sanitizeFileName(state.builder.name)}.theme.css`,
        css: generateBuilderCss(state.builder),
        isNew: true,
      });
    });

    panel.querySelector("[data-builder-save]")?.addEventListener("click", async () => {
      const css = generateBuilderCss(state.builder);
      const fn = `${sanitizeFileName(state.builder.name)}.theme.css`;
      const id = await persistCustomTheme({ name: state.builder.name, fileName: fn, css });
      state.livePreviewActive = false;
      if (!state.settings.enabledThemes.includes(id)) state.settings.enabledThemes.push(id);
      await persistSettings();
      state.activeSubtab = "themes";
      applyStyles();
      rerenderAllPanels();
      showToast(`Saved "${state.builder.name}"`);
    });

    panel.querySelector("[data-quickcss-toggle]")?.addEventListener("change", async (e) => {
      state.settings.quickCssEnabled = e.target.checked;
      applyStyles();
      await persistSettings();
    });

    const quickTextarea = panel.querySelector("[data-quickcss]");
    if (quickTextarea) {
      quickTextarea.addEventListener("input", () => {
        state.settings.quickCss = quickTextarea.value;
        applyStyles();
      });
    }
    panel.querySelector("[data-quickcss-save]")?.addEventListener("click", async () => {
      if (quickTextarea) state.settings.quickCss = quickTextarea.value;
      applyStyles();
      await persistSettings();
      showToast("Quick CSS saved");
    });
    panel.querySelector("[data-quickcss-reset]")?.addEventListener("click", async () => {
      state.settings.quickCss = "";
      if (quickTextarea) quickTextarea.value = "";
      applyStyles();
      await persistSettings();
      showToast("Quick CSS cleared");
    });
  }

  function rerenderAllPanels() {
    document.querySelectorAll(".shardcord-panel").forEach((p) => renderPanelContent(p));
    const enabledSet = new Set(state.settings.enabledThemes || []);
    const themeCount = String(state.themes.filter((t) => enabledSet.has(t.id)).length);
    document.querySelectorAll('[data-shardcord-tab="themes"] .shardcord-tab-badge').forEach((b) => {
      b.textContent = themeCount;
    });
    if (window.ShardCordPlugins) {
      const pCount = String(window.ShardCordPlugins.getEnabledCount());
      document.querySelectorAll('[data-shardcord-tab="plugins"] .shardcord-tab-badge').forEach((b) => {
        b.textContent = pCount;
      });
    }
    document.querySelectorAll('[data-shardcord-tab="updates"] .shardcord-tab-badge').forEach((b) => {
      const hasUpdate = !!(state.updateStatus && state.updateStatus.updateAvailable);
      b.style.display = hasUpdate ? "inline-block" : "none";
      b.className = `shardcord-tab-badge ${hasUpdate ? "update-dot" : ""}`;
      b.textContent = hasUpdate ? "1" : "";
    });
  }

  function syncSidebarActiveState() {
    document.querySelectorAll("[data-shardcord-tab]").forEach((el) => {
      const active = el.getAttribute("data-shardcord-tab") === state.activePage;
      el.classList.toggle("shardcord-tab-active", active);
      el.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function toggleQuickDrawer() {
    const existing = document.getElementById("shardcord-drawer-overlay");
    if (existing) {
      existing.remove();
      return;
    }
    const overlay = document.createElement("div");
    overlay.id = "shardcord-drawer-overlay";
    overlay.className = "shardcord-drawer-overlay";
    const drawer = document.createElement("div");
    drawer.className = "shardcord-drawer";
    const closeRow = document.createElement("div");
    closeRow.style.cssText = "display:flex;justify-content:flex-end;margin-bottom:8px;";
    closeRow.innerHTML = `<button class="shardcord-btn shardcord-btn-sm" data-close-drawer>Close (Esc)</button>`;
    const panel = document.createElement("div");
    panel.className = "shardcord-panel";
    drawer.appendChild(closeRow);
    drawer.appendChild(panel);
    overlay.appendChild(drawer);
    renderPanelContent(panel);

    const close = () => {
      if (state.livePreviewActive) {
        state.livePreviewActive = false;
        applyStyles();
      }
      overlay.remove();
    };
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    closeRow.querySelector("[data-close-drawer]").addEventListener("click", close);
    document.body.appendChild(overlay);
  }

  const KNOWN_SETTINGS_LABELS = new Set([
    "my account",
    "profiles",
    "appearance",
    "accessibility",
    "voice & video",
    "chat",
    "keybinds",
    "notifications",
    "developer",
    "log out",
    "plugins",
    "store",
    "about",
  ]);

  function findSettingsSidebarAndAnchor() {
    const candidates = document.querySelectorAll('nav, [role="tablist"], [class*="sidebar_"], [class*="side_"]');
    let best = null;
    let bestScore = 0;

    for (const container of candidates) {
      if (container.closest('[class*="guilds_"]')) continue;
      if (container.hasAttribute("data-shardcord-injected")) continue;

      const items = container.querySelectorAll('[role="tab"], [role="button"], button, a, div');
      let hits = 0;
      let anchorEl = null;

      for (const el of items) {
        if (el.children.length > 4) continue;
        const text = (el.textContent || "").trim().toLowerCase();
        if (!text || text.length > 24) continue;
        if (KNOWN_SETTINGS_LABELS.has(text)) {
          hits++;
          if (text === "log out" || text === "developer") {
            let cur = el;
            while (cur && cur.parentElement && cur.parentElement !== container) cur = cur.parentElement;
            if (cur && cur.parentElement === container) anchorEl = cur;
          }
        }
      }

      if (hits >= 3 && hits > bestScore) {
        bestScore = hits;
        best = { sidebar: container, anchor: anchorEl };
      }
    }
    return best;
  }

  function findSettingsContentContainer(sidebar) {
    let node = sidebar;
    for (let i = 0; i < 8 && node && node.parentElement; i++) {
      const parent = node.parentElement;
      const contentRegion = parent.querySelector('[class*="contentColumn"], [class*="contentRegion"], main');
      if (contentRegion && !contentRegion.contains(sidebar)) return contentRegion;
      if (parent.children.length >= 2) {
        for (const sibling of parent.children) {
          if (sibling !== node && !sibling.contains(sidebar) && sibling.getBoundingClientRect().width > 300) {
            return sibling;
          }
        }
      }
      node = parent;
    }
    return null;
  }

  function createSidebarTab(key, label, iconSvg, badgeText, badgeVisible = true) {
    const tab = document.createElement("div");
    tab.className = "shardcord-tab-item";
    tab.setAttribute("role", "tab");
    tab.setAttribute("tabindex", "0");
    tab.setAttribute("aria-selected", "false");
    tab.setAttribute("data-shardcord-tab", key);
    tab.setAttribute("data-shardcord-injected", "1");
    tab.innerHTML = `${iconSvg}<span>${esc(label)}</span><span class="shardcord-tab-badge" style="display:${badgeVisible ? "inline-block" : "none"};">${esc(badgeText || "")}</span>`;
    return tab;
  }

  function tryInjectSettingsTab() {
    const match = findSettingsSidebarAndAnchor();
    if (!match) return;
    const { sidebar, anchor } = match;
    if (sidebar.querySelector("[data-shardcord-section]")) return;

    const section = document.createElement("div");
    section.setAttribute("data-shardcord-section", "1");
    section.setAttribute("data-shardcord-injected", "1");

    const divider = document.createElement("div");
    divider.className = "shardcord-sidebar-divider";
    const header = document.createElement("div");
    header.className = "shardcord-sidebar-header";
    header.textContent = "ShardCord";

    const enabledCount = state.themes.filter((t) => (state.settings.enabledThemes || []).includes(t.id)).length;
    const pluginCount = window.ShardCordPlugins ? window.ShardCordPlugins.getEnabledCount() : 0;

    const paletteIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`;
    const pluginsIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8z"/></svg>`;
    const updatesIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`;

    const themesTab = createSidebarTab("themes", "Themes", paletteIcon, String(enabledCount), true);
    const pluginsTab = createSidebarTab("plugins", "Plugins", pluginsIcon, String(pluginCount), pluginCount > 0);
    const updatesTab = createSidebarTab("updates", "Updates", updatesIcon, "", false);

    section.appendChild(divider);
    section.appendChild(header);
    section.appendChild(themesTab);
    section.appendChild(pluginsTab);
    section.appendChild(updatesTab);

    if (anchor && anchor.parentElement === sidebar) sidebar.insertBefore(section, anchor);
    else sidebar.appendChild(section);

    const activatePage = (pageKey) => {
      state.activePage = pageKey;
      const contentHost = findSettingsContentContainer(sidebar);
      if (!contentHost) return toggleQuickDrawer();

      sidebar.querySelectorAll('[role="tab"]').forEach((el) => {
        if (!el.hasAttribute("data-shardcord-tab")) el.setAttribute("aria-selected", "false");
      });
      syncSidebarActiveState();

      Array.from(contentHost.children).forEach((child) => {
        if (!child.hasAttribute("data-shardcord-panel-mount")) {
          if (!child.hasAttribute("data-shardcord-prev-display")) {
            child.setAttribute("data-shardcord-prev-display", child.style.display || "");
          }
          child.style.display = "none";
        }
      });

      let mount = contentHost.querySelector("[data-shardcord-panel-mount]");
      if (!mount) {
        mount = document.createElement("div");
        mount.setAttribute("data-shardcord-panel-mount", "1");
        mount.className = "shardcord-panel";
        contentHost.appendChild(mount);
      }
      mount.style.display = "block";
      renderPanelContent(mount);
    };

    const deactivate = () => {
      section.querySelectorAll("[data-shardcord-tab]").forEach((el) => {
        el.classList.remove("shardcord-tab-active");
        el.setAttribute("aria-selected", "false");
      });
      const contentHost = findSettingsContentContainer(sidebar);
      if (!contentHost) return;
      const mount = contentHost.querySelector("[data-shardcord-panel-mount]");
      if (mount) mount.style.display = "none";
      Array.from(contentHost.children).forEach((child) => {
        if (child.hasAttribute("data-shardcord-prev-display")) {
          child.style.display = child.getAttribute("data-shardcord-prev-display");
          child.removeAttribute("data-shardcord-prev-display");
        }
      });
      if (state.livePreviewActive) {
        state.livePreviewActive = false;
        applyStyles();
      }
    };

    for (const [el, pageKey] of [
      [themesTab, "themes"],
      [pluginsTab, "plugins"],
      [updatesTab, "updates"],
    ]) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        activatePage(pageKey);
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activatePage(pageKey);
        }
      });
    }

    sidebar.addEventListener(
      "click",
      (e) => {
        if (section.contains(e.target)) return;
        const clickedTab = e.target.closest('[role="tab"], [role="button"], button, a');
        if (clickedTab && !clickedTab.hasAttribute("data-shardcord-tab")) deactivate();
      },
      true
    );
  }

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "T" || e.key === "t")) {
      if (state.settings.quickDrawerShortcut === false) return;
      e.preventDefault();
      toggleQuickDrawer();
    } else if (e.key === "Escape") {
      document.getElementById("shardcord-drawer-overlay")?.remove();
    }
  });

  loadInitialState().then(() => {
    tryInjectSettingsTab();
    let timer = null;
    const observer = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => tryInjectSettingsTab(), 400);
    });
    observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true,
    });
    console.log(`[ShardCord] v${state.version} loaded — ${state.themes.length} themes ready.`);
  });
})();
