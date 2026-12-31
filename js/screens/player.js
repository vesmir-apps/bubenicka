/*
  player.js - The practice screen: one exercise, one song or a whole session.

  What it does:  joins the music (timeline.js), the sound (audio-engine.js) and the
                 score (score-view.js). A session goes on by itself from one block
                 to the next, because she has the sticks in her hands.
  How to use it: Player.openExercise(exercise); Player.openSession(blocks);
                 Player.openSong(song, { level, speed, first, last, isConcert });
  Depends on:    almost everything. Sections: blocks, opening and closing,
                 playing, following the music, rating, buttons.

  A block is what is played from one "play" to its end:
    { title, tip, piece, kind, exercise } or { ..., song, level, speed, isWhole }
*/
const Player = (() => {

  // ==================== Configuration ====================

  const SECONDS_TO_RATE = 9;           // in a session; afterwards "just right" is written down
  const SECONDS_BEFORE_NEXT = 2;       // from the rating to the next block
  const SECONDS_ALONE = 90;            // practice of an exercise opened from the path
  const TEMPO_STEP = 1;                // exercises, in BPM
  const SPEED_STEP = 5;                // songs, in percent of the real speed

  const $ = id => document.getElementById(id);

  let box = null;                      // the element of the whole screen; null if it is closed
  let blocks = [];
  let position = 0;                    // which block is on the screen
  let mode = "alone";                  // "alone", "session" or "concert"
  let score = null;
  let tempo = 60;                      // of an exercise in BPM, of a song in percent
  let isListening = false;
  let shown = [];                      // moments already booked that were not heard yet
  let heard = null;                    // the moment that is sounding
  let frameRequest = 0;
  let timers = [];
  let practicedSeconds = 0;
  let wonStickers = [];

  const block = () => blocks[position];
  const isSong = () => Boolean(block().song);
  const isSession = () => mode === "session";

  // ==================== Blocks ====================

  function exerciseBlock(exercise, seconds = SECONDS_ALONE) {
    return { title: pick(exercise.name), tip: pick(exercise.tip), piece: Pieces.fromExercise(exercise), exercise, seconds };
  }

  function songBlock(song, { level, speed, first = 0, last = song.sections.length - 1 }) {
    const isWhole = first === 0 && last === song.sections.length - 1;
    const title = isWhole ? pick(song.name) : `${pick(song.name)}: ${pick(SECTION_NAMES[song.sections[first].id])}`;
    return { title, tip: "", piece: Pieces.fromSong(song, level, first, last), song, level, speed, isWhole };
  }

  // ==================== Opening and closing ====================

  const openExercise = exercise => open([exerciseBlock(exercise)], "alone");

  function openSong(song, options) {
    open([songBlock(song, options)], options.isConcert ? "concert" : "alone");
    play();
  }

  function openSession(plan) {
    open(plan.map(({ song, exercise, seconds }) =>
      song ? songBlock(song, Progress.songStateOf(Store.data.songs[song.id])) : exerciseBlock(exercise, seconds)), "session");
    play();                            // the tap on "start" also allows the sound
  }

  function open(newBlocks, newMode) {
    blocks = newBlocks;
    mode = newMode;
    position = 0;
    practicedSeconds = 0;
    wonStickers = [];
    box = $("player");
    box.className = `player mode-${mode}`;
    box.innerHTML = PlayerView.frame({ isConcert: mode === "concert", steps: blocks.length });
    box.hidden = false;
    document.body.classList.add("is-playing");
    history.pushState({ isPlayer: true }, "");         // the back button of the phone closes it
    showBlock();
    box.querySelector("[data-action=play]").focus({ preventScroll: true });
  }

  /** The buttons go back in the history; popstate does the real closing. */
  const close = () => history.state?.isPlayer ? history.back() : closeNow();

  function closeNow() {
    if (!box) return;
    halt();
    clearTimers();
    score?.destroy();
    score = null;
    box.hidden = true;
    box.innerHTML = "";
    box = null;
    document.body.classList.remove("is-playing");
    App.refresh();
  }

  function showBlock() {
    const current = block();
    tempo = isSong() ? current.speed : Progress.tempoOf(Store.data.items[current.exercise.id], current.exercise);
    $("player-title").textContent = current.title;
    const isOnTheFloor = Store.data.profile.place === "sticks";
    $("player-tip").textContent = [current.tip, isOnTheFloor && mode !== "concert" ? t("onTheFloor") : ""].filter(Boolean).join(" ");
    $("player-card").hidden = true;
    box.querySelectorAll(".steps li").forEach((step, index) => { step.className = index < position ? "past" : index === position ? "now" : ""; });
    $("pulse").innerHTML = "<i></i>".repeat(current.piece.beatsPerBar);
    score?.destroy();
    score = new ScoreView($("score-place"), current.piece);
    drawControls();
    drawPhase({ phase: "idle" });
  }

  // ==================== Playing ====================

  const beatsPerMinute = () => isSong() ? block().piece.tempo * tempo / 100 : tempo;

  function applyVolumes() {
    const { settings } = Store.data;
    AudioEngine.setVolume("drums", settings.drums / 100);
    AudioEngine.setVolume("band", settings.band / 100);
    AudioEngine.setVolume("click", settings.clickOn ? settings.click / 100 : 0);
    AudioEngine.setVolume("count", Math.max(0.5, settings.click / 100));      // without the count nobody can come in on time
  }

  /** While it is her turn, the drums of the app only sound if she wants them. */
  const isMuted = (moment, sound) => sound.group === "drums" && moment.show.phase === "turn"
    && (mode === "concert" || !Store.data.settings.drumsOn);

  function momentsToPlay() {
    const { piece, seconds } = block();
    if (isListening) return Timeline.listen(piece);
    if (isSong()) return Timeline.practice(piece, { rounds: 1, passes: 1 });
    return Timeline.practice(piece, Timeline.planFor(piece, tempo, seconds));
  }

  async function play({ listening = false } = {}) {
    clearTimers();
    halt();
    const wanted = block();
    isListening = listening;
    try {
      await AudioEngine.prepare();
    } catch {
      return Notice.show(t("soundFailed"));
    }
    if (!box || block() !== wanted) return;            // it was closed while the sound was loading
    AudioEngine.prepareNotes(wanted.piece.band);
    applyVolumes();
    shown = [];
    heard = null;
    $("player-card").hidden = true;
    box.classList.add("sounding");
    AudioEngine.play(momentsToPlay(), {
      secondsPerBeat: () => 60 / beatsPerMinute(),
      isMuted,
      onShow: (show, time) => shown.push({ ...show, time }),
    });
    KeepAwake.start();
    cancelAnimationFrame(frameRequest);
    frameRequest = requestAnimationFrame(follow);
    drawControls();
  }

  /** Stops the music and leaves the screen ready to play again. */
  function halt() {
    AudioEngine.stop();
    cancelAnimationFrame(frameRequest);
    shown = [];
    heard = null;
    isListening = false;
    KeepAwake.stop();
    score?.clear();
    box?.classList.remove("sounding");
    if (box) {
      drawControls();
      drawPhase({ phase: "idle" });
    }
  }

  // ==================== Following the music on the screen ====================

  /** Runs on every frame: shows the moments whose time has come. */
  function follow() {
    const now = AudioEngine.heardTime();
    while (shown.length && shown[0].time <= now) {
      heard = shown.shift();
      if (heard.isOver) return blockFinished();
      showMoment(heard);
    }
    if (heard && hasScore(heard)) {
      const beat = heard.beat + (now - heard.time) / heard.secondsPerBeat;
      score.moveTo(Math.min(beat, block().piece.beats - 0.001));
    }
    frameRequest = requestAnimationFrame(follow);
  }

  const hasScore = moment => ["listen", "example", "turn"].includes(moment.phase);

  function showMoment(moment) {
    if (moment.pulse !== undefined) {
      [...$("pulse").children].forEach((dot, index) => dot.classList.toggle("on", index === moment.pulse));
    }
    if (hasScore(moment)) score.light(moment.beat);
    else score.clear();
    drawPhase(moment);
  }

  const PHASE_TEXTS = { listen: "phaseListen", example: "phaseListen", count: "phaseCount", turn: "phaseTurn", rest: "phaseRest" };

  function drawPhase(moment) {
    box.dataset.phase = moment.phase;
    if (moment.phase === "count" && moment.number) showNumber(moment.number);
    if (moment.phase !== "count") $("count-number").textContent = "";
    const text = PHASE_TEXTS[moment.phase] ? t(PHASE_TEXTS[moment.phase]) : "";
    if ($("phase-text").textContent !== text) $("phase-text").textContent = text;
    $("phase-detail").textContent = detailOf(moment);
  }

  function detailOf(moment) {
    const { piece } = block();
    if (moment.phase === "turn" && isSong()) return t("barOf", { bar: Math.floor(moment.beat / piece.beatsPerBar + 0.001) + 1, bars: piece.bars.length });
    if (["turn", "count", "rest"].includes(moment.phase) && moment.rounds > 1) return t("roundOf", { round: moment.round + 1, rounds: moment.rounds });
    return "";
  }

  function showNumber(number) {
    const element = $("count-number");
    element.textContent = number;
    element.classList.remove("beat");
    element.getBoundingClientRect();   // makes the browser start the movement again
    element.classList.add("beat");
  }

  // ==================== After playing ====================

  function blockFinished() {
    halt();
    if (mode === "concert") return finishConcert();
    AudioEngine.effect("bell");
    const next = blocks[position + 1]?.title;
    showCard(PlayerView.rating({ next, isAutomatic: isSession() }));
    if (isSession()) later(SECONDS_TO_RATE, () => rate("good"));
  }

  function rate(rating) {
    clearTimers();
    saveRating(rating);
    if (position < blocks.length - 1) return goToNext();
    showCard(PlayerView.finished(isSession() ? sessionSummary() : { title: t("done"), text: nextTimeText(), newStickers: wonStickers, canRepeat: true }));
    if (wonStickers.length) AudioEngine.effect("bell");
    wonStickers = [];
  }

  function goToNext() {
    position += 1;
    showBlock();
    later(SECONDS_BEFORE_NEXT, () => play());
  }

  function nextTimeText() {
    const { song, exercise } = block();
    return song ? t("nextTimeSpeed", { speed: Store.data.songs[song.id].speed }) : t("nextTimeTempo", { tempo: Store.data.items[exercise.id].tempo });
  }

  function sessionSummary() {
    return {
      title: t("sessionDone", { name: OWNER_NAME }),
      text: t("sessionDoneText", { count: Math.max(1, Math.round(practicedSeconds / 60)) }),
      newStickers: wonStickers, canRepeat: false, hasKit: true,
    };
  }

  function finishConcert() {
    AudioEngine.effect("applause");
    saveRating("good");
    showCard(`<div class="petals" aria-hidden="true">${"<i></i>".repeat(18)}</div>${PlayerView.finished({ title: t("concertDone", { name: OWNER_NAME }), text: "", newStickers: wonStickers, canRepeat: true, hasKit: true })}`);
    wonStickers = [];
  }

  function saveRating(rating) {
    const { data } = Store;
    const { song, exercise, level, isWhole } = block();
    if (song) data.songs[song.id] = Progress.afterSong(rating, data.songs[song.id], { level, speed: tempo, isWhole }, Store.today());
    else data.items[exercise.id] = Progress.afterRating(rating, data.items[exercise.id], exercise, tempo, Store.today());
    for (const id of Progress.newStickers(data)) {
      data.stickers[id] = Store.today();
      wonStickers.push(id);
    }
    Store.save();
  }

  function showCard(html) {
    const card = $("player-card");
    card.innerHTML = html;
    card.hidden = false;
    const kitPlace = card.querySelector(".kit-place");
    if (kitPlace) DrumKit.show(kitPlace, { stickers: Object.keys(Store.data.stickers) });
  }

  /** A timer that is forgotten if she touches anything else before. */
  const later = (seconds, action) => timers.push(setTimeout(action, seconds * 1000));
  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  // ==================== Buttons ====================

  function drawControls() {
    const { settings } = Store.data;
    const isPlaying = AudioEngine.isPlaying;
    const button = box.querySelector("[data-action=play]");
    button.innerHTML = icon(isPlaying ? "stop" : "play");
    button.setAttribute("aria-label", t(isPlaying ? "stop" : "play"));
    $("tempo-value").innerHTML = isSong() ? `<b>${tempo}</b><span>%</span>` : `<b>${tempo}</b><span>${t("bpm")}</span>`;
    box.querySelectorAll("[data-toggle]").forEach(toggle => {
      const isOn = settings[toggle.dataset.toggle];
      toggle.setAttribute("aria-pressed", isOn);
      toggle.querySelector(".speaker").innerHTML = icon(isOn ? "listen" : "muted");      // only the speaker is crossed out, not the word
    });
    box.querySelector("[data-action=view]").textContent = t(settings.view === "dots" ? "viewStaff" : "viewDots");
    box.querySelectorAll("[data-size]").forEach(option => option.setAttribute("aria-checked", option.dataset.size === settings.size));
  }

  function changeTempo(direction) {
    tempo = isSong()
      ? Math.min(120, Math.max(Progress.LOWEST_SPEED, tempo + direction * SPEED_STEP))
      : Math.min(Progress.HIGHEST_TEMPO, Math.max(Progress.LOWEST_TEMPO, tempo + direction * TEMPO_STEP));
    drawControls();
  }

  function changeSetting(name, value) {
    Store.data.settings[name] = value;
    Store.save();
    drawControls();
  }

  function redrawScore() {
    score.redraw();
    if (heard && hasScore(heard)) score.moveTo(heard.beat);
  }

  const ACTIONS = {
    close,
    play: () => AudioEngine.isPlaying ? halt() : play(),
    listen: () => isListening ? halt() : play({ listening: true }),
    slower: () => changeTempo(-1),
    faster: () => changeTempo(1),
    view: () => { changeSetting("view", Store.data.settings.view === "dots" ? "staff" : "dots"); redrawScore(); },
    again: () => { showBlock(); play(); },
    options: () => $("player-options").showModal(),
    "close-options": () => $("player-options").close(),
    skip: () => {
      halt();
      clearTimers();
      if (position < blocks.length - 1) goToNext();
      else close();
    },
  };

  function react(event) {
    const button = event.target.closest("button");
    if (!button || !box) return;
    const { action, toggle, rating, size } = button.dataset;
    if (action) ACTIONS[action]();
    if (rating) rate(rating);
    if (toggle) { changeSetting(toggle, !Store.data.settings[toggle]); applyVolumes(); }
    if (size) { changeSetting("size", size); redrawScore(); }
  }

  /** Space plays and stops; the arrows change the tempo. */
  function reactToKey(event) {
    if (!box || event.target.closest("input, dialog, #player-card")) return;
    if (event.key === " " && event.target.closest("button")) return;       // Space already presses that button
    const actions = { " ": "play", ArrowUp: "faster", ArrowDown: "slower", Escape: "close" };
    if (!actions[event.key]) return;
    event.preventDefault();
    ACTIONS[actions[event.key]]();
  }

  /** Called once, when the app starts. */
  function connect() {
    $("player").addEventListener("click", react);
    $("player").addEventListener("input", ({ target }) => {
      if (!target.dataset.volume) return;
      changeSetting(target.dataset.volume, Number(target.value));
      applyVolumes();
    });
    addEventListener("keydown", reactToKey);
    addEventListener("popstate", closeNow);
    // A phone call or another app: the music stops and waits for her.
    document.addEventListener("visibilitychange", () => { if (document.hidden && box && AudioEngine.isPlaying) halt(); });
    setInterval(() => {
      if (!box || !AudioEngine.isPlaying) return;
      practicedSeconds += 5;
      Store.addPractice(5);
    }, 5000);
  }

  return { connect, openExercise, openSong, openSession, get isOpen() { return box !== null; } };
})();
