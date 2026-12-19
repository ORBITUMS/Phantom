import { SELECTORS } from "./selectors.js";
import {
  state,
  knownChats,
  knownHrefs,
  saveKnownChatsDebounced,
} from "./storage.js";
import { captureAvatar, getCachedAvatar } from "./avatars.js";
import { scrollToFindChat } from "./scroller.js";

const SVG_NS = "http://www.w3.org/2000/svg";

export const liveChatMeta = new Map();
let lastOpenedPeerId = "";
let openFallbackTimer = null;

const ICONS = {
  msgInfo: {
    w: 17,
    h: 17,
    stroke: "#ffffff",
    sw: 1.6,
    shapes: [
      ["circle", { cx: 12, cy: 12, r: 9 }],
      ["polyline", { points: "12 7 12 12 15.5 14" }],
    ],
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
          d: "M1.5 12C4.5 6.5 8.2 4.5 12 4.5C15.8 4.5 19.5 6.5 22.5 12C19.5 17.5 15.8 19.5 12 19.5C8.2 19.5 4.5 17.5 1.5 12Z",
        },
      ],
      ["polygon", { points: "12,8.5 15,12 12,15.5 9,12" }],
      ["circle", { cx: 12, cy: 12, r: 1.2, fill: "#ffffff" }],
    ],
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
          opacity: "0.45",
        },
      ],
      [
        "line",
        {
          x1: 3,
          y1: 3,
          x2: 21,
          y2: 21,
          stroke: "#ffffff",
          "stroke-width": 1.9,
        },
      ],
    ],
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
        { d: "M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2", opacity: "0.75" },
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
          "stroke-width": 1.9,
        },
      ],
    ],
  },
  loupe: {
    w: 17,
    h: 17,
    stroke: "#ffffff",
    sw: 1.7,
    shapes: [
      ["circle", { cx: 11, cy: 11, r: 7 }],
      ["line", { x1: 20, y1: 20, x2: 16.2, y2: 16.2 }],
    ],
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
      ["line", { x1: 12, y1: 2, x2: 12, y2: 22 }],
    ],
  },
  pencil: {
    w: 17,
    h: 17,
    stroke: "#ffffff",
    sw: 1.6,
    shapes: [
      ["path", { d: "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" }],
    ],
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
          d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z",
        },
      ],
    ],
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
          d: "M3 6.5A2.5 2.5 0 0 1 5.5 4H9.6L11.6 6.5H18.5A2.5 2.5 0 0 1 21 9V17.5A2.5 2.5 0 0 1 18.5 20H5.5A2.5 2.5 0 0 1 3 17.5V6.5Z",
        },
      ],
    ],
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
          d: "M3 6.5A2.5 2.5 0 0 1 5.5 4H9.6L11.6 6.5H18.5A2.5 2.5 0 0 1 21 9V17.5A2.5 2.5 0 0 1 18.5 20H5.5A2.5 2.5 0 0 1 3 17.5V6.5Z",
        },
      ],
      ["line", { x1: 12, y1: 10.5, x2: 12, y2: 16.5 }],
      ["line", { x1: 9, y1: 13.5, x2: 15, y2: 13.5 }],
    ],
  },
};

export function createIcon(name) {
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

export function el(tag, props = {}, ...children) {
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
      typeof child === "string" ? document.createTextNode(child) : child,
    );
  }
  return node;
}

export function reorderArray(arr, fromIdx, toIdx) {
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return arr;
  const copy = [...arr];
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(toIdx, 0, moved);
  return copy;
}

export function flashError(targetEl) {
  if (!targetEl) return;
  targetEl.classList.remove("input-error");
  void targetEl.offsetWidth;
  targetEl.classList.add("input-error");
  targetEl.focus();
  setTimeout(() => targetEl.classList.remove("input-error"), 1200);
}

export function getHashPeer() {
  return window.location.hash.replace("#", "").split("?")[0] || "";
}

export function getActiveChatElement() {
  const active = document.querySelector(SELECTORS.activeChat);
  if (active) return active;
  const all = Array.from(document.querySelectorAll(SELECTORS.anyChat));
  return (
    all
      .reverse()
      .find(
        (c) =>
          getComputedStyle(c).display !== "none" &&
          c.getBoundingClientRect().width > 0,
      ) || null
  );
}

