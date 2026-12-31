/*
  songs-screen.js - The list of songs, and the page of each one.

  How to use it: SongsScreen.showList(container); SongsScreen.showSong(container, "bella-ciao");
  Depends on:    songs.js, progress.js, player.js, store.js.
*/
const SongsScreen = (() => {

  const LEVEL_TEXTS = { easy: "levelEasy", medium: "levelMedium", stage: "levelStage" };

  /** A record with a label of its own color, half out of its cover. */
  const record = index => `<svg class="record record-${index + 1}" viewBox="0 0 100 100" aria-hidden="true"><circle class="disc" cx="50" cy="50" r="48"/>
    <circle class="groove" cx="50" cy="50" r="40"/><circle class="groove" cx="50" cy="50" r="33"/><circle class="groove" cx="50" cy="50" r="26"/>
    <circle class="label" cx="50" cy="50" r="19"/><circle class="hole" cx="50" cy="50" r="3.5"/></svg>`;

  // ==================== List ====================

  function songCard(song, index) {
    const { best } = Progress.songStateOf(Store.data.songs[song.id]);
    const marks = Pieces.LEVELS.filter(level => best[level]).map(level => `${t(LEVEL_TEXTS[level])} ${best[level]} %`).join(", ");
    return `<li><a href="#song-${song.id}">${record(index)}<span><b>${escapeHtml(pick(song.name))}</b><small>${escapeHtml(pick(song.origin))}</small><small class="marks">${marks || t("notPlayedYet")}</small></span></a></li>`;
  }

  function showList(container) {
    container.innerHTML = `<header class="title"><h1>${t("songsTitle")}</h1><p>${t("songsText")}</p></header><ul class="song-list">${SONGS.map(songCard).join("")}</ul>`;
  }

  // ==================== One song ====================

  function songHtml(song) {
    const chip = (group, value, text) => `<button type="button" role="radio" data-${group}="${value}">${text}</button>`;
    return `<header class="title song-title"><a class="round-button" href="#songs" aria-label="${t("backToSongs")}">${icon("back")}</a>${record(SONGS.indexOf(song))}
        <h1>${escapeHtml(pick(song.name))}</h1><p>${escapeHtml(pick(song.about))}</p></header>
      <section class="panel"><h2>${t("level")}</h2><div class="chips" role="radiogroup" aria-label="${t("level")}">${Pieces.LEVELS.map(level => chip("level", level, t(LEVEL_TEXTS[level]))).join("")}</div>
        <p class="hint" id="best-speed"></p>
        <h2>${t("whichPart")}</h2><div class="chips parts" role="radiogroup" aria-label="${t("whichPart")}">${chip("part", "all", t("wholeSong"))}${song.sections.map((section, index) =>
          chip("part", index, escapeHtml(pick(SECTION_NAMES[section.id])))).join("")}</div>
        <h2>${t("speed")}</h2><div class="stepper"><button type="button" data-step="-5" aria-label="${t("slower")}">${icon("minus")}</button><output></output><button type="button" data-step="5" aria-label="${t("faster")}">${icon("plus")}</button></div>
        <button class="big-button" type="button" id="play-song">${icon("play")}${t("playSong")}</button></section>
      <section class="panel concert-panel"><h2>${t("concert")}</h2><p>${t("concertText")}</p><button class="big-button" type="button" id="concert">${t("concert")}</button></section>`;
  }

  function showSong(container, id) {
    const song = SONGS.find(item => item.id === id);
    if (!song) return showList(container);
    const state = Progress.songStateOf(Store.data.songs[id]);
    let part = "all";
    // The listener lives in this box, which goes away when another screen comes.
    const page = document.createElement("div");
    page.innerHTML = songHtml(song);
    container.replaceChildren(page);

    function refresh() {
      container.querySelectorAll("[data-level]").forEach(button => button.setAttribute("aria-checked", button.dataset.level === state.level));
      container.querySelectorAll("[data-part]").forEach(button => button.setAttribute("aria-checked", button.dataset.part === String(part)));
      container.querySelector("output").textContent = t("percentOfSpeed", { speed: state.speed });
      container.querySelector("#best-speed").textContent = state.best[state.level] ? t("bestSpeed", { speed: state.best[state.level] }) : t("notPlayedYet");
    }

    page.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const { level, part: chosenPart, step } = button.dataset;
      if (level) state.level = level;
      if (chosenPart) part = chosenPart;
      if (step) state.speed = Math.min(120, Math.max(Progress.LOWEST_SPEED, state.speed + Number(step)));
      const [first, last] = part === "all" ? [0, song.sections.length - 1] : [Number(part), Number(part)];
      if (button.id === "play-song") return Player.openSong(song, { level: state.level, speed: state.speed, first, last });
      if (button.id === "concert") return Player.openSong(song, { level: state.level, speed: 100, first: 0, last: song.sections.length - 1, isConcert: true });
      refresh();
    });
    refresh();
  }

  return { showList, showSong };
})();
