const DB_NAME = "noir_glass_avatars_v1";
const STORE_NAME = "avatars";
const AVATAR_SIZE = 64;

const avatarMemory = new Map();
const capturedSrc = new Map();
let dbPromise = null;
let onAvatarCapturedCb = null;

export function setOnAvatarCaptured(cb) {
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

export async function loadAvatarCache() {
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
  } catch {}
}

export async function clearAvatarCache() {
  avatarMemory.clear();
  capturedSrc.clear();
  const db = await openDB();
  if (!db) return;
  try {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).clear();
  } catch {}
}

export function captureAvatar(peerId, imgEl) {
  if (!peerId || !imgEl || !imgEl.src) return;
  const id = String(peerId);
  if (capturedSrc.get(id) === imgEl.src && avatarMemory.has(id)) return;

  if (!imgEl.complete || imgEl.naturalWidth === 0) {
    if (imgEl.dataset.ngAvatarBound !== id) {
      imgEl.dataset.ngAvatarBound = id;
      imgEl.addEventListener("load", () => captureAvatar(id, imgEl), {
        once: true,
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
      AVATAR_SIZE,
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
    // Tainted canvas — остаётся только live src
  }
}

export function getCachedAvatar(peerId, liveSrc = null) {
  if (liveSrc) return liveSrc;
  return avatarMemory.get(String(peerId)) || null;
}
