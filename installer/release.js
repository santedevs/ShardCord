"use strict";

/**
 * ShardCord Release Publisher Helper
 *
 * Generates ready-to-upload update files:
 *   - dist/app.asar
 *   - dist/update.json  (with version, notes, sha256, asarUrl, publishedAt)
 *
 * Usage:
 *   node installer/release.js                     -> builds release using current package.json version
 *   node installer/release.js 2.0.1 "Bug fixes"   -> bumps version, builds app.asar + update.json
 *   node installer/release.js 2.0.1 "Notes" https://example.com/app.asar
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const PKG_PATH = path.join(ROOT_DIR, "package.json");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const ASAR_PATH = path.join(DIST_DIR, "app.asar");
const MANIFEST_PATH = path.join(DIST_DIR, "update.json");

function main() {
  const args = process.argv.slice(2);
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, "utf8"));

  if (args[0] && /^\d+\.\d+\.\d+/.test(args[0])) {
    pkg.version = args[0].replace(/^v/i, "");
    fs.writeFileSync(PKG_PATH, JSON.stringify(pkg, null, 2) + "\n", "utf8");
    console.log(`[ShardCord Release] Bumped package.json version to v${pkg.version}`);
  }

  const notes = args[1] || `ShardCord v${pkg.version} release`;
  const asarUrl = args[2] || `https://YOUR-HOST-OR-GITHUB-RELEASE/app.asar`;

  execFileSync(process.execPath, [path.join(ROOT_DIR, "installer", "cli.js"), "build"], {
    stdio: "inherit",
  });

  const asarBuf = fs.readFileSync(ASAR_PATH);
  const sha256 = crypto.createHash("sha256").update(asarBuf).digest("hex");

  const manifest = {
    app: "ShardCord",
    version: pkg.version,
    notes,
    asarUrl,
    sha256,
    size: asarBuf.length,
    publishedAt: new Date().toISOString(),
  };

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  console.log(`\n[ShardCord Release] Created update manifest: ${MANIFEST_PATH}`);
  console.log(`  Version : v${manifest.version}`);
  console.log(`  Size    : ${manifest.size} bytes`);
  console.log(`  SHA-256 : ${manifest.sha256}`);
  console.log(`\nHow to publish so Discord detects it automatically:`);
  console.log(`  1. Upload BOTH dist/app.asar and dist/update.json to a GitHub Release or static host.`);
  console.log(`  2. Make sure "asarUrl" in update.json points to the direct download URL of app.asar.`);
  console.log(`  3. Paste the direct URL of update.json into Discord -> ShardCord -> Updates -> Update Manifest URL.`);
  console.log(`  4. Any Discord running ShardCord will auto-detect and offer one-click Download & Install!\n`);
}

main();
