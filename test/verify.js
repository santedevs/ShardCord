"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { listAsarFiles, readFileFromAsar } = require("../src/lib/asar");
const { parseThemeMeta, formatThemeHeader, sanitizeFileName } = require("../src/lib/theme-meta");

const ROOT = path.resolve(__dirname, "..");

console.log("1) Checking JavaScript syntax...");
const jsFiles = [
  "src/lib/asar.js",
  "src/lib/theme-meta.js",
  "src/themes/builtin.js",
  "src/injector/index.js",
  "src/preload/index.js",
  "src/renderer/sandcord-plugins.js",
  "src/renderer/sandcord.js",
  "installer/cli.js",
];
for (const rel of jsFiles) {
  execFileSync(process.execPath, ["--check", path.join(ROOT, rel)], { stdio: "inherit" });
}
console.log(`   OK (${jsFiles.length} files passed syntax check)`);

console.log("2) Testing theme metadata parser & serializer...");
const sampleHeader = formatThemeHeader({
  name: "Desert Dune",
  author: "Alex",
  version: "2.1.0",
  description: "Warm sand test theme",
  accent: "#e5b869",
  preview: ["#111", "#222", "#e5b869"],
});
const meta = parseThemeMeta(`${sampleHeader}\n:root { --brand-500: #e5b869; }`);
assert.strictEqual(meta.name, "Desert Dune");
assert.strictEqual(meta.author, "Alex");
assert.strictEqual(meta.version, "2.1.0");
assert.strictEqual(meta.description, "Warm sand test theme");
assert.strictEqual(meta.accent, "#e5b869");
assert.deepStrictEqual(meta.preview, ["#111", "#222", "#e5b869"]);
assert.strictEqual(sanitizeFileName("Desert Dune! (v2)"), "desert-dune-v2");
console.log("   OK");

console.log("3) Building dist/app.asar...");
execFileSync(process.execPath, [path.join(ROOT, "installer", "cli.js"), "build"], { stdio: "inherit" });

console.log("4) Verifying ASAR archive contents byte-for-byte...");
const asarPath = path.join(ROOT, "dist", "app.asar");
assert.ok(fs.existsSync(asarPath), "dist/app.asar was not created");
const entries = listAsarFiles(asarPath).map((e) => e.path).sort();
const expected = [
  "builtin-themes.json",
  "index.js",
  "package.json",
  "preload.js",
  "renderer/sandcord-plugins.js",
  "renderer/sandcord.css",
  "renderer/sandcord.js",
  "sandcord.config.json",
];
assert.deepStrictEqual(entries, expected, `Unexpected ASAR contents: ${entries.join(", ")}`);

const pkg = JSON.parse(readFileFromAsar(asarPath, "package.json").toString("utf8"));
assert.strictEqual(pkg.name, "sandcord");
assert.strictEqual(pkg.main, "index.js");

const bundledRenderer = readFileFromAsar(asarPath, "renderer/sandcord.js");
const srcRenderer = fs.readFileSync(path.join(ROOT, "src", "renderer", "sandcord.js"));
assert.ok(bundledRenderer.equals(srcRenderer), "renderer/sandcord.js mismatch inside ASAR");

const bundledThemes = JSON.parse(readFileFromAsar(asarPath, "builtin-themes.json").toString("utf8"));
assert.ok(Array.isArray(bundledThemes) && bundledThemes.length >= 6, "Expected >= 6 built-in themes");
console.log(`   OK (${entries.length} files verified, ${bundledThemes.length} built-in themes)`);

console.log("\nAll SandCord checks passed!");
