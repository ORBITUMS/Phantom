import { SELECTORS } from "./selectors.js";
import { state } from "./storage.js";
import { getOpenChatPeerId, estimateAccountMeta } from "./dom.js";

export function updateProfileInspector(shadowRoot) {
  if (!shadowRoot) return;
  const badge = shadowRoot.getElementById("phantom-profile-badge");
  const rightCol = document.querySelector(SELECTORS.rightColumn);
  if (!badge || !rightCol || !state.enabled) {
    if (badge) badge.style.display = "none";
    return;
  }

  const rect = rightCol.getBoundingClientRect();
  const isVisible =
    rect.width > 80 && getComputedStyle(rightCol).display !== "none";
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
    setTimeout(() => updateProfileInspector(shadowRoot), 1100);
  };
}

export function initMessageInspector(shadowRoot) {
  let lastBubble = null;
  let pendingEvent = null;
  let rafId = 0;

  function processMove() {
    rafId = 0;
    const e = pendingEvent;
    if (!e || !shadowRoot) return;
    const tip = shadowRoot.getElementById("phantom-msg-tip");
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
        const d = new Date(ts * 1000);
        timeStr = d.toLocaleString("ru-RU", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
      }
      tip.textContent = `#${mid}${timeStr ? " • " + timeStr : ""}`;
    }

    tip.style.display = "block";
    tip.style.left = `${Math.max(
      12,
      Math.min(e.clientX + 14, window.innerWidth - 295),
    )}px`;
    tip.style.top = `${Math.max(e.clientY - 34, 12)}px`;
  }

  document.addEventListener("mousemove", (e) => {
    pendingEvent = e;
    if (!rafId) rafId = requestAnimationFrame(processMove);
  });
}
