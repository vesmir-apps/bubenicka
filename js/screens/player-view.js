/*
  player-view.js - The HTML of the practice screen. It does not react to anything.

  How to use it: PlayerView.frame(), PlayerView.rating(...), PlayerView.finished(...)
  Depends on:    icons.js, language.js, stickers.js. player.js uses it.
*/
const PlayerView = (() => {

  /** A sound that can be turned off. player.js draws the speaker, crossed out or not. */
  const soundToggle = (setting, text) => `<button type="button" data-toggle="${setting}"><span class="speaker"></span>${t(text)}</button>`;

  /** The fixed parts: top bar, score, phase and controls. */
  function frame({ isConcert, steps }) {
    return `
      <header class="player-top">
        <button type="button" class="round-button" data-action="close" aria-label="${t("close")}">${icon("close")}</button>
        <div><h1 id="player-title"></h1><ol class="steps" ${steps < 2 ? "hidden" : ""}>${"<li></li>".repeat(steps)}</ol></div>
        <button type="button" class="round-button" data-action="options" aria-label="${t("soundOptions")}">${icon("sliders")}</button>
      </header>
      <div class="player-body">
        <p id="player-tip"></p>
        <div id="score-place" tabindex="0"></div>
        <p id="count-number" aria-hidden="true"></p>
      </div>
      <footer class="player-controls">
        <div class="phase"><b id="phase-text" aria-live="polite"></b><span id="phase-detail"></span><div id="pulse" aria-hidden="true"></div></div>
        <div class="main-buttons">
          <button type="button" class="round-button big" data-action="slower" aria-label="${t("slower")}">${icon("minus")}</button>
          <output id="tempo-value"></output>
          <button type="button" class="round-button big" data-action="faster" aria-label="${t("faster")}">${icon("plus")}</button>
          <button type="button" class="play-button" data-action="play"></button>
        </div>
        <div class="toggles">
          ${isConcert ? "" : `<button type="button" data-action="listen">${icon("listen")}${t("listen")}</button>${soundToggle("drumsOn", "drumsSound")}`}
          ${soundToggle("clickOn", "clickSound")}
          <button type="button" data-action="view"></button>
          <button type="button" data-action="skip" ${steps < 2 ? "hidden" : ""}>${t("skip")}${icon("skip")}</button>
        </div>
      </footer>
      ${isConcert ? `<div class="curtain left"></div><div class="curtain right"></div>` : ""}
      <div id="player-card" hidden></div>
      ${optionsDialog()}`;
  }

  function optionsDialog() {
    const { settings } = Store.data;
    const slider = (name, text) => `<label class="slider"><span>${t(text)}</span><input type="range" min="0" max="150" data-volume="${name}" value="${settings[name]}"></label>`;
    return `<dialog id="player-options"><h2>${t("soundOptions")}</h2>
      ${slider("drums", "drumsSound")}${slider("band", "bandSound")}${slider("click", "clickSound")}
      <h3>${t("size")}</h3><div class="switch-two" role="radiogroup" aria-label="${t("size")}">
        <button type="button" role="radio" data-size="normal">${t("sizeNormal")}</button><button type="button" role="radio" data-size="large">${t("sizeLarge")}</button></div>
      <button type="button" class="big-button" data-action="close-options">${t("done")}</button></dialog>`;
  }

  /** "How did it go?": three big faces that can be hit with a stick in the hand. */
  function rating({ next, isAutomatic }) {
    const face = name => `<button type="button" class="face face-${name}" data-rating="${name}">${icon(name)}<b>${t(`rating${name[0].toUpperCase()}${name.slice(1)}`)}</b></button>`;
    return `<h2>${t("howDidItGo")}</h2><div class="faces">${["hard", "good", "easy"].map(face).join("")}</div>
      ${isAutomatic ? `<div class="waiting"><i></i></div><p>${t("ratingAuto")}</p>` : ""}
      ${next ? `<p class="next-up">${t("nextUp")}: <b>${escapeHtml(next)}</b></p>` : ""}`;
  }

  /** The end of a session, of an exercise or of a concert. hasKit leaves a place for her drum kit. */
  function finished({ title, text, newStickers, canRepeat, hasKit = false }) {
    return `${hasKit ? `<div class="kit-place"></div>` : ""}<h2>${title}</h2>${text ? `<p>${text}</p>` : ""}
      ${newStickers.length ? `<div class="new-stickers">${newStickers.map(id => `<figure>${stickerSvg(id)}<figcaption><small>${t("newSticker")}</small><b>${t(`sticker-${id}`)}</b></figcaption></figure>`).join("")}</div>` : ""}
      <div class="row">${canRepeat ? `<button type="button" class="quiet-button" data-action="again">${t("again")}</button>` : ""}<button type="button" class="big-button" data-action="close">${t("done")}</button></div>`;
  }

  return { frame, rating, finished };
})();
