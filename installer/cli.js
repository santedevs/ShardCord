"use strict";

/**
 * ShardCord Installer & Build CLI
 *
 * Usage:
 *   node installer/cli.js build              -> builds dist/app.asar locally
 *   node installer/cli.js status             -> inspects Discord installs & ShardCord status
 *   node installer/cli.js install [--force]  -> installs ShardCord into Discord
 *   node installer/cli.js uninstall          -> restores original Discord app.asar
 */

const fs = require("fs");
const path = require("path");
const { writeAsar, readFileFromAsar } = require("../src/lib/asar");
const { BUILTIN_THEMES, EXAMPLE_CUSTOM_THEME } = require("../src/themes/builtin");

const ROOT_DIR = path.resolve(__dirname, "..");
const VERSION = require(path.join(ROOT_DIR, "package.json")).version || "2.0.0";
const BACKUP_ASAR_NAME = "_shardcord_app.asar";

const CHANNELS = [
  { key: "stable", label: "Discord (Stable)", folder: "Discord" },
  { key: "ptb", label: "Discord PTB", folder: "DiscordPTB" },
  { key: "canary", label: "Discord Canary", folder: "DiscordCanary" },
  { key: "dev", label: "Discord Development", folder: "DiscordDevelopment" },
];

function getDataDir() {
  const appData = process.env.APPDATA || path.join(require("os").homedir(), "AppData", "Roaming");
  return path.join(appData, "ShardCord");
}

function getThemesDir() {
  return path.join(getDataDir(), "themes");
}

