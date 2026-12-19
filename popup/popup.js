const browser = globalThis.browser || globalThis.chrome;
const enabledInput = document.getElementById("toggle-enabled");
const stealthInput = document.getElementById("toggle-stealth");
const btnExport = document.getElementById("btn-export");
const btnImport = document.getElementById("btn-import");
const btnClose = document.getElementById("btn-close");
const importFile = document.getElementById("import-file");
const statusMsg = document.getElementById("status-msg");
const placeholderInput = document.getElementById("input-placeholder");

const isTabMode =
  new URLSearchParams(window.location.search).get("import") === "1";

if (isTabMode) {
  document.documentElement.classList.add("tab-mode");
}

function showStatus(text) {
  statusMsg.textContent = text;
  setTimeout(() => {
    if (statusMsg.textContent === text) statusMsg.textContent = "";
  }, 2500);
}

async function init() {
  const res = await browser.storage.local.get("phantomState");
  const state = res.phantomState || { enabled: true, stealthEnabled: true };
  enabledInput.checked = state.enabled !== false;
  stealthInput.checked = state.stealthEnabled !== false;
  placeholderInput.value = state.inputPlaceholder || "";

  if (isTabMode) {
    showStatus("Нажмите «Импорт JSON» для выбора файла");
  }
}

async function update(patch) {
  const res = await browser.storage.local.get("phantomState");
  const state = {
    enabled: true,
    stealthEnabled: true,
    ...(res.phantomState || {}),
    ...patch,
  };
  await browser.storage.local.set({ phantomState: state });
}

if (btnClose) {
  btnClose.addEventListener("click", () => window.close());
}

enabledInput.addEventListener("change", () =>
  update({ enabled: enabledInput.checked }),
);
stealthInput.addEventListener("change", () =>
  update({ stealthEnabled: stealthInput.checked }),
);

let placeholderTimer = null;
placeholderInput.addEventListener("input", () => {
  clearTimeout(placeholderTimer);
  placeholderTimer = setTimeout(() => {
    update({ inputPlaceholder: placeholderInput.value });
  }, 150);
});

// Экспорт настроек в JSON (с задержкой revokeObjectURL для Chrome)
btnExport.addEventListener("click", async () => {
  const res = await browser.storage.local.get("phantomState");
  const data = JSON.stringify(res.phantomState || {}, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `noir-glass-backup-${new Date()
    .toISOString()
    .slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showStatus("Настройки экспортированы");
});

// Импорт настроек из JSON (в Chrome открывает вкладку, чтобы диалог файла не закрыл попап)
btnImport.addEventListener("click", () => {
  const isChrome = !globalThis.browser && Boolean(globalThis.chrome);
  if (isChrome && !isTabMode && browser.tabs && browser.tabs.create) {
    browser.tabs.create({
      url: browser.runtime.getURL("popup/popup.html?import=1"),
    });
    window.close();
    return;
  }
  importFile.click();
});

importFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (typeof parsed !== "object" || parsed === null) throw new Error();
      await browser.storage.local.set({ phantomState: parsed });
      enabledInput.checked = parsed.enabled !== false;
      stealthInput.checked = Boolean(parsed.stealthEnabled);
      placeholderInput.value = parsed.inputPlaceholder || "";
      showStatus("Настройки импортированы");
    } catch {
      showStatus("Ошибка: неверный JSON");
    }
  };
  reader.readAsText(file);
  importFile.value = "";
});

// Удаление всех данных с подтверждением в 2 клика
const btnReset = document.getElementById("btn-reset");
let resetConfirmTimer = null;

btnReset.addEventListener("click", async () => {
  if (!btnReset.classList.contains("confirm")) {
    btnReset.classList.add("confirm");
    btnReset.textContent = "Точно удалить? Нажмите ещё раз";
    clearTimeout(resetConfirmTimer);
    resetConfirmTimer = setTimeout(() => {
      btnReset.classList.remove("confirm");
      btnReset.textContent = "Удалить все данные";
    }, 4000);
    return;
  }

  clearTimeout(resetConfirmTimer);
  btnReset.classList.remove("confirm");
  btnReset.textContent = "Удалить все данные";

  await browser.storage.local.remove([
    "phantomState",
    "phantomKnownChats",
    "phantomKnownHrefs",
  ]);
  enabledInput.checked = true;
  stealthInput.checked = true;
  placeholderInput.value = "";
  showStatus("Все данные удалены");
});

init();
