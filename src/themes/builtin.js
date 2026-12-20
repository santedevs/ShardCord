"use strict";

/**
 * Generates a full-app Discord theme CSS targeting BOTH:
 * - Legacy Discord variables (--background-primary, --background-secondary, etc.)
 * - Discord 2025/2026 Visual Refresh / Mana tokens (--background-base-*, --background-surface-*, --bg-base-*, etc.)
 * - Key structural containers so themes transform the entire Discord app cleanly.
 */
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
}) {
  const preview = [bgTertiary, bgSecondary, bgPrimary, accent].join(",");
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
  --shardcord-accent-hover: ${accentHover};

  --brand-360: ${accentHover};
  --brand-400: ${accentHover};
  --brand-430: ${accentHover};
  --brand-500: ${accent};
  --brand-530: ${accent};
  --brand-560: ${accentDark};
  --brand-600: ${accentDark};
  --brand-experiment: ${accent};
  --control-brand-foreground: ${accent};
  --control-brand-foreground-new: ${accent};

  --background-primary: ${bgPrimary};
  --background-secondary: ${bgSecondary};
  --background-secondary-alt: ${bgTertiary};
  --background-tertiary: ${bgTertiary};
  --background-accent: ${bgSurface};
  --background-floating: ${bgFloating};
  --background-mobile-primary: ${bgPrimary};
  --background-mobile-secondary: ${bgSecondary};
  --background-nested-floating: ${bgFloating};
  --background-modifier-hover: ${bgHover};
  --background-modifier-active: ${bgSelected};
  --background-modifier-selected: ${bgSelected};
  --background-modifier-accent: ${borderSubtle};
  --channeltextarea-background: ${bgInput};
  --input-background: ${bgInput};
  --modal-background: ${bgPrimary};
  --modal-footer-background: ${bgSecondary};
  --home-background: ${bgPrimary};
  --chat-background-default: ${bgPrimary};
  --__header-bar-background: ${bgPrimary};
  --custom-channel-members-bg: ${bgSecondary};
  --card-primary-bg: ${bgSurface};
  --card-secondary-bg: ${bgSecondary};
  --bg-mod-faint: ${bgHover};
  --bg-mod-subtle: ${bgSurface};
  --bg-mod-strong: ${bgSelected};

  --bg-base-primary: ${bgPrimary};
  --bg-base-secondary: ${bgSecondary};
  --bg-base-tertiary: ${bgTertiary};
  --bg-surface-raised: ${bgSurface};
  --bg-surface-overlay: ${bgFloating};
  --bg-overlay-app-frame: ${bgTertiary};
  --bg-overlay-chat: ${bgPrimary};
  --bg-overlay-floating: ${bgFloating};
  --background-base-low: ${bgPrimary};
  --background-base-lower: ${bgSecondary};
  --background-base-lowest: ${bgTertiary};
  --background-surface-high: ${bgSurface};
  --background-surface-higher: ${bgFloating};
  --background-surface-highest: ${bgInput};
  --background-feedback-notification: ${accent};
  --app-frame-background: ${bgTertiary};
  --app-frame-border: ${borderSubtle};

  --border-subtle: ${borderSubtle};
  --border-faint: ${borderSubtle};
  --border-normal: ${borderSubtle};
  --scrollbar-auto-thumb: ${scrollbarThumb};
  --scrollbar-thin-thumb: ${scrollbarThumb};
  --scrollbar-auto-track: transparent;
  --scrollbar-thin-track: transparent;

  --header-primary: ${textPrimary};
  --header-secondary: ${textMuted};
  --text-strong: ${textPrimary};
  --text-normal: ${textNormal};
  --text-default: ${textNormal};
  --text-muted: ${textMuted};
  --text-subtle: ${textMuted};
  --text-link: ${textLink};
  --channels-default: ${textMuted};
  --channel-icon: ${textMuted};
  --interactive-normal: ${textNormal};
  --interactive-hover: ${textPrimary};
  --interactive-active: ${textPrimary};
  --interactive-muted: ${textMuted};
  --icon-default: ${textNormal};
  --icon-strong: ${textPrimary};
  --icon-subtle: ${textMuted};
}

body,
#app-mount,
[class*="appMount_"],
[class*="bg_"] {
  background-color: ${bgTertiary} !important;
  color: ${textNormal};
}

[class*="bar_"][class*="systemBar_"],
[class*="titleBar_"],
nav[class*="guilds_"],
[class*="guilds_"] [class*="scroller_"] {
  background-color: ${bgTertiary} !important;
}

[class*="sidebar_"],
[class*="sidebarList_"],
[class*="privateChannels_"],
[class*="panels_"],
[class*="membersWrap_"],
[class*="members_"] {
  background-color: ${bgSecondary} !important;
}

[class*="chat_"],
[class*="chatContent_"],
[class*="messagesWrapper_"],
[class*="scrollerContent_"],
[class*="container_"][class*="themed_"],
section[class*="title_"],
[class*="tabBody_"],
[class*="peopleColumn_"] {
  background-color: ${bgPrimary} !important;
}

[class*="channelTextArea_"],
[class*="scrollableContainer_"][class*="themedBackground_"] {
  background-color: ${bgInput} !important;
}

[class*="standardSidebarView_"] [class*="sidebarRegion_"],
[class*="standardSidebarView_"] [class*="sidebarRegionScroller_"] {
  background-color: ${bgSecondary} !important;
}

