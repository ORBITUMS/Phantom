export const browser = (() => {
  try {
    return globalThis.browser || globalThis.chrome;
  } catch {
    return null;
  }
})();

export const DEFAULT_STATE = {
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
  dragEnabled: false,
};

export let state = structuredClone(DEFAULT_STATE);
export let knownChats = {};
export let knownHrefs = {};
export let activeCustomFolderId = null;

let isSelfSaving = false;
let knownChatsTimer = null;

export function setActiveCustomFolderId(id) {
  activeCustomFolderId = id;
}

export function isContextValid() {
  try {
    return Boolean(browser && browser.runtime && browser.runtime.id);
  } catch {
    return false;
  }
}

export const getSuperContacts = () =>
  state.stealthEnabled ? state.stealthSuperContacts : state.superContacts;

export const setSuperContacts = (arr) => {
  if (state.stealthEnabled) state.stealthSuperContacts = arr;
  else state.superContacts = arr;
};

export const getCustomFolders = () =>
  state.stealthEnabled ? state.stealthCustomFolders : state.customFolders;

export const setCustomFolders = (arr) => {
  if (state.stealthEnabled) state.stealthCustomFolders = arr;
  else state.customFolders = arr;
};

export async function loadState() {
  if (!isContextValid()) return;
  try {
    const res = await browser.storage.local.get([
      "phantomState",
      "phantomKnownChats",
      "phantomKnownHrefs",
    ]);
    if (res && res.phantomState) {
      state = { ...DEFAULT_STATE, ...res.phantomState };
    }
    state.blurEnabled = true;
    knownChats = {
      ...(state.knownChats || {}),
      ...((res && res.phantomKnownChats) || {}),
    };
    knownHrefs = {
      ...((res && res.phantomKnownHrefs) || {}),
    };
    state.knownChats = knownChats;
  } catch {}
}

export async function saveState() {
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

export function saveKnownChatsDebounced() {
  clearTimeout(knownChatsTimer);
  knownChatsTimer = setTimeout(() => {
    if (!isContextValid()) return;
    try {
      browser.storage.local.set({
        phantomKnownChats: knownChats,
        phantomKnownHrefs: knownHrefs,
      });
    } catch {}
  }, 500);
}

export function subscribeStorageChanges(onExternalChange, onFullReset) {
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
      knownChats,
    };
    if (prevStealth !== state.stealthEnabled) {
      activeCustomFolderId = null;
    }
    onExternalChange();
  });
}
