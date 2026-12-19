import { SELECTORS } from "./selectors.js";
import {
  state,
  setActiveCustomFolderId,
  loadState,
  saveState,
  subscribeStorageChanges,
} from "./storage.js";
import {
  loadAvatarCache,
  clearAvatarCache,
  setOnAvatarCaptured,
} from "./avatars.js";
import { applyCustomPlaceholder, restoreOriginalPlaceholders } from "./dom.js";
import { applyChatFilters, getAllowedStealthIds } from "./stealth.js";
import { hydrateStealthChats } from "./scroller.js";
import { initMessageInspector, updateProfileInspector } from "./inspectors.js";
import {
  shadowHost,
  shadowRoot,
  showSplashScreen,
  initShadowUI,
  renderTopBar,
  syncTopBarPosition,
  updateDockButtons,
  syncNotePanelIfOpen,
  playStealthTransition,
  closeAllOverlays,
} from "./ui.js";

const pendingFlags = {
  full: false,
  filters: false,
  layout: false,
  center: false,
  topbar: false,
};
let rafHandle = 0;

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
    applyChatFilters(shadowRoot, () =>
      scheduleUpdate({ filters: true, center: true }),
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
      "phantom-topbar-hidden",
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
  applyChatFilters(shadowRoot, () =>
    scheduleUpdate({ filters: true, center: true }),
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
            "#picker-modal.open, #tpl-panel.open, #note-panel.open",
          ),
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
    true,
  );

  ["keydown", "keypress", "keyup"].forEach((evt) => {
    window.addEventListener(
      evt,
      (e) => {
        if (
          shadowHost &&
          (e.target === shadowHost || e.composedPath().includes(shadowHost))
        ) {
          if (evt === "keydown" && e.key === "Escape") {
            closeAllOverlays();
          }
          e.stopPropagation();
          e.stopImmediatePropagation();
        }
      },
      true,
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
    hydrateStealthChats(ids, () =>
      scheduleUpdate({ filters: true, topbar: true }),
    );
  }, 1500);

  leftCol.addEventListener("input", () => scheduleUpdate({ filters: true }));
  leftCol.addEventListener(
    "focusin",
    () => scheduleUpdate({ filters: true }),
    true,
  );
  leftCol.addEventListener(
    "focusout",
    () => scheduleUpdate({ filters: true }),
    true,
  );

  document.addEventListener(
    "click",
    () => scheduleUpdate({ filters: true, layout: true }),
    true,
  );

  window.addEventListener("resize", () =>
    scheduleUpdate({ layout: true, filters: true }),
  );
  window.addEventListener("hashchange", () => scheduleUpdate({ full: true }));

  const resizeObs = new ResizeObserver(() =>
    scheduleUpdate({ layout: true, filters: true }),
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
        childList: true,
      },
    );
    resizeObs.observe(rightCol);
  }

  new MutationObserver(() =>
    scheduleUpdate({ filters: true, layout: true }),
  ).observe(leftCol, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "style"],
  });

  new MutationObserver(() => scheduleUpdate({ center: true })).observe(
    centerCol,
    {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "data-peer-id"],
    },
  );

  return true;
}

async function bootstrap() {
  bindGlobalKeys();
  setOnAvatarCaptured(() => scheduleUpdate({ topbar: true, filters: true }));
  subscribeStorageChanges(
    () => scheduleUpdate({ full: true }),
    () => clearAvatarCache(),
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
    subtree: true,
  });
}

bootstrap();
