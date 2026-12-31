/*
  texts-and-data.test.js - Checks the two languages, the saved data and the offline list.
  How to use it: node --test tests/      (from the folder "app")
  Depends on:    load.js, offline-files.js.
*/
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { TEXTS_SK, TEXTS_ES, Progress, SavedDataRules } = require("./load.js");

const APP = path.join(__dirname, "..");
const valuesIn = text => (text.match(/\{\w+\}/g) || []).sort();

test("both languages have the same texts, with the same values inside", () => {
  assert.deepEqual(Object.keys(TEXTS_SK).sort(), Object.keys(TEXTS_ES).sort());
  for (const key of Object.keys(TEXTS_SK)) {
    assert.deepEqual(valuesIn(TEXTS_SK[key]), valuesIn(TEXTS_ES[key]), key);
    assert.ok(TEXTS_SK[key].trim() && TEXTS_ES[key].trim(), key);
  }
});

test("every sticker has a name", () => {
  for (const id of Progress.STICKER_IDS) assert.ok(TEXTS_SK[`sticker-${id}`], id);
});

test("every text used by the screens exists", () => {
  const read = folder => fs.readdirSync(folder, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? read(path.join(folder, entry.name)) : fs.readFileSync(path.join(folder, entry.name), "utf8"));
  const code = [...read(path.join(APP, "js")), fs.readFileSync(path.join(APP, "index.html"), "utf8")].join("\n");
  const used = [...code.matchAll(/\bt\("([\w-]+)"|data-text(?:-label)?="([\w-]+)"/g)].map(match => match[1] || match[2]);
  assert.ok(used.length > 60);
  for (const key of used) assert.ok(key in TEXTS_SK, `Missing text: ${key}`);
});

test("damaged or foreign data is ignored without errors", () => {
  for (const raw of [null, 7, "text", [], { items: 5, days: null }, { profile: { place: 3, kitColor: "black" }, settings: { drums: -9 } }]) {
    assert.deepEqual(SavedDataRules.clean(raw), SavedDataRules.empty());
  }
  const cleaned = SavedDataRules.clean({ items: { doubles: { tempo: 70, plays: 1, last: "2026-12-30", rating: "?" }, "<b>": {} }, days: { "2026-12-30": 1e9 } });
  assert.deepEqual(Object.keys(cleaned.items), ["doubles"]);
  assert.deepEqual(cleaned.days, {});
});

test("joining a backup never loses the better mark", () => {
  const item = (best, last) => ({ tempo: best, best, plays: 3, rating: "good", last });
  const mine = { ...SavedDataRules.empty(), items: { doubles: item(80, "2026-12-01") }, days: { "2026-12-01": 600 } };
  const other = { ...SavedDataRules.empty(), items: { doubles: item(70, "2026-12-20"), accents: item(60, "2026-12-20") }, days: { "2026-12-01": 60, "2026-12-20": 90 } };
  const joined = SavedDataRules.merge(mine, other);
  assert.equal(joined.items.doubles.best, 80);
  assert.equal(joined.items.doubles.last, "2026-12-20");
  assert.ok(joined.items.accents);
  assert.deepEqual(joined.days, { "2026-12-01": 600, "2026-12-20": 90 });
});

test("the offline list has every file of the app, and its version is up to date", () => {
  const before = fs.readFileSync(path.join(APP, "offline-files.js"), "utf8");
  const now = execFileSync("python3", [path.join(APP, "tools/make-offline-list.py"), "--print"], { encoding: "utf8" });
  assert.equal(before, now, "Run: python3 tools/make-offline-list.py");
});

test("no personal data in the files that are published", () => {
  const read = folder => fs.readdirSync(folder, { withFileTypes: true }).filter(entry => entry.name !== ".git").flatMap(entry =>
    entry.isDirectory() ? read(path.join(folder, entry.name)) : /\.(js|html|css|md|py|webmanifest)$/.test(entry.name) ? [[entry.name, fs.readFileSync(path.join(folder, entry.name), "utf8")]] : []);
  for (const [name, text] of read(APP)) assert.ok(!/[\w.]+@[\w-]+\.\w{2,}|192\.168\.|\/home\//.test(text.replaceAll("[\\w.]+@", "")) || name === "texts-and-data.test.js", name);
});
