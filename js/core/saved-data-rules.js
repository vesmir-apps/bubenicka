/*
  saved-data-rules.js - What the saved data looks like, and what is accepted.

  What it does:  a) empty() gives the data of a new phone;
                 b) clean() reads data from a file or from the browser and keeps
                    only what makes sense, piece by piece;
                 c) merge() joins two copies without losing anything.
  How to use it: SavedDataRules.clean(JSON.parse(text))
  Depends on:    nothing. store.js saves; this file only decides.
*/
const SavedDataRules = (() => {

  const KIT_COLORS = ["coral", "fuchsia", "peach", "lavender", "mint"];
  const RATINGS = ["easy", "good", "hard"];
  const LEVELS = ["easy", "medium", "stage"];
  const ID = /^[a-z0-9-]{1,40}$/;
  const DAY = /^\d{4}-\d\d-\d\d$/;
  const SECONDS_IN_A_DAY = 86400;

  const empty = () => ({
    profile: { kitColor: "coral", isLeftHanded: false, place: "kit", startStage: "refresh", songId: "bella-ciao", isWelcomed: false },
    settings: { language: "sk", theme: "auto", view: "dots", size: "normal", drums: 100, click: 80, band: 100, drumsOn: true, clickOn: true },
    items: {}, songs: {}, days: {}, stickers: {},
  });

  // ==================== Checking each kind of value ====================

  const isObject = value => typeof value === "object" && value !== null && !Array.isArray(value);
  const isNumberIn = (value, lowest, highest) => Number.isFinite(value) && value >= lowest && value <= highest;
  const entriesOf = value => isObject(value) ? Object.entries(value) : [];

  const CHOICES = {
    kitColor: KIT_COLORS, place: ["kit", "sticks"], startStage: ["refresh", "kick", "fills"],
    language: ["sk", "es"], theme: ["auto", "light", "dark"], view: ["dots", "staff"], size: ["normal", "large"],
  };

  /** Copies the values of "raw" that have the same type as the ones of "base". */
  function cleanGroup(base, raw) {
    const result = { ...base };
    for (const [key, value] of entriesOf(raw)) {
      if (!(key in base) || typeof value !== typeof base[key]) continue;
      if (CHOICES[key] && !CHOICES[key].includes(value)) continue;
      if (typeof value === "number" && !isNumberIn(value, 0, 150)) continue;
      result[key] = value;
    }
    return result;
  }

  function cleanItem(raw) {
    if (!isObject(raw) || !isNumberIn(raw.tempo, 20, 400) || !isNumberIn(raw.plays, 0, 1e6) || !DAY.test(raw.last)) return null;
    return {
      tempo: Math.round(raw.tempo), plays: Math.round(raw.plays), last: raw.last,
      best: isNumberIn(raw.best, 0, 400) ? Math.round(raw.best) : 0,
      rating: RATINGS.includes(raw.rating) ? raw.rating : "good",
    };
  }

  function cleanSong(raw) {
    if (!isObject(raw) || !isNumberIn(raw.speed, 30, 200) || !isNumberIn(raw.plays, 0, 1e6)) return null;
    const best = {};
    for (const level of LEVELS) if (isNumberIn(raw.best?.[level], 0, 200)) best[level] = Math.round(raw.best[level]);
    return {
      level: LEVELS.includes(raw.level) ? raw.level : "easy", speed: Math.round(raw.speed), plays: Math.round(raw.plays), best,
      last: DAY.test(raw.last) ? raw.last : "",
    };
  }

  /** Keeps the entries whose name is an id and whose value passes "check". */
  function cleanMap(raw, namePattern, check) {
    const result = {};
    for (const [name, value] of entriesOf(raw)) {
      const cleaned = namePattern.test(name) ? check(value) : null;
      if (cleaned !== null) result[name] = cleaned;
    }
    return result;
  }

  function clean(raw) {
    const base = empty();
    return {
      profile: cleanGroup(base.profile, raw?.profile),
      settings: cleanGroup(base.settings, raw?.settings),
      items: cleanMap(raw?.items, ID, cleanItem),
      songs: cleanMap(raw?.songs, ID, cleanSong),
      days: cleanMap(raw?.days, DAY, value => isNumberIn(value, 1, SECONDS_IN_A_DAY) ? Math.round(value) : null),
      stickers: cleanMap(raw?.stickers, ID, value => DAY.test(value) ? value : null),
    };
  }

  // ==================== Joining two copies ====================

  /** Both copies are clean. Nothing of "mine" is lost; the better mark always stays. */
  function merge(mine, other) {
    const result = structuredClone(mine);
    for (const [id, item] of Object.entries(other.items)) {
      const own = result.items[id];
      if (!own) result.items[id] = item;
      else {
        const newest = item.last > own.last ? item : own;
        result.items[id] = { ...newest, best: Math.max(item.best, own.best), plays: Math.max(item.plays, own.plays) };
      }
    }
    for (const [id, song] of Object.entries(other.songs)) {
      const own = result.songs[id];
      if (!own) { result.songs[id] = song; continue; }
      const best = { ...song.best };
      for (const [level, speed] of Object.entries(own.best)) best[level] = Math.max(speed, best[level] || 0);
      result.songs[id] = { ...(song.last > own.last ? song : own), best, plays: Math.max(song.plays, own.plays) };
    }
    for (const [day, seconds] of Object.entries(other.days)) result.days[day] = Math.max(result.days[day] || 0, seconds);
    result.stickers = { ...other.stickers, ...result.stickers };
    return result;
  }

  return { empty, clean, merge, KIT_COLORS };
})();
