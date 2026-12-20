"use strict";

/**
 * Parses BetterDiscord / Vencord style CSS metadata headers:
 * /**
 *  * @name My Theme
 *  * @author You
 *  * @version 1.0.0
 *  * @description Something cool
 *  * @accent #e5b869
 *  * @preview #111214,#1a1c20,#e5b869
 *  *\/
 */
function parseThemeMeta(css, fallbackName) {
  const meta = {
    name: fallbackName || "Untitled Theme",
    author: "Custom",
    version: "1.0.0",
    description: "",
    accent: "",
    preview: [],
  };

  if (typeof css !== "string") return meta;

  const headerMatch = css.match(/^\s*\/\*[\s\S]*?\*\//);
  if (!headerMatch) return meta;

  const block = headerMatch[0];
  const tagRegex = /@([a-zA-Z]+)\s+([^\r\n*]+)/g;
  let match;
  while ((match = tagRegex.exec(block)) !== null) {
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

function formatThemeHeader({ name, author, version, description, accent, preview }) {
  const lines = ["/**"];
  if (name) lines.push(` * @name ${name}`);
  if (author) lines.push(` * @author ${author}`);
  lines.push(` * @version ${version || "1.0.0"}`);
  if (description) lines.push(` * @description ${description}`);
  if (accent) lines.push(` * @accent ${accent}`);
  if (Array.isArray(preview) && preview.length > 0) {
    lines.push(` * @preview ${preview.join(",")}`);
  }
  lines.push(" */");
  return lines.join("\n");
}

function stripThemeHeader(css) {
  if (typeof css !== "string") return "";
  return css.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, "");
}

module.exports = {
  parseThemeMeta,
  sanitizeFileName,
  formatThemeHeader,
  stripThemeHeader,
};
