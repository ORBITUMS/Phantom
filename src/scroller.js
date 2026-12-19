import { SELECTORS } from "./selectors.js";
import { state } from "./storage.js";
import {
  harvestVisibleChats,
  isLeftSearchActive,
  isLeftMenuOpen,
  isLeftSubpanelOpen,
} from "./dom.js";

let activeToken = 0;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function cancelBackgroundScroll() {
  activeToken += 1;
}

export function findChatlistScrollable() {
  const activeTabScrollable = document.querySelector(
    "#column-left #folders-container .tabs-tab.active .scrollable-y",
  );
  if (activeTabScrollable && activeTabScrollable.scrollHeight > 0) {
    return activeTabScrollable;
  }

  const candidates = Array.from(
    document.querySelectorAll(SELECTORS.chatlistScrollable),
  );
  return (
    candidates.find(
      (el) =>
        !el.closest(SELECTORS.forumTopicWrapper) &&
        !el.closest(SELECTORS.searchPanels) &&
        el.scrollHeight > el.clientHeight,
    ) ||
    candidates[0] ||
    null
  );
}

export function findPrimaryChatNode(idStr) {
  const candidates = Array.from(
    document.querySelectorAll(
      `#column-left .chatlist-chat[data-peer-id="${idStr}"]`,
    ),
  );
  return (
    candidates.find((n) => !n.closest(SELECTORS.forumTopicWrapper)) ||
    candidates[0] ||
    document.querySelector(`.chatlist-chat[data-peer-id="${idStr}"]`)
  );
}

export async function scrollToFindChat(
  peerId,
  { maxSteps = 60, stepDelay = 60 } = {},
) {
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

export async function hydrateStealthChats(
  targetIds,
  onDone,
  { maxSteps = 28, stepDelay = 70 } = {},
) {
  if (
    !state.enabled ||
    !state.stealthEnabled ||
    !targetIds ||
    targetIds.length === 0
  ) {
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
    if (
      token !== activeToken ||
      !state.enabled ||
      !state.stealthEnabled ||
      isLeftSearchActive() ||
      isLeftMenuOpen() ||
      isLeftSubpanelOpen()
    ) {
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
