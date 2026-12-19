(() => {
  // src/selectors.js
  var SELECTORS = {
    leftColumn: "#column-left",
    centerColumn: "#column-center",
    rightColumn: "#column-right",
    sidebarHeader: ".sidebar-header",
    sidebarSliderActive: ":scope > .tabs-container > .tabs-tab.active, .sidebar-slider-item.active",
    sidebarBackButton: ".sidebar-back-button",
    foldersContainer: "#folders-container",
    chatlistScrollable: "#column-left #folders-container .scrollable-y, #column-left .chatlist-container .scrollable-y, #column-left .scrollable-y",
    searchInput: "#column-left .input-search-input",
    searchPanels: "#search-container, .search-super, .chatlist-search",
    openMenu: ".btn-menu.active, .btn-menu-overlay, #column-left .btn-menu.was-open",
    chatRow: ".chatlist-chat[data-peer-id]",
    leftChatRow: "#column-left .chatlist-chat[data-peer-id]",
    activeLeftChat: ".chatlist-chat.active[data-peer-id]",
    forumTopicWrapper: ".forum-topics, .chatlist-topics, [data-thread-id]",
    peerTitle: ".peer-title",
    avatarPhoto: "img.avatar-photo",
    dialogSubtitle: ".dialog-subtitle",
    unreadBadge: ".dialog-subtitle-badge",
    unmutedUnreadBadge: ".dialog-subtitle-badge:not(.is-muted), .badge.primary:not(.is-muted)",
    activeChat: "#column-center .chat.active",
    anyChat: "#column-center .chat",
    chatHeaderPeer: ".topbar [data-peer-id], .chat-info [data-peer-id]",
    chatHeaderTitle: ".chat-info .peer-title, .topbar .peer-title",
    rightProfileRow: "#column-right .row",
    rowSubtitle: ".row-subtitle",
    rowTitle: ".row-title",
    messageBubble: ".bubble[data-mid]",
    messageInput: '.input-message-input[contenteditable="true"]',
    inputPlaceholderSpan: ".chat-input .input-field-placeholder, .input-message-container .input-field-placeholder"
  };

  // src/storage.js
  var browser = (() => {
    try {
      return globalThis.browser || globalThis.chrome;
    } catch {
      return null;
    }
  })();
  var DEFAULT_STATE = {
    enabled: true,
    superContacts: [],
    customFolders: [],
    stealthSuperContacts: [],
    stealthCustomFolders: [],
    templates: [
      {
        id: "t1",
        title: "Привет",
        text: "Привет! Сейчас занят, отвечу чуть позже."
      }
    ],
    notes: {},
    knownChats: {},
    blurEnabled: true,
    stealthEnabled: true,
    hideReactions: false,
    inputPlaceholder: "",
    stealthWhitelist: [],
    msgInspector: false,
    dragEnabled: false
  };
  var state = structuredClone(DEFAULT_STATE);
  var knownChats = {};
  var knownHrefs = {};
  var activeCustomFolderId = null;
  var isSelfSaving = false;
  var knownChatsTimer = null;
  function setActiveCustomFolderId(id) {
    activeCustomFolderId = id;
  }
  function isContextValid() {
    try {
      return Boolean(browser && browser.runtime && browser.runtime.id);
    } catch {
      return false;
    }
  }
  var getSuperContacts = () => state.stealthEnabled ? state.stealthSuperContacts : state.superContacts;
  var setSuperContacts = (arr) => {
    if (state.stealthEnabled) state.stealthSuperContacts = arr;
    else state.superContacts = arr;
  };
  var getCustomFolders = () => state.stealthEnabled ? state.stealthCustomFolders : state.customFolders;
  var setCustomFolders = (arr) => {
    if (state.stealthEnabled) state.stealthCustomFolders = arr;
    else state.customFolders = arr;
  };
  async function loadState() {
    if (!isContextValid()) return;
    try {
      const res = await browser.storage.local.get([
        "phantomState",
        "phantomKnownChats",
        "phantomKnownHrefs"
      ]);
      if (res && res.phantomState) {
        state = { ...DEFAULT_STATE, ...res.phantomState };
      }
      state.blurEnabled = true;
      knownChats = {
        ...state.knownChats || {},
        ...res && res.phantomKnownChats || {}
      };
      knownHrefs = {
        ...res && res.phantomKnownHrefs || {}
      };
      state.knownChats = knownChats;
    } catch {
    }
  }
  async function saveState() {
    if (!isContextValid()) return;
    isSelfSaving = true;
    const toSave = { ...state };
    delete toSave.knownChats;
    try {
      await browser.storage.local.set({ phantomState: toSave });
    } catch {
    } finally {
      setTimeout(() => {
        isSelfSaving = false;
      }, 60);
    }
  }
  function saveKnownChatsDebounced() {
    clearTimeout(knownChatsTimer);
    knownChatsTimer = setTimeout(() => {
      if (!isContextValid()) return;
      try {
        browser.storage.local.set({
          phantomKnownChats: knownChats,
          phantomKnownHrefs: knownHrefs
        });
      } catch {
      }
    }, 500);
  }
  function subscribeStorageChanges(onExternalChange, onFullReset) {
    if (!browser?.storage?.onChanged) return;
    browser.storage.onChanged.addListener((changes) => {
      if (isSelfSaving || !changes.phantomState) return;
      if (!changes.phantomState.newValue) {
        state = structuredClone(DEFAULT_STATE);
        knownChats = {};
        knownHrefs = {};
        state.knownChats = knownChats;
        activeCustomFolderId = null;
        onFullReset?.();
        onExternalChange();
        return;
      }
      const prevStealth = state.stealthEnabled;
      state = {
        ...DEFAULT_STATE,
        ...changes.phantomState.newValue,
        knownChats
      };
      if (prevStealth !== state.stealthEnabled) {
        activeCustomFolderId = null;
      }
      onExternalChange();
    });
  }

  // src/avatars.js
  var DB_NAME = "noir_glass_avatars_v1";
  var STORE_NAME = "avatars";
  var AVATAR_SIZE = 64;
  var avatarMemory = /* @__PURE__ */ new Map();
  var capturedSrc = /* @__PURE__ */ new Map();
  var dbPromise = null;
  var onAvatarCapturedCb = null;
  function setOnAvatarCaptured(cb) {
    onAvatarCapturedCb = cb;
  }
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return dbPromise;
  }
  async function loadAvatarCache() {
    const db = await openDB();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.openCursor();
        req.onsuccess = (e) => {
          const cursor = e.target.result;
          if (cursor) {
            avatarMemory.set(String(cursor.key), cursor.value);
            cursor.continue();
          } else {
            resolve();
          }
        };
        req.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  async function persistAvatar(peerId, dataUrl) {
    const db = await openDB();
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(dataUrl, String(peerId));
    } catch {
    }
  }
  async function clearAvatarCache() {
    avatarMemory.clear();
    capturedSrc.clear();
    const db = await openDB();
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
    } catch {
    }
  }
  function captureAvatar(peerId, imgEl) {
    if (!peerId || !imgEl || !imgEl.src) return;
    const id = String(peerId);
    if (capturedSrc.get(id) === imgEl.src && avatarMemory.has(id)) return;
    if (!imgEl.complete || imgEl.naturalWidth === 0) {
      if (imgEl.dataset.ngAvatarBound !== id) {
        imgEl.dataset.ngAvatarBound = id;
        imgEl.addEventListener("load", () => captureAvatar(id, imgEl), {
          once: true
        });
      }
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      canvas.width = AVATAR_SIZE;
      canvas.height = AVATAR_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const minSide = Math.min(imgEl.naturalWidth, imgEl.naturalHeight);
      const sx = (imgEl.naturalWidth - minSide) / 2;
      const sy = (imgEl.naturalHeight - minSide) / 2;
      ctx.drawImage(
        imgEl,
        sx,
        sy,
        minSide,
        minSide,
        0,
        0,
        AVATAR_SIZE,
        AVATAR_SIZE
      );
      let dataUrl = canvas.toDataURL("image/webp", 0.82);
      if (!dataUrl.startsWith("data:image/webp")) {
        dataUrl = canvas.toDataURL("image/jpeg", 0.82);
      }
      capturedSrc.set(id, imgEl.src);
      if (avatarMemory.get(id) !== dataUrl) {
        avatarMemory.set(id, dataUrl);
        persistAvatar(id, dataUrl);
        onAvatarCapturedCb?.(id);
      }
    } catch {
    }
  }
  function getCachedAvatar(peerId, liveSrc = null) {
    if (liveSrc) return liveSrc;
    return avatarMemory.get(String(peerId)) || null;
  }

  // src/scroller.js
  var activeToken = 0;
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function findChatlistScrollable() {
    const activeTabScrollable = document.querySelector(
      "#column-left #folders-container .tabs-tab.active .scrollable-y"
    );
    if (activeTabScrollable && activeTabScrollable.scrollHeight > 0) {
      return activeTabScrollable;
    }
    const candidates = Array.from(
      document.querySelectorAll(SELECTORS.chatlistScrollable)
    );
    return candidates.find(
      (el2) => !el2.closest(SELECTORS.forumTopicWrapper) && !el2.closest(SELECTORS.searchPanels) && el2.scrollHeight > el2.clientHeight
    ) || candidates[0] || null;
  }
  function findPrimaryChatNode(idStr) {
    const candidates = Array.from(
      document.querySelectorAll(
        `#column-left .chatlist-chat[data-peer-id="${idStr}"]`
      )
    );
    return candidates.find((n) => !n.closest(SELECTORS.forumTopicWrapper)) || candidates[0] || document.querySelector(`.chatlist-chat[data-peer-id="${idStr}"]`);
  }
  async function scrollToFindChat(peerId, { maxSteps = 60, stepDelay = 60 } = {}) {
    const idStr = String(peerId);
    const immediate = findPrimaryChatNode(idStr);
    if (immediate) return { node: immediate, restore: null };
    const token = ++activeToken;
    const scrollable = findChatlistScrollable();
    if (!scrollable) return { node: null, restore: null };
    const stepPx = Math.max(Math.floor(scrollable.clientHeight * 0.65), 240);
    const restore = () => {
      if (token === activeToken) {
        scrollable.scrollTop = 0;
        scrollable.dispatchEvent(new Event("scroll"));
      }
    };
    scrollable.scrollTop = 0;
    scrollable.dispatchEvent(new Event("scroll"));
    await sleep(35);
    if (token !== activeToken) return { node: null, restore: null };
    let found = findPrimaryChatNode(idStr);
    if (found) return { node: found, restore };
    let stallCount = 0;
    for (let step = 0; step < maxSteps; step++) {
      if (token !== activeToken) return { node: null, restore: null };
      const prevTop = scrollable.scrollTop;
      scrollable.scrollTop = prevTop + stepPx;
      scrollable.dispatchEvent(new Event("scroll"));
      await sleep(stepDelay);
      if (token !== activeToken) return { node: null, restore: null };
      harvestVisibleChats();
      found = findPrimaryChatNode(idStr);
      if (found) return { node: found, restore };
      if (Math.abs(scrollable.scrollTop - prevTop) < 4) {
        stallCount += 1;
        await sleep(180);
        if (token !== activeToken) return { node: null, restore: null };
        harvestVisibleChats();
        found = findPrimaryChatNode(idStr);
        if (found) return { node: found, restore };
        if (stallCount >= 3) break;
      } else {
        stallCount = 0;
      }
    }
    restore();
    return { node: null, restore: null };
  }
  async function hydrateStealthChats(targetIds, onDone, { maxSteps = 28, stepDelay = 70 } = {}) {
    if (!state.enabled || !state.stealthEnabled || !targetIds || targetIds.length === 0) {
      return;
    }
    if (isLeftSearchActive() || isLeftMenuOpen() || isLeftSubpanelOpen()) {
      return;
    }
    const remaining = new Set(targetIds.map(String));
    for (const id of Array.from(remaining)) {
      if (findPrimaryChatNode(id)) remaining.delete(id);
    }
    if (remaining.size === 0) return;
    const token = ++activeToken;
    const scrollable = findChatlistScrollable();
    if (!scrollable) return;
    const stepPx = Math.max(Math.floor(scrollable.clientHeight * 0.65), 240);
    let stallCount = 0;
    for (let step = 0; step < maxSteps && remaining.size > 0; step++) {
      if (token !== activeToken || !state.enabled || !state.stealthEnabled || isLeftSearchActive() || isLeftMenuOpen() || isLeftSubpanelOpen()) {
        return;
      }
      const prevTop = scrollable.scrollTop;
      scrollable.scrollTop = prevTop + stepPx;
      scrollable.dispatchEvent(new Event("scroll"));
      await sleep(stepDelay);
      if (token !== activeToken) return;
      harvestVisibleChats();
      for (const id of Array.from(remaining)) {
        if (findPrimaryChatNode(id)) remaining.delete(id);
      }
      if (Math.abs(scrollable.scrollTop - prevTop) < 4) {
        stallCount += 1;
        await sleep(140);
        if (stallCount >= 2) break;
      } else {
        stallCount = 0;
      }
    }
    if (token === activeToken) {
      scrollable.scrollTop = 0;
      scrollable.dispatchEvent(new Event("scroll"));
      onDone?.();
    }
  }

  // src/dom.js
  var SVG_NS = "http://www.w3.org/2000/svg";
  var liveChatMeta = /* @__PURE__ */ new Map();
  var lastOpenedPeerId = "";
  var openFallbackTimer = null;
  var ICONS = {
    msgInfo: {
      w: 17,
      h: 17,
      stroke: "#ffffff",
      sw: 1.6,
      shapes: [
        ["circle", { cx: 12, cy: 12, r: 9 }],
        ["polyline", { points: "12 7 12 12 15.5 14" }]
      ]
    },
    eyeOpen: {
      w: 19,
      h: 19,
      stroke: "#ffffff",
      sw: 1.6,
      shapes: [
        [
          "path",
          {
            d: "M1.5 12C4.5 6.5 8.2 4.5 12 4.5C15.8 4.5 19.5 6.5 22.5 12C19.5 17.5 15.8 19.5 12 19.5C8.2 19.5 4.5 17.5 1.5 12Z"
          }
        ],
        ["polygon", { points: "12,8.5 15,12 12,15.5 9,12" }],
        ["circle", { cx: 12, cy: 12, r: 1.2, fill: "#ffffff" }]
      ]
    },
    eyeStealth: {
      w: 19,
      h: 19,
      stroke: "#ffffff",
      sw: 1.6,
      shapes: [
        [
          "path",
          {
            d: "M1.5 12C4.5 6.5 8.2 4.5 12 4.5C15.8 4.5 19.5 6.5 22.5 12C19.5 17.5 15.8 19.5 12 19.5C8.2 19.5 4.5 17.5 1.5 12Z",
            opacity: "0.45"
          }
        ],
        [
          "line",
          {
            x1: 3,
            y1: 3,
            x2: 21,
            y2: 21,
            stroke: "#ffffff",
            "stroke-width": 1.9
          }
        ]
      ]
    },
    noReactions: {
      w: 17,
      h: 17,
      stroke: "#ffffff",
      sw: 1.6,
      shapes: [
        ["circle", { cx: 12, cy: 12, r: 9, opacity: "0.75" }],
        [
          "path",
          { d: "M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2", opacity: "0.75" }
        ],
        ["circle", { cx: 9, cy: 9.5, r: 0.8, fill: "#ffffff", stroke: "none" }],
        ["circle", { cx: 15, cy: 9.5, r: 0.8, fill: "#ffffff", stroke: "none" }],
        [
          "line",
          {
            x1: 3.5,
            y1: 3.5,
            x2: 20.5,
            y2: 20.5,
            stroke: "#ffffff",
            "stroke-width": 1.9
          }
        ]
      ]
    },
    loupe: {
      w: 17,
      h: 17,
      stroke: "#ffffff",
      sw: 1.7,
      shapes: [
        ["circle", { cx: 11, cy: 11, r: 7 }],
        ["line", { x1: 20, y1: 20, x2: 16.2, y2: 16.2 }]
      ]
    },
    move: {
      w: 17,
      h: 17,
      stroke: "#ffffff",
      sw: 1.6,
      shapes: [
        ["polyline", { points: "5 9 2 12 5 15" }],
        ["polyline", { points: "9 5 12 2 15 5" }],
        ["polyline", { points: "15 19 12 22 9 19" }],
        ["polyline", { points: "19 9 22 12 19 15" }],
        ["line", { x1: 2, y1: 12, x2: 22, y2: 12 }],
        ["line", { x1: 12, y1: 2, x2: 12, y2: 22 }]
      ]
    },
    pencil: {
      w: 17,
      h: 17,
      stroke: "#ffffff",
      sw: 1.6,
      shapes: [
        ["path", { d: "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" }]
      ]
    },
    gear: {
      w: 17,
      h: 17,
      stroke: "#ffffff",
      sw: 1.6,
      shapes: [
        ["circle", { cx: 12, cy: 12, r: 3.2 }],
        [
          "path",
          {
            d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
          }
        ]
      ]
    },
    folder: {
      w: 18,
      h: 18,
      stroke: "#ffffff",
      sw: 1.6,
      shapes: [
        [
          "path",
          {
            d: "M3 6.5A2.5 2.5 0 0 1 5.5 4H9.6L11.6 6.5H18.5A2.5 2.5 0 0 1 21 9V17.5A2.5 2.5 0 0 1 18.5 20H5.5A2.5 2.5 0 0 1 3 17.5V6.5Z"
          }
        ]
      ]
    },
    folderPlus: {
      w: 14,
      h: 14,
      stroke: "currentColor",
      sw: 2,
      shapes: [
        [
          "path",
          {
            d: "M3 6.5A2.5 2.5 0 0 1 5.5 4H9.6L11.6 6.5H18.5A2.5 2.5 0 0 1 21 9V17.5A2.5 2.5 0 0 1 18.5 20H5.5A2.5 2.5 0 0 1 3 17.5V6.5Z"
          }
        ],
        ["line", { x1: 12, y1: 10.5, x2: 12, y2: 16.5 }],
        ["line", { x1: 9, y1: 13.5, x2: 15, y2: 13.5 }]
      ]
    }
  };
  function createIcon(name) {
    const def = ICONS[name];
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(def.w));
    svg.setAttribute("height", String(def.h));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", def.stroke);
    svg.setAttribute("stroke-width", String(def.sw));
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    for (const [tag, attrs] of def.shapes) {
      const node = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
      svg.appendChild(node);
    }
    return svg;
  }
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "className") node.className = v;
      else if (k === "style" && typeof v === "object")
        Object.assign(node.style, v);
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, String(v));
    }
    for (const child of children) {
      if (child == null || child === false) continue;
      node.appendChild(
        typeof child === "string" ? document.createTextNode(child) : child
      );
    }
    return node;
  }
  function reorderArray(arr, fromIdx, toIdx) {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return arr;
    const copy = [...arr];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    return copy;
  }
  function flashError(targetEl) {
    if (!targetEl) return;
    targetEl.classList.remove("input-error");
    void targetEl.offsetWidth;
    targetEl.classList.add("input-error");
    targetEl.focus();
    setTimeout(() => targetEl.classList.remove("input-error"), 1200);
  }
  function getHashPeer() {
    return window.location.hash.replace("#", "").split("?")[0] || "";
  }
  function getActiveChatElement() {
    const active = document.querySelector(SELECTORS.activeChat);
    if (active) return active;
    const all = Array.from(document.querySelectorAll(SELECTORS.anyChat));
    return all.reverse().find(
      (c) => getComputedStyle(c).display !== "none" && c.getBoundingClientRect().width > 0
    ) || null;
  }
  function getOpenChatPeerId() {
    const chatEl = getActiveChatElement();
    if (chatEl) {
      if (chatEl.hasAttribute("data-peer-id"))
        return chatEl.getAttribute("data-peer-id");
      const peerNode = chatEl.querySelector(SELECTORS.chatHeaderPeer);
      if (peerNode) return peerNode.getAttribute("data-peer-id");
    }
    const activeLeft = document.querySelector(SELECTORS.activeLeftChat);
    if (activeLeft) return activeLeft.getAttribute("data-peer-id");
    const hash = getHashPeer();
    if (hash && /^-?\d+$/.test(hash)) return hash;
    return lastOpenedPeerId || hash;
  }
  function getCurrentChatTitle() {
    const chatEl = getActiveChatElement();
    const elNode = chatEl ? chatEl.querySelector(SELECTORS.chatHeaderTitle) : null;
    return elNode ? elNode.textContent.trim() : getOpenChatPeerId();
  }
  function getCurrentUsername() {
    const hash = getHashPeer();
    if (hash.startsWith("@")) return hash;
    const rows = Array.from(document.querySelectorAll(SELECTORS.rightProfileRow));
    for (const r of rows) {
      const sub = r.querySelector(SELECTORS.rowSubtitle);
      if (sub && /username|имя пользователя/i.test(sub.textContent)) {
        const val = r.querySelector(SELECTORS.rowTitle)?.textContent.trim();
        if (val) return val.startsWith("@") ? val : `@${val}`;
      }
    }
    return "";
  }
  function estimateAccountMeta(peerId) {
    const num = Number(peerId);
    if (!Number.isFinite(num)) return "";
    if (num < 0) return "Группа / Канал";
    const ranges = [
      [5e7, "~2013–2014"],
      [15e7, "~2015"],
      [3e8, "~2016"],
      [48e7, "~2017"],
      [75e7, "~2018"],
      [105e7, "~2019"],
      [155e7, "~2020"],
      [22e8, "~2021"],
      [59e8, "~2022"],
      [695e7, "~2023"],
      [775e7, "~2024"],
      [85e8, "~2025"]
    ];
    for (const [maxId, label] of ranges) {
      if (num < maxId) return label;
    }
    return "~2026";
  }
  function isLeftSearchActive() {
    const leftCol = document.querySelector(SELECTORS.leftColumn);
    if (!leftCol) return false;
    const searchInput = document.querySelector(SELECTORS.searchInput);
    if (searchInput && (searchInput.value.trim().length > 0 || document.activeElement === searchInput)) {
      return true;
    }
    const leftRect = leftCol.getBoundingClientRect();
    for (const panel of leftCol.querySelectorAll(SELECTORS.searchPanels)) {
      const style = getComputedStyle(panel);
      const rect = panel.getBoundingClientRect();
      if (style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0 && rect.width > 50 && rect.height > 50 && rect.left >= leftRect.left - 5 && rect.left < leftRect.right) {
        return true;
      }
    }
    return false;
  }
  function isLeftMenuOpen() {
    return Boolean(document.querySelector(SELECTORS.openMenu));
  }
  function isLeftSubpanelOpen() {
    const leftCol = document.querySelector(SELECTORS.leftColumn);
    if (!leftCol) return false;
    const sliderTabs = leftCol.querySelectorAll(SELECTORS.sidebarSliderActive);
    for (const tab of sliderTabs) {
      if (!tab.querySelector(SELECTORS.foldersContainer) && !tab.classList.contains("chatlist-container") && tab.id !== "chatlist-container") {
        return true;
      }
    }
    const leftRect = leftCol.getBoundingClientRect();
    for (const btn of leftCol.querySelectorAll(SELECTORS.sidebarBackButton)) {
      const rect = btn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && rect.left >= leftRect.left - 5 && rect.left < leftRect.right && getComputedStyle(btn).visibility !== "hidden") {
        return true;
      }
    }
    return false;
  }
  function rememberHref(id, href) {
    if (!id || !href || !href.startsWith("#") || href.length <= 1) return false;
    const prev = knownHrefs[id];
    const isBetter = !prev || href.startsWith("#@") && !prev.startsWith("#@");
    if (isBetter && prev !== href) {
      knownHrefs[id] = href;
      return true;
    }
    return false;
  }
  function harvestVisibleChats() {
    let changed = false;
    document.querySelectorAll(SELECTORS.chatRow).forEach((node) => {
      if (node.closest(SELECTORS.forumTopicWrapper)) return;
      const id = node.getAttribute("data-peer-id");
      if (!id) return;
      const titleEl = node.querySelector(SELECTORS.peerTitle);
      const title = titleEl ? titleEl.textContent.trim() : "";
      const img = node.querySelector(SELECTORS.avatarPhoto);
      const subEl = node.querySelector(SELECTORS.dialogSubtitle);
      const badgeEl = node.querySelector(SELECTORS.unreadBadge);
      const href = node.getAttribute("href");
      if (img) captureAvatar(id, img);
      if (rememberHref(id, href)) changed = true;
      const prev = liveChatMeta.get(id) || {};
      liveChatMeta.set(id, {
        avatar: img && img.src ? img.src : prev.avatar || null,
        subtitle: subEl ? subEl.textContent.trim() : prev.subtitle || "",
        badge: badgeEl ? badgeEl.textContent.trim() : ""
      });
      if (title && knownChats[id] !== title) {
        knownChats[id] = title;
        state.knownChats = knownChats;
        changed = true;
      }
    });
    const hash = getHashPeer();
    if (hash.startsWith("@")) {
      const openId = getOpenChatPeerId();
      if (openId && /^-?\d+$/.test(openId) && rememberHref(openId, `#${hash}`)) {
        changed = true;
      }
    }
    if (changed) saveKnownChatsDebounced();
  }
  function getAvailableChats() {
    harvestVisibleChats();
    return Object.entries(knownChats).map(([id, title]) => ({ id, title })).sort((a, b) => a.title.localeCompare(b.title));
  }
  function getAvatarSrc(peerId) {
    const meta = liveChatMeta.get(peerId);
    const live = meta && meta.avatar ? meta.avatar : null;
    if (live) return live;
    const img = document.querySelector(
      `.chatlist-chat[data-peer-id="${peerId}"] ${SELECTORS.avatarPhoto}`
    );
    if (img && img.src) {
      captureAvatar(peerId, img);
      return img.src;
    }
    return getCachedAvatar(peerId, null);
  }
  function isChatActuallyOpen(idStr) {
    const chatEl = getActiveChatElement();
    if (!chatEl) return false;
    if (chatEl.getAttribute("data-peer-id") === idStr) return true;
    const peerNode = chatEl.querySelector(SELECTORS.chatHeaderPeer);
    return peerNode?.getAttribute("data-peer-id") === idStr;
  }
  function dispatchChatClick(target) {
    const baseOpts = {
      bubbles: true,
      cancelable: true,
      composed: true,
      button: 0,
      which: 1,
      view: window
    };
    target.dispatchEvent(
      new PointerEvent("pointerdown", {
        ...baseOpts,
        buttons: 1,
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true
      })
    );
    target.dispatchEvent(
      new MouseEvent("mousedown", { ...baseOpts, buttons: 1 })
    );
    target.dispatchEvent(
      new PointerEvent("pointerup", {
        ...baseOpts,
        buttons: 0,
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true
      })
    );
    target.dispatchEvent(new MouseEvent("mouseup", { ...baseOpts, buttons: 0 }));
    target.dispatchEvent(new MouseEvent("click", { ...baseOpts, buttons: 0 }));
  }
  async function openChat(peerId, onAfterOpen) {
    const idStr = String(peerId);
    lastOpenedPeerId = idStr;
    clearTimeout(openFallbackTimer);
    const { node, restore } = await scrollToFindChat(idStr);
    const navigateByHash = () => {
      const targetHash = knownHrefs[idStr] || `#${idStr}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      } else {
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      }
    };
    if (node) {
      const target = node.querySelector(SELECTORS.peerTitle) || node;
      dispatchChatClick(target);
      node.click();
      if (restore) {
        setTimeout(restore, 180);
      }
      onAfterOpen?.();
      openFallbackTimer = setTimeout(() => {
        if (!isChatActuallyOpen(idStr)) {
          navigateByHash();
        }
        onAfterOpen?.();
      }, 240);
      return true;
    }
    navigateByHash();
    openFallbackTimer = setTimeout(() => onAfterOpen?.(), 240);
    return true;
  }
  function restoreOriginalPlaceholders() {
    document.querySelectorAll(SELECTORS.inputPlaceholderSpan).forEach((sp) => {
      if (sp.dataset.phantomOrigText) {
        sp.textContent = sp.dataset.phantomOrigText;
      }
    });
    document.querySelectorAll(SELECTORS.messageInput).forEach((node) => {
      const orig = node.dataset.phantomOrigPlaceholder;
      if (orig) {
        node.setAttribute("data-placeholder", orig);
        node.setAttribute("placeholder", orig);
      }
    });
  }
  function applyCustomPlaceholder() {
    const custom = (state.inputPlaceholder || "").trim();
    const html = document.documentElement;
    const spans = document.querySelectorAll(SELECTORS.inputPlaceholderSpan);
    if (spans.length > 0) {
      html.classList.remove("phantom-custom-placeholder");
      spans.forEach((sp) => {
        if (custom) {
          if (!sp.dataset.phantomOrigText) {
            sp.dataset.phantomOrigText = sp.textContent;
          }
          if (sp.textContent !== custom) sp.textContent = custom;
        } else if (sp.dataset.phantomOrigText) {
          sp.textContent = sp.dataset.phantomOrigText;
        }
      });
      return;
    }
    const inputs = document.querySelectorAll(SELECTORS.messageInput);
    if (custom) {
      html.style.setProperty("--phantom-placeholder", JSON.stringify(custom));
      html.classList.add("phantom-custom-placeholder");
      inputs.forEach((node) => {
        if (!node.dataset.phantomOrigPlaceholder) {
          node.dataset.phantomOrigPlaceholder = node.getAttribute("data-placeholder") || node.getAttribute("placeholder") || "Message";
        }
        node.setAttribute("data-placeholder", custom);
        node.setAttribute("placeholder", custom);
      });
    } else {
      html.classList.remove("phantom-custom-placeholder");
      html.style.removeProperty("--phantom-placeholder");
      restoreOriginalPlaceholders();
    }
  }
  function insertTextToChat(text) {
    const chatEl = getActiveChatElement();
    const input = chatEl?.querySelector(SELECTORS.messageInput) || document.querySelector(SELECTORS.messageInput);
    if (!input) return;
    input.focus();
    document.execCommand("insertText", false, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  // src/stealth.js
  var isPointerDownInList = false;
  var pointerReleaseTimer = null;
  var hasHiddenUnread = false;
  function getAllowedStealthIds() {
    return /* @__PURE__ */ new Set([
      ...state.stealthWhitelist,
      ...state.stealthSuperContacts.map((c) => c.id),
      ...state.stealthCustomFolders.flatMap((f) => f.peerIds)
    ]);
  }
  function detectHiddenUnread(allowedStealthIds) {
    if (!state.stealthEnabled) return false;
    const rows = document.querySelectorAll(SELECTORS.leftChatRow);
    for (const node of rows) {
      if (node.closest(SELECTORS.forumTopicWrapper)) continue;
      const id = node.getAttribute("data-peer-id");
      if (!id || id === "-1" || allowedStealthIds.has(id)) continue;
      const badge = node.querySelector(SELECTORS.unmutedUnreadBadge);
      if (!badge) continue;
      const text = badge.textContent.trim();
      if (text.length > 0 && text !== "0") return true;
      if (badge.classList.contains("is-unread")) return true;
    }
    return false;
  }
  function renderCustomChatList(shadowRoot2, targetIds, mode, activeFolder, onAfterChange) {
    if (!shadowRoot2) return;
    const box = shadowRoot2.getElementById("phantom-stealth-list");
    const leftCol = document.querySelector(SELECTORS.leftColumn);
    if (!box || !leftCol) return;
    if (!box.dataset.pointerBound) {
      box.dataset.pointerBound = "1";
      const releasePointer = () => {
        clearTimeout(pointerReleaseTimer);
        pointerReleaseTimer = setTimeout(() => {
          isPointerDownInList = false;
        }, 80);
      };
      box.addEventListener("pointerdown", () => {
        clearTimeout(pointerReleaseTimer);
        isPointerDownInList = true;
      });
      window.addEventListener("pointerup", releasePointer);
      window.addEventListener("pointercancel", releasePointer);
    }
    const leftRect = leftCol.getBoundingClientRect();
    const headerEl = leftCol.querySelector(SELECTORS.sidebarHeader);
    const topPos = headerEl ? Math.floor(headerEl.getBoundingClientRect().bottom) : Math.round(leftRect.top) + 56;
    const dragOn = Boolean(state.dragEnabled);
    box.style.left = `${Math.round(leftRect.left)}px`;
    box.style.width = `${Math.max(Math.round(leftRect.width), 220)}px`;
    box.style.top = `${topPos}px`;
    box.style.height = `${Math.max(Math.ceil(leftRect.bottom - topPos), 150)}px`;
    box.classList.toggle("blur-mode", state.blurEnabled);
    box.classList.toggle("drag-mode", dragOn);
    box.style.display = "flex";
    const currentPeer = getOpenChatPeerId();
    box.querySelectorAll(".custom-chat-row").forEach((r) => {
      r.classList.toggle("active", r.dataset.peerId === currentPeer);
      r.draggable = dragOn;
    });
    const renderKey = JSON.stringify({
      mode,
      items: targetIds.map((id) => {
        const meta = liveChatMeta.get(id) || {};
        return [
          id,
          knownChats[id] || "",
          getAvatarSrc(id) || "",
          meta.subtitle || "",
          meta.badge || ""
        ];
      })
    });
    if (isPointerDownInList || box.dataset.renderKey === renderKey) return;
    box.dataset.renderKey = renderKey;
    box.replaceChildren();
    if (targetIds.length === 0) {
      box.appendChild(
        el(
          "div",
          { className: "empty-list-hint" },
          "Список пуст.",
          document.createElement("br"),
          "Добавьте чаты через ⚙️ справа внизу."
        )
      );
      return;
    }
    let dragFromIdx = -1;
    targetIds.forEach((id, idx) => {
      const title = knownChats[id] || `Чат ${id}`;
      const meta = liveChatMeta.get(id) || {};
      const src = getAvatarSrc(id);
      const row = el("div", {
        className: `custom-chat-row ${currentPeer === id ? "active" : ""}`
      });
      row.dataset.peerId = id;
      row.draggable = dragOn;
      if (src) {
        const img = el("img", { className: "chat-avatar" });
        img.src = src;
        row.appendChild(img);
      } else {
        row.appendChild(
          el("div", {
            className: "chat-avatar avatar-fallback",
            text: (title[0] || "?").toUpperCase()
          })
        );
      }
      row.appendChild(
        el(
          "div",
          { className: "custom-chat-info" },
          el("div", { className: "custom-chat-title", text: title }),
          el("div", {
            className: "custom-chat-sub",
            text: meta.subtitle || "Нажмите, чтобы открыть"
          })
        )
      );
      if (meta.badge) {
        row.appendChild(
          el("div", { className: "custom-chat-badge", text: meta.badge })
        );
      }
      row.onclick = async () => {
        box.querySelectorAll(".custom-chat-row.is-loading").forEach((n) => n.classList.remove("is-loading"));
        row.classList.add("is-loading");
        try {
          await openChat(id, onAfterChange);
        } finally {
          row.classList.remove("is-loading");
        }
      };
      row.addEventListener("dragstart", (e) => {
        if (!state.dragEnabled) {
          e.preventDefault();
          return;
        }
        dragFromIdx = idx;
        row.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", id);
      });
      row.addEventListener("dragover", (e) => {
        if (!state.dragEnabled) return;
        e.preventDefault();
        row.classList.add("drag-over");
      });
      row.addEventListener("dragleave", () => row.classList.remove("drag-over"));
      row.addEventListener("dragend", () => {
        row.classList.remove("dragging");
        box.querySelectorAll(".drag-over").forEach((n) => n.classList.remove("drag-over"));
      });
      row.addEventListener("drop", (e) => {
        if (!state.dragEnabled) return;
        e.preventDefault();
        row.classList.remove("drag-over");
        if (dragFromIdx === -1 || dragFromIdx === idx) return;
        const reordered = reorderArray(targetIds, dragFromIdx, idx);
        if (mode === "folder" && activeFolder) {
          activeFolder.peerIds = reordered;
        } else {
          const rest = state.stealthWhitelist.filter(
            (pid) => !reordered.includes(pid)
          );
          state.stealthWhitelist = [...reordered, ...rest];
        }
        box.dataset.renderKey = "";
        onAfterChange?.();
        saveState();
      });
      box.appendChild(row);
    });
  }
  function applyChatFilters(shadowRoot2, onAfterChange) {
    if (!state.enabled) return false;
    harvestVisibleChats();
    const folders = getCustomFolders();
    const superContacts = getSuperContacts();
    const folder = folders.find((f) => f.id === activeCustomFolderId);
    const superIds = new Set(superContacts.map((c) => c.id));
    const searchActive = isLeftSearchActive();
    const allowedStealthIds = getAllowedStealthIds();
    hasHiddenUnread = detectHiddenUnread(allowedStealthIds);
    const useCustomList = (state.stealthEnabled || Boolean(folder)) && !searchActive && !isLeftMenuOpen() && !isLeftSubpanelOpen();
    document.documentElement.classList.toggle(
      "phantom-custom-list-active",
      useCustomList
    );
    if (useCustomList) {
      document.querySelectorAll("#column-left .phantom-hidden-chat").forEach((n) => n.classList.remove("phantom-hidden-chat"));
      const targetIds = folder ? folder.peerIds : state.stealthWhitelist.filter((id) => !superIds.has(id));
      renderCustomChatList(
        shadowRoot2,
        targetIds,
        folder ? "folder" : "stealth",
        folder,
        onAfterChange
      );
    } else {
      if (shadowRoot2) {
        const box = shadowRoot2.getElementById("phantom-stealth-list");
        if (box) box.style.display = "none";
      }
      document.querySelectorAll(SELECTORS.leftChatRow).forEach((node) => {
        const id = node.getAttribute("data-peer-id");
        const isTopicRow = Boolean(node.closest(SELECTORS.forumTopicWrapper));
        const shouldHide = isTopicRow ? false : state.stealthEnabled && !searchActive ? !allowedStealthIds.has(id) : superIds.has(id);
        const target = node.parentElement && node.parentElement.tagName === "LI" ? node.parentElement : node;
        target.classList.toggle("phantom-hidden-chat", shouldHide);
        node.classList.toggle("phantom-hidden-chat", shouldHide);
      });
    }
    const currentPeer = getOpenChatPeerId();
    const hasOpenChat = Boolean(getActiveChatElement() || getHashPeer());
    const allowedInStealth = allowedStealthIds.has(currentPeer);
    const shouldHideOpenChat = state.stealthEnabled && hasOpenChat && !allowedInStealth;
    document.documentElement.classList.toggle(
      "phantom-stealth-hide-chat",
      Boolean(shouldHideOpenChat)
    );
    applyCustomPlaceholder();
    return hasHiddenUnread;
  }

  // src/inspectors.js
  function updateProfileInspector(shadowRoot2) {
    if (!shadowRoot2) return;
    const badge = shadowRoot2.getElementById("phantom-profile-badge");
    const rightCol = document.querySelector(SELECTORS.rightColumn);
    if (!badge || !rightCol || !state.enabled) {
      if (badge) badge.style.display = "none";
      return;
    }
    const rect = rightCol.getBoundingClientRect();
    const isVisible = rect.width > 80 && getComputedStyle(rightCol).display !== "none";
    const peerId = getOpenChatPeerId();
    if (!isVisible || !peerId) {
      badge.style.display = "none";
      return;
    }
    const year = estimateAccountMeta(peerId);
    badge.style.top = `${Math.max(Math.round(rect.top) + 14, 14)}px`;
    badge.style.right = "56px";
    badge.textContent = `ID: ${peerId}${year ? " • " + year : ""}`;
    badge.style.display = "flex";
    badge.onclick = () => {
      navigator.clipboard.writeText(peerId);
      badge.textContent = "Скопировано!";
      setTimeout(() => updateProfileInspector(shadowRoot2), 1100);
    };
  }
  function initMessageInspector(shadowRoot2) {
    let lastBubble = null;
    let pendingEvent = null;
    let rafId = 0;
    function processMove() {
      rafId = 0;
      const e = pendingEvent;
      if (!e || !shadowRoot2) return;
      const tip = shadowRoot2.getElementById("phantom-msg-tip");
      if (!tip) return;
      if (!state.enabled || !state.msgInspector) {
        tip.style.display = "none";
        return;
      }
      const bubble = e.target?.closest?.(SELECTORS.messageBubble);
      if (!bubble) {
        tip.style.display = "none";
        lastBubble = null;
        return;
      }
      if (bubble !== lastBubble) {
        lastBubble = bubble;
        const mid = bubble.getAttribute("data-mid") || "?";
        const ts = Number(bubble.getAttribute("data-timestamp"));
        let timeStr = "";
        if (ts) {
          const d = new Date(ts * 1e3);
          timeStr = d.toLocaleString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
          });
        }
        tip.textContent = `#${mid}${timeStr ? " • " + timeStr : ""}`;
      }
      tip.style.display = "block";
      tip.style.left = `${Math.max(
        12,
        Math.min(e.clientX + 14, window.innerWidth - 295)
      )}px`;
      tip.style.top = `${Math.max(e.clientY - 34, 12)}px`;
    }
    document.addEventListener("mousemove", (e) => {
      pendingEvent = e;
      if (!rafId) rafId = requestAnimationFrame(processMove);
    });
  }

  // src/ui.js
  var ASCII_ART = `               ...
             ;::::;
           ;::::; :;
         ;:::::'   :;
        ;:::::;     ;.
       ,:::::'       ;           OOO\\
       ::::::;       ;          OOOOO\\
       ;:::::;       ;         OOOOOOOO
      ,;::::::;     ;'         / OOOOOOO
    ;:::::::::\`. ,,,;.        /  / DOOOOOO
  .';:::::::::::::::::;,     /  /     DOOOO
 ,::::::;::::::;;;;::::;,   /  /        DOOO
;\`::::::\`'::::::;;;::::: ,#/  /          DOOO
:\`:::::::\`;::::::;;::: ;::#  /            DOOO
::\`:::::::\`;:::::::: ;::::# /              DOO
\`:\`:::::::\`;:::::: ;::::::#/               DOO
 :::\`:::::::\`;; ;:::::::::##                OO
 ::::\`:::::::\`;::::::::;:::#                OO
 \`:::::\`::::::::::::;' \`:;::#                O
  \`:::::\`::::::::;' /  / \`:#
   ::::::\`:::::;'  /  /   \`#`;
  var SPLASH_CSS = `
  .splash {
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    background: radial-gradient(circle at center, #121216 0%, #040406 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
    transition: opacity 0.45s ease;
  }
  pre {
    color: #f4f4f5;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 13px;
    line-height: 1.15;
    text-shadow: 0 0 18px rgba(255, 255, 255, 0.35);
    margin: 0;
  }
  .bar-wrap {
    width: 190px;
    height: 3px;
    background: rgba(255, 255, 255, 0.14);
    border-radius: 4px;
    overflow: hidden;
  }
  .bar-fill {
    width: 0%;
    height: 100%;
    background: #ffffff;
    animation: load 1.2s ease forwards;
  }
  @keyframes load { to { width: 100%; } }
`;
  var SHADOW_CSS = `
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif; }

  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.18); border-radius: 999px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.34); }

  .top-bar {
    position: fixed;
    top: 8px;
    height: 72px;
    background: rgba(10, 10, 13, 0.84);
    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);
    border: 1px solid rgba(255, 255, 255, 0.11);
    border-radius: 16px;
    padding: 6px 12px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 6px;
    z-index: 99990;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.6);
  }
  .bar-row {
    display: flex;
    align-items: center;
    gap: 7px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .bar-row::-webkit-scrollbar { display: none; }

  .top-bar.blur-mode .mac-pill,
  .top-bar.blur-mode .mac-contact {
    filter: blur(6px);
    transition: filter 0.18s ease, background 0.15s, border-color 0.15s;
  }
  .top-bar.blur-mode .mac-pill:hover,
  .top-bar.blur-mode .mac-contact:hover {
    filter: blur(0px);
  }

  .mac-pill {
    flex-shrink: 0;
    background: rgba(255, 255, 255, 0.06);
    color: #e4e4e7;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 999px;
    padding: 3.5px 12px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    user-select: none;
    transition: 0.15s;
  }
  .mac-pill:hover { background: rgba(255, 255, 255, 0.14); border-color: rgba(255, 255, 255, 0.3); }
  .mac-pill.active { background: #ffffff; border-color: #ffffff; color: #09090b; }

  .mac-contact {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 6px;
    background: rgba(255, 255, 255, 0.06);
    color: #f4f4f5;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 999px;
    padding: 2px 10px 2px 3px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    user-select: none;
    transition: 0.15s;
  }
  .mac-contact:hover { background: rgba(255, 255, 255, 0.15); border-color: rgba(255, 255, 255, 0.35); }
  .avatar { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .avatar-fallback {
    background: rgba(255, 255, 255, 0.14);
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
  }

  .mac-circle-btn {
    flex-shrink: 0;
    width: 25px;
    height: 25px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.09);
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.2);
    cursor: pointer;
    font-size: 15px;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: 0.15s;
  }
  .mac-circle-btn:hover { background: #ffffff; color: #09090b; border-color: #ffffff; }

  .top-bar.drag-mode .mac-pill[draggable="true"],
  .top-bar.drag-mode .mac-contact[draggable="true"],
  .stealth-list-box.drag-mode .custom-chat-row {
    cursor: grab;
    border-style: dashed;
    border-color: rgba(255, 255, 255, 0.28);
  }
  .dragging { opacity: 0.38 !important; cursor: grabbing !important; }
  .drag-over {
    border-style: solid !important;
    border-color: #ffffff !important;
    box-shadow: 0 0 0 1px #ffffff !important;
  }

  .stealth-list-box {
    position: fixed;
    display: none;
    flex-direction: column;
    gap: 4px;
    overflow-y: auto;
    z-index: 99980;
    scrollbar-width: none;
    background: #09090c;
    padding: 6px 8px 16px;
  }
  .stealth-list-box::-webkit-scrollbar { display: none; }
  .custom-chat-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 13px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid transparent;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
    user-select: none;
  }
  .custom-chat-row:hover {
    background: rgba(255, 255, 255, 0.09);
    border-color: rgba(255, 255, 255, 0.12);
  }
  .custom-chat-row.active {
    background: rgba(255, 255, 255, 0.14);
    border-color: rgba(255, 255, 255, 0.2);
  }
  .custom-chat-row.is-loading {
    background: rgba(255, 255, 255, 0.11);
    border-color: rgba(255, 255, 255, 0.28);
    animation: rowPulse 0.9s ease-in-out infinite;
  }
  @keyframes rowPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.55; }
  }
  .chat-avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    font-size: 16px;
  }
  .custom-chat-info {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .custom-chat-title {
    font-size: 14px;
    font-weight: 500;
    color: #f4f4f5;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .custom-chat-sub {
    font-size: 12px;
    color: #8e8e93;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .custom-chat-badge {
    background: #ffffff;
    color: #09090b;
    font-size: 11px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 999px;
    flex-shrink: 0;
  }
  .empty-list-hint {
    text-align: center;
    color: #71717a;
    font-size: 12px;
    padding: 24px 12px;
    line-height: 1.5;
  }
  .stealth-list-box.blur-mode .custom-chat-row > * {
    filter: blur(7px);
    transition: filter 0.18s ease;
  }
  .stealth-list-box.blur-mode .custom-chat-row:hover > * {
    filter: blur(0px);
  }

  .fab-group {
    position: fixed;
    right: 14px;
    bottom: 16px;
    z-index: 99999;
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 7px;
    background: rgba(10, 10, 13, 0.92);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(255, 255, 255, 0.13);
    border-radius: 999px;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.68);
  }
  .fab {
    position: relative;
    width: 38px;
    height: 38px;
    background: #16161b;
    border: none;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.13);
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    will-change: transform;
    transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.15s, box-shadow 0.15s;
  }
  .fab:hover {
    background: #25252e;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.42);
    transform: scale(1.24) translateX(-4px);
    z-index: 2;
  }
  .fab:has(+ .fab:hover),
  .fab:hover + .fab {
    transform: scale(1.09) translateX(-2px);
  }
  .fab.active-btn {
    background: #2a2a34;
    box-shadow: inset 0 0 0 1px #ffffff, 0 0 12px rgba(255, 255, 255, 0.25);
  }
  .note-indicator {
    display: none;
    position: absolute;
    top: 5px;
    right: 6px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 0 6px #ffffff;
  }
  .hidden-unread-dot {
    display: none;
    position: absolute;
    top: 5px;
    left: 6px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #fbbf24;
    box-shadow: 0 0 8px rgba(251, 191, 36, 0.85);
    animation: pulseDot 2.2s ease-in-out infinite;
  }
  @keyframes pulseDot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.45; transform: scale(0.85); }
  }

  .mac-window {
    background: rgba(11, 11, 14, 0.92);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    color: #f4f4f5;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 15px;
    overflow: hidden;
    box-shadow: 0 20px 52px rgba(0, 0, 0, 0.75);
  }
  .mac-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    background: rgba(255, 255, 255, 0.04);
    border-bottom: 1px solid rgba(255, 255, 255, 0.09);
  }
  .dots { display: flex; gap: 6px; }
  .dot { width: 11px; height: 11px; border-radius: 50%; cursor: pointer; }
  .dot.red { background: #ff5f57; }
  .win-title {
    font-size: 12px;
    font-weight: 600;
    color: #e4e4e7;
    max-width: 190px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .id-pill {
    align-self: flex-start;
    font-family: ui-monospace, monospace;
    font-size: 11px;
    color: #a1a1aa;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 999px;
    padding: 3px 10px;
    cursor: pointer;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .id-pill:hover { color: #ffffff; border-color: rgba(255, 255, 255, 0.35); }
  .hdr-icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0.75;
    padding: 2px;
    border-radius: 50%;
  }
  .hdr-icon-btn:hover, .hdr-icon-btn.active { opacity: 1; background: rgba(255, 255, 255, 0.12); }
  .win-body { padding: 12px; display: flex; flex-direction: column; gap: 8px; }

  .side-panel {
    position: fixed;
    right: 74px;
    bottom: 16px;
    width: 300px;
    display: block;
    opacity: 0;
    pointer-events: none;
    transform: translateX(18px) scale(0.92);
    transition: transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease;
    z-index: 99999;
  }
  .side-panel.open {
    opacity: 1;
    pointer-events: auto;
    transform: translateX(0) scale(1);
  }

  .tpl-list {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 240px;
  }
  .tpl-item {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    padding: 8px 10px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
  }
  .tpl-item:hover { background: rgba(255, 255, 255, 0.12); border-color: rgba(255, 255, 255, 0.25); }
  .tpl-del { background: none; border: none; color: #a1a1aa; cursor: pointer; font-size: 13px; }
  .tpl-del:hover { color: #ff5f57; }

  input, textarea {
    width: 100%;
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 9px;
    padding: 7px 10px;
    font-size: 12px;
    outline: none;
    resize: vertical;
    color-scheme: dark;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  input:focus, textarea:focus { border-color: rgba(255, 255, 255, 0.4); }

  .input-error {
    border-color: #ff453a !important;
    box-shadow: 0 0 0 2px rgba(255, 69, 58, 0.3) !important;
    animation: shake 0.28s ease;
  }
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-4px); }
    75% { transform: translateX(4px); }
  }

  .btn {
    background: #ffffff;
    color: #09090b;
    border: none;
    border-radius: 999px;
    padding: 7px 15px;
    cursor: pointer;
    font-weight: 600;
    font-size: 12px;
  }
  .btn:hover { background: #e4e4e7; }
  .btn:disabled { opacity: 0.4; cursor: default; }
  .btn-sec { background: rgba(255, 255, 255, 0.1); color: #f4f4f5; }
  .btn-sec:hover { background: rgba(255, 255, 255, 0.18); }

  .modal-bg {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.65);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    display: none;
    align-items: center;
    justify-content: center;
    z-index: 100000;
  }
  .modal-bg.open { display: flex; }
  .modal-bg.open .modal {
    animation: springPop 0.34s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  @keyframes springPop {
    0% { opacity: 0; transform: scale(0.88) translateY(10px); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
  }
  .modal { width: 370px; max-height: 80vh; }
  .picker-list {
    overflow-y: auto;
    max-height: 290px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .picker-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 8px;
    cursor: pointer;
  }
  .picker-row:hover { background: rgba(255, 255, 255, 0.1); }
  .hint { font-size: 11px; color: #71717a; }

  .picker-row input[type="checkbox"] {
    appearance: none;
    -webkit-appearance: none;
    width: 20px !important;
    height: 20px;
    flex-shrink: 0;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.28);
    background: rgba(255, 255, 255, 0.05);
    cursor: pointer;
    position: relative;
    padding: 0;
    transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .picker-row input[type="checkbox"]:hover { border-color: rgba(255, 255, 255, 0.65); }
  .picker-row input[type="checkbox"]:checked {
    background: #ffffff;
    border-color: #ffffff;
    transform: scale(1.06);
    box-shadow: 0 0 10px rgba(255, 255, 255, 0.35);
  }
  .picker-row input[type="checkbox"]:checked::after {
    content: "";
    position: absolute;
    left: 6px;
    top: 2.5px;
    width: 4.5px;
    height: 9px;
    border: solid #09090b;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }

  .profile-badge {
    position: fixed;
    display: none;
    align-items: center;
    padding: 5px 11px;
    border-radius: 999px;
    background: rgba(12, 12, 15, 0.88);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #f4f4f5;
    font-family: ui-monospace, monospace;
    font-size: 11px;
    cursor: pointer;
    z-index: 99995;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
  }
  .profile-badge:hover { border-color: #ffffff; }

  .msg-tip {
    position: fixed;
    display: none;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(10, 10, 13, 0.92);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #ffffff;
    font-family: ui-monospace, monospace;
    font-size: 11px;
    pointer-events: none;
    z-index: 100001;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
  }

  .stealth-fx {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 2147483640;
    opacity: 0;
  }
  .stealth-fx.run { animation: fxFade 0.55s ease forwards; }
  .fx-line {
    position: absolute;
    left: 0; right: 0; top: -4px;
    height: 2px;
    background: linear-gradient(90deg, transparent, #ffffff, transparent);
    box-shadow: 0 0 22px 4px rgba(255, 255, 255, 0.55);
  }
  .stealth-fx.run .fx-line { animation: fxScan 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  .fx-center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: rgba(5, 5, 8, 0.32);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
  .fx-icon svg { width: 42px; height: 42px; filter: drop-shadow(0 0 14px rgba(255, 255, 255, 0.6)); }
  .fx-label {
    font-family: ui-monospace, monospace;
    font-size: 11px;
    letter-spacing: 3px;
    color: #ffffff;
  }
  @keyframes fxScan { to { top: 100vh; } }
  @keyframes fxFade {
    0% { opacity: 0; }
    20% { opacity: 1; }
    100% { opacity: 0; }
  }
`;
  var shadowHost = null;
  var shadowRoot = null;
  var tplSettingsMode = false;
  var onUpdateCallback = null;
  function showSplashScreen() {
    const splashHost = document.createElement("div");
    splashHost.id = "phantom-splash-host";
    document.documentElement.appendChild(splashHost);
    const sRoot = splashHost.attachShadow({ mode: "closed" });
    const splashDiv = el(
      "div",
      { className: "splash", id: "splash" },
      el("pre", { text: ASCII_ART }),
      el("div", { className: "bar-wrap" }, el("div", { className: "bar-fill" }))
    );
    sRoot.append(el("style", { text: SPLASH_CSS }), splashDiv);
    setTimeout(() => {
      splashDiv.style.opacity = "0";
      setTimeout(() => splashHost.remove(), 460);
    }, 1300);
  }
  function closeAllOverlays() {
    if (!shadowRoot) return;
    shadowRoot.getElementById("picker-modal")?.classList.remove("open");
    shadowRoot.getElementById("tpl-panel")?.classList.remove("open");
    shadowRoot.getElementById("note-panel")?.classList.remove("open");
  }
  function playStealthTransition(isStealth) {
    if (!shadowRoot) return;
    const fx = shadowRoot.getElementById("phantom-stealth-fx");
    if (!fx) return;
    const label = fx.querySelector(".fx-label");
    const icon = fx.querySelector(".fx-icon");
    icon.replaceChildren(createIcon(isStealth ? "eyeStealth" : "eyeOpen"));
    label.textContent = isStealth ? "PRIVACY MODE" : "STANDARD MODE";
    fx.classList.remove("run");
    void fx.offsetWidth;
    fx.classList.add("run");
  }
  function syncTopBarPosition() {
    if (!shadowRoot) return;
    const topBar = shadowRoot.getElementById("phantom-top-bar");
    const centerCol = document.querySelector(SELECTORS.centerColumn);
    const leftCol = document.querySelector(SELECTORS.leftColumn);
    if (!topBar) return;
    const leftRight = leftCol ? Math.round(leftCol.getBoundingClientRect().right) : 0;
    if (centerCol) {
      const cRect = centerCol.getBoundingClientRect();
      const startX = Math.max(Math.round(cRect.left), leftRight) + 12;
      const endX = Math.round(cRect.right) - 12;
      const width = endX - startX;
      if (width >= 180) {
        topBar.style.display = "flex";
        topBar.style.left = `${startX}px`;
        topBar.style.width = `${width}px`;
        topBar.style.right = "auto";
        document.documentElement.classList.remove("phantom-topbar-hidden");
        return;
      }
    }
    topBar.style.display = "none";
    document.documentElement.classList.add("phantom-topbar-hidden");
  }
  function updateDockButtons() {
    if (!shadowRoot) return;
    const msgBtn = shadowRoot.getElementById("msg-info-toggle");
    const stealthBtn = shadowRoot.getElementById("stealth-toggle");
    const stealthIconSlot = shadowRoot.getElementById("stealth-icon-slot");
    const hiddenDot = shadowRoot.getElementById("hidden-unread-dot");
    const blurBtn = shadowRoot.getElementById("blur-toggle");
    const dragBtn = shadowRoot.getElementById("drag-toggle");
    const noteDot = shadowRoot.getElementById("note-dot");
    const reactBtn = shadowRoot.getElementById("reactions-toggle");
    if (reactBtn)
      reactBtn.classList.toggle("active-btn", Boolean(state.hideReactions));
    if (msgBtn)
      msgBtn.classList.toggle("active-btn", Boolean(state.msgInspector));
    if (dragBtn) {
      dragBtn.classList.toggle("active-btn", Boolean(state.dragEnabled));
      dragBtn.title = state.dragEnabled ? "Перемещение включено (нажмите, чтобы заблокировать)" : "Включить перемещение чатов, папок и контактов";
    }
    if (stealthIconSlot) {
      stealthIconSlot.replaceChildren(
        createIcon(state.stealthEnabled ? "eyeStealth" : "eyeOpen")
      );
    }
    if (stealthBtn) {
      stealthBtn.classList.toggle("active-btn", state.stealthEnabled);
      stealthBtn.title = state.stealthEnabled && hasHiddenUnread ? "Скрытый режим (Alt + H) • Есть непрочитанные вне списка" : "Скрытый режим (Alt + H)";
    }
    if (hiddenDot) {
      hiddenDot.style.display = state.stealthEnabled && hasHiddenUnread ? "block" : "none";
    }
    if (blurBtn) blurBtn.classList.toggle("active-btn", state.blurEnabled);
    if (noteDot) {
      const peerId = getOpenChatPeerId();
      const hasNote = Boolean(peerId && state.notes && state.notes[peerId]);
      noteDot.style.display = hasNote ? "block" : "none";
    }
  }
  function syncNotePanelIfOpen() {
    if (!shadowRoot) return;
    const panel = shadowRoot.getElementById("note-panel");
    if (panel && panel.classList.contains("open")) {
      loadCurrentNoteToUI();
    }
  }
  function loadCurrentNoteToUI() {
    const peerId = getOpenChatPeerId();
    const titleEl = shadowRoot.getElementById("note-win-title");
    const idBadge = shadowRoot.getElementById("note-peer-id");
    const textarea = shadowRoot.getElementById("note-text");
    const saveBtn = shadowRoot.getElementById("note-save");
    if (!peerId) {
      titleEl.textContent = "Заметка";
      idBadge.style.display = "none";
      textarea.value = "";
      textarea.placeholder = "Сначала откройте любой чат...";
      textarea.disabled = true;
      saveBtn.disabled = true;
      return;
    }
    const year = estimateAccountMeta(peerId);
    const uname = getCurrentUsername();
    const infoText = [`ID: ${peerId}`, year, uname].filter(Boolean).join(" • ");
    titleEl.textContent = getCurrentChatTitle();
    idBadge.style.display = "inline-block";
    idBadge.textContent = infoText;
    idBadge.onclick = () => {
      navigator.clipboard.writeText(peerId);
      idBadge.textContent = "ID скопирован!";
      setTimeout(() => idBadge.textContent = infoText, 1200);
    };
    textarea.disabled = false;
    saveBtn.disabled = false;
    textarea.placeholder = "Заметка о собеседнике (видна только вам)...";
    textarea.value = state.notes && state.notes[peerId] || "";
  }
  function renderTopBar() {
    if (!shadowRoot) return;
    const topBar = shadowRoot.getElementById("phantom-top-bar");
    const foldersRow = shadowRoot.getElementById("phantom-folders-row");
    const contactsRow = shadowRoot.getElementById("phantom-contacts-row");
    if (!foldersRow || !contactsRow) return;
    const dragOn = Boolean(state.dragEnabled);
    topBar?.classList.toggle("drag-mode", dragOn);
    foldersRow.replaceChildren();
    contactsRow.replaceChildren();
    const folders = getCustomFolders();
    const superContacts = getSuperContacts();
    if (folders.length > 0) {
      const allChip = el("div", {
        className: `mac-pill ${!activeCustomFolderId ? "active" : ""}`,
        text: "Все чаты"
      });
      allChip.onclick = () => {
        setActiveCustomFolderId(null);
        onUpdateCallback?.({ full: true });
      };
      foldersRow.appendChild(allChip);
    }
    let dragFolderIdx = -1;
    folders.forEach((folder, idx) => {
      const chip = el("div", {
        className: `mac-pill ${activeCustomFolderId === folder.id ? "active" : ""}`,
        text: folder.name,
        title: dragOn ? "Перетащите для сортировки • ПКМ — удалить" : "ЛКМ — открыть • ПКМ — удалить"
      });
      chip.draggable = dragOn;
      chip.onclick = () => {
        setActiveCustomFolderId(
          activeCustomFolderId === folder.id ? null : folder.id
        );
        onUpdateCallback?.({ full: true });
      };
      chip.oncontextmenu = (e) => {
        e.preventDefault();
        setCustomFolders(folders.filter((f) => f.id !== folder.id));
        if (activeCustomFolderId === folder.id) setActiveCustomFolderId(null);
        onUpdateCallback?.({ full: true });
        saveState();
      };
      chip.addEventListener("dragstart", (e) => {
        if (!state.dragEnabled) {
          e.preventDefault();
          return;
        }
        dragFolderIdx = idx;
        chip.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", folder.id);
      });
      chip.addEventListener("dragover", (e) => {
        if (!state.dragEnabled) return;
        e.preventDefault();
        chip.classList.add("drag-over");
      });
      chip.addEventListener(
        "dragleave",
        () => chip.classList.remove("drag-over")
      );
      chip.addEventListener("dragend", () => {
        chip.classList.remove("dragging");
        foldersRow.querySelectorAll(".drag-over").forEach((n) => n.classList.remove("drag-over"));
      });
      chip.addEventListener("drop", (e) => {
        if (!state.dragEnabled) return;
        e.preventDefault();
        chip.classList.remove("drag-over");
        if (dragFolderIdx === -1 || dragFolderIdx === idx) return;
        setCustomFolders(reorderArray(folders, dragFolderIdx, idx));
        renderTopBar();
        saveState();
      });
      foldersRow.appendChild(chip);
    });
    const addFolderBtn = el(
      "button",
      { className: "mac-circle-btn", title: "Создать папку" },
      createIcon("folderPlus")
    );
    addFolderBtn.onclick = () => openPickerModal("folder");
    foldersRow.appendChild(addFolderBtn);
    let dragContactIdx = -1;
    superContacts.forEach((contact, idx) => {
      const chip = el("div", {
        className: "mac-contact",
        title: dragOn ? "Перетащите для сортировки • ПКМ — открепить" : "ЛКМ — открыть чат • ПКМ — открепить"
      });
      chip.draggable = dragOn;
      const src = getAvatarSrc(contact.id);
      if (src) {
        const img = el("img", { className: "avatar" });
        img.src = src;
        chip.appendChild(img);
      } else {
        chip.appendChild(
          el("div", {
            className: "avatar avatar-fallback",
            text: (contact.title[0] || "?").toUpperCase()
          })
        );
      }
      chip.appendChild(el("span", { text: contact.title }));
      chip.onclick = () => openChat(
        contact.id,
        () => onUpdateCallback?.({ filters: true, center: true })
      );
      chip.oncontextmenu = (e) => {
        e.preventDefault();
        setSuperContacts(superContacts.filter((c) => c.id !== contact.id));
        onUpdateCallback?.({ full: true });
        saveState();
      };
      chip.addEventListener("dragstart", (e) => {
        if (!state.dragEnabled) {
          e.preventDefault();
          return;
        }
        dragContactIdx = idx;
        chip.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", contact.id);
      });
      chip.addEventListener("dragover", (e) => {
        if (!state.dragEnabled) return;
        e.preventDefault();
        chip.classList.add("drag-over");
      });
      chip.addEventListener(
        "dragleave",
        () => chip.classList.remove("drag-over")
      );
      chip.addEventListener("dragend", () => {
        chip.classList.remove("dragging");
        contactsRow.querySelectorAll(".drag-over").forEach((n) => n.classList.remove("drag-over"));
      });
      chip.addEventListener("drop", (e) => {
        if (!state.dragEnabled) return;
        e.preventDefault();
        chip.classList.remove("drag-over");
        if (dragContactIdx === -1 || dragContactIdx === idx) return;
        setSuperContacts(reorderArray(superContacts, dragContactIdx, idx));
        renderTopBar();
        saveState();
      });
      contactsRow.appendChild(chip);
    });
    const addContactBtn = el("button", {
      className: "mac-circle-btn",
      text: "+",
      title: "Выбрать супер-контакты"
    });
    addContactBtn.onclick = () => openPickerModal("contacts");
    contactsRow.appendChild(addContactBtn);
  }
  function renderTemplates() {
    const list = shadowRoot.getElementById("tpl-list");
    const editor = shadowRoot.getElementById("tpl-editor");
    const settingsBtn = shadowRoot.getElementById("tpl-settings-btn");
    const winTitle = shadowRoot.getElementById("tpl-win-title");
    editor.style.display = tplSettingsMode ? "flex" : "none";
    settingsBtn.classList.toggle("active", tplSettingsMode);
    winTitle.textContent = tplSettingsMode ? "Настройки шаблонов" : "Шаблоны";
    list.replaceChildren();
    if (state.templates.length === 0) {
      list.appendChild(
        el("div", {
          style: {
            fontSize: "12px",
            color: "#71717a",
            textAlign: "center",
            padding: "12px 0"
          },
          text: "Нет шаблонов. Нажмите ⚙️ чтобы добавить."
        })
      );
      return;
    }
    state.templates.forEach((tpl) => {
      const infoWrap = el(
        "div",
        {
          style: {
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }
        },
        el("div", {
          style: { fontWeight: "600", fontSize: "12px" },
          text: tpl.title
        }),
        el("div", {
          style: {
            fontSize: "11px",
            color: "#a1a1aa",
            overflow: "hidden",
            textOverflow: "ellipsis"
          },
          text: tpl.text
        })
      );
      const item = el("div", { className: "tpl-item" }, infoWrap);
      if (tplSettingsMode) {
        const delBtn = el("button", {
          className: "tpl-del",
          title: "Удалить",
          text: "✕"
        });
        delBtn.onclick = () => {
          state.templates = state.templates.filter((t) => t.id !== tpl.id);
          renderTemplates();
          saveState();
        };
        item.appendChild(delBtn);
      }
      item.onclick = (e) => {
        if (e.target.classList.contains("tpl-del")) return;
        insertTextToChat(tpl.text);
      };
      list.appendChild(item);
    });
  }
  function openPickerModal(mode) {
    const modal = shadowRoot.getElementById("picker-modal");
    const titleEl = shadowRoot.getElementById("picker-title");
    const folderInput = shadowRoot.getElementById("picker-folder-name");
    const searchInput = shadowRoot.getElementById("picker-search");
    const listEl = shadowRoot.getElementById("picker-list");
    const saveBtn = shadowRoot.getElementById("picker-save");
    const chats = getAvailableChats();
    let initialIds = [];
    if (mode === "contacts") initialIds = getSuperContacts().map((c) => c.id);
    if (mode === "stealth") initialIds = state.stealthWhitelist;
    const selected = new Set(initialIds);
    const modeTag = state.stealthEnabled ? " (Скрытый)" : "";
    const titles = {
      contacts: `Супер-контакты${modeTag}`,
      folder: `Новая папка${modeTag}`,
      stealth: "Видимые чаты (Скрытый режим)"
    };
    titleEl.textContent = titles[mode];
    folderInput.style.display = mode === "folder" ? "block" : "none";
    folderInput.value = "";
    folderInput.classList.remove("input-error");
    searchInput.value = "";
    function renderList(filter = "") {
      listEl.replaceChildren();
      const q = filter.toLowerCase();
      chats.filter((c) => c.title.toLowerCase().includes(q)).forEach((chat) => {
        const row = el("label", { className: "picker-row" });
        const cb = el("input", { type: "checkbox" });
        cb.checked = selected.has(chat.id);
        cb.onchange = (e) => {
          if (e.target.checked) selected.add(chat.id);
          else selected.delete(chat.id);
        };
        row.appendChild(cb);
        const src = getAvatarSrc(chat.id);
        if (src) {
          const img = el("img", { className: "avatar" });
          img.src = src;
          row.appendChild(img);
        } else {
          row.appendChild(
            el("div", {
              className: "avatar avatar-fallback",
              text: (chat.title[0] || "?").toUpperCase()
            })
          );
        }
        row.appendChild(
          el("span", { style: { fontSize: "13px" }, text: chat.title })
        );
        listEl.appendChild(row);
      });
    }
    searchInput.oninput = () => renderList(searchInput.value);
    renderList();
    saveBtn.onclick = () => {
      if (mode === "contacts") {
        const prevIds = getSuperContacts().map((c) => c.id);
        const kept = getSuperContacts().filter((c) => selected.has(c.id));
        const added = chats.filter(
          (c) => selected.has(c.id) && !prevIds.includes(c.id)
        );
        setSuperContacts([...kept, ...added]);
      } else if (mode === "stealth") {
        const kept = state.stealthWhitelist.filter((id) => selected.has(id));
        const added = Array.from(selected).filter((id) => !kept.includes(id));
        state.stealthWhitelist = [...kept, ...added];
      } else {
        const name = folderInput.value.trim();
        if (!name) return flashError(folderInput);
        const current = getCustomFolders();
        setCustomFolders([
          ...current,
          { id: `f_${Date.now()}`, name, peerIds: Array.from(selected) }
        ]);
      }
      onUpdateCallback?.({ full: true });
      modal.classList.remove("open");
      saveState();
    };
    modal.classList.add("open");
    requestAnimationFrame(
      () => (mode === "folder" ? folderInput : searchInput).focus()
    );
  }
  function initShadowUI(onUpdate) {
    onUpdateCallback = onUpdate;
    if (document.getElementById("phantom-shadow-host")) return shadowRoot;
    shadowHost = document.createElement("div");
    shadowHost.id = "phantom-shadow-host";
    document.body.appendChild(shadowHost);
    shadowRoot = shadowHost.attachShadow({ mode: "closed" });
    shadowRoot.append(
      el("style", { text: SHADOW_CSS }),
      el(
        "div",
        { className: "top-bar", id: "phantom-top-bar" },
        el("div", { className: "bar-row", id: "phantom-folders-row" }),
        el("div", { className: "bar-row", id: "phantom-contacts-row" })
      ),
      el("div", { className: "stealth-list-box", id: "phantom-stealth-list" }),
      el("div", { className: "profile-badge", id: "phantom-profile-badge" }),
      el("div", { className: "msg-tip", id: "phantom-msg-tip" }),
      el(
        "div",
        { className: "stealth-fx", id: "phantom-stealth-fx" },
        el("div", { className: "fx-line" }),
        el(
          "div",
          { className: "fx-center" },
          el("div", { className: "fx-icon" }),
          el("div", { className: "fx-label" })
        )
      ),
      el(
        "div",
        { className: "fab-group" },
        el(
          "button",
          {
            className: "fab",
            id: "msg-info-toggle",
            title: "ID и точное время сообщений"
          },
          createIcon("msgInfo")
        ),
        el(
          "button",
          {
            className: "fab",
            id: "stealth-toggle",
            title: "Скрытый режим (Alt + H)"
          },
          el(
            "span",
            {
              id: "stealth-icon-slot",
              style: {
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }
            },
            createIcon("eyeOpen")
          ),
          el("span", { className: "hidden-unread-dot", id: "hidden-unread-dot" })
        ),
        el(
          "button",
          {
            className: "fab",
            id: "blur-toggle",
            title: "Privacy Blur (Alt + B)"
          },
          createIcon("loupe")
        ),
        el(
          "button",
          {
            className: "fab",
            id: "drag-toggle",
            title: "Включить перемещение чатов, папок и контактов"
          },
          createIcon("move")
        ),
        el(
          "button",
          {
            className: "fab",
            id: "reactions-toggle",
            title: "Скрыть все реакции"
          },
          createIcon("noReactions")
        ),
        el(
          "button",
          {
            className: "fab",
            id: "note-toggle",
            title: "Локальная заметка и ID контакта"
          },
          createIcon("pencil"),
          el("span", { className: "note-indicator", id: "note-dot" })
        ),
        el(
          "button",
          {
            className: "fab",
            id: "stealth-config",
            title: "Настройка видимых чатов"
          },
          createIcon("gear")
        ),
        el(
          "button",
          {
            className: "fab",
            id: "tpl-toggle",
            title: "Шаблоны сообщений"
          },
          createIcon("folder")
        )
      ),
      el(
        "div",
        { className: "mac-window side-panel", id: "tpl-panel" },
        el(
          "div",
          { className: "mac-header" },
          el(
            "div",
            { className: "dots" },
            el("div", { className: "dot red", id: "tpl-close" })
          ),
          el("div", {
            className: "win-title",
            id: "tpl-win-title",
            text: "Шаблоны"
          }),
          el(
            "button",
            {
              className: "hdr-icon-btn",
              id: "tpl-settings-btn",
              title: "Настройки шаблонов"
            },
            createIcon("gear")
          )
        ),
        el(
          "div",
          { className: "win-body" },
          el("div", { className: "tpl-list", id: "tpl-list" }),
          el(
            "div",
            {
              id: "tpl-editor",
              style: { display: "none", flexDirection: "column", gap: "8px" }
            },
            el("input", { id: "tpl-title", placeholder: "Название шаблона" }),
            el("textarea", {
              id: "tpl-text",
              rows: 2,
              placeholder: "Текст сообщения..."
            }),
            el("button", {
              className: "btn",
              id: "tpl-add",
              text: "Добавить шаблон"
            })
          )
        )
      ),
      el(
        "div",
        { className: "mac-window side-panel", id: "note-panel" },
        el(
          "div",
          { className: "mac-header" },
          el(
            "div",
            { className: "dots" },
            el("div", { className: "dot red", id: "note-close" })
          ),
          el("div", {
            className: "win-title",
            id: "note-win-title",
            text: "Заметка"
          }),
          el("div", { style: { width: "11px" } })
        ),
        el(
          "div",
          { className: "win-body" },
          el("div", {
            className: "id-pill",
            id: "note-peer-id",
            title: "Нажмите, чтобы скопировать ID"
          }),
          el("textarea", {
            id: "note-text",
            rows: 5,
            placeholder: "Заметка о собеседнике..."
          }),
          el("button", {
            className: "btn",
            id: "note-save",
            text: "Сохранить заметку"
          })
        )
      ),
      el(
        "div",
        { className: "modal-bg", id: "picker-modal" },
        el(
          "div",
          { className: "mac-window modal" },
          el(
            "div",
            { className: "mac-header" },
            el(
              "div",
              { className: "dots" },
              el("div", { className: "dot red", id: "picker-close-dot" })
            ),
            el("div", { className: "win-title", id: "picker-title" }),
            el("div", { style: { width: "11px" } })
          ),
          el(
            "div",
            { className: "win-body" },
            el("input", {
              id: "picker-folder-name",
              placeholder: "Название новой папки",
              style: { display: "none" }
            }),
            el("input", {
              id: "picker-search",
              placeholder: "Поиск контакта..."
            }),
            el("div", { className: "picker-list", id: "picker-list" }),
            el("div", {
              className: "hint",
              text: "Совет: пролистайте общий список чатов один раз, чтобы кэшировать всех контактов и аватарки."
            }),
            el(
              "div",
              {
                style: {
                  display: "flex",
                  gap: "8px",
                  justifyContent: "flex-end",
                  marginTop: "4px"
                }
              },
              el("button", {
                className: "btn btn-sec",
                id: "picker-cancel",
                text: "Отмена"
              }),
              el("button", {
                className: "btn",
                id: "picker-save",
                text: "Сохранить"
              })
            )
          )
        )
      )
    );
    const tplPanel = shadowRoot.getElementById("tpl-panel");
    const notePanel = shadowRoot.getElementById("note-panel");
    shadowRoot.getElementById("msg-info-toggle").onclick = (e) => {
      e.currentTarget.blur();
      state.msgInspector = !state.msgInspector;
      updateDockButtons();
      saveState();
    };
    shadowRoot.getElementById("stealth-toggle").onclick = (e) => {
      e.currentTarget.blur();
      state.stealthEnabled = !state.stealthEnabled;
      playStealthTransition(state.stealthEnabled);
      setActiveCustomFolderId(null);
      onUpdateCallback?.({ full: true });
      saveState();
    };
    shadowRoot.getElementById("blur-toggle").onclick = (e) => {
      e.currentTarget.blur();
      state.blurEnabled = !state.blurEnabled;
      onUpdateCallback?.({ full: true });
      saveState();
    };
    shadowRoot.getElementById("drag-toggle").onclick = (e) => {
      e.currentTarget.blur();
      state.dragEnabled = !state.dragEnabled;
      onUpdateCallback?.({ full: true });
      saveState();
    };
    shadowRoot.getElementById("reactions-toggle").onclick = (e) => {
      e.currentTarget.blur();
      state.hideReactions = !state.hideReactions;
      onUpdateCallback?.({ full: true });
      saveState();
    };
    shadowRoot.getElementById("note-toggle").onclick = (e) => {
      e.currentTarget.blur();
      tplPanel.classList.remove("open");
      notePanel.classList.toggle("open");
      if (notePanel.classList.contains("open")) loadCurrentNoteToUI();
    };
    shadowRoot.getElementById("note-close").onclick = () => notePanel.classList.remove("open");
    shadowRoot.getElementById("note-save").onclick = () => {
      const peerId = getOpenChatPeerId();
      if (!peerId) return;
      const text = shadowRoot.getElementById("note-text").value.trim();
      if (!state.notes) state.notes = {};
      if (text) state.notes[peerId] = text;
      else delete state.notes[peerId];
      updateDockButtons();
      notePanel.classList.remove("open");
      saveState();
    };
    shadowRoot.getElementById("stealth-config").onclick = (e) => {
      e.currentTarget.blur();
      openPickerModal("stealth");
    };
    shadowRoot.getElementById("tpl-toggle").onclick = (e) => {
      e.currentTarget.blur();
      notePanel.classList.remove("open");
      tplPanel.classList.toggle("open");
      renderTemplates();
    };
    shadowRoot.getElementById("tpl-close").onclick = () => tplPanel.classList.remove("open");
    shadowRoot.getElementById("tpl-settings-btn").onclick = () => {
      tplSettingsMode = !tplSettingsMode;
      renderTemplates();
    };
    shadowRoot.getElementById("tpl-add").onclick = () => {
      const titleInput = shadowRoot.getElementById("tpl-title");
      const textInput = shadowRoot.getElementById("tpl-text");
      const title = titleInput.value.trim();
      const text = textInput.value.trim();
      if (!title) return flashError(titleInput);
      if (!text) return flashError(textInput);
      state.templates.push({ id: `t_${Date.now()}`, title, text });
      titleInput.value = "";
      textInput.value = "";
      renderTemplates();
      saveState();
    };
    const closePicker = () => shadowRoot.getElementById("picker-modal").classList.remove("open");
    shadowRoot.getElementById("picker-cancel").onclick = closePicker;
    shadowRoot.getElementById("picker-close-dot").onclick = closePicker;
    shadowRoot.getElementById("picker-modal").onclick = (e) => {
      if (e.target.id === "picker-modal") closePicker();
    };
    return shadowRoot;
  }

  // src/index.js
  var pendingFlags = {
    full: false,
    filters: false,
    layout: false,
    center: false,
    topbar: false
  };
  var rafHandle = 0;
  function flushUpdates() {
    rafHandle = 0;
    const flags = { ...pendingFlags };
    pendingFlags.full = false;
    pendingFlags.filters = false;
    pendingFlags.layout = false;
    pendingFlags.center = false;
    pendingFlags.topbar = false;
    if (flags.full) {
      applyAll();
      return;
    }
    if (!state.enabled) return;
    if (flags.layout) {
      syncTopBarPosition();
      updateProfileInspector(shadowRoot);
    }
    if (flags.filters) {
      applyChatFilters(
        shadowRoot,
        () => scheduleUpdate({ filters: true, center: true })
      );
      updateDockButtons();
    }
    if (flags.topbar) {
      renderTopBar();
    }
    if (flags.center) {
      applyCustomPlaceholder();
      updateDockButtons();
      syncNotePanelIfOpen();
      updateProfileInspector(shadowRoot);
    }
  }
  function scheduleUpdate(flags = {}) {
    if (flags.full) pendingFlags.full = true;
    if (flags.filters) pendingFlags.filters = true;
    if (flags.layout) pendingFlags.layout = true;
    if (flags.center) pendingFlags.center = true;
    if (flags.topbar) pendingFlags.topbar = true;
    if (!rafHandle) {
      rafHandle = requestAnimationFrame(flushUpdates);
    }
  }
  function applyAll() {
    const html = document.documentElement;
    html.classList.toggle("phantom-enabled", state.enabled);
    if (shadowHost) {
      shadowHost.style.display = state.enabled ? "" : "none";
    }
    if (!state.enabled) {
      html.classList.remove(
        "phantom-stealth-active",
        "phantom-stealth-hide-chat",
        "phantom-blur-active",
        "phantom-custom-list-active",
        "phantom-hide-reactions",
        "phantom-custom-placeholder",
        "phantom-topbar-hidden"
      );
      html.style.removeProperty("--phantom-placeholder");
      restoreOriginalPlaceholders();
      document.querySelectorAll(".phantom-hidden-chat").forEach((n) => {
        n.classList.remove("phantom-hidden-chat");
      });
      return;
    }
    html.classList.toggle("phantom-hide-reactions", Boolean(state.hideReactions));
    html.classList.toggle("phantom-stealth-active", state.stealthEnabled);
    html.classList.toggle("phantom-blur-active", state.blurEnabled);
    if (shadowRoot) {
      const topBar = shadowRoot.getElementById("phantom-top-bar");
      if (topBar) topBar.classList.toggle("blur-mode", state.blurEnabled);
    }
    applyCustomPlaceholder();
    applyChatFilters(
      shadowRoot,
      () => scheduleUpdate({ filters: true, center: true })
    );
    updateDockButtons();
    renderTopBar();
    syncTopBarPosition();
    syncNotePanelIfOpen();
    updateProfileInspector(shadowRoot);
  }
  function bindGlobalKeys() {
    window.addEventListener(
      "keydown",
      (e) => {
        if (!state.enabled) return;
        if (e.key === "Escape" && shadowRoot) {
          const hasOpen = Boolean(
            shadowRoot.querySelector(
              "#picker-modal.open, #tpl-panel.open, #note-panel.open"
            )
          );
          if (hasOpen) {
            e.preventDefault();
            e.stopPropagation();
            closeAllOverlays();
            return;
          }
        }
        if (!e.altKey || e.repeat) return;
        if (e.code === "KeyH") {
          e.preventDefault();
          e.stopPropagation();
          state.stealthEnabled = !state.stealthEnabled;
          playStealthTransition(state.stealthEnabled);
          setActiveCustomFolderId(null);
          scheduleUpdate({ full: true });
          saveState();
        } else if (e.code === "KeyB") {
          e.preventDefault();
          e.stopPropagation();
          state.blurEnabled = !state.blurEnabled;
          scheduleUpdate({ full: true });
          saveState();
        }
      },
      true
    );
    ["keydown", "keypress", "keyup"].forEach((evt) => {
      window.addEventListener(
        evt,
        (e) => {
          if (shadowHost && (e.target === shadowHost || e.composedPath().includes(shadowHost))) {
            if (evt === "keydown" && e.key === "Escape") {
              closeAllOverlays();
            }
            e.stopPropagation();
            e.stopImmediatePropagation();
          }
        },
        true
      );
    });
  }
  function mountWhenReady() {
    const leftCol = document.querySelector(SELECTORS.leftColumn);
    const centerCol = document.querySelector(SELECTORS.centerColumn);
    if (!leftCol || !centerCol) return false;
    const root = initShadowUI(scheduleUpdate);
    initMessageInspector(root);
    scheduleUpdate({ full: true });
    setTimeout(() => {
      const ids = Array.from(getAllowedStealthIds());
      hydrateStealthChats(
        ids,
        () => scheduleUpdate({ filters: true, topbar: true })
      );
    }, 1500);
    leftCol.addEventListener("input", () => scheduleUpdate({ filters: true }));
    leftCol.addEventListener(
      "focusin",
      () => scheduleUpdate({ filters: true }),
      true
    );
    leftCol.addEventListener(
      "focusout",
      () => scheduleUpdate({ filters: true }),
      true
    );
    document.addEventListener(
      "click",
      () => scheduleUpdate({ filters: true, layout: true }),
      true
    );
    window.addEventListener(
      "resize",
      () => scheduleUpdate({ layout: true, filters: true })
    );
    window.addEventListener("hashchange", () => scheduleUpdate({ full: true }));
    const resizeObs = new ResizeObserver(
      () => scheduleUpdate({ layout: true, filters: true })
    );
    resizeObs.observe(leftCol);
    resizeObs.observe(centerCol);
    const rightCol = document.querySelector(SELECTORS.rightColumn);
    if (rightCol) {
      new MutationObserver(() => scheduleUpdate({ layout: true })).observe(
        rightCol,
        {
          attributes: true,
          attributeFilter: ["class", "style"],
          childList: true
        }
      );
      resizeObs.observe(rightCol);
    }
    new MutationObserver(
      () => scheduleUpdate({ filters: true, layout: true })
    ).observe(leftCol, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"]
    });
    new MutationObserver(() => scheduleUpdate({ center: true })).observe(
      centerCol,
      {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "data-peer-id"]
      }
    );
    return true;
  }
  async function bootstrap() {
    bindGlobalKeys();
    setOnAvatarCaptured(() => scheduleUpdate({ topbar: true, filters: true }));
    subscribeStorageChanges(
      () => scheduleUpdate({ full: true }),
      () => clearAvatarCache()
    );
    await Promise.all([loadState(), loadAvatarCache()]);
    if (state.enabled) {
      document.documentElement.classList.add("phantom-enabled");
      showSplashScreen();
    }
    if (mountWhenReady()) return;
    const bootObs = new MutationObserver(() => {
      if (mountWhenReady()) {
        bootObs.disconnect();
      }
    });
    bootObs.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
  bootstrap();
})();