[class*="standardSidebarView_"] [class*="contentRegion_"],
[class*="standardSidebarView_"] [class*="contentRegionScroller_"] {
  background-color: ${bgPrimary} !important;
}

[class*="lookFilled_"][class*="colorBrand_"] {
  background-color: ${accent} !important;
  color: #f4f7fb !important;
}

[class*="lookFilled_"][class*="colorBrand_"]:hover {
  background-color: ${accentHover} !important;
}

a[href],
[class*="anchor_"] {
  color: ${textLink};
}

::-webkit-scrollbar-thumb {
  background-color: ${scrollbarThumb} !important;
}
::-webkit-scrollbar-track {
  background-color: transparent !important;
}
`;
}

const BUILTIN_THEMES = [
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
      bgHover: "rgba(75, 131, 216, 0.08)",
      bgSelected: "rgba(75, 131, 216, 0.16)",
      textPrimary: "#eef2f8",
      textNormal: "#d5dce8",
      textMuted: "#8d98ab",
      textLink: "#6ca0ed",
      borderSubtle: "rgba(255, 255, 255, 0.07)",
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
      accentHover: "#6fa1e3",
      accentDark: "#4574b5",
      bgPrimary: "#141923",
      bgSecondary: "#10141b",
      bgTertiary: "#0a0d12",
      bgSurface: "#1a202c",
      bgFloating: "#12161f",
      bgInput: "#191f2b",
      bgHover: "rgba(90, 143, 214, 0.08)",
      bgSelected: "rgba(90, 143, 214, 0.15)",
      textPrimary: "#eaf0f7",
      textNormal: "#cdd6e3",
      textMuted: "#8390a3",
      textLink: "#75a8ea",
      borderSubtle: "rgba(255, 255, 255, 0.06)",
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
      accentHover: "#6490da",
      accentDark: "#3c62a6",
      bgPrimary: "#000000",
      bgSecondary: "#040609",
      bgTertiary: "#000000",
      bgSurface: "#0f131a",
      bgFloating: "#090c11",
      bgInput: "#11151d",
      bgHover: "rgba(78, 122, 199, 0.09)",
      bgSelected: "rgba(78, 122, 199, 0.17)",
      textPrimary: "#f0f4fa",
      textNormal: "#d5dce8",
      textMuted: "#828ea1",
      textLink: "#73a1ea",
      borderSubtle: "rgba(255, 255, 255, 0.07)",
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
      accentHover: "#82b4cd",
      accentDark: "#578ca8",
      bgPrimary: "#2e3440",
      bgSecondary: "#272c36",
      bgTertiary: "#1e222a",
      bgSurface: "#3b4252",
      bgFloating: "#252a33",
      bgInput: "#383f4d",
      bgHover: "rgba(110, 164, 191, 0.1)",
      bgSelected: "rgba(110, 164, 191, 0.18)",
      textPrimary: "#f2f5f9",
      textNormal: "#e5e9f0",
      textMuted: "#9aa5b8",
      textLink: "#88c0d0",
      borderSubtle: "rgba(255, 255, 255, 0.08)",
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
      accentHover: "#7092c2",
      accentDark: "#486894",
      bgPrimary: "#1f232b",
      bgSecondary: "#191c22",
      bgTertiary: "#14161a",
      bgSurface: "#262b35",
      bgFloating: "#1a1e25",
      bgInput: "#252a33",
      bgHover: "rgba(91, 127, 176, 0.09)",
      bgSelected: "rgba(91, 127, 176, 0.17)",
      textPrimary: "#edf1f6",
      textNormal: "#d2d9e3",
      textMuted: "#8d96a5",
      textLink: "#7aa2d4",
      borderSubtle: "rgba(255, 255, 255, 0.07)",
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
      accentHover: "#81b0e0",
      accentDark: "#5384b8",
      bgPrimary: "#1b2029",
      bgSecondary: "#151920",
      bgTertiary: "#101318",
      bgSurface: "#222934",
      bgFloating: "#161b23",
      bgInput: "#202631",
      bgHover: "rgba(107, 158, 212, 0.08)",
      bgSelected: "rgba(107, 158, 212, 0.16)",
      textPrimary: "#eef3f8",
      textNormal: "#d3dce7",
      textMuted: "#8a96a8",
      textLink: "#82b1e3",
      borderSubtle: "rgba(255, 255, 255, 0.07)",
      scrollbarThumb: "#2e3746",
    }),
  },
];

const EXAMPLE_CUSTOM_THEME = `/**
 * @name My Custom ShardCord Theme
 * @author You
 * @version 1.0.0
 * @description Edit this file in %APPDATA%\\ShardCord\\themes or inside Discord Settings -> Themes!
 * @accent #4b83d8
 * @preview #0f1217,#141820,#191e27,#4b83d8
 */

:root,
.theme-dark,
.theme-darker,
.theme-midnight,
.visual-refresh {
  --brand-500: #4b83d8;
  --background-primary: #181d26;
  --background-secondary: #13171f;
  --background-tertiary: #0e1117;
  --bg-base-primary: #181d26;
  --bg-base-secondary: #13171f;
  --bg-base-tertiary: #0e1117;
  --background-base-low: #181d26;
  --background-base-lower: #13171f;
  --background-base-lowest: #0e1117;
  --text-link: #6ca0ed;
}

/* Add your own custom CSS rules below */
`;

module.exports = {
  BUILTIN_THEMES,
  EXAMPLE_CUSTOM_THEME,
  buildFullThemeCss,
};
