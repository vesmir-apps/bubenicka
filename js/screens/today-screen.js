/*
  today-screen.js - The first screen: her drum kit and how much time she has.

  What it does:  shows the kit with her name and stickers, asks where she plays
                 and for how long, says what is coming and starts the session.
  How to use it: TodayScreen.show(container)
  Depends on:    session-planner.js, drum-kit.js, player.js, store.js.
*/
const TodayScreen = (() => {

  let minutes = 10;

  const todaysPlan = () => {
    const { profile, items } = Store.data;
    return SessionPlanner.plan({ minutes, place: profile.place, items, startStage: profile.startStage, dayNumber: Store.dayNumber(), songId: profile.songId });
  };

  function html() {
    const { days } = Store.data;
    const playedToday = Math.round((days[Store.today()] || 0) / 60);
    return `<section class="hero"><h1>${t("hello", { name: OWNER_NAME })}</h1>
        ${playedToday ? `<p>${t("playedToday", { count: playedToday })}</p>` : ""}<div class="kit-place"></div><p class="kit-note">${t("tapDrums")}</p></section>
      <section class="panel start-panel">
        <h2>${t("howLong")}</h2>
        <div class="drum-heads" role="radiogroup" aria-label="${t("howLong")}">${SessionPlanner.LENGTHS.map(length =>
          `<button type="button" role="radio" class="drum-head size-${length}" data-minutes="${length}"><b>${length}</b><span>min</span></button>`).join("")}</div>
        <div class="switch-two" role="radiogroup" aria-label="${t("whereAreYou")}">
          <button type="button" role="radio" data-place="kit">${t("placeKit")}</button><button type="button" role="radio" data-place="sticks">${t("placeSticks")}</button></div>
        <p class="hint" id="sticks-text">${t("sticksText")}</p>
        <button class="big-button" type="button" id="start-session"></button>
      </section>
      <section class="panel"><h2>${t("todayPlan")}</h2><ol class="plan"></ol></section>`;
  }

  function planRow(block) {
    const { song, exercise, kind } = block;
    if (!song) return `<li class="kind-${kind}"><span>${t(kind)}</span><b>${escapeHtml(pick(exercise.name))}</b><small>${Math.round(block.seconds / 30) / 2} min</small></li>`;
    return `<li class="kind-song"><span>${t("song")}</span><label class="song-choice"><span class="hidden-text">${t("songOfToday")}</span><select id="song-of-today">${SONGS.map(item =>
      `<option value="${item.id}"${item.id === song.id ? " selected" : ""}>${escapeHtml(pick(item.name))}</option>`).join("")}</select></label></li>`;
  }

  function show(container) {
    const { profile, stickers } = Store.data;
    container.innerHTML = html();
    DrumKit.show(container.querySelector(".kit-place"), { stickers: Object.keys(stickers) });

    /** Everything that depends on the minutes and the place. */
    function refresh() {
      container.querySelectorAll("[data-minutes]").forEach(button => button.setAttribute("aria-checked", Number(button.dataset.minutes) === minutes));
      container.querySelectorAll("[data-place]").forEach(button => button.setAttribute("aria-checked", button.dataset.place === profile.place));
      container.querySelector("#sticks-text").hidden = profile.place !== "sticks";
      container.querySelector("#start-session").innerHTML = `${icon("play")}${t("startSession", { count: minutes })}`;
      container.querySelector(".plan").innerHTML = todaysPlan().map(planRow).join("").replaceAll("0.5 min", "½ min").replace(/(\d)\.5 min/g, "$1½ min");
    }

    container.querySelector(".start-panel").addEventListener("click", event => {
      const button = event.target.closest("button");
      if (button?.dataset.minutes) minutes = Number(button.dataset.minutes);
      if (button?.dataset.place) { profile.place = button.dataset.place; Store.save(); }
      if (button?.id === "start-session") return Player.openSession(todaysPlan());
      refresh();
    });
    container.querySelector(".plan").addEventListener("change", event => {
      profile.songId = event.target.value;
      Store.save();
    });
    refresh();
  }

  return { show };
})();
