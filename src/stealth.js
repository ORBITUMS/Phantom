import { SELECTORS } from "./selectors.js";
import {
  state,
  knownChats,
  activeCustomFolderId,
  getCustomFolders,
  getSuperContacts,
  saveState,
} from "./storage.js";
import {
  el,
  liveChatMeta,
  reorderArray,
  harvestVisibleChats,
  getAvatarSrc,
  getOpenChatPeerId,
  getActiveChatElement,
  getHashPeer,
  isLeftSearchActive,
  isLeftMenuOpen,
  isLeftSubpanelOpen,
  openChat,
  applyCustomPlaceholder,
} from "./dom.js";

let isPointerDownInList = false;
let pointerReleaseTimer = null;
export let hasHiddenUnread = false;

export function getAllowedStealthIds() {
  return new Set([
    ...state.stealthWhitelist,
    ...state.stealthSuperContacts.map((c) => c.id),
    ...state.stealthCustomFolders.flatMap((f) => f.peerIds),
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

export function renderCustomChatList(
  shadowRoot,
  targetIds,
  mode,
  activeFolder,
  onAfterChange,
) {
  if (!shadowRoot) return;
  const box = shadowRoot.getElementById("phantom-stealth-list");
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
  const topPos = headerEl
    ? Math.floor(headerEl.getBoundingClientRect().bottom)
    : Math.round(leftRect.top) + 56;

  const dragOn = Boolean(state.dragEnabled);

  box.style.left = `${Math.round(leftRect.left)}px`;
  box.style.width = `${Math.max(Math.round(leftRect.width), 220)}px`;
  box.style.top = `${topPos}px`;
  box.style.height = `${Math.max(Math.ceil(leftRect.bottom - topPos), 150)}px`;
  box.classList.toggle("blur-mode", state.blurEnabled);
  box.classList.toggle("drag-mode", dragOn);
  box.style.display = "flex";

  const currentPeer = getOpenChatPeerId();

  // Обновляем активный чат и флаг draggable точечно, без пересборки DOM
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
        meta.badge || "",
      ];
    }),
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
        "Добавьте чаты через ⚙️ справа внизу.",
      ),
    );
    return;
  }

  let dragFromIdx = -1;

  targetIds.forEach((id, idx) => {
    const title = knownChats[id] || `Чат ${id}`;
    const meta = liveChatMeta.get(id) || {};
    const src = getAvatarSrc(id);

    const row = el("div", {
      className: `custom-chat-row ${currentPeer === id ? "active" : ""}`,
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
          text: (title[0] || "?").toUpperCase(),
        }),
      );
    }

    row.appendChild(
      el(
        "div",
        { className: "custom-chat-info" },
        el("div", { className: "custom-chat-title", text: title }),
        el("div", {
          className: "custom-chat-sub",
          text: meta.subtitle || "Нажмите, чтобы открыть",
        }),
      ),
    );

    if (meta.badge) {
      row.appendChild(
        el("div", { className: "custom-chat-badge", text: meta.badge }),
      );
    }

    row.onclick = async () => {
      box
        .querySelectorAll(".custom-chat-row.is-loading")
        .forEach((n) => n.classList.remove("is-loading"));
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
      box
        .querySelectorAll(".drag-over")
        .forEach((n) => n.classList.remove("drag-over"));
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
          (pid) => !reordered.includes(pid),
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

export function applyChatFilters(shadowRoot, onAfterChange) {
  if (!state.enabled) return false;
  harvestVisibleChats();

  const folders = getCustomFolders();
  const superContacts = getSuperContacts();
  const folder = folders.find((f) => f.id === activeCustomFolderId);
  const superIds = new Set(superContacts.map((c) => c.id));
  const searchActive = isLeftSearchActive();
  const allowedStealthIds = getAllowedStealthIds();

  hasHiddenUnread = detectHiddenUnread(allowedStealthIds);

  const useCustomList =
    (state.stealthEnabled || Boolean(folder)) &&
    !searchActive &&
    !isLeftMenuOpen() &&
    !isLeftSubpanelOpen();

  document.documentElement.classList.toggle(
    "phantom-custom-list-active",
    useCustomList,
  );

  if (useCustomList) {
    document
      .querySelectorAll("#column-left .phantom-hidden-chat")
      .forEach((n) => n.classList.remove("phantom-hidden-chat"));

    const targetIds = folder
      ? folder.peerIds
      : state.stealthWhitelist.filter((id) => !superIds.has(id));
    renderCustomChatList(
      shadowRoot,
      targetIds,
      folder ? "folder" : "stealth",
      folder,
      onAfterChange,
    );
  } else {
    if (shadowRoot) {
      const box = shadowRoot.getElementById("phantom-stealth-list");
      if (box) box.style.display = "none";
    }
    document.querySelectorAll(SELECTORS.leftChatRow).forEach((node) => {
      const id = node.getAttribute("data-peer-id");
      const isTopicRow = Boolean(node.closest(SELECTORS.forumTopicWrapper));
      const shouldHide = isTopicRow
        ? false
        : state.stealthEnabled && !searchActive
          ? !allowedStealthIds.has(id)
          : superIds.has(id);

      const target =
        node.parentElement && node.parentElement.tagName === "LI"
          ? node.parentElement
          : node;
      target.classList.toggle("phantom-hidden-chat", shouldHide);
      node.classList.toggle("phantom-hidden-chat", shouldHide);
    });
  }

  const currentPeer = getOpenChatPeerId();
  const hasOpenChat = Boolean(getActiveChatElement() || getHashPeer());
  const allowedInStealth = allowedStealthIds.has(currentPeer);

  const shouldHideOpenChat =
    state.stealthEnabled && hasOpenChat && !allowedInStealth;
  document.documentElement.classList.toggle(
    "phantom-stealth-hide-chat",
    Boolean(shouldHideOpenChat),
  );

  applyCustomPlaceholder();
  return hasHiddenUnread;
}
