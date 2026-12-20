(() => {
  "use strict";

  if (window.__SANDCORD_PLUGINS_LOADED__) return;
  window.__SANDCORD_PLUGINS_LOADED__ = true;

  const STORAGE_KEY_PLUGINS = "sandcord_plugins_v1";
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
      collected: [], // [{ id, name, animated, url }]
    },
    dmCategories: {
      categories: [
        {
          id: "cat-favorites",
          name: "Favorites",
          color: "#e5b869",
          collapsed: false,
          users: [],
        },
        {
          id: "cat-friends",
          name: "Close Friends",
          color: "#38bdf8",
          collapsed: false,
          users: [],
        },
      ],
    },
  };

  const PRESET_COLORS = [
    "#e5b869",
    "#38bdf8",
    "#a78bfa",
    "#f472b6",
    "#4ade80",
    "#fb923c",
    "#f87171",
    "#2dd4bf",
  ];

  const PLUGIN_DEFS = [
    {
      id: "nitroEmoji",
      name: "Nitro Emoji Unlock",
      author: "SandCord",
      version: "1.1.0",
      tags: ["Nitro", "Emojis", "GIF"],
      description:
        "Use Nitro-locked custom emojis and animated emojis as direct .gif / .png links. Unlocks locked picker emojis, collects emojis you see, and adds Ctrl+Shift+E Quick Emoji Picker.",
    },
    {
      id: "dmCategories",
      name: "DM Categories",
      author: "SandCord",
      version: "1.1.0",
      tags: ["DMs", "Organize", "Colors"],
      description:
        "Create custom collapsible categories with your own names and colors inside the Direct Messages sidebar, and pin users into any category with one click.",
    },
  ];

  const native = window.SandCordNative || null;
  let pluginState = deepClone(DEFAULT_PLUGIN_STATE);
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
    document.querySelectorAll(".sandcord-toast").forEach((el) => el.remove());
    const toast = document.createElement("div");
    toast.className = "sandcord-toast";
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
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
        console.error("[SandCord Plugins] Failed to save:", err);
      }
    } else {
      localStorage.setItem(STORAGE_KEY_PLUGINS, JSON.stringify(pluginState));
    }
    notifyChange();
    refreshAllPlugins();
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
    const ext = useGif ? "gif" : "png";
    return `https://cdn.discordapp.com/emojis/${emoji.id}.${ext}?size=${size}&quality=lossless`;
  }

  function insertTextIntoComposer(text) {
    // Try Discord's Slate / contenteditable chat input first
    const editor =
      document.querySelector('[role="textbox"][contenteditable="true"]') ||
      document.querySelector('textarea:not([class*="sandcord"])');

    if (editor) {
      editor.focus();
      try {
        if (editor.tagName === "TEXTAREA") {
          const start = editor.selectionStart || editor.value.length;
          const end = editor.selectionEnd || editor.value.length;
          editor.value = editor.value.slice(0, start) + text + editor.value.slice(end);
          editor.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        }
        const ok = document.execCommand("insertText", false, text);
        if (ok) return true;
      } catch {
        // fallback to clipboard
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
    if (res === true) {
      showToast(`Inserted :${emoji.name}: as ${emoji.animated ? "GIF" : "image"} link!`);
    } else if (res === "copied") {
      showToast(`Copied :${emoji.name}: ${emoji.animated ? "GIF" : "image"} URL to clipboard!`);
    } else {
      showToast(`Emoji URL: ${url}`);
    }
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
    collectSaveTimer = setTimeout(() => savePluginState(), 1200);
  }

  function unlockEmojiPickerNodes() {
    if (!pluginState.enabled.nitroEmoji) return;

    const imgs = document.querySelectorAll('img[src*="cdn.discordapp.com/emojis/"]');
    for (const img of imgs) {
      const info = parseEmojiUrl(img.src);
      if (!info) continue;
      const altName = (img.alt || img.getAttribute("aria-label") || "emoji").replace(/:/g, "").trim();
      collectEmoji(info.id, altName, info.animated);

      if (!pluginState.nitroEmoji.unlockPicker) continue;
      // Visually unlock emojis inside Discord's emoji picker
      const inPicker = img.closest('[class*="emojiItem_"], [class*="emojiPicker_"], [id*="emoji-picker"], [data-sandcord-emoji-picker]');
      if (!inPicker) continue;

      img.style.filter = "none";
      img.style.opacity = "1";
      const lockedParent = img.closest('[class*="emojiItemDisabled_"], [class*="disabled_"], [aria-disabled="true"]');
      if (lockedParent) {
        lockedParent.style.filter = "none";
        lockedParent.style.opacity = "1";
        lockedParent.style.cursor = "pointer";
        lockedParent.setAttribute("data-sandcord-unlocked-emoji", "1");
      }

      if (!img.hasAttribute("data-sandcord-emoji-bound")) {
        img.setAttribute("data-sandcord-emoji-bound", "1");
        const handler = (e) => {
          if (!pluginState.enabled.nitroEmoji) return;
          const isLocked = !!img.closest('[data-sandcord-unlocked-emoji="1"], [class*="emojiItemDisabled_"]');
          if (isLocked || e.shiftKey) {
            e.preventDefault();
            e.stopPropagation();
            sendEmojiAsGif({ id: info.id, name: altName, animated: info.animated });
          }
        };
        img.addEventListener("click", handler, true);
      }
    }
  }

  function openQuickEmojiPicker() {
    const existing = document.getElementById("sandcord-emoji-modal");
    if (existing) {
      existing.remove();
      return;
    }

    const backdrop = document.createElement("div");
    backdrop.id = "sandcord-emoji-modal";
    backdrop.className = "sandcord-modal-backdrop";

    let query = "";
    function render() {
      const list = (pluginState.nitroEmoji.collected || []).filter((e) =>
        !query ? true : (e.name || "").toLowerCase().includes(query)
      );
      backdrop.innerHTML = `
        <div class="sandcord-modal" style="width:min(620px,100%);" data-sandcord-emoji-picker="1">
          <div class="sandcord-modal-header">
            <h3>Nitro Emoji Unlock — Send as GIF</h3>
            <button class="sandcord-btn sandcord-btn-sm" data-close>✕</button>
          </div>
          <div class="sandcord-modal-body">
            <div style="display:flex;gap:8px;align-items:center;">
              <input class="sandcord-input" data-emoji-search placeholder="Search collected emojis..." value="${esc(query)}" />
              <select class="sandcord-input" style="width:110px;" data-emoji-size>
                ${[48, 64, 96, 128]
                  .map(
                    (s) =>
                      `<option value="${s}" ${Number(pluginState.nitroEmoji.size) === s ? "selected" : ""}>${s}px</option>`
                  )
                  .join("")}
              </select>
            </div>
            <div style="font-size:12px;color:var(--text-muted,#949ba4);">
              Click any emoji to insert it as a direct ${pluginState.nitroEmoji.forceGif !== false ? ".gif / .png" : ".png"} link. (${list.length} emojis collected)
            </div>
            <div class="sandcord-emoji-grid">
              ${
                list.length
                  ? list
                      .map(
                        (e) => `
                          <button class="sandcord-emoji-tile" data-pick-emoji="${esc(e.id)}" title=":${esc(e.name)}:${e.animated ? " (GIF)" : ""}">
                            <img src="${esc(e.url)}" alt="${esc(e.name)}" loading="lazy" />
                            <span>${esc(e.name)}</span>
                            ${e.animated ? `<em class="sandcord-gif-pill">GIF</em>` : ""}
                          </button>
                        `
                      )
                      .join("")
                  : `<div class="sandcord-empty" style="grid-column:1/-1;padding:24px;">No custom emojis collected yet.<br/>Browse servers or open the emoji picker, or add one manually in plugin settings!</div>`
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
          const id = btn.getAttribute("data-pick-emoji");
          const emoji = pluginState.nitroEmoji.collected.find((x) => x.id === id);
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
  // PLUGIN 2: DM CATEGORIES (Custom Names & Colors + Pin Users)
  // =========================================================================
  function findDmListContainer() {
    return (
      document.querySelector('nav[aria-label*="Direct Messages"] [class*="scroller_"]') ||
      document.querySelector('[class*="privateChannels_"] [class*="scroller_"]') ||
      document.querySelector('[data-sandcord-dm-list]') ||
      document.querySelector('nav[aria-label*="Direct Messages"]')
    );
  }

  function extractDmUserInfo(rowEl) {
    const link = rowEl.matches('a[href*="/channels/@me/"]')
      ? rowEl
      : rowEl.querySelector('a[href*="/channels/@me/"]');
    const href = link ? link.getAttribute("href") || "" : "";
    const idMatch = href.match(/\/channels\/@me\/(\d+)/);
    const id = idMatch ? idMatch[1] : rowEl.getAttribute("data-dm-user-id") || href || (rowEl.textContent || "").trim().slice(0, 32);

    const nameEl =
      rowEl.querySelector('[class*="name_"]') ||
      rowEl.querySelector('[class*="username_"]') ||
      rowEl.querySelector("[data-dm-name]") ||
      link ||
      rowEl;
    const name = (nameEl.textContent || "User").trim().replace(/📌/g, "").trim();

    const img = rowEl.querySelector('img[class*="avatar_"], img');
    const avatar = img ? img.src : "";

    return { id, name, avatar, href };
  }

  function openPinMenu(userInfo, anchorRect) {
    document.querySelectorAll(".sandcord-pin-menu").forEach((el) => el.remove());

    const menu = document.createElement("div");
    menu.className = "sandcord-pin-menu";
    menu.style.left = `${Math.min(anchorRect.left, window.innerWidth - 240)}px`;
    menu.style.top = `${Math.min(anchorRect.bottom + 4, window.innerHeight - 280)}px`;

    const cats = pluginState.dmCategories.categories || [];
    menu.innerHTML = `
      <div class="sandcord-pin-menu-title">Pin "${esc(userInfo.name)}"</div>
      ${
        cats.length
          ? cats
              .map((cat) => {
                const pinned = (cat.users || []).some((u) => u.id === userInfo.id);
                return `
                  <button class="sandcord-pin-menu-item" data-pin-cat="${esc(cat.id)}">
                    <span class="sandcord-color-dot" style="background:${esc(cat.color)};"></span>
                    <span style="flex:1;text-align:left;">${esc(cat.name)}</span>
                    <span style="font-size:11px;opacity:0.8;">${pinned ? "✓ Pinned" : "Pin"}</span>
                  </button>
                `;
              })
              .join("")
          : `<div style="padding:6px 10px;font-size:12px;color:var(--text-muted,#949ba4);">No categories yet</div>`
      }
      <div class="sandcord-sidebar-divider" style="margin:6px 4px;"></div>
      <button class="sandcord-pin-menu-item" data-new-cat>
        <span style="color:var(--sandcord-accent,#e5b869);font-weight:700;">+</span>
        <span>New Category...</span>
      </button>
    `;

    menu.querySelectorAll("[data-pin-cat]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const catId = btn.getAttribute("data-pin-cat");
        const cat = pluginState.dmCategories.categories.find((c) => c.id === catId);
        if (!cat) return;
        cat.users = cat.users || [];
        const exists = cat.users.findIndex((u) => u.id === userInfo.id);
        if (exists !== -1) {
          cat.users.splice(exists, 1);
          showToast(`Moved ${userInfo.name} back to Direct Messages`);
        } else {
          // Remove from any other category so the user lives cleanly in one place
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
    backdrop.className = "sandcord-modal-backdrop";

    let chosenColor = existingCat ? existingCat.color : PRESET_COLORS[0];

    backdrop.innerHTML = `
      <div class="sandcord-modal" style="width:min(440px,100%);">
        <div class="sandcord-modal-header">
          <h3>${existingCat ? "Edit DM Category" : "Create DM Category"}</h3>
          <button class="sandcord-btn sandcord-btn-sm" data-close>✕</button>
        </div>
        <div class="sandcord-modal-body">
          <div class="sandcord-field">
            <label>Category Name</label>
            <input class="sandcord-input" data-cat-name value="${esc(existingCat ? existingCat.name : "")}" placeholder="e.g. Squad, Work, VIP..." />
          </div>
          <div class="sandcord-field">
            <label>Category Color</label>
            <div class="sandcord-color-row">
              <input type="color" data-cat-color value="${esc(chosenColor)}" />
              <input class="sandcord-input" data-cat-color-hex value="${esc(chosenColor)}" />
            </div>
            <div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;">
              ${PRESET_COLORS.map(
                (c) =>
                  `<button type="button" data-swatch="${c}" style="width:24px;height:24px;border-radius:6px;background:${c};border:2px solid rgba(255,255,255,0.2);cursor:pointer;"></button>`
              ).join("")}
            </div>
          </div>
        </div>
        <div class="sandcord-modal-footer">
          <button class="sandcord-btn" data-close>Cancel</button>
          <button class="sandcord-btn sandcord-btn-primary" data-save>${existingCat ? "Save Changes" : "Create Category"}</button>
        </div>
      </div>
    `;

    const colorPicker = backdrop.querySelector("[data-cat-color]");
    const colorHex = backdrop.querySelector("[data-cat-color-hex]");
    colorPicker.addEventListener("input", () => {
      chosenColor = colorPicker.value;
      colorHex.value = chosenColor;
    });
    colorHex.addEventListener("input", () => {
      chosenColor = colorHex.value;
      if (/^#[0-9a-f]{6}$/i.test(chosenColor)) colorPicker.value = chosenColor;
    });
    backdrop.querySelectorAll("[data-swatch]").forEach((sw) => {
      sw.addEventListener("click", () => {
        chosenColor = sw.getAttribute("data-swatch");
        colorPicker.value = chosenColor;
        colorHex.value = chosenColor;
      });
    });

    backdrop.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => backdrop.remove()));
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.remove();
    });

    backdrop.querySelector("[data-save]").addEventListener("click", async () => {
      const name = (backdrop.querySelector("[data-cat-name]").value || "").trim();
      if (!name) {
        showToast("Please enter a category name");
        return;
      }
      if (existingCat) {
        existingCat.name = name;
        existingCat.color = chosenColor;
        showToast(`Updated category "${name}"`);
      } else {
        const newCat = {
          id: `cat-${Date.now()}`,
          name,
          color: chosenColor,
          collapsed: false,
          users: autoPinUser ? [autoPinUser] : [],
        };
        pluginState.dmCategories.categories.push(newCat);
        showToast(autoPinUser ? `Created "${name}" & pinned ${autoPinUser.name}` : `Created category "${name}"`);
      }
      backdrop.remove();
      await savePluginState();
    });

    document.body.appendChild(backdrop);
    setTimeout(() => backdrop.querySelector("[data-cat-name]")?.focus(), 20);
  }

  function findDmHeaderInsertPoint(container) {
    // 1. Find the "Direct Messages" heading row inside the DM sidebar
    const candidates = container.querySelectorAll('h2, h3, span, div');
    for (const el of candidates) {
      if (el.closest("#sandcord-dm-categories")) continue;
      if (el.children.length > 2) continue;
      const text = (el.textContent || "").trim().toLowerCase();
      if (text !== "direct messages") continue;

      // Walk up to the header row wrapper inside `container` or a direct list parent
      let row = el;
      while (row && row.parentElement && row.parentElement !== container) {
        const parentTag = row.parentElement.tagName;
        const parentRole = row.parentElement.getAttribute("role");
        if (parentTag === "UL" || parentRole === "list") {
          return { parent: row.parentElement, after: row };
        }
        row = row.parentElement;
      }
      if (row && row.parentElement === container) {
        return { parent: container, after: row };
      }
    }

    // 2. Fallback: insert after the last top nav link (Friends / Nitro / Shop / Quests)
    const topNavLinks = container.querySelectorAll('a[href="/channels/@me"], a[href="/store"], a[href="/shop"], a[href="/quest-home"]');
    if (topNavLinks.length) {
      const last = topNavLinks[topNavLinks.length - 1];
      let row = last;
      while (row && row.parentElement && row.parentElement !== container) {
        const parentTag = row.parentElement.tagName;
        const parentRole = row.parentElement.getAttribute("role");
        if (parentTag === "UL" || parentRole === "list") {
          return { parent: row.parentElement, after: row };
        }
        row = row.parentElement;
      }
      if (row && row.parentElement === container) {
        return { parent: container, after: row };
      }
    }

    return { parent: container, after: null };
  }

  function getPinnedSets() {
    const ids = new Set();
    const hrefs = new Set();
    const names = new Set();
    for (const cat of pluginState.dmCategories.categories || []) {
      for (const u of cat.users || []) {
        if (u.id) ids.add(String(u.id));
        if (u.href) hrefs.add(String(u.href));
        if (u.name) names.add(String(u.name).trim().toLowerCase());
      }
    }
    return { ids, hrefs, names };
  }

  function applyHiddenPinnedDmRows() {
    const container = findDmListContainer();
    if (!container) return;

    const enabled = !!pluginState.enabled.dmCategories;
    const pinned = enabled ? getPinnedSets() : { ids: new Set(), hrefs: new Set(), names: new Set() };

    const rows = container.querySelectorAll('a[href*="/channels/@me/"], [data-dm-row]');
    for (const row of rows) {
      if (row.closest("#sandcord-dm-categories")) continue;
      const href = row.getAttribute("href") || "";
      if (href && !/\/channels\/@me\/\d+/.test(href)) continue;

      const user = extractDmUserInfo(row);
      const isPinned =
        enabled &&
        (pinned.ids.has(String(user.id)) ||
          (user.href && pinned.hrefs.has(String(user.href))));

      const wrapper = row.closest('li, [role="listitem"]') || row;
      if (isPinned) {
        if (!wrapper.hasAttribute("data-sandcord-hidden-dm")) {
          wrapper.setAttribute("data-sandcord-hidden-dm", "1");
          wrapper.style.display = "none";
        }
      } else if (wrapper.hasAttribute("data-sandcord-hidden-dm")) {
        wrapper.removeAttribute("data-sandcord-hidden-dm");
        wrapper.style.display = "";
      }
    }
  }

  function renderDmCategoriesSection() {
    const container = findDmListContainer();
    if (!container) return;

    const existing = container.querySelector("#sandcord-dm-categories");
    if (!pluginState.enabled.dmCategories) {
      if (existing) existing.remove();
      applyHiddenPinnedDmRows();
      return;
    }

    const { parent, after } = findDmHeaderInsertPoint(container);
    let root = existing;
    if (!root) {
      root = document.createElement("div");
      root.id = "sandcord-dm-categories";
      root.className = "sandcord-dm-cats";
    }

    // Place right underneath the "Direct Messages" header row (NOT above Friends/Nitro/Shop/Quests)
    const desiredNext = after ? after.nextSibling : parent.firstChild;
    if (root.parentElement !== parent || (after && after.nextSibling !== root)) {
      if (after && after.parentElement === parent) {
        parent.insertBefore(root, after.nextSibling);
      } else {
        parent.insertBefore(root, desiredNext);
      }
    }

    const cats = pluginState.dmCategories.categories || [];
    root.innerHTML = `
      <div class="sandcord-dm-cats-toolbar">
        <span>Categories</span>
        <button class="sandcord-dm-mini-btn" data-add-cat title="Create DM Category">+ New</button>
      </div>
      ${cats
        .map((cat) => {
          const users = cat.users || [];
          return `
            <div class="sandcord-dm-cat" style="--cat-color:${esc(cat.color)};">
              <div class="sandcord-dm-cat-header" data-toggle-cat="${esc(cat.id)}">
                <span class="sandcord-dm-cat-arrow">${cat.collapsed ? "▸" : "▾"}</span>
                <span class="sandcord-color-dot" style="background:${esc(cat.color)};"></span>
                <span class="sandcord-dm-cat-name">${esc(cat.name)}</span>
                <span class="sandcord-dm-cat-count">${users.length}</span>
                <button class="sandcord-dm-mini-btn" data-edit-cat="${esc(cat.id)}" title="Edit category">✎</button>
              </div>
              ${
                cat.collapsed
                  ? ""
                  : `<div class="sandcord-dm-cat-users">
                      ${
                        users.length
                          ? users
                              .map(
                                (u) => `
                                  <div class="sandcord-dm-user" data-open-dm="${esc(u.href || "")}" data-user-id="${esc(u.id)}">
                                    ${
                                      u.avatar
                                        ? `<img class="sandcord-dm-avatar" src="${esc(u.avatar)}" alt="" />`
                                        : `<div class="sandcord-dm-avatar sandcord-dm-avatar-fallback">${esc((u.name || "?").charAt(0).toUpperCase())}</div>`
                                    }
                                    <span class="sandcord-dm-user-name">${esc(u.name)}</span>
                                    <button class="sandcord-dm-mini-btn" data-unpin="${esc(cat.id)}::${esc(u.id)}" title="Move back to Direct Messages">×</button>
                                  </div>
                                `
                              )
                              .join("")
                          : `<div class="sandcord-dm-empty">Hover a DM & click 📌 to move here</div>`
                      }
                    </div>`
              }
            </div>
          `;
        })
        .join("")}
    `;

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

        // Click the real (hidden) Discord DM link so React Router navigates cleanly
        let realLink = null;
        if (href) {
          realLink = container.querySelector(`a[href="${CSS.escape(href)}"]`);
        }
        if (!realLink && userId) {
          realLink = container.querySelector(`a[href*="/channels/@me/${CSS.escape(userId)}"]`);
        }
        if (realLink) {
          realLink.click();
          return;
        }
        // Fallback if the DM link isn't currently mounted in Discord's virtual list
        if (href && window.history) {
          window.history.pushState({}, "", href);
          window.dispatchEvent(new PopStateEvent("popstate"));
        }
      });
    });

    applyHiddenPinnedDmRows();
  }

  function decorateDmRowsWithPinButton() {
    if (!pluginState.enabled.dmCategories) {
      document.querySelectorAll(".sandcord-dm-pin-btn").forEach((b) => b.remove());
      return;
    }
    const container = findDmListContainer();
    if (!container) return;

    const rows = container.querySelectorAll('a[href*="/channels/@me/"], [data-dm-row]');
    for (const row of rows) {
      if (row.closest("#sandcord-dm-categories")) continue;
      if (row.querySelector(".sandcord-dm-pin-btn")) continue;

      const href = row.getAttribute("href") || "";
      if (href && !/\/channels\/@me\/\d+/.test(href)) continue; // skip Friends / Nitro / Shop

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sandcord-dm-pin-btn";
      btn.title = "Pin to DM Category (SandCord)";
      btn.textContent = "📌";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const userInfo = extractDmUserInfo(row);
        openPinMenu(userInfo, btn.getBoundingClientRect());
      });

      if (getComputedStyle(row).position === "static") {
        row.style.position = "relative";
      }
      row.appendChild(btn);

      if (!row.hasAttribute("data-sandcord-ctx")) {
        row.setAttribute("data-sandcord-ctx", "1");
        row.addEventListener("contextmenu", (e) => {
          if (!pluginState.enabled.dmCategories || !e.shiftKey) return;
          e.preventDefault();
          openPinMenu(extractDmUserInfo(row), { left: e.clientX, bottom: e.clientY });
        });
      }
    }
  }

  // =========================================================================
  // PLUGIN SETTINGS UI (rendered inside SandCord -> Plugins tab)
  // =========================================================================
  function openPluginConfigModal(pluginId) {
    const backdrop = document.createElement("div");
    backdrop.className = "sandcord-modal-backdrop";

    if (pluginId === "nitroEmoji") {
      const cfg = pluginState.nitroEmoji;
      backdrop.innerHTML = `
        <div class="sandcord-modal" style="width:min(560px,100%);">
          <div class="sandcord-modal-header">
            <h3>Configure — Nitro Emoji Unlock</h3>
            <button class="sandcord-btn sandcord-btn-sm" data-close>✕</button>
          </div>
          <div class="sandcord-modal-body">
            <div class="sandcord-setting-row">
              <div>
                <div class="sandcord-setting-title">Force .gif URL for animated emojis</div>
                <div class="sandcord-setting-desc">Transfers animated custom emojis as playable .gif links.</div>
              </div>
              <label class="sandcord-toggle">
                <input type="checkbox" data-ne="forceGif" ${cfg.forceGif !== false ? "checked" : ""} />
                <span class="sandcord-toggle-slider"></span>
              </label>
            </div>
            <div class="sandcord-setting-row">
              <div>
                <div class="sandcord-setting-title">Unlock Nitro-locked picker emojis</div>
                <div class="sandcord-setting-desc">Removes grayed-out locks so clicking sends the emoji as GIF/image.</div>
              </div>
              <label class="sandcord-toggle">
                <input type="checkbox" data-ne="unlockPicker" ${cfg.unlockPicker !== false ? "checked" : ""} />
                <span class="sandcord-toggle-slider"></span>
              </label>
            </div>
            <div class="sandcord-setting-row">
              <div>
                <div class="sandcord-setting-title">Auto-collect emojis you see</div>
                <div class="sandcord-setting-desc">${(cfg.collected || []).length} emojis saved for Ctrl+Shift+E Quick Picker.</div>
              </div>
              <label class="sandcord-toggle">
                <input type="checkbox" data-ne="collectEmojis" ${cfg.collectEmojis !== false ? "checked" : ""} />
                <span class="sandcord-toggle-slider"></span>
              </label>
            </div>
            <div class="sandcord-field">
              <label>Sent Emoji Size</label>
              <select class="sandcord-input" data-ne-size>
                ${[48, 64, 96, 128]
                  .map((s) => `<option value="${s}" ${Number(cfg.size) === s ? "selected" : ""}>${s}px</option>`)
                  .join("")}
              </select>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
              <button class="sandcord-btn sandcord-btn-primary" data-open-picker>Open Quick Emoji Picker (Ctrl+Shift+E)</button>
              <button class="sandcord-btn sandcord-btn-danger" data-clear-emojis>Clear Collected</button>
            </div>
          </div>
          <div class="sandcord-modal-footer">
            <button class="sandcord-btn sandcord-btn-primary" data-close>Done</button>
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
          <div class="sandcord-modal" style="width:min(600px,100%);">
            <div class="sandcord-modal-header">
              <h3>Configure — DM Categories</h3>
              <button class="sandcord-btn sandcord-btn-sm" data-close>✕</button>
            </div>
            <div class="sandcord-modal-body">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:13px;color:var(--text-muted,#949ba4);">Create custom colored categories for your Direct Messages.</span>
                <button class="sandcord-btn sandcord-btn-primary sandcord-btn-sm" data-add-cat>+ New Category</button>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
                ${
                  cats.length
                    ? cats
                        .map(
                          (cat) => `
                            <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;background:rgba(0,0,0,0.24);border:1px solid rgba(255,255,255,0.08);">
                              <span class="sandcord-color-dot" style="background:${esc(cat.color)};width:12px;height:12px;"></span>
                              <div style="flex:1;">
                                <div style="font-weight:700;font-size:14px;color:${esc(cat.color)};">${esc(cat.name)}</div>
                                <div style="font-size:12px;color:var(--text-muted,#949ba4);">${(cat.users || []).length} pinned user(s)</div>
                              </div>
                              <button class="sandcord-btn sandcord-btn-sm" data-edit-cat="${esc(cat.id)}">Edit</button>
                              <button class="sandcord-btn sandcord-btn-sm sandcord-btn-danger" data-del-cat="${esc(cat.id)}">Delete</button>
                            </div>
                          `
                        )
                        .join("")
                    : `<div class="sandcord-empty">No DM categories yet.</div>`
                }
              </div>
            </div>
            <div class="sandcord-modal-footer">
              <button class="sandcord-btn sandcord-btn-primary" data-close>Done</button>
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
      <div class="sandcord-grid">
        ${PLUGIN_DEFS.map((p) => {
          const isOn = !!pluginState.enabled[p.id];
          return `
            <div class="sandcord-card ${isOn ? "enabled" : ""}" data-plugin-id="${esc(p.id)}">
              <div class="sandcord-card-body">
                <div class="sandcord-card-top">
                  <div>
                    <h4 class="sandcord-card-title">${esc(p.name)}</h4>
                    <div class="sandcord-card-meta">
                      by ${esc(p.author)} · v${esc(p.version)}
                    </div>
                  </div>
                  <label class="sandcord-toggle" title="Toggle plugin">
                    <input type="checkbox" data-toggle-plugin="${esc(p.id)}" ${isOn ? "checked" : ""} />
                    <span class="sandcord-toggle-slider"></span>
                  </label>
                </div>
                <p class="sandcord-card-desc">${esc(p.description)}</p>
                <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;">
                  ${p.tags.map((t) => `<span class="sandcord-tag sandcord-tag-custom" style="margin-left:0;">${esc(t)}</span>`).join("")}
                </div>
                <div class="sandcord-card-footer">
                  <button class="sandcord-btn sandcord-btn-sm sandcord-btn-primary" data-config-plugin="${esc(p.id)}">Configure</button>
                  ${
                    p.id === "nitroEmoji"
                      ? `<button class="sandcord-btn sandcord-btn-sm" data-open-emoji-picker>Emoji Picker</button>`
                      : `<button class="sandcord-btn sandcord-btn-sm" data-new-dm-cat>+ Category</button>`
                  }
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
      <div class="sandcord-box" style="margin-top:16px;">
        <strong style="font-size:14px;">Quick Shortcuts</strong>
        <div class="sandcord-setting-row">
          <div>
            <div class="sandcord-setting-title">Ctrl+Shift+E — Nitro Emoji Quick Picker</div>
            <div class="sandcord-setting-desc">Pick any collected custom or animated emoji and send it as a direct GIF/image link.</div>
          </div>
          <button class="sandcord-btn sandcord-btn-sm" data-open-emoji-picker>Open</button>
        </div>
        <div class="sandcord-setting-row">
          <div>
            <div class="sandcord-setting-title">📌 Pin button on DM rows (or Shift+Right-Click)</div>
            <div class="sandcord-setting-desc">Hover any Direct Message to pin/unpin that user inside any custom colored category.</div>
          </div>
          <button class="sandcord-btn sandcord-btn-sm" data-new-dm-cat>New Category</button>
        </div>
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

  function refreshAllPlugins() {
    unlockEmojiPickerNodes();
    renderDmCategoriesSection();
    decorateDmRowsWithPinButton();
    applyHiddenPinnedDmRows();
  }

  // Expose public API for sandcord.js
  window.SandCordPlugins = {
    PLUGIN_DEFS,
    getEnabledCount: () => Object.values(pluginState.enabled).filter(Boolean).length,
    getState: () => pluginState,
    renderPluginsPageHtml,
    wirePluginsPageEvents,
    openQuickEmojiPicker,
    openCategoryModal,
    onChange: (cb) => onStateChangeCallbacks.push(cb),
    refresh: refreshAllPlugins,
  };

  // Global shortcut: Ctrl+Shift+E opens Nitro Emoji Quick Picker
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
      if (!pluginState.enabled.nitroEmoji) return;
      e.preventDefault();
      openQuickEmojiPicker();
    }
  });

  // Boot & observe DOM
  loadPluginState().then(() => {
    refreshAllPlugins();
    let timer = null;
    const observer = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => refreshAllPlugins(), 180);
    });
    observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true,
    });
    console.log("[SandCord] Plugins loaded: Nitro Emoji Unlock, DM Categories");
  });
})();
