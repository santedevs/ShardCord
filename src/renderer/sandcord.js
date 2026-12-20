(() => {
  "use strict";

  if (window.__SANDCORD_LOADED__) return;
  window.__SANDCORD_LOADED__ = true;

  const VERSION = "1.1.0";
  const STORAGE_KEY_SETTINGS = "sandcord_settings_v1";
  const STORAGE_KEY_CUSTOM_THEMES = "sandcord_custom_themes_v1";

  /**
   * Generates full-app Discord CSS targeting legacy variables, Visual Refresh / Mana tokens,
   * and key structural selectors so themes visibly transform the entire Discord app.
   */
  function buildFullThemeCss({
    name,
    author = "SandCord",
    version = "1.1.0",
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
  --sandcord-accent: ${accent};
  --sandcord-accent-hover: ${accentHover || accent};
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
  --background-modifier-hover: ${bgHover || "rgba(255,255,255,0.06)"};
  --background-modifier-active: ${bgSelected || "rgba(255,255,255,0.12)"};
  --background-modifier-selected: ${bgSelected || "rgba(255,255,255,0.14)"};
  --background-modifier-accent: ${borderSubtle || "rgba(255,255,255,0.08)"};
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

  --border-subtle: ${borderSubtle || "rgba(255,255,255,0.08)"};
  --border-faint: ${borderSubtle || "rgba(255,255,255,0.06)"};
  --scrollbar-auto-thumb: ${scrollbarThumb || "#3a3a44"};
  --scrollbar-auto-track: transparent;

  --header-primary: ${textPrimary || textNormal};
  --text-strong: ${textPrimary || textNormal};
  --text-normal: ${textNormal};
  --text-default: ${textNormal};
  --text-muted: ${textMuted || "#9a9aa6"};
  --text-subtle: ${textMuted || "#9a9aa6"};
  --text-link: ${textLink || accent};
  --channels-default: ${textMuted || "#9a9aa6"};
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
  color: #12100d !important;
}
a[href], [class*="anchor_"] {
  color: ${textLink || accent};
}
::-webkit-scrollbar-thumb {
  background-color: ${scrollbarThumb || "#3a3a44"} !important;
}
${bgBlock}
${extraCss ? "\n" + extraCss : ""}
`;
  }

  const FALLBACK_BUILTIN_THEMES = [
    {
      id: "builtin:midnight-sand",
      fileName: "midnight-sand.theme.css",
      name: "Midnight Sand",
      author: "SandCord",
      version: "1.1.0",
      description: "SandCord's signature full-app theme — warm obsidian surfaces with golden sand accents.",
      accent: "#e5b869",
      preview: ["#0b0a09", "#12110f", "#181614", "#e5b869"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Midnight Sand",
        description: "SandCord's signature full-app theme — warm obsidian surfaces with golden sand accents.",
        accent: "#e5b869",
        accentHover: "#f0ca86",
        accentDark: "#c79a4a",
        bgPrimary: "#181614",
        bgSecondary: "#12110f",
        bgTertiary: "#0b0a09",
        bgSurface: "#221f1b",
        bgFloating: "#151311",
        bgInput: "#24201c",
        bgHover: "rgba(229, 184, 105, 0.08)",
        bgSelected: "rgba(229, 184, 105, 0.16)",
        textPrimary: "#f7f1e6",
        textNormal: "#e8dfd0",
        textMuted: "#9e9384",
        textLink: "#e5b869",
        borderSubtle: "rgba(229, 184, 105, 0.12)",
        scrollbarThumb: "#3c3429",
      }),
    },
    {
      id: "builtin:amoled-void",
      fileName: "amoled-void.theme.css",
      name: "AMOLED Void",
      author: "SandCord",
      version: "1.1.0",
      description: "True pure-black #000000 full Discord theme designed for OLED displays.",
      accent: "#7c8cff",
      preview: ["#000000", "#050507", "#0b0b0f", "#7c8cff"],
      builtin: true,
      css: buildFullThemeCss({
        name: "AMOLED Void",
        description: "True pure-black #000000 full Discord theme designed for OLED displays.",
        accent: "#7c8cff",
        accentHover: "#99a6ff",
        accentDark: "#6070e8",
        bgPrimary: "#000000",
        bgSecondary: "#040406",
        bgTertiary: "#000000",
        bgSurface: "#0f0f14",
        bgFloating: "#09090d",
        bgInput: "#121218",
        bgHover: "rgba(124, 140, 255, 0.1)",
        bgSelected: "rgba(124, 140, 255, 0.18)",
        textPrimary: "#f4f5ff",
        textNormal: "#dcdff0",
        textMuted: "#8b8fa6",
        textLink: "#99a6ff",
        borderSubtle: "rgba(255,255,255,0.08)",
        scrollbarThumb: "#22222e",
      }),
    },
    {
      id: "builtin:ocean-glass",
      fileName: "ocean-glass.theme.css",
      name: "Ocean Glass",
      author: "SandCord",
      version: "1.1.0",
      description: "Deep abyssal blue full-app theme with crisp cyan highlights.",
      accent: "#38bdf8",
      preview: ["#040c14", "#081522", "#0b1b2b", "#38bdf8"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Ocean Glass",
        description: "Deep abyssal blue full-app theme with crisp cyan highlights.",
        accent: "#38bdf8",
        accentHover: "#7dd3fc",
        accentDark: "#0284c7",
        bgPrimary: "#0b1b2b",
        bgSecondary: "#081522",
        bgTertiary: "#040c14",
        bgSurface: "#12293f",
        bgFloating: "#0c1f31",
        bgInput: "#122b42",
        bgHover: "rgba(56, 189, 248, 0.1)",
        bgSelected: "rgba(56, 189, 248, 0.2)",
        textPrimary: "#f0f9ff",
        textNormal: "#dbeefe",
        textMuted: "#7fa3c2",
        textLink: "#5ccbff",
        borderSubtle: "rgba(56, 189, 248, 0.14)",
        scrollbarThumb: "#1d3d59",
      }),
    },
    {
      id: "builtin:catppuccin-mocha",
      fileName: "catppuccin-mocha.theme.css",
      name: "Catppuccin Mocha",
      author: "SandCord",
      version: "1.1.0",
      description: "Soothing pastel mauve and lavender accents across all of Discord.",
      accent: "#cba6f7",
      preview: ["#11111b", "#181825", "#1e1e2e", "#cba6f7"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Catppuccin Mocha",
        description: "Soothing pastel mauve and lavender accents across all of Discord.",
        accent: "#cba6f7",
        accentHover: "#dcc2fa",
        accentDark: "#b088e6",
        bgPrimary: "#1e1e2e",
        bgSecondary: "#181825",
        bgTertiary: "#11111b",
        bgSurface: "#2a2b3d",
        bgFloating: "#1a1a28",
        bgInput: "#28283b",
        bgHover: "rgba(203, 166, 247, 0.1)",
        bgSelected: "rgba(203, 166, 247, 0.18)",
        textPrimary: "#eef0fa",
        textNormal: "#cdd6f4",
        textMuted: "#9399b2",
        textLink: "#89b4fa",
        borderSubtle: "rgba(203, 166, 247, 0.13)",
        scrollbarThumb: "#45475a",
      }),
    },
    {
      id: "builtin:nordic-frost",
      fileName: "nordic-frost.theme.css",
      name: "Nordic Frost",
      author: "SandCord",
      version: "1.1.0",
      description: "Clean Arctic blue-grey palette inspired by Nord.",
      accent: "#88c0d0",
      preview: ["#1e222a", "#272c36", "#2e3440", "#88c0d0"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Nordic Frost",
        description: "Clean Arctic blue-grey palette inspired by Nord.",
        accent: "#88c0d0",
        accentHover: "#a3d3e0",
        accentDark: "#6aa8ba",
        bgPrimary: "#2e3440",
        bgSecondary: "#272c36",
        bgTertiary: "#1e222a",
        bgSurface: "#3b4252",
        bgFloating: "#252a33",
        bgInput: "#383f4d",
        bgHover: "rgba(136, 192, 208, 0.1)",
        bgSelected: "rgba(136, 192, 208, 0.2)",
        textPrimary: "#f2f5f9",
        textNormal: "#e5e9f0",
        textMuted: "#9aa5b8",
        textLink: "#88c0d0",
        borderSubtle: "rgba(136, 192, 208, 0.14)",
        scrollbarThumb: "#4c566a",
      }),
    },
    {
      id: "builtin:rose-pine",
      fileName: "rose-pine.theme.css",
      name: "Rose Pine",
      author: "SandCord",
      version: "1.1.0",
      description: "Warm dark pine backgrounds paired with muted rose and gold highlights.",
      accent: "#ebbcba",
      preview: ["#12101a", "#191724", "#1f1d2e", "#ebbcba"],
      builtin: true,
      css: buildFullThemeCss({
        name: "Rose Pine",
        description: "Warm dark pine backgrounds paired with muted rose and gold highlights.",
        accent: "#ebbcba",
        accentHover: "#f4cfcd",
        accentDark: "#d49e9c",
        bgPrimary: "#1f1d2e",
        bgSecondary: "#191724",
        bgTertiary: "#12101a",
        bgSurface: "#2a273f",
        bgFloating: "#1a1826",
        bgInput: "#26233a",
        bgHover: "rgba(235, 188, 186, 0.1)",
        bgSelected: "rgba(235, 188, 186, 0.18)",
        textPrimary: "#f2effd",
        textNormal: "#e0def4",
        textMuted: "#908caa",
        textLink: "#f6c177",
        borderSubtle: "rgba(235, 188, 186, 0.14)",
        scrollbarThumb: "#403d52",
      }),
    },
  ];

  // Runtime state
  const state = {
    version: VERSION,
    themesDir: "",
    dataDir: "",
    themes: [],
    diagnostics: null,
    updateStatus: null,
    checkingUpdates: false,
    settings: {
      enabledThemes: ["builtin:midnight-sand"],
      quickCssEnabled: true,
      quickCss: "",
      autoCheckUpdates: true,
      quickDrawerShortcut: true,
      updateUrl: "",
      lastUpdateCheck: null,
    },
    activePage: "themes", // "themes" | "updates"
    activeSubtab: "themes", // "themes" | "builder" | "quickcss"
    search: "",
    filter: "all", // "all" | "enabled" | "builtin" | "custom"
    builder: {
      name: "My Custom Theme",
      author: "You",
      description: "Created with SandCord Visual Builder",
      accent: "#e5b869",
      bgPrimary: "#181614",
      bgSecondary: "#12100e",
      bgTertiary: "#0b0a09",
      textNormal: "#eee5d6",
      textLink: "#f0ca86",
      bgImage: "",
      bgOpacity: 0.72,
      bgBlur: 6,
      extraCss: "",
    },
    livePreviewActive: false,
  };

  const native = window.SandCordNative || null;

  function parseMeta(css, fallbackName) {
    const meta = {
      name: fallbackName || "Untitled Theme",
      author: "Custom",
      version: "1.0.0",
      description: "",
      accent: "#e5b869",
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
    document.querySelectorAll(".sandcord-toast").forEach((el) => el.remove());
    const toast = document.createElement("div");
    toast.className = "sandcord-toast";
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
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

  // ---- Storage / Native bridge helpers ----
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
        const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEY_SETTINGS) || "null");
        if (savedSettings) state.settings = Object.assign(state.settings, savedSettings);
      } catch { /* ignore */ }
      let customThemes = [];
      try {
        customThemes = JSON.parse(localStorage.getItem(STORAGE_KEY_CUSTOM_THEMES) || "[]");
      } catch { /* ignore */ }
      state.themes = [...FALLBACK_BUILTIN_THEMES, ...customThemes];
      state.themesDir = "%APPDATA%\\SandCord\\themes (Preview Mode)";
      state.dataDir = "%APPDATA%\\SandCord (Preview Mode)";
      state.diagnostics = {
        sandcordVersion: VERSION,
        discordVersion: "Preview Browser",
        electronVersion: "—",
        chromeVersion: navigator.userAgent.match(/Chrome\/([\d.]+)/)?.[1] || "Browser",
        nodeVersion: "—",
        platform: navigator.platform || "Web",
        backupIntact: true,
        customThemeCount: customThemes.length,
        builtinThemeCount: FALLBACK_BUILTIN_THEMES.length,
      };
    }
    applyStyles();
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
      accent: meta.accent || "#e5b869",
      preview: meta.preview.length ? meta.preview : ["#1a1a1d", "#242429", meta.accent || "#e5b869"],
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

  // ---- CSS Application Engine ----
  function generateBuilderCss(b) {
    return buildFullThemeCss({
      name: b.name || "My Custom Theme",
      author: b.author || "You",
      version: "1.0.0",
      description: b.description || "Created with SandCord Visual Builder",
      accent: b.accent,
      accentHover: b.accent,
      accentDark: b.accent,
      bgPrimary: b.bgPrimary,
      bgSecondary: b.bgSecondary,
      bgTertiary: b.bgTertiary,
      bgSurface: b.bgSecondary,
      bgFloating: b.bgSecondary,
      bgInput: b.bgSecondary,
      textPrimary: b.textNormal,
      textNormal: b.textNormal,
      textMuted: "#a0a0aa",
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

    head.querySelectorAll("style[data-sandcord-theme]").forEach((el) => {
      const id = el.getAttribute("data-sandcord-theme");
      if (!enabledSet.has(id)) el.remove();
    });

    for (const theme of state.themes) {
      if (!enabledSet.has(theme.id)) continue;
      let styleEl = head.querySelector(`style[data-sandcord-theme="${CSS.escape(theme.id)}"]`);
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.setAttribute("data-sandcord-theme", theme.id);
        head.appendChild(styleEl);
      }
      if (styleEl.textContent !== theme.css) {
        styleEl.textContent = theme.css;
      }
    }

    let quickEl = document.getElementById("sandcord-custom-css");
    if (state.settings.quickCssEnabled && state.settings.quickCss) {
      if (!quickEl) {
        quickEl = document.createElement("style");
        quickEl.id = "sandcord-custom-css";
        head.appendChild(quickEl);
      }
      quickEl.textContent = state.settings.quickCss;
    } else if (quickEl) {
      quickEl.remove();
    }

    let previewEl = document.getElementById("sandcord-builder-preview");
    if (state.livePreviewActive) {
      if (!previewEl) {
        previewEl = document.createElement("style");
        previewEl.id = "sandcord-builder-preview";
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

  async function runUpdateCheck() {
    state.checkingUpdates = true;
    rerenderAllPanels();
    try {
      if (native) {
        state.updateStatus = await native.checkUpdates(state.settings.updateUrl);
      } else {
        await new Promise((r) => setTimeout(r, 350));
        const now = new Date().toISOString();
        state.settings.lastUpdateCheck = now;
        state.updateStatus = {
          ok: true,
          source: "local",
          checkedAt: now,
          currentVersion: state.version,
          latestVersion: state.version,
          updateAvailable: false,
          message: `You are running SandCord v${state.version} (preview mode).`,
          backupIntact: true,
        };
      }
      if (state.updateStatus && state.updateStatus.checkedAt) {
        state.settings.lastUpdateCheck = state.updateStatus.checkedAt;
      }
      showToast(state.updateStatus.message || "Update check complete");
    } finally {
      state.checkingUpdates = false;
      rerenderAllPanels();
    }
  }

  // ---- Theme Editor Modal ----
  function openThemeModal({ title, name, author, description, accent, fileName, css, isNew }) {
    const backdrop = document.createElement("div");
    backdrop.className = "sandcord-modal-backdrop";

    const initialCss =
      css ||
      buildFullThemeCss({
        name: name || "My Custom Theme",
        author: author || "You",
        version: "1.0.0",
        description: description || "Custom full-app Discord theme powered by SandCord",
        accent: accent || "#e5b869",
        bgPrimary: "#1a1816",
        bgSecondary: "#141210",
        bgTertiary: "#0d0c0b",
        textNormal: "#eee5d6",
        textLink: accent || "#e5b869",
      });

    backdrop.innerHTML = `
      <div class="sandcord-modal" role="dialog" aria-modal="true">
        <div class="sandcord-modal-header">
          <h3>${esc(title || (isNew ? "Create Custom Theme" : "Edit Theme"))}</h3>
          <button class="sandcord-btn sandcord-btn-sm" data-close>✕</button>
        </div>
        <div class="sandcord-modal-body">
          <div class="sandcord-field">
            <label>Filename</label>
            <input class="sandcord-input" data-filename value="${esc(fileName || "")}" placeholder="my-theme.theme.css" ${isNew ? "" : "readonly"} />
          </div>
          <div class="sandcord-field">
            <label>Theme CSS</label>
            <textarea class="sandcord-textarea" data-css spellcheck="false">${esc(initialCss)}</textarea>
          </div>
        </div>
        <div class="sandcord-modal-footer">
          <button class="sandcord-btn" data-close>Cancel</button>
          <button class="sandcord-btn sandcord-btn-primary" data-save>Save &amp; Apply</button>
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

  // ---- Updates & More Page Renderer ----
  function renderUpdatesPageHtml() {
    const d = state.diagnostics || {};
    const u = state.updateStatus;
    const statusClass = !u ? "" : !u.ok ? "error" : u.updateAvailable ? "warn" : "ok";
    const statusTitle = state.checkingUpdates
      ? "Checking for updates..."
      : !u
      ? `SandCord v${esc(state.version)}`
      : u.updateAvailable
      ? `Update available: v${esc(u.latestVersion)}`
      : u.ok
      ? `Up to date (v${esc(state.version)})`
      : "Update check failed";
    const statusDesc = !u
      ? `Last checked: ${esc(formatTimestamp(state.settings.lastUpdateCheck))}`
      : u.message;

    return `
      <div class="sandcord-status-card ${statusClass}">
        <div>
          <div style="font-size:17px;font-weight:700;color:var(--header-primary,#f2f3f5);">${statusTitle}</div>
          <div class="sandcord-subtitle" style="margin-top:4px;">${esc(statusDesc)}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="sandcord-btn sandcord-btn-primary" data-check-updates ${state.checkingUpdates ? "disabled" : ""}>
            ${state.checkingUpdates ? "Checking..." : "Check for Updates"}
          </button>
          ${
            u && u.downloadUrl
              ? `<a class="sandcord-btn" href="${esc(u.downloadUrl)}" target="_blank" rel="noreferrer">Download</a>`
              : ""
          }
        </div>
      </div>

      <div class="sandcord-info-grid">
        <div class="sandcord-info-item">
          <div class="sandcord-info-label">SandCord Version</div>
          <div class="sandcord-info-value">v${esc(d.sandcordVersion || state.version)}</div>
        </div>
        <div class="sandcord-info-item">
          <div class="sandcord-info-label">Discord Version</div>
          <div class="sandcord-info-value">${esc(d.discordVersion || "Unknown")}</div>
        </div>
        <div class="sandcord-info-item">
          <div class="sandcord-info-label">Electron / Chrome</div>
          <div class="sandcord-info-value">${esc(d.electronVersion || "—")} / ${esc(d.chromeVersion || "—")}</div>
        </div>
        <div class="sandcord-info-item">
          <div class="sandcord-info-label">Installed Themes</div>
          <div class="sandcord-info-value">${state.themes.length} (${state.themes.filter((t) => !t.builtin).length} custom)</div>
        </div>
        <div class="sandcord-info-item">
          <div class="sandcord-info-label">Backup Status</div>
          <div class="sandcord-info-value">${d.backupIntact === false ? "Missing backup" : "Intact"}</div>
        </div>
        <div class="sandcord-info-item">
          <div class="sandcord-info-label">Platform</div>
          <div class="sandcord-info-value">${esc(d.platform || "—")}</div>
        </div>
      </div>

      <div class="sandcord-box" style="margin-bottom:16px;">
        <strong style="font-size:15px;">Preferences &amp; Update Channel</strong>
        <div class="sandcord-setting-row">
          <div>
            <div class="sandcord-setting-title">Auto-check for updates</div>
            <div class="sandcord-setting-desc">Automatically verify version status when Discord starts.</div>
          </div>
          <label class="sandcord-toggle">
            <input type="checkbox" data-pref="autoCheckUpdates" ${state.settings.autoCheckUpdates ? "checked" : ""} />
            <span class="sandcord-toggle-slider"></span>
          </label>
        </div>
        <div class="sandcord-setting-row">
          <div>
            <div class="sandcord-setting-title">Quick Drawer shortcut (Ctrl+Shift+T)</div>
            <div class="sandcord-setting-desc">Open SandCord Themes quickly from anywhere inside Discord.</div>
          </div>
          <label class="sandcord-toggle">
            <input type="checkbox" data-pref="quickDrawerShortcut" ${state.settings.quickDrawerShortcut !== false ? "checked" : ""} />
            <span class="sandcord-toggle-slider"></span>
          </label>
        </div>
        <div class="sandcord-setting-row" style="flex-direction:column;align-items:stretch;">
          <div>
            <div class="sandcord-setting-title">Custom Update Manifest URL (optional)</div>
            <div class="sandcord-setting-desc">Point to a JSON file with <code>{"version":"1.2.0","notes":"...","downloadUrl":"..."}</code>.</div>
          </div>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <input class="sandcord-input" data-update-url value="${esc(state.settings.updateUrl || "")}" placeholder="https://example.com/sandcord-update.json" />
            <button class="sandcord-btn" data-save-update-url>Save URL</button>
          </div>
        </div>
      </div>

      <div class="sandcord-box" style="margin-bottom:16px;">
        <strong style="font-size:15px;">Backup &amp; Maintenance</strong>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button class="sandcord-btn" data-action="folder">Open Themes Folder</button>
          <button class="sandcord-btn" data-action="datadir">Open Data Folder</button>
          <button class="sandcord-btn" data-action="export-backup">Export Backup (.json)</button>
          <button class="sandcord-btn" data-action="import-backup">Import Backup</button>
          <button class="sandcord-btn" data-action="reload-discord">Reload Discord</button>
          <button class="sandcord-btn sandcord-btn-danger" data-action="reset-settings">Reset Settings</button>
        </div>
      </div>

      <div class="sandcord-box">
        <strong style="font-size:15px;">What's New in SandCord v${esc(VERSION)}</strong>
        <ul class="sandcord-changelog">
          <li><strong>Full-App Discord Themes</strong> — now updates Discord's 2025/2026 Visual Refresh / Mana tokens and structural containers (server rail, channels, chat, message input, member list, titlebar, settings).</li>
          <li><strong>Native Settings Sidebar Tabs</strong> — integrates directly into the new Discord User Settings sidebar (with <strong>Themes</strong> and <strong>Updates</strong> tabs).</li>
          <li><strong>Updates &amp; Maintenance Tab</strong> — check for updates, inspect Discord/Electron diagnostics, export/import backups, reload Discord, or reset settings.</li>
        </ul>
      </div>
    `;
  }

  // ---- Themes Page Renderer ----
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
        ? `<div class="sandcord-grid">
            ${filtered
              .map((t) => {
                const isOn = enabledSet.has(t.id);
                const swatches = (t.preview && t.preview.length ? t.preview : ["#141416", "#1e1f22", t.accent || "#e5b869"])
                  .slice(0, 4)
                  .map((c) => `<div style="background:${esc(c)}"></div>`)
                  .join("");
                return `
                  <div class="sandcord-card ${isOn ? "enabled" : ""}" data-theme-id="${esc(t.id)}">
                    <div class="sandcord-swatch-bar">${swatches}</div>
                    <div class="sandcord-card-body">
                      <div class="sandcord-card-top">
                        <div>
                          <h4 class="sandcord-card-title">${esc(t.name)}</h4>
                          <div class="sandcord-card-meta">
                            by ${esc(t.author || "Unknown")} · v${esc(t.version || "1.0.0")}
                            <span class="sandcord-tag ${t.builtin ? "" : "sandcord-tag-custom"}">${t.builtin ? "Built-in" : "Custom"}</span>
                          </div>
                        </div>
                        <label class="sandcord-toggle" title="Toggle theme">
                          <input type="checkbox" data-toggle="${esc(t.id)}" ${isOn ? "checked" : ""} />
                          <span class="sandcord-toggle-slider"></span>
                        </label>
                      </div>
                      <p class="sandcord-card-desc">${esc(t.description || "No description provided.")}</p>
                      <div class="sandcord-card-footer">
                        <button class="sandcord-btn sandcord-btn-sm" data-edit="${esc(t.id)}">${t.builtin ? "Duplicate & Edit" : "Edit CSS"}</button>
                        ${
                          t.builtin
                            ? ""
                            : `<button class="sandcord-btn sandcord-btn-sm sandcord-btn-danger" data-delete="${esc(t.fileName)}">Delete</button>`
                        }
                      </div>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>`
        : `<div class="sandcord-empty">No themes match your filter. Click <strong>+ New Theme</strong> to create one!</div>`;

      return `
        <div class="sandcord-toolbar">
          <input class="sandcord-search" data-search placeholder="Search themes by name, author, or description..." value="${esc(state.search)}" />
          <div class="sandcord-filter-pills">
            ${["all", "enabled", "builtin", "custom"]
              .map(
                (f) =>
                  `<button class="sandcord-pill ${state.filter === f ? "active" : ""}" data-filter="${f}">${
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
        <div class="sandcord-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
            <div>
              <strong style="font-size:15px;">Visual Custom Theme Builder</strong>
              <div class="sandcord-subtitle">Changes apply across the entire Discord app — preview live, then save as a custom <code>.theme.css</code> file.</div>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
              <input type="checkbox" data-live-preview ${state.livePreviewActive ? "checked" : ""} />
              Live Preview
            </label>
          </div>
          <div class="sandcord-builder">
            <div class="sandcord-field">
              <label>Theme Name</label>
              <input class="sandcord-input" data-b="name" value="${esc(b.name)}" />
            </div>
            <div class="sandcord-field">
              <label>Author</label>
              <input class="sandcord-input" data-b="author" value="${esc(b.author)}" />
            </div>
            <div class="sandcord-field">
              <label>Accent Color</label>
              <div class="sandcord-color-row">
                <input type="color" data-b="accent" value="${esc(b.accent)}" />
                <input class="sandcord-input" data-b="accent" value="${esc(b.accent)}" />
              </div>
            </div>
            <div class="sandcord-field">
              <label>Main Background (Chat)</label>
              <div class="sandcord-color-row">
                <input type="color" data-b="bgPrimary" value="${esc(b.bgPrimary)}" />
                <input class="sandcord-input" data-b="bgPrimary" value="${esc(b.bgPrimary)}" />
              </div>
            </div>
            <div class="sandcord-field">
              <label>Sidebar / Members</label>
              <div class="sandcord-color-row">
                <input type="color" data-b="bgSecondary" value="${esc(b.bgSecondary)}" />
                <input class="sandcord-input" data-b="bgSecondary" value="${esc(b.bgSecondary)}" />
              </div>
            </div>
            <div class="sandcord-field">
              <label>Server Rail / Titlebar</label>
              <div class="sandcord-color-row">
                <input type="color" data-b="bgTertiary" value="${esc(b.bgTertiary)}" />
                <input class="sandcord-input" data-b="bgTertiary" value="${esc(b.bgTertiary)}" />
              </div>
            </div>
            <div class="sandcord-field">
              <label>Text Color</label>
              <div class="sandcord-color-row">
                <input type="color" data-b="textNormal" value="${esc(b.textNormal)}" />
                <input class="sandcord-input" data-b="textNormal" value="${esc(b.textNormal)}" />
              </div>
            </div>
            <div class="sandcord-field">
              <label>Link Color</label>
              <div class="sandcord-color-row">
                <input type="color" data-b="textLink" value="${esc(b.textLink)}" />
                <input class="sandcord-input" data-b="textLink" value="${esc(b.textLink)}" />
              </div>
            </div>
          </div>
          <div class="sandcord-builder">
            <div class="sandcord-field" style="grid-column:span 2;">
              <label>Background Image URL (optional)</label>
              <input class="sandcord-input" data-b="bgImage" value="${esc(b.bgImage)}" placeholder="https://... (leave blank for solid colors)" />
            </div>
            <div class="sandcord-field">
              <label>Image Dim (${Math.round(b.bgOpacity * 100)}%)</label>
              <input type="range" min="0.1" max="0.95" step="0.05" data-b="bgOpacity" value="${b.bgOpacity}" />
            </div>
            <div class="sandcord-field">
              <label>Image Blur (${b.bgBlur}px)</label>
              <input type="range" min="0" max="24" step="1" data-b="bgBlur" value="${b.bgBlur}" />
            </div>
          </div>
          <div class="sandcord-field" style="margin-bottom:14px;">
            <label>Extra Custom CSS (optional)</label>
            <textarea class="sandcord-textarea" style="min-height:110px;" data-b="extraCss" placeholder="/* Add any extra CSS rules here */">${esc(b.extraCss)}</textarea>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button class="sandcord-btn" data-builder-view-css>Preview Generated CSS</button>
            <button class="sandcord-btn sandcord-btn-primary" data-builder-save>Save as Custom Theme</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="sandcord-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:10px;">
          <div>
            <strong style="font-size:15px;">Quick CSS</strong>
            <div class="sandcord-subtitle">Write live CSS tweaks applied across the entire Discord app.</div>
          </div>
          <label class="sandcord-toggle" title="Enable Quick CSS">
            <input type="checkbox" data-quickcss-toggle ${state.settings.quickCssEnabled ? "checked" : ""} />
            <span class="sandcord-toggle-slider"></span>
          </label>
        </div>
        <textarea class="sandcord-textarea" data-quickcss spellcheck="false" placeholder="/* Example:\n:root {\n  --brand-500: #e5b869;\n}\n*/">${esc(state.settings.quickCss || "")}</textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;flex-wrap:wrap;gap:8px;">
          <div style="font-size:12px;color:var(--text-muted,#949ba4);">Tip: Press <strong>Ctrl+Shift+T</strong> anytime to open SandCord quickly.</div>
          <div style="display:flex;gap:8px;">
            <button class="sandcord-btn" data-quickcss-reset>Clear</button>
            <button class="sandcord-btn sandcord-btn-primary" data-quickcss-save>Save Quick CSS</button>
          </div>
        </div>
      </div>
    `;
  }

  // ---- Main Panel Renderer ----
  function renderPanelContent(panel) {
    const enabledSet = new Set(state.settings.enabledThemes || []);
    const activeCount = state.themes.filter((t) => enabledSet.has(t.id)).length;
    const isThemes = state.activePage === "themes";
    const isPlugins = state.activePage === "plugins";
    const pluginsApi = window.SandCordPlugins || null;

    const headerActions = isThemes
      ? `
        <button class="sandcord-btn" data-action="folder">Open Folder</button>
        <button class="sandcord-btn" data-action="import">Import .css</button>
        <button class="sandcord-btn" data-action="reload">Reload</button>
        <button class="sandcord-btn sandcord-btn-primary" data-action="new">+ New Theme</button>
      `
      : isPlugins
      ? `
        <button class="sandcord-btn" data-page="themes">← Themes</button>
        <button class="sandcord-btn sandcord-btn-primary" data-open-emoji-picker>Emoji Picker</button>
      `
      : `
        <button class="sandcord-btn" data-page="themes">← Themes</button>
        <button class="sandcord-btn sandcord-btn-primary" data-check-updates ${state.checkingUpdates ? "disabled" : ""}>Check Updates</button>
      `;

    const subtabs = isThemes
      ? `
        <div class="sandcord-subtabs">
          <button class="sandcord-subtab ${state.activeSubtab === "themes" ? "active" : ""}" data-subtab="themes">Themes (${state.themes.length})</button>
          <button class="sandcord-subtab ${state.activeSubtab === "builder" ? "active" : ""}" data-subtab="builder">Custom Builder</button>
          <button class="sandcord-subtab ${state.activeSubtab === "quickcss" ? "active" : ""}" data-subtab="quickcss">Quick CSS</button>
          <button class="sandcord-subtab" data-page="plugins">Plugins</button>
          <button class="sandcord-subtab" data-page="updates" style="margin-left:auto;">Updates &amp; More</button>
        </div>
      `
      : "";

    const pageTitle = isThemes
      ? "SandCord Themes"
      : isPlugins
      ? "SandCord Plugins"
      : "SandCord Updates &amp; More";
    const pageSubtitle = isThemes
      ? `${state.themes.length} themes installed · ${activeCount} enabled`
      : isPlugins
      ? `${pluginsApi ? pluginsApi.PLUGIN_DEFS.length : 0} plugins installed · ${pluginsApi ? pluginsApi.getEnabledCount() : 0} enabled`
      : `Check for updates, diagnostics, backups & preferences`;

    const pageBody = isThemes
      ? renderThemesPageHtml()
      : isPlugins
      ? pluginsApi
        ? pluginsApi.renderPluginsPageHtml()
        : `<div class="sandcord-empty">Plugin module not loaded.</div>`
      : renderUpdatesPageHtml();

    panel.innerHTML = `
      <div class="sandcord-header">
        <div class="sandcord-brand">
          <div class="sandcord-logo">S</div>
          <div>
            <h2 class="sandcord-title">
              ${pageTitle}
              <span class="sandcord-version-pill">v${esc(state.version)}</span>
            </h2>
            <p class="sandcord-subtitle">${pageSubtitle}</p>
          </div>
        </div>
        <div class="sandcord-header-actions">${headerActions}</div>
      </div>
      ${subtabs}
      ${pageBody}
    `;

    wirePanelEvents(panel);
    if (isPlugins && pluginsApi) {
      pluginsApi.wirePluginsPageEvents(panel);
    }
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
      btn.addEventListener("click", () => runUpdateCheck());
    });

    panel.querySelector('[data-action="new"]')?.addEventListener("click", () => {
      openThemeModal({ isNew: true, title: "Create Custom Theme" });
    });

    panel.querySelector('[data-action="folder"]')?.addEventListener("click", async () => {
      if (native) await native.openThemesFolder();
      else showToast(`Themes folder: ${state.themesDir}`);
    });

    panel.querySelector('[data-action="datadir"]')?.addEventListener("click", async () => {
      if (native) await native.openDataFolder();
      else showToast(`Data folder: ${state.dataDir}`);
    });

    panel.querySelector('[data-action="reload-discord"]')?.addEventListener("click", async () => {
      if (native) await native.reloadWindow();
      else location.reload();
    });

    panel.querySelector('[data-action="export-backup"]')?.addEventListener("click", async () => {
      if (native) {
        const res = await native.exportBackup();
        if (res && res.ok) showToast("Backup exported!");
      } else {
        const blob = new Blob(
          [JSON.stringify({ app: "SandCord", version: state.version, settings: state.settings, customThemes: state.themes.filter((t) => !t.builtin) }, null, 2)],
          { type: "application/json" }
        );
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `sandcord-backup.json`;
        a.click();
        showToast("Backup downloaded!");
      }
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
      } else {
        showToast("Backup import works inside Discord desktop.");
      }
    });

    panel.querySelector('[data-action="reset-settings"]')?.addEventListener("click", async () => {
      if (!confirm("Reset all SandCord settings to defaults? (Custom theme files will be kept)")) return;
      if (native) {
        state.settings = await native.resetSettings();
      } else {
        state.settings = {
          enabledThemes: ["builtin:midnight-sand"],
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
      showToast("Settings reset to defaults");
    });

    panel.querySelectorAll("[data-pref]").forEach((input) => {
      input.addEventListener("change", async () => {
        const key = input.getAttribute("data-pref");
        state.settings[key] = input.checked;
        await persistSettings();
        showToast("Preference saved");
      });
    });

    panel.querySelector("[data-save-update-url]")?.addEventListener("click", async () => {
      const inp = panel.querySelector("[data-update-url]");
      state.settings.updateUrl = (inp?.value || "").trim();
      await persistSettings();
      showToast("Update URL saved");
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
      } else {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".css";
        input.onchange = async () => {
          const file = input.files && input.files[0];
          if (!file) return;
          const css = await file.text();
          const meta = parseMeta(css, file.name);
          const id = await persistCustomTheme({ name: meta.name, fileName: file.name, css });
          if (!state.settings.enabledThemes.includes(id)) {
            state.settings.enabledThemes.push(id);
            await persistSettings();
          }
          applyStyles();
          rerenderAllPanels();
          showToast(`Imported "${meta.name}"`);
        };
        input.click();
      }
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
        const id = btn.getAttribute("data-edit");
        const theme = state.themes.find((t) => t.id === id);
        if (!theme) return;
        if (theme.builtin) {
          openThemeModal({
            title: `Duplicate "${theme.name}"`,
            fileName: `${sanitizeFileName(theme.name)}-custom.theme.css`,
            css: theme.css.replace(
              new RegExp(`@name\\s+${theme.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`),
              `@name ${theme.name} (Custom)`
            ),
            isNew: true,
          });
        } else {
          openThemeModal({
            title: `Edit "${theme.name}"`,
            fileName: theme.fileName,
            css: theme.css,
            isNew: false,
          });
        }
      });
    });

    panel.querySelectorAll("[data-delete]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const fileName = btn.getAttribute("data-delete");
        if (!confirm(`Delete custom theme "${fileName}"?`)) return;
        await removeCustomTheme(fileName);
        rerenderAllPanels();
        showToast(`Deleted ${fileName}`);
      });
    });

    const livePreviewToggle = panel.querySelector("[data-live-preview]");
    if (livePreviewToggle) {
      livePreviewToggle.addEventListener("change", () => {
        state.livePreviewActive = livePreviewToggle.checked;
        applyStyles();
      });
    }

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
      const fileName = `${sanitizeFileName(state.builder.name)}.theme.css`;
      const id = await persistCustomTheme({ name: state.builder.name, fileName, css });
      state.livePreviewActive = false;
      if (!state.settings.enabledThemes.includes(id)) state.settings.enabledThemes.push(id);
      await persistSettings();
      state.activeSubtab = "themes";
      applyStyles();
      rerenderAllPanels();
      showToast(`Saved custom theme "${state.builder.name}"`);
    });

    const quickToggle = panel.querySelector("[data-quickcss-toggle]");
    if (quickToggle) {
      quickToggle.addEventListener("change", async () => {
        state.settings.quickCssEnabled = quickToggle.checked;
        applyStyles();
        await persistSettings();
      });
    }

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
    document.querySelectorAll(".sandcord-panel").forEach((p) => renderPanelContent(p));
    const enabledSet = new Set(state.settings.enabledThemes || []);
    const themeCount = String(state.themes.filter((t) => enabledSet.has(t.id)).length);
    document.querySelectorAll('[data-sandcord-tab="themes"] .sandcord-tab-badge').forEach((b) => {
      b.textContent = themeCount;
    });
    if (window.SandCordPlugins) {
      const pCount = String(window.SandCordPlugins.getEnabledCount());
      document.querySelectorAll('[data-sandcord-tab="plugins"] .sandcord-tab-badge').forEach((b) => {
        b.textContent = pCount;
      });
    }
  }

  function syncSidebarActiveState() {
    document.querySelectorAll("[data-sandcord-tab]").forEach((el) => {
      const key = el.getAttribute("data-sandcord-tab");
      const active = key === state.activePage;
      el.classList.toggle("sandcord-tab-active", active);
      el.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  // ---- Quick Drawer (Ctrl+Shift+T) ----
  function toggleQuickDrawer() {
    const existing = document.getElementById("sandcord-drawer-overlay");
    if (existing) {
      existing.remove();
      return;
    }
    const overlay = document.createElement("div");
    overlay.id = "sandcord-drawer-overlay";
    overlay.className = "sandcord-drawer-overlay";
    const drawer = document.createElement("div");
    drawer.className = "sandcord-drawer";
    const closeRow = document.createElement("div");
    closeRow.style.cssText = "display:flex;justify-content:flex-end;margin-bottom:8px;";
    closeRow.innerHTML = `<button class="sandcord-btn sandcord-btn-sm" data-close-drawer>Close (Esc)</button>`;
    const panel = document.createElement("div");
    panel.className = "sandcord-panel";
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

  // ---- Resilient Discord Settings Tab Injector (supports BOTH classic & new 2025/2026 sidebar) ----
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
    // 1. Prefer the new Discord User Settings sidebar containing "Log Out" or "Developer"
    const candidates = document.querySelectorAll('nav, [role="tablist"], [class*="sidebar_"], [class*="side_"]');
    let best = null;
    let bestScore = 0;

    for (const container of candidates) {
      if (container.closest('[class*="guilds_"]')) continue;
      if (container.hasAttribute("data-sandcord-injected")) continue;

      const items = container.querySelectorAll('[role="tab"], [role="button"], button, a, div');
      let hits = 0;
      let logOutEl = null;

      for (const el of items) {
        if (el.children.length > 4) continue;
        const text = (el.textContent || "").trim().toLowerCase();
        if (!text || text.length > 24) continue;
        if (KNOWN_SETTINGS_LABELS.has(text)) {
          hits++;
          if (text === "log out" || text === "developer") {
            // Walk up to the direct child of `container`
            let cur = el;
            while (cur && cur.parentElement && cur.parentElement !== container) {
              cur = cur.parentElement;
            }
            if (cur && cur.parentElement === container) logOutEl = cur;
          }
        }
      }

      if (hits >= 3 && hits > bestScore) {
        bestScore = hits;
        best = { sidebar: container, anchor: logOutEl };
      }
    }

    return best;
  }

  function findSettingsContentContainer(sidebar) {
    let node = sidebar;
    for (let i = 0; i < 8 && node && node.parentElement; i++) {
      const parent = node.parentElement;
      const contentRegion = parent.querySelector(
        '[class*="contentColumn"], [class*="contentRegion"], main'
      );
      if (contentRegion && !contentRegion.contains(sidebar)) {
        return contentRegion;
      }
      if (parent.children.length >= 2) {
        for (const sibling of parent.children) {
          if (sibling !== node && !sibling.contains(sidebar)) {
            const rect = sibling.getBoundingClientRect();
            if (rect.width > 300) return sibling;
          }
        }
      }
      node = parent;
    }
    return null;
  }

  function createSidebarTab(key, label, iconSvg, badgeText) {
    const tab = document.createElement("div");
    tab.className = "sandcord-tab-item";
    tab.setAttribute("role", "tab");
    tab.setAttribute("tabindex", "0");
    tab.setAttribute("aria-selected", "false");
    tab.setAttribute("data-sandcord-tab", key);
    tab.setAttribute("data-sandcord-injected", "1");
    tab.innerHTML = `${iconSvg}<span>${esc(label)}</span>${badgeText != null ? `<span class="sandcord-tab-badge">${esc(badgeText)}</span>` : ""}`;
    return tab;
  }

  function tryInjectSettingsTab() {
    const match = findSettingsSidebarAndAnchor();
    if (!match) return;
    const { sidebar, anchor } = match;
    if (sidebar.querySelector("[data-sandcord-section]")) return;

    const section = document.createElement("div");
    section.setAttribute("data-sandcord-section", "1");
    section.setAttribute("data-sandcord-injected", "1");

    const divider = document.createElement("div");
    divider.className = "sandcord-sidebar-divider";

    const header = document.createElement("div");
    header.className = "sandcord-sidebar-header";
    header.textContent = "SandCord";

    const enabledCount = state.themes.filter((t) =>
      (state.settings.enabledThemes || []).includes(t.id)
    ).length;

    const paletteIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="13.5" cy="6.5" r="1.5"></circle><circle cx="17.5" cy="10.5" r="1.5"></circle><circle cx="8.5" cy="7.5" r="1.5"></circle><circle cx="6.5" cy="12.5" r="1.5"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path></svg>`;
    const pluginsIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M12 22v-5"></path><path d="M9 8V2"></path><path d="M15 8V2"></path><path d="M18 8v5a6 6 0 0 1-12 0V8z"></path></svg>`;
    const updatesIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path><path d="M16 16h5v5"></path></svg>`;

    const pluginCount = window.SandCordPlugins ? window.SandCordPlugins.getEnabledCount() : 0;
    const themesTab = createSidebarTab("themes", "Themes", paletteIcon, String(enabledCount));
    const pluginsTab = createSidebarTab("plugins", "Plugins", pluginsIcon, pluginCount ? String(pluginCount) : null);
    const updatesTab = createSidebarTab("updates", "Updates", updatesIcon, null);

    section.appendChild(divider);
    section.appendChild(header);
    section.appendChild(themesTab);
    section.appendChild(pluginsTab);
    section.appendChild(updatesTab);

    if (anchor && anchor.parentElement === sidebar) {
      sidebar.insertBefore(section, anchor);
    } else {
      sidebar.appendChild(section);
    }

    const activatePage = (pageKey) => {
      state.activePage = pageKey;
      const contentHost = findSettingsContentContainer(sidebar);
      if (!contentHost) {
        toggleQuickDrawer();
        return;
      }

      sidebar.querySelectorAll('[role="tab"]').forEach((el) => {
        if (!el.hasAttribute("data-sandcord-tab")) el.setAttribute("aria-selected", "false");
      });
      syncSidebarActiveState();

      Array.from(contentHost.children).forEach((child) => {
        if (!child.hasAttribute("data-sandcord-panel-mount")) {
          if (!child.hasAttribute("data-sandcord-prev-display")) {
            child.setAttribute("data-sandcord-prev-display", child.style.display || "");
          }
          child.style.display = "none";
        }
      });

      let mount = contentHost.querySelector("[data-sandcord-panel-mount]");
      if (!mount) {
        mount = document.createElement("div");
        mount.setAttribute("data-sandcord-panel-mount", "1");
        mount.className = "sandcord-panel";
        contentHost.appendChild(mount);
      }
      mount.style.display = "block";
      renderPanelContent(mount);
    };

    const deactivateSandCord = () => {
      section.querySelectorAll("[data-sandcord-tab]").forEach((el) => {
        el.classList.remove("sandcord-tab-active");
        el.setAttribute("aria-selected", "false");
      });
      const contentHost = findSettingsContentContainer(sidebar);
      if (!contentHost) return;
      const mount = contentHost.querySelector("[data-sandcord-panel-mount]");
      if (mount) mount.style.display = "none";
      Array.from(contentHost.children).forEach((child) => {
        if (child.hasAttribute("data-sandcord-prev-display")) {
          child.style.display = child.getAttribute("data-sandcord-prev-display");
          child.removeAttribute("data-sandcord-prev-display");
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
        if (clickedTab && !clickedTab.hasAttribute("data-sandcord-tab")) {
          deactivateSandCord();
        }
      },
      true
    );
  }

  // Keyboard shortcut: Ctrl+Shift+T opens SandCord quick drawer; Esc closes it
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "T" || e.key === "t")) {
      if (state.settings.quickDrawerShortcut === false) return;
      e.preventDefault();
      toggleQuickDrawer();
    } else if (e.key === "Escape") {
      const overlay = document.getElementById("sandcord-drawer-overlay");
      if (overlay) overlay.remove();
    }
  });

  // Start up
  loadInitialState().then(() => {
    tryInjectSettingsTab();
    const observer = new MutationObserver(() => tryInjectSettingsTab());
    observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true,
    });
    console.log(`[SandCord] v${state.version} loaded — ${state.themes.length} full-app themes ready.`);
  });
})();
