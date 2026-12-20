"use strict";

const fs = require("fs");
const path = require("path");

/**
 * Pure JavaScript Electron ASAR packer & reader (zero external dependencies).
 * Implements Chromium's Pickle header layout expected by Electron.
 */

function align4(n) {
  return (n + 3) & ~3;
}

/**
 * Recursively collects files under a virtual map { "relative/posix/path": Buffer }.
 * Returns { headerJson, buffers }.
 */
function buildAsarFromFiles(filesMap) {
  const root = { files: {} };
  const buffers = [];
  let offset = 0;

  const sortedPaths = Object.keys(filesMap).sort();
  for (const relPath of sortedPaths) {
    const normalized = relPath.replace(/\\/g, "/").replace(/^\/+/, "");
    const parts = normalized.split("/");
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!node.files[part]) {
        node.files[part] = { files: {} };
      }
      node = node.files[part];
    }
    const fileName = parts[parts.length - 1];
    const data = Buffer.isBuffer(filesMap[relPath])
      ? filesMap[relPath]
      : Buffer.from(filesMap[relPath], "utf8");

    node.files[fileName] = {
      size: data.length,
      offset: String(offset),
    };
    buffers.push(data);
    offset += data.length;
  }

  const headerStr = JSON.stringify(root);
  const headerStrBuf = Buffer.from(headerStr, "utf8");
  const headerStrLen = headerStrBuf.length;
  const headerStrPaddedLen = align4(headerStrLen);

  // Chromium pickle framing:
  // [0..4]   uint32LE(4) — size of the first pickle payload
  // [4..8]   uint32LE(4 + 4 + headerStrPaddedLen) — header pickle total size
  // [8..12]  uint32LE(4 + headerStrPaddedLen) — header payload size
  // [12..16] uint32LE(headerStrLen) — JSON string byte length
  // [16..]   JSON string + zero padding to 4 bytes
  const header = Buffer.alloc(16 + headerStrPaddedLen, 0);
  header.writeUInt32LE(4, 0);
  header.writeUInt32LE(8 + headerStrPaddedLen, 4);
  header.writeUInt32LE(4 + headerStrPaddedLen, 8);
  header.writeUInt32LE(headerStrLen, 12);
  headerStrBuf.copy(header, 16);

  return Buffer.concat([header, ...buffers]);
}

function writeAsar(outputPath, filesMap) {
  const dir = path.dirname(outputPath);
  fs.mkdirSync(dir, { recursive: true });
  const archive = buildAsarFromFiles(filesMap);
  fs.writeFileSync(outputPath, archive);
  return { outputPath, size: archive.length, files: Object.keys(filesMap).length };
}

/**
 * Reads and parses the header JSON of an existing ASAR archive.
 */
function readAsarHeader(asarPath) {
  const fd = fs.openSync(asarPath, "r");
  try {
    const prefix = Buffer.alloc(16);
    fs.readSync(fd, prefix, 0, 16, 0);
    const magic = prefix.readUInt32LE(0);
    if (magic !== 4) {
      throw new Error(`Invalid ASAR magic header (${magic}) in ${asarPath}`);
    }
    const headerStrLen = prefix.readUInt32LE(12);
    const headerBuf = Buffer.alloc(headerStrLen);
    fs.readSync(fd, headerBuf, 0, headerStrLen, 16);
    const header = JSON.parse(headerBuf.toString("utf8"));
    const payloadOffset = 8 + prefix.readUInt32LE(4);
    return { header, payloadOffset };
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * Extracts a single file from an ASAR archive into a Buffer.
 */
function readFileFromAsar(asarPath, relPath) {
  const { header, payloadOffset } = readAsarHeader(asarPath);
  const parts = relPath.replace(/\\/g, "/").replace(/^\/+/, "").split("/");
  let node = header;
  for (const part of parts) {
    if (!node.files || !node.files[part]) return null;
    node = node.files[part];
  }
  if (typeof node.offset === "undefined" || typeof node.size === "undefined") {
    return null;
  }
  const fd = fs.openSync(asarPath, "r");
  try {
    const buf = Buffer.alloc(node.size);
    fs.readSync(fd, buf, 0, node.size, payloadOffset + Number(node.offset));
    return buf;
  } finally {
    fs.closeSync(fd);
  }
}

function listAsarFiles(asarPath) {
  const { header } = readAsarHeader(asarPath);
  const results = [];
  function walk(node, prefix) {
    if (!node.files) return;
    for (const [name, entry] of Object.entries(node.files)) {
      const full = prefix ? `${prefix}/${name}` : name;
      if (entry.files) {
        walk(entry, full);
      } else {
        results.push({ path: full, size: entry.size });
      }
    }
  }
  walk(header, "");
  return results;
}

module.exports = {
  buildAsarFromFiles,
  writeAsar,
  readAsarHeader,
  readFileFromAsar,
  listAsarFiles,
};
