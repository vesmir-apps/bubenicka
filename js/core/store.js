/*
  store.js - Remembers everything in this browser (localStorage).

  What it does:  loads and saves the data. Nothing is sent anywhere: there are no
                 accounts and no server.
  How to use it: Store.data.items["doubles"]; Store.data.profile.place = "kit"; Store.save();
  Depends on:    saved-data-rules.js.
*/
const Store = (() => {

  // Never change it: everything saved would be lost.
  const KEY = "bubenicka-v1";
  let data = load();
  let canSave = true;

  function load() {
    try {
      return SavedDataRules.clean(JSON.parse(localStorage.getItem(KEY)));
    } catch {
      return SavedDataRules.empty();   // damaged data, or a browser that does not allow it
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      canSave = true;
    } catch {
      canSave = false;
    }
    return canSave;
  }

  /** Local date as 2026-12-30. toISOString would give the date in London. */
  function today(date = new Date()) {
    const two = number => String(number).padStart(2, "0");
    return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  }

  /** Days since 1970, to change something every day. */
  const dayNumber = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

  function addPractice(seconds) {
    data.days[today()] = Math.round((data.days[today()] || 0) + seconds);
    save();
  }

  // ==================== Backup ====================

  const exportText = () => JSON.stringify({ app: KEY, ...data }, null, 1);

  /** Returns false if the file is not a backup of this app. */
  function importText(text) {
    let raw;
    try { raw = JSON.parse(text); } catch { return false; }
    if (raw?.app !== KEY) return false;
    data = SavedDataRules.merge(data, SavedDataRules.clean(raw));
    save();
    return true;
  }

  return {
    get data() { return data; },
    get canSave() { return canSave; },
    save, today, dayNumber, addPractice, exportText, importText,
  };
})();
