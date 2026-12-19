import { SELECTORS } from "./selectors.js";
import {
  state,
  activeCustomFolderId,
  setActiveCustomFolderId,
  getCustomFolders,
  setCustomFolders,
  getSuperContacts,
  setSuperContacts,
  saveState,
} from "./storage.js";
import {
  el,
  createIcon,
  reorderArray,
  flashError,
  getAvailableChats,
  getAvatarSrc,
  getOpenChatPeerId,
  getCurrentChatTitle,
  getCurrentUsername,
  estimateAccountMeta,
  openChat,
  insertTextToChat,
} from "./dom.js";
import { hasHiddenUnread } from "./stealth.js";

const ASCII_ART = `               ...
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

const SPLASH_CSS = `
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

const SHADOW_CSS = `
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

export let shadowHost = null;
export let shadowRoot = null;
let tplSettingsMode = false;
let onUpdateCallback = null;

export function showSplashScreen() {
  const splashHost = document.createElement("div");
  splashHost.id = "phantom-splash-host";
  document.documentElement.appendChild(splashHost);
  const sRoot = splashHost.attachShadow({ mode: "closed" });

  const splashDiv = el(
    "div",
    { className: "splash", id: "splash" },
    el("pre", { text: ASCII_ART }),
    el("div", { className: "bar-wrap" }, el("div", { className: "bar-fill" })),
  );
  sRoot.append(el("style", { text: SPLASH_CSS }), splashDiv);

  setTimeout(() => {
    splashDiv.style.opacity = "0";
    setTimeout(() => splashHost.remove(), 460);
  }, 1300);
}

export function closeAllOverlays() {
  if (!shadowRoot) return;
  shadowRoot.getElementById("picker-modal")?.classList.remove("open");
  shadowRoot.getElementById("tpl-panel")?.classList.remove("open");
  shadowRoot.getElementById("note-panel")?.classList.remove("open");
}

export function playStealthTransition(isStealth) {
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

export function syncTopBarPosition() {
  if (!shadowRoot) return;
  const topBar = shadowRoot.getElementById("phantom-top-bar");
  const centerCol = document.querySelector(SELECTORS.centerColumn);
  const leftCol = document.querySelector(SELECTORS.leftColumn);
  if (!topBar) return;

  const leftRight = leftCol
    ? Math.round(leftCol.getBoundingClientRect().right)
    : 0;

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

export function updateDockButtons() {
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
    dragBtn.title = state.dragEnabled
      ? "Перемещение включено (нажмите, чтобы заблокировать)"
      : "Включить перемещение чатов, папок и контактов";
  }
  if (stealthIconSlot) {
    stealthIconSlot.replaceChildren(
      createIcon(state.stealthEnabled ? "eyeStealth" : "eyeOpen"),
    );
  }
  if (stealthBtn) {
    stealthBtn.classList.toggle("active-btn", state.stealthEnabled);
    stealthBtn.title =
      state.stealthEnabled && hasHiddenUnread
        ? "Скрытый режим (Alt + H) • Есть непрочитанные вне списка"
        : "Скрытый режим (Alt + H)";
  }
  if (hiddenDot) {
    hiddenDot.style.display =
      state.stealthEnabled && hasHiddenUnread ? "block" : "none";
  }
  if (blurBtn) blurBtn.classList.toggle("active-btn", state.blurEnabled);
  if (noteDot) {
    const peerId = getOpenChatPeerId();
    const hasNote = Boolean(peerId && state.notes && state.notes[peerId]);
    noteDot.style.display = hasNote ? "block" : "none";
  }
}

export function syncNotePanelIfOpen() {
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
    setTimeout(() => (idBadge.textContent = infoText), 1200);
  };

  textarea.disabled = false;
  saveBtn.disabled = false;
  textarea.placeholder = "Заметка о собеседнике (видна только вам)...";
  textarea.value = (state.notes && state.notes[peerId]) || "";
}

export function renderTopBar() {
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
      text: "Все чаты",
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
      title: dragOn
        ? "Перетащите для сортировки • ПКМ — удалить"
        : "ЛКМ — открыть • ПКМ — удалить",
    });
    chip.draggable = dragOn;

    chip.onclick = () => {
      setActiveCustomFolderId(
        activeCustomFolderId === folder.id ? null : folder.id,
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
    chip.addEventListener("dragleave", () =>
      chip.classList.remove("drag-over"),
    );
    chip.addEventListener("dragend", () => {
      chip.classList.remove("dragging");
      foldersRow
        .querySelectorAll(".drag-over")
        .forEach((n) => n.classList.remove("drag-over"));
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
    createIcon("folderPlus"),
  );
  addFolderBtn.onclick = () => openPickerModal("folder");
  foldersRow.appendChild(addFolderBtn);

  let dragContactIdx = -1;
  superContacts.forEach((contact, idx) => {
    const chip = el("div", {
      className: "mac-contact",
      title: dragOn
        ? "Перетащите для сортировки • ПКМ — открепить"
        : "ЛКМ — открыть чат • ПКМ — открепить",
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
          text: (contact.title[0] || "?").toUpperCase(),
        }),
      );
    }

    chip.appendChild(el("span", { text: contact.title }));

    chip.onclick = () =>
      openChat(contact.id, () =>
        onUpdateCallback?.({ filters: true, center: true }),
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
    chip.addEventListener("dragleave", () =>
      chip.classList.remove("drag-over"),
    );
    chip.addEventListener("dragend", () => {
      chip.classList.remove("dragging");
      contactsRow
        .querySelectorAll(".drag-over")
        .forEach((n) => n.classList.remove("drag-over"));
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
    title: "Выбрать супер-контакты",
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
          padding: "12px 0",
        },
        text: "Нет шаблонов. Нажмите ⚙️ чтобы добавить.",
      }),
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
          whiteSpace: "nowrap",
        },
      },
      el("div", {
        style: { fontWeight: "600", fontSize: "12px" },
        text: tpl.title,
      }),
      el("div", {
        style: {
          fontSize: "11px",
          color: "#a1a1aa",
          overflow: "hidden",
          textOverflow: "ellipsis",
        },
        text: tpl.text,
      }),
    );

    const item = el("div", { className: "tpl-item" }, infoWrap);

    if (tplSettingsMode) {
      const delBtn = el("button", {
        className: "tpl-del",
        title: "Удалить",
        text: "✕",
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
    stealth: "Видимые чаты (Скрытый режим)",
  };
  titleEl.textContent = titles[mode];
  folderInput.style.display = mode === "folder" ? "block" : "none";
  folderInput.value = "";
  folderInput.classList.remove("input-error");
  searchInput.value = "";

  function renderList(filter = "") {
    listEl.replaceChildren();
    const q = filter.toLowerCase();
    chats
      .filter((c) => c.title.toLowerCase().includes(q))
      .forEach((chat) => {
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
              text: (chat.title[0] || "?").toUpperCase(),
            }),
          );
        }

        row.appendChild(
          el("span", { style: { fontSize: "13px" }, text: chat.title }),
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
        (c) => selected.has(c.id) && !prevIds.includes(c.id),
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
        { id: `f_${Date.now()}`, name, peerIds: Array.from(selected) },
      ]);
    }
    onUpdateCallback?.({ full: true });
    modal.classList.remove("open");
    saveState();
  };

  modal.classList.add("open");
  requestAnimationFrame(() =>
    (mode === "folder" ? folderInput : searchInput).focus(),
  );
}

export function initShadowUI(onUpdate) {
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
      el("div", { className: "bar-row", id: "phantom-contacts-row" }),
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
        el("div", { className: "fx-label" }),
      ),
    ),

    el(
      "div",
      { className: "fab-group" },
      el(
        "button",
        {
          className: "fab",
          id: "msg-info-toggle",
          title: "ID и точное время сообщений",
        },
        createIcon("msgInfo"),
      ),
      el(
        "button",
        {
          className: "fab",
          id: "stealth-toggle",
          title: "Скрытый режим (Alt + H)",
        },
        el(
          "span",
          {
            id: "stealth-icon-slot",
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            },
          },
          createIcon("eyeOpen"),
        ),
        el("span", { className: "hidden-unread-dot", id: "hidden-unread-dot" }),
      ),
      el(
        "button",
        {
          className: "fab",
          id: "blur-toggle",
          title: "Privacy Blur (Alt + B)",
        },
        createIcon("loupe"),
      ),
      el(
        "button",
        {
          className: "fab",
          id: "drag-toggle",
          title: "Включить перемещение чатов, папок и контактов",
        },
        createIcon("move"),
      ),
      el(
        "button",
        {
          className: "fab",
          id: "reactions-toggle",
          title: "Скрыть все реакции",
        },
        createIcon("noReactions"),
      ),
      el(
        "button",
        {
          className: "fab",
          id: "note-toggle",
          title: "Локальная заметка и ID контакта",
        },
        createIcon("pencil"),
        el("span", { className: "note-indicator", id: "note-dot" }),
      ),
      el(
        "button",
        {
          className: "fab",
          id: "stealth-config",
          title: "Настройка видимых чатов",
        },
        createIcon("gear"),
      ),
      el(
        "button",
        {
          className: "fab",
          id: "tpl-toggle",
          title: "Шаблоны сообщений",
        },
        createIcon("folder"),
      ),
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
          el("div", { className: "dot red", id: "tpl-close" }),
        ),
        el("div", {
          className: "win-title",
          id: "tpl-win-title",
          text: "Шаблоны",
        }),
        el(
          "button",
          {
            className: "hdr-icon-btn",
            id: "tpl-settings-btn",
            title: "Настройки шаблонов",
          },
          createIcon("gear"),
        ),
      ),
      el(
        "div",
        { className: "win-body" },
        el("div", { className: "tpl-list", id: "tpl-list" }),
        el(
          "div",
          {
            id: "tpl-editor",
            style: { display: "none", flexDirection: "column", gap: "8px" },
          },
          el("input", { id: "tpl-title", placeholder: "Название шаблона" }),
          el("textarea", {
            id: "tpl-text",
            rows: 2,
            placeholder: "Текст сообщения...",
          }),
          el("button", {
            className: "btn",
            id: "tpl-add",
            text: "Добавить шаблон",
          }),
        ),
      ),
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
          el("div", { className: "dot red", id: "note-close" }),
        ),
        el("div", {
          className: "win-title",
          id: "note-win-title",
          text: "Заметка",
        }),
        el("div", { style: { width: "11px" } }),
      ),
      el(
        "div",
        { className: "win-body" },
        el("div", {
          className: "id-pill",
          id: "note-peer-id",
          title: "Нажмите, чтобы скопировать ID",
        }),
        el("textarea", {
          id: "note-text",
          rows: 5,
          placeholder: "Заметка о собеседнике...",
        }),
        el("button", {
          className: "btn",
          id: "note-save",
          text: "Сохранить заметку",
        }),
      ),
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
            el("div", { className: "dot red", id: "picker-close-dot" }),
          ),
          el("div", { className: "win-title", id: "picker-title" }),
          el("div", { style: { width: "11px" } }),
        ),
        el(
          "div",
          { className: "win-body" },
          el("input", {
            id: "picker-folder-name",
            placeholder: "Название новой папки",
            style: { display: "none" },
          }),
          el("input", {
            id: "picker-search",
            placeholder: "Поиск контакта...",
          }),
          el("div", { className: "picker-list", id: "picker-list" }),
          el("div", {
            className: "hint",
            text: "Совет: пролистайте общий список чатов один раз, чтобы кэшировать всех контактов и аватарки.",
          }),
          el(
            "div",
            {
              style: {
                display: "flex",
                gap: "8px",
                justifyContent: "flex-end",
                marginTop: "4px",
              },
            },
            el("button", {
              className: "btn btn-sec",
              id: "picker-cancel",
              text: "Отмена",
            }),
            el("button", {
              className: "btn",
              id: "picker-save",
              text: "Сохранить",
            }),
          ),
        ),
      ),
    ),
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
  shadowRoot.getElementById("note-close").onclick = () =>
    notePanel.classList.remove("open");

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
  shadowRoot.getElementById("tpl-close").onclick = () =>
    tplPanel.classList.remove("open");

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

  const closePicker = () =>
    shadowRoot.getElementById("picker-modal").classList.remove("open");
  shadowRoot.getElementById("picker-cancel").onclick = closePicker;
  shadowRoot.getElementById("picker-close-dot").onclick = closePicker;
  shadowRoot.getElementById("picker-modal").onclick = (e) => {
    if (e.target.id === "picker-modal") closePicker();
  };

  return shadowRoot;
}
