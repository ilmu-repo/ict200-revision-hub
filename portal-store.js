
(() => {
  const sessionKey = "ict200-temporary-session";
  const memory = new Map();
  let temporary = false;
  try { temporary = sessionStorage.getItem(sessionKey) === "on"; } catch {}
  let failed = false;
  const supportedKey = key => /^ict200[-.]/.test(key);
  function warn() {
    if (failed) return;
    failed = true;
    window.dispatchEvent(new Event("ict200-save-unavailable"));
  }
  const store = {
    get temporary() { return temporary; },
    get failed() { return failed; },
    getItem(key) {
      if (memory.has(key)) return memory.get(key);
      if (temporary) return null;
      try { return localStorage.getItem(key); } catch { warn(); return null; }
    },
    setItem(key, value) {
      if (!temporary) {
        try { localStorage.setItem(key, value); memory.delete(key); return; } catch { warn(); }
      }
      memory.set(key, String(value));
    },
    removeItem(key) {
      memory.delete(key);
      if (!temporary) {
        try { localStorage.removeItem(key); } catch { warn(); }
      }
    },
    read(key, fallback) {
      try { return JSON.parse(store.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    write(key, value) { store.setItem(key, JSON.stringify(value)); },
    update(key, fallback, change) {
      const record = store.read(key, fallback);
      change(record);
      store.write(key, record);
    },
    switchMode(active) {
      try { sessionStorage.setItem(sessionKey, active ? "on" : "off"); } catch { warn(); return; }
      location.reload();
    },
    entries() {
      const items = new Map(memory);
      if (!temporary) {
        try {
          for (const key of Object.keys(localStorage).filter(supportedKey)) {
            if (!items.has(key)) items.set(key,localStorage.getItem(key));
          }
        } catch { warn(); }
      }
      return [...items].filter(([key]) => supportedKey(key));
    },
    clear() { for (const [key] of store.entries()) store.removeItem(key); }
  };
  window.ICT200_STORE = store;
})();
