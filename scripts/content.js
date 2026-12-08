(() => {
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

  const SVG_NS = "http://www.w3.org/2000/svg";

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
        [
          "circle",
          { cx: 15, cy: 9.5, r: 0.8, fill: "#ffffff", stroke: "none" },
        ],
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
    pencil: {
      w: 17,
      h: 17,
      stroke: "#ffffff",
      sw: 1.6,
      shapes: [
        [
          "path",
          { d: "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" },
        ],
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
        typeof child === "string" ? document.createTextNode(child) : child,
      );
    }
    return node;
  }

  const SHADOW_CSS = `
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif; }

    .top-bar {
      position: fixed;
      top: 10px;
      height: 74px;
      background: rgba(12, 12, 15, 0.72);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 18px;
      padding: 7px 14px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 6px;
      z-index: 99990;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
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
      padding: 4px 12px;
      font-size: 12px;
      font-weight: 500;
      cursor: grab;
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
      cursor: grab;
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
      width: 26px;
      height: 26px;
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

    .dragging { opacity: 0.38 !important; cursor: grabbing !important; }
    .drag-over {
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
      background: #0c0c0f;
      padding: 4px 0 16px;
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
      right: 16px;
      bottom: 18px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 7px;
      padding: 7px;
      background: #0c0c0f;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 999px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.65);
    }
    .fab {
      position: relative;
      width: 38px;
      height: 38px;
      background: #18181d;
      border: none;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.15s, box-shadow 0.15s;
    }
    .fab:hover {
      background: #272730;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.42);
      transform: scale(1.26) translateX(-4px);
      z-index: 2;
    }
    .fab:has(+ .fab:hover),
    .fab:hover + .fab {
      transform: scale(1.1) translateX(-2px);
    }
    .fab.active-btn {
      background: #2c2c36;
      box-shadow: inset 0 0 0 1px #ffffff, 0 0 12px rgba(255, 255, 255, 0.28);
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

    .mac-window {
      background: rgba(12, 12, 15, 0.86);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      color: #f4f4f5;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 15px;
      overflow: hidden;
      box-shadow: 0 20px 52px rgba(0, 0, 0, 0.7);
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
      right: 76px;
      bottom: 18px;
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
    .picker-row input[type="checkbox"]:hover {
      border-color: rgba(255, 255, 255, 0.65);
    }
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
      background: rgba(12, 12, 15, 0.82);
      backdrop-filter: blur(18px);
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
      background: rgba(10, 10, 13, 0.9);
      backdrop-filter: blur(14px);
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

  const SPLASH_CSS = `
    .splash {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      background: radial-gradient(circle at center, #141418 0%, #050507 100%);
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
      animation: load 1.3s ease forwards;
    }
    @keyframes load { to { width: 100%; } }
  `;

  const DEFAULT_STATE = {
    enabled: true,
    superContacts: [],
    customFolders: [],
    stealthSuperContacts: [],
    stealthCustomFolders: [],
    templates: [
      {
        id: "t1",
        title: "Привет",
        text: "Привет! Сейчас занят, отвечу чуть позже.",
      },
    ],
    notes: {},
    knownChats: {},
    blurEnabled: true,
    stealthEnabled: true,
    hideReactions: false,
    inputPlaceholder: "",
    stealthWhitelist: [],
    msgInspector: false,
  };

  let state = structuredClone(DEFAULT_STATE);
  let activeCustomFolderId = null;
  let tplSettingsMode = false;
  let shadowHost = null;
  let shadowRoot = null;
  let filterTimer = null;
  let lastOpenedPeerId = "";

  let isSelfSaving = false;
  let knownChats = {};
  let knownChatsTimer = null;

  const liveChatMeta = new Map();

  const getSuperContacts = () =>
    state.stealthEnabled ? state.stealthSuperContacts : state.superContacts;
  const setSuperContacts = (arr) => {
    if (state.stealthEnabled) state.stealthSuperContacts = arr;
    else state.superContacts = arr;
  };
  const getCustomFolders = () =>
    state.stealthEnabled ? state.stealthCustomFolders : state.customFolders;
  const setCustomFolders = (arr) => {
    if (state.stealthEnabled) state.stealthCustomFolders = arr;
    else state.customFolders = arr;
  };

  function reorderArray(arr, fromIdx, toIdx) {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return arr;
    const copy = [...arr];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    return copy;
  }

  function getHashPeer() {
    return window.location.hash.replace("#", "").split("?")[0] || "";
  }

  function getActiveChatElement() {
    const active = document.querySelector("#column-center .chat.active");
    if (active) return active;
    const all = Array.from(document.querySelectorAll("#column-center .chat"));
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

  function getOpenChatPeerId() {
    const chatEl = getActiveChatElement();
    if (chatEl) {
      if (chatEl.hasAttribute("data-peer-id"))
        return chatEl.getAttribute("data-peer-id");
      const peerNode = chatEl.querySelector(
        ".topbar [data-peer-id], .chat-info [data-peer-id]",
      );
      if (peerNode) return peerNode.getAttribute("data-peer-id");
    }

    const activeLeft = document.querySelector(
      ".chatlist-chat.active[data-peer-id]",
    );
    if (activeLeft) return activeLeft.getAttribute("data-peer-id");

    const hash = getHashPeer();
    if (hash && /^-?\d+$/.test(hash)) return hash;
    return lastOpenedPeerId || hash;
  }

  function getCurrentChatTitle() {
    const chatEl = getActiveChatElement();
    const elNode = chatEl
      ? chatEl.querySelector(".chat-info .peer-title, .topbar .peer-title")
      : null;
    return elNode ? elNode.textContent.trim() : getOpenChatPeerId();
  }

  function getCurrentUsername() {
    const hash = getHashPeer();
    if (hash.startsWith("@")) return hash;
    const rows = Array.from(document.querySelectorAll("#column-right .row"));
    for (const r of rows) {
      const sub = r.querySelector(".row-subtitle");
      if (sub && /username|имя пользователя/i.test(sub.textContent)) {
        const val = r.querySelector(".row-title")?.textContent.trim();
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

  function isLeftSearchActive() {
    const searchInput = document.querySelector(
      "#column-left .input-search-input",
    );
    return Boolean(searchInput && searchInput.value.trim().length > 0);
  }

  function isLeftMenuOpen() {
    return Boolean(
      document.querySelector(
        ".btn-menu.active, .btn-menu-overlay, #column-left .btn-menu.was-open",
      ),
    );
  }

  function isLeftSubpanelOpen() {
    const leftCol = document.getElementById("column-left");
    if (!leftCol) return false;

    const sliderTabs = leftCol.querySelectorAll(
      ":scope > .tabs-container > .tabs-tab.active, .sidebar-slider-item.active",
    );
    for (const tab of sliderTabs) {
      if (
        !tab.querySelector("#folders-container") &&
        !tab.classList.contains("chatlist-container") &&
        tab.id !== "chatlist-container"
      ) {
        return true;
      }
    }

    const leftRect = leftCol.getBoundingClientRect();
    const backBtns = leftCol.querySelectorAll(".sidebar-back-button");
    for (const btn of backBtns) {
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

  function flashError(targetEl) {
    if (!targetEl) return;
    targetEl.classList.remove("input-error");
    void targetEl.offsetWidth;
    targetEl.classList.add("input-error");
    targetEl.focus();
    setTimeout(() => targetEl.classList.remove("input-error"), 1200);
  }

  // Хоткеи: Alt + H (Скрытый режим) и Alt + B (Privacy Blur)
  window.addEventListener(
    "keydown",
    (e) => {
      if (!state.enabled || !e.altKey || e.repeat) return;
      if (e.code === "KeyH") {
        e.preventDefault();
        e.stopPropagation();
        state.stealthEnabled = !state.stealthEnabled;
        playStealthTransition(state.stealthEnabled);
        activeCustomFolderId = null;
        applyAll();
        saveState();
      } else if (e.code === "KeyB") {
        e.preventDefault();
        e.stopPropagation();
        state.blurEnabled = !state.blurEnabled;
        applyAll();
        saveState();
      }
    },
    true,
  );

  // Блокировка перехвата клавиш Телеграмом внутри окон Noir Glass
  ["keydown", "keypress", "keyup"].forEach((evt) => {
    window.addEventListener(
      evt,
      (e) => {
        if (
          shadowHost &&
          (e.target === shadowHost || e.composedPath().includes(shadowHost))
        ) {
          e.stopPropagation();
          e.stopImmediatePropagation();
        }
      },
      true,
    );
  });

  async function loadState() {
    const res = await browser.storage.local.get([
      "phantomState",
      "phantomKnownChats",
    ]);
    if (res.phantomState) {
      state = { ...DEFAULT_STATE, ...res.phantomState };
    }
    state.blurEnabled = true;
    knownChats = {
      ...(state.knownChats || {}),
      ...(res.phantomKnownChats || {}),
    };
    state.knownChats = knownChats;
  }

  async function saveState() {
    isSelfSaving = true;
    const toSave = { ...state };
    delete toSave.knownChats;
    try {
      await browser.storage.local.set({ phantomState: toSave });
    } finally {
      setTimeout(() => {
        isSelfSaving = false;
      }, 60);
    }
  }

  function saveKnownChatsDebounced() {
    clearTimeout(knownChatsTimer);
    knownChatsTimer = setTimeout(() => {
      browser.storage.local.set({ phantomKnownChats: knownChats });
    }, 500);
  }

  browser.storage.onChanged.addListener((changes) => {
    if (isSelfSaving || !changes.phantomState) return;
    if (!changes.phantomState.newValue) {
      state = structuredClone(DEFAULT_STATE);
      knownChats = {};
      state.knownChats = knownChats;
      activeCustomFolderId = null;
      applyAll();
      return;
    }
    const prevStealth = state.stealthEnabled;
    state = { ...DEFAULT_STATE, ...changes.phantomState.newValue, knownChats };
    if (prevStealth !== state.stealthEnabled) {
      activeCustomFolderId = null;
    }
    applyAll();
  });

  function showSplashScreen() {
    const splashHost = document.createElement("div");
    splashHost.id = "phantom-splash-host";
    document.documentElement.appendChild(splashHost);
    const sRoot = splashHost.attachShadow({ mode: "closed" });

    const styleEl = el("style", { text: SPLASH_CSS });
    const splashDiv = el(
      "div",
      { className: "splash", id: "splash" },
      el("pre", { text: ASCII_ART }),
      el(
        "div",
        { className: "bar-wrap" },
        el("div", { className: "bar-fill" }),
      ),
    );

    sRoot.append(styleEl, splashDiv);

    setTimeout(() => {
      splashDiv.style.opacity = "0";
      setTimeout(() => splashHost.remove(), 460);
    }, 1400);
  }

  function harvestVisibleChats() {
    let changed = false;
    document
      .querySelectorAll(".chatlist-chat[data-peer-id]")
      .forEach((node) => {
        const id = node.getAttribute("data-peer-id");
        const titleEl = node.querySelector(".peer-title");
        const title = titleEl ? titleEl.textContent.trim() : "";
        const img = node.querySelector("img.avatar-photo");
        const subEl = node.querySelector(".dialog-subtitle");
        const badgeEl = node.querySelector(".dialog-subtitle-badge");

        if (id) {
          const prev = liveChatMeta.get(id) || {};
          liveChatMeta.set(id, {
            avatar: img && img.src ? img.src : prev.avatar || null,
            subtitle: subEl ? subEl.textContent.trim() : prev.subtitle || "",
            badge: badgeEl ? badgeEl.textContent.trim() : "",
          });
        }

        if (id && title && knownChats[id] !== title) {
          knownChats[id] = title;
          state.knownChats = knownChats;
          changed = true;
        }
      });
    if (changed) saveKnownChatsDebounced();
  }

  function getAvailableChats() {
    harvestVisibleChats();
    return Object.entries(knownChats)
      .map(([id, title]) => ({ id, title }))
      .sort((a, b) => a.title.localeCompare(b.title));
  }

  function getAvatarSrc(peerId) {
    const meta = liveChatMeta.get(peerId);
    if (meta && meta.avatar) return meta.avatar;
    const node = document.querySelector(
      `.chatlist-chat[data-peer-id="${peerId}"] img.avatar-photo`,
    );
    return node ? node.src : null;
  }

  function openChat(peerId) {
    const idStr = String(peerId);
    lastOpenedPeerId = idStr;

    const node = document.querySelector(
      `.chatlist-chat[data-peer-id="${idStr}"]`,
    );
    if (node) {
      node.dispatchEvent(
        new MouseEvent("mousedown", {
          bubbles: true,
          cancelable: true,
          button: 0,
          view: window,
        }),
      );
      node.dispatchEvent(
        new MouseEvent("mouseup", {
          bubbles: true,
          cancelable: true,
          button: 0,
          view: window,
        }),
      );
      node.click();
    }

    setTimeout(() => {
      if (getOpenChatPeerId() !== idStr) {
        const href = node?.getAttribute("href");
        const targetHash = href && href.startsWith("#") ? href : `#${idStr}`;
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        } else {
          window.location.hash = "#";
          setTimeout(() => {
            window.location.hash = targetHash;
          }, 20);
        }
      }
      setTimeout(() => {
        applyChatFiltersOnly();
        syncNotePanelIfOpen();
        updateProfileInspector();
      }, 140);
    }, 40);
  }

  function renderCustomChatList(targetIds, mode, activeFolder) {
    if (!shadowRoot) return;
    const box = shadowRoot.getElementById("phantom-stealth-list");
    const leftCol = document.getElementById("column-left");
    if (!box || !leftCol) return;

    const leftRect = leftCol.getBoundingClientRect();
    const headerEl = leftCol.querySelector(".sidebar-header");
    const topPos = headerEl
      ? headerEl.getBoundingClientRect().bottom + 6
      : leftRect.top + 60;

    box.style.left = `${leftRect.left + 8}px`;
    box.style.width = `${Math.max(leftRect.width - 16, 220)}px`;
    box.style.top = `${topPos}px`;
    box.style.height = `${Math.max(leftRect.bottom - topPos, 150)}px`;
    box.classList.toggle("blur-mode", state.blurEnabled);
    box.replaceChildren();

    const currentPeer = getOpenChatPeerId();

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
      box.style.display = "flex";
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
      row.draggable = true;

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

      row.onclick = () => openChat(id);

      row.addEventListener("dragstart", (e) => {
        dragFromIdx = idx;
        row.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", id);
      });
      row.addEventListener("dragover", (e) => {
        e.preventDefault();
        row.classList.add("drag-over");
      });
      row.addEventListener("dragleave", () =>
        row.classList.remove("drag-over"),
      );
      row.addEventListener("dragend", () => {
        row.classList.remove("dragging");
        box
          .querySelectorAll(".drag-over")
          .forEach((n) => n.classList.remove("drag-over"));
      });
      row.addEventListener("drop", async (e) => {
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
        applyChatFiltersOnly();
        saveState();
      });

      box.appendChild(row);
    });

    box.style.display = "flex";
  }

  function applyChatFiltersOnly() {
    if (!state.enabled) return;
    harvestVisibleChats();

    const folders = getCustomFolders();
    const superContacts = getSuperContacts();
    const folder = folders.find((f) => f.id === activeCustomFolderId);
    const superIds = new Set(superContacts.map((c) => c.id));

    const useCustomList =
      (state.stealthEnabled || Boolean(folder)) &&
      !isLeftSearchActive() &&
      !isLeftMenuOpen() &&
      !isLeftSubpanelOpen();

    document.documentElement.classList.toggle(
      "phantom-custom-list-active",
      useCustomList,
    );

    if (useCustomList) {
      const targetIds = folder
        ? folder.peerIds
        : state.stealthWhitelist.filter((id) => !superIds.has(id));
      renderCustomChatList(targetIds, folder ? "folder" : "stealth", folder);
    } else {
      if (shadowRoot) {
        const box = shadowRoot.getElementById("phantom-stealth-list");
        if (box) box.style.display = "none";
      }
      document
        .querySelectorAll(".chatlist-chat[data-peer-id]")
        .forEach((node) => {
          const id = node.getAttribute("data-peer-id");
          const shouldHide = superIds.has(id);
          const target =
            node.parentElement && node.parentElement.tagName === "LI"
              ? node.parentElement
              : node;
          target.classList.toggle("phantom-hidden-chat", shouldHide);
          node.classList.toggle("phantom-hidden-chat", shouldHide);
        });
    }

    const currentPeer = getOpenChatPeerId();
    const hasOpenChat = Boolean(getHashPeer());
    const allowedInStealth =
      state.stealthWhitelist.includes(currentPeer) ||
      state.stealthSuperContacts.some((c) => c.id === currentPeer) ||
      state.stealthCustomFolders.some((f) => f.peerIds.includes(currentPeer));

    const shouldHideOpenChat =
      state.stealthEnabled && hasOpenChat && !allowedInStealth;
    document.documentElement.classList.toggle(
      "phantom-stealth-hide-chat",
      Boolean(shouldHideOpenChat),
    );
    applyCustomPlaceholder();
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
      );
      document.querySelectorAll(".phantom-hidden-chat").forEach((n) => {
        n.classList.remove("phantom-hidden-chat");
      });
      return;
    }

    html.classList.toggle(
      "phantom-hide-reactions",
      Boolean(state.hideReactions),
    );
    html.classList.toggle("phantom-stealth-active", state.stealthEnabled);
    html.classList.toggle("phantom-blur-active", state.blurEnabled);

    if (shadowRoot) {
      const topBar = shadowRoot.getElementById("phantom-top-bar");
      if (topBar) topBar.classList.toggle("blur-mode", state.blurEnabled);
    }

    applyCustomPlaceholder();
    applyChatFiltersOnly();
    updateDockButtons();
    renderTopBar();
    syncTopBarPosition();
    syncNotePanelIfOpen();
    updateProfileInspector();
  }

  function renderTopBar() {
    if (!shadowRoot) return;
    const foldersRow = shadowRoot.getElementById("phantom-folders-row");
    const contactsRow = shadowRoot.getElementById("phantom-contacts-row");
    if (!foldersRow || !contactsRow) return;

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
        activeCustomFolderId = null;
        applyAll();
      };
      foldersRow.appendChild(allChip);
    }

    let dragFolderIdx = -1;
    folders.forEach((folder, idx) => {
      const chip = el("div", {
        className: `mac-pill ${activeCustomFolderId === folder.id ? "active" : ""}`,
        text: folder.name,
        title: "ЛКМ — открыть, ПКМ — удалить, перетащите для сортировки",
      });
      chip.draggable = true;

      chip.onclick = () => {
        activeCustomFolderId =
          activeCustomFolderId === folder.id ? null : folder.id;
        applyAll();
      };
      chip.oncontextmenu = (e) => {
        e.preventDefault();
        setCustomFolders(folders.filter((f) => f.id !== folder.id));
        if (activeCustomFolderId === folder.id) activeCustomFolderId = null;
        applyAll();
        saveState();
      };

      chip.addEventListener("dragstart", (e) => {
        dragFolderIdx = idx;
        chip.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", folder.id);
      });
      chip.addEventListener("dragover", (e) => {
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
        title: "ЛКМ — открыть чат, ПКМ — открепить, перетащите для сортировки",
      });
      chip.draggable = true;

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

      chip.onclick = () => openChat(contact.id);
      chip.oncontextmenu = (e) => {
        e.preventDefault();
        setSuperContacts(superContacts.filter((c) => c.id !== contact.id));
        applyAll();
        saveState();
      };

      chip.addEventListener("dragstart", (e) => {
        dragContactIdx = idx;
        chip.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", contact.id);
      });
      chip.addEventListener("dragover", (e) => {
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

  function syncTopBarPosition() {
    if (!shadowRoot) return;
    const topBar = shadowRoot.getElementById("phantom-top-bar");
    const leftCol = document.getElementById("column-left");
    if (!topBar || !leftCol) return;
    const leftRect = leftCol.getBoundingClientRect();
    const startX = Math.max(leftRect.right, 300) + 16;
    topBar.style.left = `${startX}px`;
    topBar.style.right = "16px";
  }

  function updateDockButtons() {
    if (!shadowRoot) return;
    const msgBtn = shadowRoot.getElementById("msg-info-toggle");
    const stealthBtn = shadowRoot.getElementById("stealth-toggle");
    const blurBtn = shadowRoot.getElementById("blur-toggle");
    const noteDot = shadowRoot.getElementById("note-dot");
    const reactBtn = shadowRoot.getElementById("reactions-toggle");
    if (reactBtn) {
      reactBtn.classList.toggle("active-btn", Boolean(state.hideReactions));
    }
    if (msgBtn) {
      msgBtn.classList.toggle("active-btn", Boolean(state.msgInspector));
    }
    if (stealthBtn) {
      stealthBtn.replaceChildren(
        createIcon(state.stealthEnabled ? "eyeStealth" : "eyeOpen"),
      );
      stealthBtn.classList.toggle("active-btn", state.stealthEnabled);
    }
    if (blurBtn) {
      blurBtn.classList.toggle("active-btn", state.blurEnabled);
    }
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
      setTimeout(() => (idBadge.textContent = infoText), 1200);
    };

    textarea.disabled = false;
    saveBtn.disabled = false;
    textarea.placeholder = "Заметка о собеседнике (видна только вам)...";
    textarea.value = (state.notes && state.notes[peerId]) || "";
  }

  function updateProfileInspector() {
    if (!shadowRoot) return;
    const badge = shadowRoot.getElementById("phantom-profile-badge");
    const rightCol = document.getElementById("column-right");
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
    badge.style.top = `${Math.max(rect.top + 12, 94)}px`;
    badge.style.right = "14px";
    badge.textContent = `ID: ${peerId}${year ? " • " + year : ""}`;
    badge.style.display = "flex";
    badge.onclick = () => {
      navigator.clipboard.writeText(peerId);
      badge.textContent = "Скопировано!";
      setTimeout(() => updateProfileInspector(), 1100);
    };
  }

  function initMessageInspector() {
    let lastBubble = null;
    document.addEventListener("mousemove", (e) => {
      if (!shadowRoot) return;
      const tip = shadowRoot.getElementById("phantom-msg-tip");
      if (!tip) return;

      if (!state.enabled || !state.msgInspector) {
        tip.style.display = "none";
        return;
      }

      const bubble = e.target.closest?.(".bubble[data-mid]");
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
      tip.style.left = `${Math.min(e.clientX + 14, window.innerWidth - 230)}px`;
      tip.style.top = `${Math.max(e.clientY - 34, 12)}px`;
    });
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

  function initShadowUI() {
    if (document.getElementById("phantom-shadow-host")) return;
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
          createIcon("eyeOpen"),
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
              text: "Совет: пролистайте общий список чатов один раз, чтобы кэшировать всех контактов.",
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
      activeCustomFolderId = null;
      applyAll();
      saveState();
    };

    shadowRoot.getElementById("blur-toggle").onclick = (e) => {
      e.currentTarget.blur();
      state.blurEnabled = !state.blurEnabled;
      applyAll();
      saveState();
    };

    shadowRoot.getElementById("reactions-toggle").onclick = (e) => {
      e.currentTarget.blur();
      state.hideReactions = !state.hideReactions;
      applyAll();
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
  }

  function applyCustomPlaceholder() {
    const custom = (state.inputPlaceholder || "").trim();
    const html = document.documentElement;

    const spans = document.querySelectorAll(
      ".chat-input .input-field-placeholder, .input-message-container .input-field-placeholder",
    );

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

    const inputs = document.querySelectorAll(
      '.input-message-input[contenteditable="true"]',
    );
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
      inputs.forEach((node) => {
        const orig = node.dataset.phantomOrigPlaceholder;
        if (orig) {
          node.setAttribute("data-placeholder", orig);
          node.setAttribute("placeholder", orig);
        }
      });
    }
  }

  function insertTextToChat(text) {
    const input = document.querySelector(
      '.input-message-input[contenteditable="true"]',
    );
    if (!input) return;
    input.focus();
    document.execCommand("insertText", false, text);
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
      applyAll();
      modal.classList.remove("open");
      saveState();
    };

    modal.classList.add("open");
    setTimeout(
      () => (mode === "folder" ? folderInput : searchInput).focus(),
      50,
    );
  }

  async function bootstrap() {
    await loadState();
    if (state.enabled) {
      document.documentElement.classList.add("phantom-enabled");
      showSplashScreen();
    }

    const timer = setInterval(() => {
      const leftCol = document.getElementById("column-left");
      const centerCol = document.getElementById("column-center");
      if (!leftCol || !centerCol) return;

      clearInterval(timer);
      initShadowUI();
      initMessageInspector();
      applyAll();

      leftCol.addEventListener("input", () => {
        if (state.enabled) applyChatFiltersOnly();
      });

      document.addEventListener(
        "click",
        () => {
          if (!state.enabled) return;
          setTimeout(applyChatFiltersOnly, 30);
          setTimeout(applyChatFiltersOnly, 260);
        },
        true,
      );

      window.addEventListener("resize", () => {
        syncTopBarPosition();
        applyChatFiltersOnly();
        updateProfileInspector();
      });
      window.addEventListener("hashchange", () => {
        setTimeout(applyAll, 100);
        setTimeout(applyCustomPlaceholder, 450);
      });

      const resizeObs = new ResizeObserver(() => {
        syncTopBarPosition();
        applyChatFiltersOnly();
      });
      resizeObs.observe(leftCol);

      const rightCol = document.getElementById("column-right");
      if (rightCol) {
        new MutationObserver(updateProfileInspector).observe(rightCol, {
          attributes: true,
          childList: true,
          subtree: true,
        });
        new ResizeObserver(updateProfileInspector).observe(rightCol);
      }

      const chatObs = new MutationObserver(() => {
        if (!state.enabled) return;
        clearTimeout(filterTimer);
        filterTimer = setTimeout(applyChatFiltersOnly, 180);
      });
      chatObs.observe(leftCol, { childList: true, subtree: true });
    }, 400);
  }

  bootstrap();
})();