export function getOpenChatPeerId() {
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

export function getCurrentChatTitle() {
  const chatEl = getActiveChatElement();
  const elNode = chatEl
    ? chatEl.querySelector(SELECTORS.chatHeaderTitle)
    : null;
  return elNode ? elNode.textContent.trim() : getOpenChatPeerId();
}

export function getCurrentUsername() {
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

export function estimateAccountMeta(peerId) {
  const num = Number(peerId);
  if (!Number.isFinite(num)) return "";
  if (num < 0) return "Группа / Канал";
  const ranges = [
    [50000000, "~2013–2014"],
    [150000000, "~2015"],
    [300000000, "~2016"],
    [480000000, "~2017"],
    [750000000, "~2018"],
    [1050000000, "~2019"],
    [1550000000, "~2020"],
    [2200000000, "~2021"],
    [5900000000, "~2022"],
    [6950000000, "~2023"],
    [7750000000, "~2024"],
    [8500000000, "~2025"],
  ];
  for (const [maxId, label] of ranges) {
    if (num < maxId) return label;
  }
  return "~2026";
}

export function isLeftSearchActive() {
  const leftCol = document.querySelector(SELECTORS.leftColumn);
  if (!leftCol) return false;

  const searchInput = document.querySelector(SELECTORS.searchInput);
  if (
    searchInput &&
    (searchInput.value.trim().length > 0 ||
      document.activeElement === searchInput)
  ) {
    return true;
  }

  const leftRect = leftCol.getBoundingClientRect();
  for (const panel of leftCol.querySelectorAll(SELECTORS.searchPanels)) {
    const style = getComputedStyle(panel);
    const rect = panel.getBoundingClientRect();
    if (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      Number(style.opacity) > 0 &&
      rect.width > 50 &&
      rect.height > 50 &&
      rect.left >= leftRect.left - 5 &&
      rect.left < leftRect.right
    ) {
      return true;
    }
  }
  return false;
}

export function isLeftMenuOpen() {
  return Boolean(document.querySelector(SELECTORS.openMenu));
}

export function isLeftSubpanelOpen() {
  const leftCol = document.querySelector(SELECTORS.leftColumn);
  if (!leftCol) return false;

  const sliderTabs = leftCol.querySelectorAll(SELECTORS.sidebarSliderActive);
  for (const tab of sliderTabs) {
    if (
      !tab.querySelector(SELECTORS.foldersContainer) &&
      !tab.classList.contains("chatlist-container") &&
      tab.id !== "chatlist-container"
    ) {
      return true;
    }
  }

  const leftRect = leftCol.getBoundingClientRect();
  for (const btn of leftCol.querySelectorAll(SELECTORS.sidebarBackButton)) {
    const rect = btn.getBoundingClientRect();
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.left >= leftRect.left - 5 &&
      rect.left < leftRect.right &&
      getComputedStyle(btn).visibility !== "hidden"
    ) {
      return true;
    }
  }
  return false;
}

function rememberHref(id, href) {
  if (!id || !href || !href.startsWith("#") || href.length <= 1) return false;
  const prev = knownHrefs[id];
  const isBetter = !prev || (href.startsWith("#@") && !prev.startsWith("#@"));
  if (isBetter && prev !== href) {
    knownHrefs[id] = href;
    return true;
  }
  return false;
}

export function harvestVisibleChats() {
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
      badge: badgeEl ? badgeEl.textContent.trim() : "",
    });

    if (title && knownChats[id] !== title) {
      knownChats[id] = title;
      state.knownChats = knownChats;
      changed = true;
    }
  });

  // Если открыт чат по #@username — привязываем его к текущему peer_id
  const hash = getHashPeer();
  if (hash.startsWith("@")) {
    const openId = getOpenChatPeerId();
    if (openId && /^-?\d+$/.test(openId) && rememberHref(openId, `#${hash}`)) {
      changed = true;
    }
  }

  if (changed) saveKnownChatsDebounced();
}

export function getAvailableChats() {
  harvestVisibleChats();
  return Object.entries(knownChats)
    .map(([id, title]) => ({ id, title }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function getAvatarSrc(peerId) {
  const meta = liveChatMeta.get(peerId);
  const live = meta && meta.avatar ? meta.avatar : null;
  if (live) return live;
  const img = document.querySelector(
    `.chatlist-chat[data-peer-id="${peerId}"] ${SELECTORS.avatarPhoto}`,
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
    view: window,
  };

  target.dispatchEvent(
    new PointerEvent("pointerdown", {
      ...baseOpts,
      buttons: 1,
      pointerId: 1,
      pointerType: "mouse",
      isPrimary: true,
    }),
  );
  target.dispatchEvent(
    new MouseEvent("mousedown", { ...baseOpts, buttons: 1 }),
  );
  target.dispatchEvent(
    new PointerEvent("pointerup", {
      ...baseOpts,
      buttons: 0,
      pointerId: 1,
      pointerType: "mouse",
      isPrimary: true,
    }),
  );
  target.dispatchEvent(new MouseEvent("mouseup", { ...baseOpts, buttons: 0 }));
  target.dispatchEvent(new MouseEvent("click", { ...baseOpts, buttons: 0 }));
}

export async function openChat(peerId, onAfterOpen) {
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

export function restoreOriginalPlaceholders() {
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

export function applyCustomPlaceholder() {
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
        node.dataset.phantomOrigPlaceholder =
          node.getAttribute("data-placeholder") ||
          node.getAttribute("placeholder") ||
          "Message";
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

export function insertTextToChat(text) {
  const chatEl = getActiveChatElement();
  const input =
    chatEl?.querySelector(SELECTORS.messageInput) ||
    document.querySelector(SELECTORS.messageInput);
  if (!input) return;
  input.focus();
  document.execCommand("insertText", false, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