function compareVersions(a, b) {
  const pa = a.replace(/^app-/, "").split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^app-/, "").split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pb[i] || 0) - (pa[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function findDiscordInstalls(channelFilter) {
  const localAppData =
    process.env.LOCALAPPDATA || path.join(require("os").homedir(), "AppData", "Local");
  const found = [];

  for (const ch of CHANNELS) {
    if (channelFilter && ch.key !== channelFilter) continue;
    const baseDir = path.join(localAppData, ch.folder);
    if (!fs.existsSync(baseDir)) continue;

    let appDirs = [];
    try {
      appDirs = fs
        .readdirSync(baseDir)
        .filter((d) => /^app-\d+/.test(d) && fs.statSync(path.join(baseDir, d)).isDirectory())
        .sort(compareVersions);
    } catch {
      continue;
    }
    if (!appDirs.length) continue;

    const latestApp = appDirs[0];
    const resourcesDir = path.join(baseDir, latestApp, "resources");
    if (!fs.existsSync(resourcesDir)) continue;

    const appAsar = path.join(resourcesDir, "app.asar");
    const backupAsar = path.join(resourcesDir, BACKUP_ASAR_NAME);
    const otherBackups = fs
      .readdirSync(resourcesDir)
      .filter((f) => f.endsWith(".app.asar") && f !== BACKUP_ASAR_NAME && f !== "_sandcord_app.asar");

    let shardcordInstalled = false;
    if (fs.existsSync(appAsar)) {
      try {
        const pkgBuf = readFileFromAsar(appAsar, "package.json");
        if (pkgBuf) {
          const pkg = JSON.parse(pkgBuf.toString("utf8"));
          shardcordInstalled = pkg.name === "shardcord";
        }
      } catch {
        // leave false
      }
    }

    found.push({
      channel: ch.key,
      label: ch.label,
      baseDir,
      version: latestApp.replace(/^app-/, ""),
      resourcesDir,
      appAsar,
      backupAsar,
      hasBackup: fs.existsSync(backupAsar),
      otherBackups,
      shardcordInstalled,
    });
  }

  return found;
}

function buildShardCordAsar(outputPath, originalAsarName = BACKUP_ASAR_NAME) {
  const pkgJson = JSON.stringify({ name: "shardcord", version: VERSION, main: "index.js" }, null, 2);
  const configJson = JSON.stringify(
    {
      version: VERSION,
      originalAsar: originalAsarName,
      updateUrl: "",
      builtAt: new Date().toISOString(),
    },
    null,
    2
  );

  const filesMap = {
    "package.json": pkgJson,
    "shardcord.config.json": configJson,
    "builtin-themes.json": JSON.stringify(BUILTIN_THEMES, null, 2),
    "index.js": fs.readFileSync(path.join(ROOT_DIR, "src", "injector", "index.js")),
    "preload.js": fs.readFileSync(path.join(ROOT_DIR, "src", "preload", "index.js")),
    "renderer/shardcord-plugins.js": fs.readFileSync(path.join(ROOT_DIR, "src", "renderer", "shardcord-plugins.js")),
    "renderer/shardcord.js": fs.readFileSync(path.join(ROOT_DIR, "src", "renderer", "shardcord.js")),
    "renderer/shardcord.css": fs.readFileSync(path.join(ROOT_DIR, "src", "renderer", "shardcord.css")),
  };

  return writeAsar(outputPath, filesMap);
}

function ensureUserDataSeeded() {
  const dataDir = getDataDir();
  const themesDir = getThemesDir();
  fs.mkdirSync(themesDir, { recursive: true });

  const examplePath = path.join(themesDir, "example-custom.theme.css");
  if (!fs.existsSync(examplePath)) {
    fs.writeFileSync(examplePath, EXAMPLE_CUSTOM_THEME, "utf8");
  }

  const settingsPath = path.join(dataDir, "settings.json");
  if (!fs.existsSync(settingsPath)) {
    fs.writeFileSync(
      settingsPath,
      JSON.stringify(
        {
          enabledThemes: ["builtin:shard-blue"],
          quickCssEnabled: true,
          quickCss: "",
          autoCheckUpdates: true,
          quickDrawerShortcut: true,
          updateUrl: "",
        },
        null,
        2
      ),
      "utf8"
    );
  }
}

function cmdBuild() {
  const out = path.join(ROOT_DIR, "dist", "app.asar");
  const info = buildShardCordAsar(out);
  console.log(`[ShardCord] Built ${info.outputPath} (${info.files} files, ${info.size} bytes)`);
}

function cmdStatus(channelFilter) {
  const installs = findDiscordInstalls(channelFilter);
  console.log(`\nShardCord v${VERSION} — Status`);
  console.log(`Themes folder: ${getThemesDir()}\n`);

  if (!installs.length) {
    console.log("No Discord installations found in %LOCALAPPDATA%.");
    return;
  }

  for (const inst of installs) {
    console.log(`• ${inst.label} (${inst.version})`);
    console.log(`  Resources : ${inst.resourcesDir}`);
    console.log(`  ShardCord : ${inst.shardcordInstalled ? "INSTALLED" : "Not installed"}`);
    if (inst.hasBackup) console.log(`  Backup    : ${BACKUP_ASAR_NAME} (present)`);
    if (inst.otherBackups.length) console.log(`  Other mod : Detected ${inst.otherBackups.join(", ")}`);
    console.log("");
  }
}

function cmdInstall(channelFilter, args) {
  const installs = findDiscordInstalls(channelFilter);
  if (!installs.length) {
    console.error("[ShardCord] No Discord installation found.");
    process.exit(1);
  }

  const target = installs[0];
  console.log(`[ShardCord] Target: ${target.label} ${target.version}`);
  console.log(`[ShardCord] Path  : ${target.resourcesDir}`);

  // If upgrading from SandCord, reuse SandCord's backup cleanly!
  const oldSandcordBackup = path.join(target.resourcesDir, "_sandcord_app.asar");
  if (!target.hasBackup && fs.existsSync(oldSandcordBackup)) {
    fs.copyFileSync(oldSandcordBackup, target.backupAsar);
    target.hasBackup = true;
    console.log(`[ShardCord] Migrated existing backup _sandcord_app.asar -> ${BACKUP_ASAR_NAME}`);
  }

  let origName = BACKUP_ASAR_NAME;
  if (args.includes("--force") && target.otherBackups.length === 1) {
    origName = target.otherBackups[0];
    console.log(`[ShardCord] Using original archive: ${origName}`);
  } else if (!target.hasBackup && fs.existsSync(target.appAsar) && !target.shardcordInstalled) {
    fs.copyFileSync(target.appAsar, target.backupAsar);
    console.log(`[ShardCord] Backed up original app.asar -> ${BACKUP_ASAR_NAME}`);
  }

  const tempOut = path.join(target.resourcesDir, ".shardcord-tmp.asar");
  buildShardCordAsar(tempOut, origName);

  try {
    fs.renameSync(tempOut, target.appAsar);
  } catch (err) {
    if (fs.existsSync(tempOut)) fs.unlinkSync(tempOut);
    console.error("\n[ShardCord] Failed to replace app.asar. Make sure Discord is closed!");
    console.error("  Error:", err.message);
    process.exit(1);
  }

  ensureUserDataSeeded();
  console.log(`\n[ShardCord] Installed successfully into ${target.label}!`);
  console.log(`[ShardCord] Themes folder: ${getThemesDir()}`);
  console.log(`[ShardCord] Restart Discord and open User Settings -> ShardCord -> Themes / Plugins / Updates.\n`);
}

function cmdUninstall(channelFilter) {
  const installs = findDiscordInstalls(channelFilter);
  if (!installs.length) {
    console.error("[ShardCord] No Discord installation found.");
    process.exit(1);
  }

  const target = installs[0];
  if (!target.hasBackup) {
    console.error(`[ShardCord] No ShardCord backup (${BACKUP_ASAR_NAME}) found.`);
    process.exit(1);
  }

  try {
    fs.copyFileSync(target.backupAsar, target.appAsar);
    fs.unlinkSync(target.backupAsar);
  } catch (err) {
    console.error("\n[ShardCord] Failed to restore app.asar. Make sure Discord is closed!");
    console.error("  Error:", err.message);
    process.exit(1);
  }

  console.log(`[ShardCord] Uninstalled cleanly from ${target.label}.`);
}

function main() {
  const args = process.argv.slice(2);
  const cmd = (args[0] || "status").toLowerCase();
  const chIdx = args.indexOf("--channel");
  const channelFilter = chIdx !== -1 ? args[chIdx + 1] : null;

  switch (cmd) {
    case "build":
      cmdBuild();
      break;
    case "status":
      cmdStatus(channelFilter);
      break;
    case "install":
      cmdInstall(channelFilter, args);
      break;
    case "uninstall":
      cmdUninstall(channelFilter);
      break;
    default:
      console.log("Usage: node installer/cli.js <build|status|install|uninstall> [--channel stable|ptb|canary|dev] [--chain|--force]");
      process.exit(1);
  }
}

main();
