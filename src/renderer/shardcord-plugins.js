(() => {
  "use strict";

  if (window.__SHARDCORD_PLUGINS_LOADED__) return;
  window.__SHARDCORD_PLUGINS_LOADED__ = true;

  const STORAGE_KEY_PLUGINS = "shardcord_plugins_v2";
  const DEFAULT_PLUGIN_STATE = {
    enabled: {
      nitroEmoji: true,
      dmCategories: true,
    },
    nitroEmoji: {
      size: 48,
      forceGif: true,
      copyFallback: true,
      unlockPicker: true,
      collectEmojis: true,
      collected: [],
    },
    dmCategories: {
      categories: [
        { id: "cat-favorites", name: "Favorites", color: "#4b83d8", collapsed: false, users: [] },
        { id: "cat-friends", name: "Close Friends", color: "#5ba3a8", collapsed: false, users: [] },
      ],
    },
  };

  const PRESET_COLORS = [
    "#4b83d8",
    "#5ba3a8",
    "#6b7fd7",
    "#4e9a6f",
    "#c9974c",
    "#c96b6b",
    "#8e7cc3",
    "#7c8ea6",
  ];

  const PLUGIN_DEFS = [
    {
      id: "nitroEmoji",
      name: "Nitro Emoji Unlock",
      author: "ShardCord",
      version: "2.0.0",
      tags: ["Nitro", "Emojis", "GIF"],
      description:
        "Use Nitro-locked custom and animated emojis as direct .gif / .png links. Auto-collects emojis and adds Ctrl+Shift+E Quick Picker.",
    },
    {
      id: "dmCategories",
      name: "DM Categories",
      author: "ShardCord",
      version: "2.0.0",
      tags: ["DMs", "Organize", "Colors"],
      description:
        "Create collapsible categories with custom names and colors directly under Direct Messages. Pinned users move out of the main DM list cleanly.",
    },
  ];

  const native = window.ShardCordNative || null;
  let pluginState = deepClone(DEFAULT_PLUGIN_STATE);
  let lastCategoriesSig = "";
  let observerRef = null;
  let isMutatingOwnDom = false;
  let refreshTimer = null;
  let onStateChangeCallbacks = [];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    document.querySelectorAll(".shardcord-toast").forEach((el) => el.remove());
    const toast = document.createElement("div");
    toast.className = "shardcord-toast";
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  function computeCategoriesSignature() {
    const enabled = pluginState.enabled.dmCategories ? "1" : "0";
    const cats = pluginState.dmCategories.categories || [];
    return (
      enabled +
      "|" +
      cats
        .map(
          (c) =>
            `${c.id}:${c.name}:${c.color}:${c.collapsed ? 1 : 0}:${(c.users || [])
              .map((u) => `${u.id}:${u.name}`)
              .join(",")}`
        )
        .join(";")
    );
  }

  async function loadPluginState() {
    if (native) {
      try {
        const res = await native.getState();
        const saved = res && res.settings && res.settings.plugins;
        if (saved) mergePluginState(saved);
      } catch {
        // use defaults
      }
    } else {
      try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY_PLUGINS) || "null");
        if (raw) mergePluginState(raw);
      } catch {
        // use defaults
      }
    }
    notifyChange();
  }

  function mergePluginState(saved) {
    if (saved.enabled) {
      pluginState.enabled = Object.assign({}, DEFAULT_PLUGIN_STATE.enabled, saved.enabled);
    }
    if (saved.nitroEmoji) {
      pluginState.nitroEmoji = Object.assign({}, DEFAULT_PLUGIN_STATE.nitroEmoji, saved.nitroEmoji);
      if (!Array.isArray(pluginState.nitroEmoji.collected)) pluginState.nitroEmoji.collected = [];
    }
    if (saved.dmCategories && Array.isArray(saved.dmCategories.categories)) {
      pluginState.dmCategories.categories = saved.dmCategories.categories;
    }
  }

  async function savePluginState() {
    if (native) {
      try {
        const res = await native.getState();
        const nextSettings = Object.assign({}, (res && res.settings) || {}, {
          plugins: deepClone(pluginState),
        });
        await native.saveState(nextSettings);
      } catch (err) {
        console.error("[ShardCord Plugins] Failed to save:", err);
      }
    } else {
      localStorage.setItem(STORAGE_KEY_PLUGINS, JSON.stringify(pluginState));
    }
    notifyChange();
    refreshAllPlugins(true);
  }

  function notifyChange() {
    onStateChangeCallbacks.forEach((fn) => {
      try {
        fn(pluginState);
      } catch {
        // ignore
      }
    });
  }

  // =========================================================================
  // PLUGIN 1: NITRO EMOJI UNLOCK (Send as GIF / PNG)
  // =========================================================================
  function parseEmojiUrl(src) {
    if (!src) return null;
    const match = String(src).match(/cdn\.discordapp\.com\/emojis\/(\d{15,22})\.(gif|webp|png)(\?[^"'\s]*)?/i);
    if (!match) return null;
    const id = match[1];
    const ext = match[2].toLowerCase();
    const query = match[3] || "";
    const animated = ext === "gif" || /animated=true/i.test(query);
    return { id, ext, animated };
  }

  function buildEmojiSendUrl(emoji) {
    const cfg = pluginState.nitroEmoji;
    const size = [48, 64, 96, 128].includes(Number(cfg.size)) ? Number(cfg.size) : 48;
    const useGif = emoji.animated && cfg.forceGif !== false;
    return `https://cdn.discordapp.com/emojis/${emoji.id}.${useGif ? "gif" : "png"}?size=${size}&quality=lossless`;
  }

  function insertTextIntoComposer(text) {
    const editor =
      document.querySelector('[role="textbox"][contenteditable="true"]') ||
      document.querySelector('textarea:not([class*="shardcord"])');
    if (editor) {
      editor.focus();
      try {
        if (editor.tagName === "TEXTAREA") {
          const s = editor.selectionStart || editor.value.length;
          const e = editor.selectionEnd || editor.value.length;
          editor.value = editor.value.slice(0, s) + text + editor.value.slice(e);
          editor.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        }
        if (document.execCommand("insertText", false, text)) return true;
      } catch {
        // fallback
      }
    }
    if (pluginState.nitroEmoji.copyFallback && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
      return "copied";
    }
    return false;
  }

  function sendEmojiAsGif(emoji) {
    const url = buildEmojiSendUrl(emoji);
    const res = insertTextIntoComposer(url + " ");
    if (res === true) showToast(`Inserted :${emoji.name}: as ${emoji.animated ? "GIF" : "image"} link`);
    else if (res === "copied") showToast(`Copied :${emoji.name}: URL to clipboard`);
    else showToast(url);
  }

  let collectSaveTimer = null;
  function collectEmoji(id, name, animated) {
    if (!pluginState.enabled.nitroEmoji || !pluginState.nitroEmoji.collectEmojis) return;
    const list = pluginState.nitroEmoji.collected;
    if (list.some((e) => e.id === id)) return;
    list.unshift({
      id,
      name: String(name || "emoji").replace(/:/g, ""),
      animated: !!animated,
      url: `https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}?size=48&quality=lossless`,
    });
    if (list.length > 500) list.length = 500;
    clearTimeout(collectSaveTimer);
    collectSaveTimer = setTimeout(() => {
      if (native) {
        native.getState().then((res) => {
          const next = Object.assign({}, (res && res.settings) || {}, {
            plugins: deepClone(pluginState),
          });
          native.saveState(next);
        });
      } else {
        localStorage.setItem(STORAGE_KEY_PLUGINS, JSON.stringify(pluginState));
      }
    }, 2500);
  }

  function unlockEmojiPickerNodes() {
    if (!pluginState.enabled.nitroEmoji) return;
    // Fast path: only scan inside an open emoji picker when present
    const picker = document.querySelector('[class*="emojiPicker_"], [id*="emoji-picker"]');
    if (!picker) return;

    const imgs = picker.querySelectorAll('img[src*="cdn.discordapp.com/emojis/"]:not([data-sc-e])');
    for (const img of imgs) {
      img.setAttribute("data-sc-e", "1");
      const info = parseEmojiUrl(img.src);
      if (!info) continue;
      const altName = (img.alt || img.getAttribute("aria-label") || "emoji").replace(/:/g, "").trim();
      collectEmoji(info.id, altName, info.animated);

      if (!pluginState.nitroEmoji.unlockPicker) continue;
      img.style.filter = "none";
      img.style.opacity = "1";
      const lockedParent = img.closest('[class*="emojiItemDisabled_"], [class*="disabled_"], [aria-disabled="true"]');
      if (lockedParent) {
        lockedParent.style.filter = "none";
        lockedParent.style.opacity = "1";
        lockedParent.style.cursor = "pointer";
        lockedParent.setAttribute("data-shardcord-unlocked-emoji", "1");
      }

      img.addEventListener(
        "click",
        (e) => {
          if (!pluginState.enabled.nitroEmoji) return;
          const isLocked = !!img.closest('[data-shardcord-unlocked-emoji="1"], [class*="emojiItemDisabled_"]');
          if (isLocked || e.shiftKey) {
            e.preventDefault();
            e.stopPropagation();
            sendEmojiAsGif({ id: info.id, name: altName, animated: info.animated });
          }
        },
        true
      );
    }
  }

  function openQuickEmojiPicker() {
    const existing = document.getElementById("shardcord-emoji-modal");
    if (existing) {
      existing.remove();
      return;
    }

    const backdrop = document.createElement("div");
    backdrop.id = "shardcord-emoji-modal";
    backdrop.className = "shardcord-modal-backdrop";

    let query = "";
    function render() {
      const list = (pluginState.nitroEmoji.collected || []).filter((e) =>
        !query ? true : (e.name || "").toLowerCase().includes(query)
      );
      backdrop.innerHTML = `
        <div class="shardcord-modal" style="width:min(600px,100%);">
          <div class="shardcord-modal-header">
            <h3>Nitro Emoji Unlock — Send as GIF</h3>
            <button class="shardcord-btn shardcord-btn-sm" data-close>✕</button>
          </div>
          <div class="shardcord-modal-body">
            <div style="display:flex;gap:8px;align-items:center;">
              <input class="shardcord-input" data-emoji-search placeholder="Search collected emojis..." value="${esc(query)}" />
              <select class="shardcord-input" style="width:100px;" data-emoji-size>
                ${[48, 64, 96, 128]
                  .map((s) => `<option value="${s}" ${Number(pluginState.nitroEmoji.size) === s ? "selected" : ""}>${s}px</option>`)
                  .join("")}
              </select>
            </div>
            <div style="font-size:12px;color:var(--sc-muted);">
              Click any emoji to insert it as a direct ${pluginState.nitroEmoji.forceGif !== false ? ".gif / .png" : ".png"} link. (${list.length} saved)
            </div>
            <div class="shardcord-emoji-grid">
              ${
                list.length
                  ? list
                      .map(
                        (e) => `
                          <button class="shardcord-emoji-tile" data-pick-emoji="${esc(e.id)}" title=":${esc(e.name)}:${e.animated ? " (GIF)" : ""}">
                            <img src="${esc(e.url)}" alt="${esc(e.name)}" loading="lazy" />
                            <span>${esc(e.name)}</span>
                            ${e.animated ? `<em class="shardcord-gif-pill">GIF</em>` : ""}
                          </button>
                        `
                      )
                      .join("")
                  : `<div class="shardcord-empty" style="grid-column:1/-1;padding:24px;">No custom emojis collected yet. Open Discord's emoji picker to collect them automatically.</div>`
              }
            </div>
          </div>
        </div>
      `;

      backdrop.querySelector("[data-close]")?.addEventListener("click", () => backdrop.remove());
      const search = backdrop.querySelector("[data-emoji-search]");
      search?.addEventListener("input", (ev) => {
        query = ev.target.value.trim().toLowerCase();
        const pos = ev.target.selectionStart;
        render();
        const next = backdrop.querySelector("[data-emoji-search]");
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      });
      backdrop.querySelector("[data-emoji-size]")?.addEventListener("change", async (ev) => {
        pluginState.nitroEmoji.size = Number(ev.target.value);
        await savePluginState();
      });
      backdrop.querySelectorAll("[data-pick-emoji]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const emoji = pluginState.nitroEmoji.collected.find((x) => x.id === btn.getAttribute("data-pick-emoji"));
          if (emoji) {
            sendEmojiAsGif(emoji);
            backdrop.remove();
          }
        });
      });
    }

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.remove();
    });
    render();
    document.body.appendChild(backdrop);
  }

  // =========================================================================
  // PLUGIN 2: DM CATEGORIES (fast, zero-lag, moves pinned users cleanly)
  // =========================================================================
  function findDmListContainer() {
    return (
      document.querySelector('nav[aria-label*="Direct Messages"] [class*="scroller_"]') ||
      document.querySelector('[class*="privateChannels_"] [class*="scroller_"]') ||
      document.querySelector('[data-shardcord-dm-list]') ||
      document.querySelector('nav[aria-label*="Direct Messages"]')
    );
  }

  function findDmHeaderInsertPoint(container) {
    const candidates = container.querySelectorAll("h2, h3, span, div");
    for (const el of candidates) {
      if (el.id === "shardcord-dm-categories" || el.closest("#shardcord-dm-categories")) continue;
      if (el.children.length > 2) continue;
      if ((el.textContent || "").trim().toLowerCase() !== "direct messages") continue;

      let row = el;
      while (row && row.parentElement && row.parentElement !== container) {
        const pt = row.parentElement.tagName;
        const pr = row.parentElement.getAttribute("role");
        if (pt === "UL" || pr === "list") return { parent: row.parentElement, after: row };
        row = row.parentElement;
      }
      if (row && row.parentElement === container) return { parent: container, after: row };
    }
    return { parent: container, after: null };
  }

  function extractDmUserInfo(rowEl) {
    const link = rowEl.matches('a[href*="/channels/@me/"]')
      ? rowEl
      : rowEl.querySelector('a[href*="/channels/@me/"]');
    const href = link ? link.getAttribute("href") || "" : "";
    const idMatch = href.match(/\/channels\/@me\/(\d+)/);
    const id = idMatch ? idMatch[1] : href || (rowEl.textContent || "").trim().slice(0, 32);

    const nameEl =
      rowEl.querySelector('[class*="name_"]') ||
      rowEl.querySelector('[class*="username_"]') ||
      link ||
      rowEl;
    const name = (nameEl.textContent || "User").trim();
    const img = rowEl.querySelector('img[class*="avatar_"], img');
    return { id, name, avatar: img ? img.src : "", href };
  }

  function getPinnedSets() {
    const ids = new Set();
    const hrefs = new Set();
    for (const cat of pluginState.dmCategories.categories || []) {
      for (const u of cat.users || []) {
        if (u.id) ids.add(String(u.id));
        if (u.href) hrefs.add(String(u.href));
      }
    }
    return { ids, hrefs };
  }

  function syncDmRowsAndHidePinned(container) {
    if (!container) return;
    const enabled = !!pluginState.enabled.dmCategories;
    const pinned = enabled ? getPinnedSets() : { ids: new Set(), hrefs: new Set() };

    const links = container.querySelectorAll('a[href*="/channels/@me/"]');
    for (const row of links) {
      if (row.closest("#shardcord-dm-categories")) continue;
      const href = row.getAttribute("href") || "";
      if (!/\/channels\/@me\/\d+/.test(href)) continue;

      const user = extractDmUserInfo(row);
      const isPinned = enabled && (pinned.ids.has(String(user.id)) || pinned.hrefs.has(String(user.href)));
      const wrapper = row.closest('li, [role="listitem"]') || row;

      if (isPinned) {
        if (wrapper.style.display !== "none") {
          wrapper.style.display = "none";
          wrapper.setAttribute("data-shardcord-hidden-dm", "1");
        }
      } else if (wrapper.hasAttribute("data-shardcord-hidden-dm")) {
        wrapper.style.display = "";
        wrapper.removeAttribute("data-shardcord-hidden-dm");
      }

      if (enabled && !row.hasAttribute("data-sc-pin")) {
        row.setAttribute("data-sc-pin", "1");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "shardcord-dm-pin-btn";
        btn.title = "Move to DM Category (ShardCord)";
        btn.textContent = "Pin";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          openPinMenu(extractDmUserInfo(row), btn.getBoundingClientRect());
        });
        if (getComputedStyle(row).position === "static") row.style.position = "relative";
        row.appendChild(btn);
      } else if (!enabled && row.hasAttribute("data-sc-pin")) {
        row.removeAttribute("data-sc-pin");
        row.querySelector(".shardcord-dm-pin-btn")?.remove();
      }
    }
  }

  function openPinMenu(userInfo, anchorRect) {
    document.querySelectorAll(".shardcord-pin-menu").forEach((el) => el.remove());
    const menu = document.createElement("div");
    menu.className = "shardcord-pin-menu";
    menu.style.left = `${Math.min(anchorRect.left, window.innerWidth - 220)}px`;
    menu.style.top = `${Math.min(anchorRect.bottom + 4, window.innerHeight - 260)}px`;

    const cats = pluginState.dmCategories.categories || [];
    menu.innerHTML = `
      <div class="shardcord-pin-menu-title">Move "${esc(userInfo.name)}"</div>
      ${
        cats.length
          ? cats
              .map((cat) => {
                const pinned = (cat.users || []).some((u) => u.id === userInfo.id);
                return `
                  <button class="shardcord-pin-menu-item" data-pin-cat="${esc(cat.id)}">
                    <span class="shardcord-color-dot" style="background:${esc(cat.color)};"></span>
                    <span style="flex:1;text-align:left;">${esc(cat.name)}</span>
                    <span style="font-size:11px;opacity:0.8;">${pinned ? "✓ Remove" : "Move"}</span>
                  </button>
                `;
              })
              .join("")
          : `<div style="padding:6px 8px;font-size:12px;color:var(--sc-muted);">No categories yet</div>`
      }
      <div class="shardcord-sidebar-divider" style="margin:5px 4px;"></div>
      <button class="shardcord-pin-menu-item" data-new-cat>
        <span style="color:var(--sc-accent);font-weight:700;">+</span>
        <span>New Category...</span>
      </button>
    `;

    menu.querySelectorAll("[data-pin-cat]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const catId = btn.getAttribute("data-pin-cat");
        const cat = pluginState.dmCategories.categories.find((c) => c.id === catId);
        if (!cat) return;
        cat.users = cat.users || [];
        const idx = cat.users.findIndex((u) => u.id === userInfo.id);
        if (idx !== -1) {
          cat.users.splice(idx, 1);
          showToast(`Moved ${userInfo.name} back to Direct Messages`);
        } else {
          for (const other of pluginState.dmCategories.categories) {
            if (other.id !== cat.id && Array.isArray(other.users)) {
              other.users = other.users.filter((u) => u.id !== userInfo.id);
            }
          }
          cat.users.push(userInfo);
          showToast(`Moved ${userInfo.name} to ${cat.name}`);
        }
        menu.remove();
        await savePluginState();
      });
    });

    menu.querySelector("[data-new-cat]")?.addEventListener("click", () => {
      menu.remove();
      openCategoryModal(null, userInfo);
    });

    setTimeout(() => {
      const dismiss = (e) => {
        if (!menu.contains(e.target)) {
          menu.remove();
          document.removeEventListener("mousedown", dismiss, true);
        }
      };
      document.addEventListener("mousedown", dismiss, true);
    }, 10);

    document.body.appendChild(menu);
  }

  function openCategoryModal(existingCat = null, autoPinUser = null) {
    const backdrop = document.createElement("div");
    backdrop.className = "shardcord-modal-backdrop";
    let chosenColor = existingCat ? existingCat.color : PRESET_COLORS[0];

    backdrop.innerHTML = `
      <div class="shardcord-modal" style="width:min(420px,100%);">
        <div class="shardcord-modal-header">
          <h3>${existingCat ? "Edit DM Category" : "Create DM Category"}</h3>
          <button class="shardcord-btn shardcord-btn-sm" data-close>✕</button>
        </div>
        <div class="shardcord-modal-body">
          <div class="shardcord-field">
            <label>Category Name</label>
            <input class="shardcord-input" data-cat-name value="${esc(existingCat ? existingCat.name : "")}" placeholder="e.g. Squad, Work, VIP..." />
          </div>
          <div class="shardcord-field">
            <label>Category Color</label>
            <div class="shardcord-color-row">
              <input type="color" data-cat-color value="${esc(chosenColor)}" />
              <input class="shardcord-input" data-cat-color-hex value="${esc(chosenColor)}" />
            </div>
            <div style="display:flex;gap:7px;margin-top:6px;flex-wrap:wrap;">
              ${PRESET_COLORS.map(
                (c) =>
                  `<button type="button" data-swatch="${c}" style="width:22px;height:22px;border-radius:5px;background:${c};border:1px solid rgba(255,255,255,0.2);cursor:pointer;"></button>`
              ).join("")}
            </div>
          </div>
        </div>
        <div class="shardcord-modal-footer">
          <button class="shardcord-btn" data-close>Cancel</button>
          <button class="shardcord-btn shardcord-btn-primary" data-save>${existingCat ? "Save" : "Create"}</button>
        </div>
      </div>
    `;

    const picker = backdrop.querySelector("[data-cat-color]");
    const hex = backdrop.querySelector("[data-cat-color-hex]");
    picker.addEventListener("input", () => {
      chosenColor = picker.value;
      hex.value = chosenColor;
    });
    hex.addEventListener("input", () => {
      chosenColor = hex.value;
      if (/^#[0-9a-f]{6}$/i.test(chosenColor)) picker.value = chosenColor;
    });
    backdrop.querySelectorAll("[data-swatch]").forEach((sw) => {
      sw.addEventListener("click", () => {
        chosenColor = sw.getAttribute("data-swatch");
        picker.value = chosenColor;
        hex.value = chosenColor;
      });
    });

    backdrop.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => backdrop.remove()));
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.remove();
    });

    backdrop.querySelector("[data-save]").addEventListener("click", async () => {
      const name = (backdrop.querySelector("[data-cat-name]").value || "").trim();
      if (!name) return showToast("Enter a category name");
      if (existingCat) {
        existingCat.name = name;
        existingCat.color = chosenColor;
        showToast(`Updated "${name}"`);
      } else {
        if (autoPinUser) {
          for (const other of pluginState.dmCategories.categories) {
            other.users = (other.users || []).filter((u) => u.id !== autoPinUser.id);
          }
        }
        pluginState.dmCategories.categories.push({
          id: `cat-${Date.now()}`,
          name,
          color: chosenColor,
          collapsed: false,
          users: autoPinUser ? [autoPinUser] : [],
        });
        showToast(autoPinUser ? `Created "${name}" & moved ${autoPinUser.name}` : `Created "${name}"`);
      }
      backdrop.remove();
      await savePluginState();
    });

    document.body.appendChild(backdrop);
    setTimeout(() => backdrop.querySelector("[data-cat-name]")?.focus(), 20);
  }

  function renderDmCategoriesSection(force = false) {
    const container = findDmListContainer();
    if (!container) return;

    const existing = document.getElementById("shardcord-dm-categories");
    if (!pluginState.enabled.dmCategories) {
      if (existing) existing.remove();
      lastCategoriesSig = "";
      syncDmRowsAndHidePinned(container);
      return;
    }

    const sig = computeCategoriesSignature();
    if (!force && existing && container.contains(existing) && sig === lastCategoriesSig) {
      syncDmRowsAndHidePinned(container);
      return;
    }

    const { parent, after } = findDmHeaderInsertPoint(container);
    let root = existing;
    if (!root) {
      root = document.createElement("div");
      root.id = "shardcord-dm-categories";
      root.className = "shardcord-dm-cats";
    }

    if (root.parentElement !== parent || (after && after.nextSibling !== root)) {
      if (after && after.parentElement === parent) parent.insertBefore(root, after.nextSibling);
      else parent.insertBefore(root, parent.firstChild);
    }

    const cats = pluginState.dmCategories.categories || [];
    root.innerHTML = `
      <div class="shardcord-dm-cats-toolbar">
        <span>Categories</span>
        <button class="shardcord-dm-mini-btn" data-add-cat title="Create DM Category">+ New</button>
      </div>
      ${cats
        .map((cat) => {
          const users = cat.users || [];
          return `
            <div class="shardcord-dm-cat" style="--cat-color:${esc(cat.color)};">
              <div class="shardcord-dm-cat-header" data-toggle-cat="${esc(cat.id)}">
                <span class="shardcord-dm-cat-arrow">${cat.collapsed ? "▸" : "▾"}</span>
                <span class="shardcord-color-dot" style="background:${esc(cat.color)};"></span>
                <span class="shardcord-dm-cat-name">${esc(cat.name)}</span>
                <span class="shardcord-dm-cat-count">${users.length}</span>
                <button class="shardcord-dm-mini-btn" data-edit-cat="${esc(cat.id)}" title="Edit category">✎</button>
              </div>
              ${
                cat.collapsed
                  ? ""
                  : `<div class="shardcord-dm-cat-users">
                      ${
                        users.length
                          ? users
                              .map(
                                (u) => `
                                  <div class="shardcord-dm-user" data-open-dm="${esc(u.href || "")}" data-user-id="${esc(u.id)}">
                                    ${
                                      u.avatar
                                        ? `<img class="shardcord-dm-avatar" src="${esc(u.avatar)}" alt="" />`
                                        : `<div class="shardcord-dm-avatar shardcord-dm-avatar-fallback">${esc((u.name || "?").charAt(0).toUpperCase())}</div>`
                                    }
                                    <span class="shardcord-dm-user-name">${esc(u.name)}</span>
                                    <button class="shardcord-dm-mini-btn" data-unpin="${esc(cat.id)}::${esc(u.id)}" title="Move back to Direct Messages">×</button>
                                  </div>
                                `
                              )
                              .join("")
                          : `<div class="shardcord-dm-empty">Hover a DM &amp; click Pin</div>`
                      }
                    </div>`
              }
            </div>
          `;
        })
        .join("")}
    `;

    lastCategoriesSig = sig;

    root.querySelector("[data-add-cat]")?.addEventListener("click", (e) => {
      e.stopPropagation();
      openCategoryModal();
    });

    root.querySelectorAll("[data-toggle-cat]").forEach((hdr) => {
      hdr.addEventListener("click", async (e) => {
        if (e.target.closest("[data-edit-cat]")) return;
        const cat = pluginState.dmCategories.categories.find((c) => c.id === hdr.getAttribute("data-toggle-cat"));
        if (!cat) return;
        cat.collapsed = !cat.collapsed;
        await savePluginState();
      });
    });

    root.querySelectorAll("[data-edit-cat]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const cat = pluginState.dmCategories.categories.find((c) => c.id === btn.getAttribute("data-edit-cat"));
        if (cat) openCategoryModal(cat);
      });
    });

    root.querySelectorAll("[data-unpin]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const [catId, userId] = btn.getAttribute("data-unpin").split("::");
        const cat = pluginState.dmCategories.categories.find((c) => c.id === catId);
        if (!cat) return;
        cat.users = (cat.users || []).filter((u) => u.id !== userId);
        await savePluginState();
      });
    });

    root.querySelectorAll("[data-open-dm]").forEach((row) => {
      row.addEventListener("click", (e) => {
        if (e.target.closest("[data-unpin]")) return;
        const href = row.getAttribute("data-open-dm");
        const userId = row.getAttribute("data-user-id");
        let realLink = href ? container.querySelector(`a[href="${CSS.escape(href)}"]`) : null;
        if (!realLink && userId) realLink = container.querySelector(`a[href*="/channels/@me/${CSS.escape(userId)}"]`);
        if (realLink) {
          realLink.click();
          return;
        }
        if (href && window.history) {
          window.history.pushState({}, "", href);
          window.dispatchEvent(new PopStateEvent("popstate"));
        }
      });
    });

    syncDmRowsAndHidePinned(container);
  }

  // =========================================================================
  // PLUGIN SETTINGS UI
  // =========================================================================
  function openPluginConfigModal(pluginId) {
    const backdrop = document.createElement("div");
    backdrop.className = "shardcord-modal-backdrop";

    if (pluginId === "nitroEmoji") {
      const cfg = pluginState.nitroEmoji;
      backdrop.innerHTML = `
        <div class="shardcord-modal" style="width:min(540px,100%);">
          <div class="shardcord-modal-header">
            <h3>Configure — Nitro Emoji Unlock</h3>
            <button class="shardcord-btn shardcord-btn-sm" data-close>✕</button>
          </div>
          <div class="shardcord-modal-body">
            <div class="shardcord-setting-row">
              <div>
                <div class="shardcord-setting-title">Force .gif URL for animated emojis</div>
                <div class="shardcord-setting-desc">Transfers animated custom emojis as playable .gif links.</div>
              </div>
              <label class="shardcord-toggle">
                <input type="checkbox" data-ne="forceGif" ${cfg.forceGif !== false ? "checked" : ""} />
                <span class="shardcord-toggle-slider"></span>
              </label>
            </div>
            <div class="shardcord-setting-row">
              <div>
                <div class="shardcord-setting-title">Unlock Nitro-locked picker emojis</div>
                <div class="shardcord-setting-desc">Removes locks so clicking sends the emoji as GIF/image.</div>
              </div>
              <label class="shardcord-toggle">
                <input type="checkbox" data-ne="unlockPicker" ${cfg.unlockPicker !== false ? "checked" : ""} />
                <span class="shardcord-toggle-slider"></span>
              </label>
            </div>
            <div class="shardcord-setting-row">
              <div>
                <div class="shardcord-setting-title">Auto-collect emojis</div>
                <div class="shardcord-setting-desc">${(cfg.collected || []).length} emojis saved for Ctrl+Shift+E.</div>
              </div>
              <label class="shardcord-toggle">
                <input type="checkbox" data-ne="collectEmojis" ${cfg.collectEmojis !== false ? "checked" : ""} />
                <span class="shardcord-toggle-slider"></span>
              </label>
            </div>
            <div class="shardcord-field">
              <label>Sent Emoji Size</label>
              <select class="shardcord-input" data-ne-size>
                ${[48, 64, 96, 128]
                  .map((s) => `<option value="${s}" ${Number(cfg.size) === s ? "selected" : ""}>${s}px</option>`)
                  .join("")}
              </select>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
              <button class="shardcord-btn shardcord-btn-primary" data-open-picker>Open Emoji Picker</button>
              <button class="shardcord-btn shardcord-btn-danger" data-clear-emojis>Clear Saved</button>
            </div>
          </div>
          <div class="shardcord-modal-footer">
            <button class="shardcord-btn shardcord-btn-primary" data-close>Done</button>
          </div>
        </div>
      `;

      backdrop.querySelectorAll("[data-ne]").forEach((el) => {
        el.addEventListener("change", async () => {
          pluginState.nitroEmoji[el.getAttribute("data-ne")] = el.checked;
          await savePluginState();
        });
      });
      backdrop.querySelector("[data-ne-size]")?.addEventListener("change", async (e) => {
        pluginState.nitroEmoji.size = Number(e.target.value);
        await savePluginState();
      });
      backdrop.querySelector("[data-open-picker]")?.addEventListener("click", () => {
        backdrop.remove();
        openQuickEmojiPicker();
      });
      backdrop.querySelector("[data-clear-emojis]")?.addEventListener("click", async () => {
        pluginState.nitroEmoji.collected = [];
        await savePluginState();
        showToast("Cleared collected emojis");
        backdrop.remove();
      });
    } else if (pluginId === "dmCategories") {
      function renderDmConfig() {
        const cats = pluginState.dmCategories.categories || [];
        backdrop.innerHTML = `
          <div class="shardcord-modal" style="width:min(560px,100%);">
            <div class="shardcord-modal-header">
              <h3>Configure — DM Categories</h3>
              <button class="shardcord-btn shardcord-btn-sm" data-close>✕</button>
            </div>
            <div class="shardcord-modal-body">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:12.5px;color:var(--sc-muted);">Create colored categories inside Direct Messages.</span>
                <button class="shardcord-btn shardcord-btn-primary shardcord-btn-sm" data-add-cat>+ New Category</button>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
                ${
                  cats.length
                    ? cats
                        .map(
                          (cat) => `
                            <div style="display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:6px;background:#10141b;border:1px solid var(--sc-border);">
                              <span class="shardcord-color-dot" style="background:${esc(cat.color)};width:10px;height:10px;"></span>
                              <div style="flex:1;">
                                <div style="font-weight:700;font-size:13.5px;color:${esc(cat.color)};">${esc(cat.name)}</div>
                                <div style="font-size:11.5px;color:var(--sc-muted);">${(cat.users || []).length} user(s)</div>
                              </div>
                              <button class="shardcord-btn shardcord-btn-sm" data-edit-cat="${esc(cat.id)}">Edit</button>
                              <button class="shardcord-btn shardcord-btn-sm shardcord-btn-danger" data-del-cat="${esc(cat.id)}">Delete</button>
                            </div>
                          `
                        )
                        .join("")
                    : `<div class="shardcord-empty">No DM categories yet.</div>`
                }
              </div>
            </div>
            <div class="shardcord-modal-footer">
              <button class="shardcord-btn shardcord-btn-primary" data-close>Done</button>
            </div>
          </div>
        `;
        backdrop.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => backdrop.remove()));
        backdrop.querySelector("[data-add-cat]")?.addEventListener("click", () => {
          backdrop.remove();
          openCategoryModal();
        });
        backdrop.querySelectorAll("[data-edit-cat]").forEach((b) => {
          b.addEventListener("click", () => {
            const cat = pluginState.dmCategories.categories.find((c) => c.id === b.getAttribute("data-edit-cat"));
            if (cat) {
              backdrop.remove();
              openCategoryModal(cat);
            }
          });
        });
        backdrop.querySelectorAll("[data-del-cat]").forEach((b) => {
          b.addEventListener("click", async () => {
            const id = b.getAttribute("data-del-cat");
            pluginState.dmCategories.categories = pluginState.dmCategories.categories.filter((c) => c.id !== id);
            await savePluginState();
            renderDmConfig();
          });
        });
      }
      renderDmConfig();
    }

    backdrop.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => backdrop.remove()));
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.remove();
    });
    document.body.appendChild(backdrop);
  }

  function renderPluginsPageHtml() {
    return `
      <div class="shardcord-grid">
        ${PLUGIN_DEFS.map((p) => {
          const isOn = !!pluginState.enabled[p.id];
          return `
            <div class="shardcord-card ${isOn ? "enabled" : ""}" data-plugin-id="${esc(p.id)}">
              <div class="shardcord-card-body">
                <div class="shardcord-card-top">
                  <div>
                    <h4 class="shardcord-card-title">${esc(p.name)}</h4>
                    <div class="shardcord-card-meta">by ${esc(p.author)} · v${esc(p.version)}</div>
                  </div>
                  <label class="shardcord-toggle" title="Toggle plugin">
                    <input type="checkbox" data-toggle-plugin="${esc(p.id)}" ${isOn ? "checked" : ""} />
                    <span class="shardcord-toggle-slider"></span>
                  </label>
                </div>
                <p class="shardcord-card-desc">${esc(p.description)}</p>
                <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px;">
                  ${p.tags.map((t) => `<span class="shardcord-tag shardcord-tag-custom" style="margin-left:0;">${esc(t)}</span>`).join("")}
                </div>
                <div class="shardcord-card-footer">
                  <button class="shardcord-btn shardcord-btn-sm shardcord-btn-primary" data-config-plugin="${esc(p.id)}">Configure</button>
                  ${
                    p.id === "nitroEmoji"
                      ? `<button class="shardcord-btn shardcord-btn-sm" data-open-emoji-picker>Emoji Picker</button>`
                      : `<button class="shardcord-btn shardcord-btn-sm" data-new-dm-cat>+ Category</button>`
                  }
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function wirePluginsPageEvents(panel) {
    panel.querySelectorAll("[data-toggle-plugin]").forEach((input) => {
      input.addEventListener("change", async () => {
        const id = input.getAttribute("data-toggle-plugin");
        pluginState.enabled[id] = input.checked;
        await savePluginState();
        showToast(`${input.checked ? "Enabled" : "Disabled"} ${id === "nitroEmoji" ? "Nitro Emoji Unlock" : "DM Categories"}`);
      });
    });
    panel.querySelectorAll("[data-config-plugin]").forEach((btn) => {
      btn.addEventListener("click", () => openPluginConfigModal(btn.getAttribute("data-config-plugin")));
    });
    panel.querySelectorAll("[data-open-emoji-picker]").forEach((btn) => {
      btn.addEventListener("click", () => openQuickEmojiPicker());
    });
    panel.querySelectorAll("[data-new-dm-cat]").forEach((btn) => {
      btn.addEventListener("click", () => openCategoryModal());
    });
  }

  function refreshAllPlugins(force = false) {
    if (isMutatingOwnDom) return;
    isMutatingOwnDom = true;
    try {
      unlockEmojiPickerNodes();
      renderDmCategoriesSection(force);
    } finally {
      isMutatingOwnDom = false;
    }
  }

  function isOwnMutation(mutations) {
    for (const m of mutations) {
      const t = m.target;
      if (!t || t.nodeType !== 1) return false;
      if (
        t.id === "shardcord-dm-categories" ||
        t.closest("#shardcord-dm-categories, .shardcord-panel, .shardcord-toast, .shardcord-modal-backdrop, .shardcord-pin-menu")
      ) {
        continue;
      }
      return false;
    }
    return true;
  }

  window.ShardCordPlugins = {
    PLUGIN_DEFS,
    getEnabledCount: () => Object.values(pluginState.enabled).filter(Boolean).length,
    getState: () => pluginState,
    renderPluginsPageHtml,
    wirePluginsPageEvents,
    openQuickEmojiPicker,
    openCategoryModal,
    onChange: (cb) => onStateChangeCallbacks.push(cb),
    refresh: () => refreshAllPlugins(true),
  };

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
      if (!pluginState.enabled.nitroEmoji) return;
      e.preventDefault();
      openQuickEmojiPicker();
    }
  });

  loadPluginState().then(() => {
    refreshAllPlugins(true);
    observerRef = new MutationObserver((mutations) => {
      if (isMutatingOwnDom || isOwnMutation(mutations)) return;
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        requestAnimationFrame(() => refreshAllPlugins(false));
      }, 450);
    });
    observerRef.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true,
    });
    console.log("[ShardCord] Fast plugins loaded (Nitro Emoji Unlock, DM Categories)");
  });
})();
