/*
  me-screen.js - Stickers, days played, appearance, offline use and backup.

  How to use it: MeScreen.show(container)
  Depends on:    progress.js, store.js, offline.js, stickers.js, welcome-screen.js.
*/
const MeScreen = (() => {

  const DAYS_SHOWN = 14;

  // ==================== Progress ====================

  function stickersHtml() {
    const won = Store.data.stickers;
    return `<section class="panel"><h2>${t("stickers")}</h2><p>${t("stickersText")}</p><ul class="sticker-sheet">${Progress.STICKER_IDS.map(id =>
      `<li class="${won[id] ? "won" : "missing"}">${stickerSvg(id)}<span>${t(`sticker-${id}`)}</span></li>`).join("")}</ul></section>`;
  }

  /** One bar for each of the last fourteen days. */
  function daysHtml() {
    const { days } = Store.data;
    const list = Array.from({ length: DAYS_SHOWN }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - DAYS_SHOWN + 1 + index);
      return { letter: date.toLocaleDateString(currentLanguage(), { weekday: "narrow" }), full: date.toLocaleDateString(currentLanguage(), { weekday: "long", day: "numeric", month: "long" }),
               minutes: Math.round((days[Store.today(date)] || 0) / 60) };
    });
    const most = Math.max(10, ...list.map(day => day.minutes));
    const { seconds } = Progress.factsOf(Store.data);
    return `<section class="panel"><h2>${t("last14")}</h2><p>${t("totalTime", { time: writeDuration(seconds) })}</p><ol class="days">${list.map(({ letter, full, minutes }) =>
      `<li title="${full}: ${minutes} min" aria-label="${full}: ${minutes} min"><small>${minutes || ""}</small><i style="height:${Math.max(minutes ? 8 : 3, 100 * minutes / most)}%"></i><span>${letter}</span></li>`).join("")}</ol></section>`;
  }

  // ==================== Settings ====================

  function choice(name, current, options) {
    return `<div class="chips" role="radiogroup">${options.map(([value, text]) =>
      `<button type="button" role="radio" data-setting="${name}" data-value="${value}" aria-checked="${String(value) === String(current)}">${text}</button>`).join("")}</div>`;
  }

  function settingsHtml() {
    const { profile, settings } = Store.data;
    return `<section class="panel"><h2>${t("appearance")}</h2>
      <fieldset class="colors"><legend>${t("kitColor")}</legend>${WelcomeScreen.colorButtons()}</fieldset>
      <h3>${t("theme")}</h3>${choice("theme", settings.theme, [["auto", t("themeAuto")], ["light", t("themeLight")], ["dark", t("themeDark")]])}
      <h3>${t("handedness")}</h3>${choice("isLeftHanded", profile.isLeftHanded, [[false, t("rightHanded")], [true, t("leftHanded")]])}
      <h3>${t("language")}</h3>${choice("language", settings.language, Object.entries(LANGUAGES).map(([code, { name }]) => [code, name]))}</section>`;
  }

  // ==================== Offline and backup ====================

  function installHtml() {
    if (Offline.isInstalled()) return `<p>${t("installed")}</p>`;
    if (location.protocol === "file:") return "";
    if (Offline.canInstall) return `<p>${t("installText")}</p><button type="button" class="big-button" id="install">${t("install")}</button>`;
    return `<h3>${t("install")}</h3><p>${t(Offline.isApple() ? "installIphone" : "installAndroid")}</p>`;
  }

  function offlineHtml() {
    const texts = { ready: "offlineReady", saving: "offlineSaving", no: "offlineNo" };
    return `<h2>${t("offline")}</h2><p class="offline-state ${Offline.state}">${Offline.state === "ready" ? icon("check") : ""}<span>${t(texts[Offline.state])}</span></p>${installHtml()}`;
  }

  function lastPanels() {
    const link = (address, name) => `<a href="${address}" target="_blank" rel="noopener">${name}</a>`;
    return `<section class="panel"><h2>${t("backup")}</h2><p>${t("backupText")}</p>
        <div class="row"><button type="button" class="quiet-button" id="save-file">${t("saveFile")}</button><button type="button" class="quiet-button" id="open-file">${t("openFile")}</button></div>
        <input type="file" id="backup-file" accept=".json,application/json" hidden></section>
      <section class="panel about"><h2>${t("information")}</h2><p class="gift">${t("gift")}</p><p class="offer">${t("offerToExtend")}</p><p>${t("privacy")}</p>
        <p>${/* The license of the sounds (CC BY 4.0) requires this credit: do not remove it. */ t("credits", {
          kit: link("https://www.drumgizmo.org/wiki/doku.php?id=kits", "MuldjordKit, DrumGizmo"), license: link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0") })}</p></section>`;
  }

  async function saveBackup() {
    const name = `${t("fileName")}-${Store.today()}.json`;
    const file = new File([Store.exportText()], name, { type: "application/json" });
    try {
      // Phones handle "share" better than a download.
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
      else {
        const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: name });
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      }
      Notice.show(t("fileSaved"));
    } catch (error) {
      if (error.name !== "AbortError") Notice.show(t("fileNotSaved"));      // AbortError: she closed the menu
    }
  }

  async function openBackup(file) {
    const isBackup = file && Store.importText(await file.text().catch(() => ""));
    Notice.show(t(isBackup ? "imported" : "cannotRead"));
    if (isBackup) App.refresh();
  }

  // ==================== The screen ====================

  function change(name, value) {
    const { profile, settings } = Store.data;
    if (name === "isLeftHanded") profile.isLeftHanded = value === "true";
    else if (name === "kitColor") profile.kitColor = value;
    else settings[name] = value;
    Store.save();
    App.applyAppearance();
    if (name !== "kitColor" && name !== "theme") App.refresh();
    else document.querySelectorAll(`[data-setting="${name}"]`).forEach(button => button.setAttribute("aria-checked", button.dataset.value === value));
  }

  function show(container) {
    const page = document.createElement("div");
    page.innerHTML = `<header class="title"><h1>${OWNER_NAME}</h1></header>
      <div class="columns">${stickersHtml()}${daysHtml()}${settingsHtml()}<section class="panel" id="offline-panel">${offlineHtml()}</section>${lastPanels()}</div>`;
    container.replaceChildren(page);
    page.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.dataset.setting) change(button.dataset.setting, button.dataset.value);
      if (button.id === "install") Offline.install();
      if (button.id === "save-file") saveBackup();
      if (button.id === "open-file") page.querySelector("#backup-file").click();
    });
    page.addEventListener("change", ({ target }) => {
      if (target.name === "kitColor") change("kitColor", target.value);
      if (target.id === "backup-file") openBackup(target.files[0]).then(() => { target.value = ""; });
    });
  }

  Offline.onChange(() => {
    const panel = document.getElementById("offline-panel");
    if (panel) panel.innerHTML = offlineHtml();
  });

  return { show };
})();
