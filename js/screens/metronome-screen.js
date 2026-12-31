/*
  metronome-screen.js - A metronome on its own.

  What it does:  tempo with buttons, by dragging or by tapping; 2, 3 or 4 beats;
                 eighths and triplets; and a silent bar out of four, to check if
                 she keeps the tempo alone.
  How to use it: MetronomeScreen.show(container); MetronomeScreen.stop();
  Depends on:    audio-engine.js, keep-awake.js.
*/
const MetronomeScreen = (() => {

  const LOWEST = 40, HIGHEST = 220;
  const BARS_IN_A_CYCLE = 4;
  const DIVISIONS = { 1: "divisionQuarters", 2: "divisionEighths", 3: "divisionTriplets" };
  const FORGET_TAPS_AFTER = 2000;      // milliseconds without tapping

  let tempo = 80, beats = 4, division = 1, hasSilentBar = false;
  let taps = [];
  let shown = [];
  let frameRequest = 0;
  let page = null;

  /** An endless list of clicks. The choices are read on every step, so they change at once. */
  function* clicks() {
    let beat = 0, bar = 0, wait = 0;
    while (true) {
      if (beat >= beats) { beat = 0; bar += 1; }
      const isSilent = hasSilentBar && bar % BARS_IN_A_CYCLE === BARS_IN_A_CYCLE - 1;
      const parts = division;
      for (let part = 0; part < parts; part += 1) {
        const name = part > 0 ? "clickSmall" : beat === 0 ? "clickFirst" : "click";
        yield { waitBeats: wait, sounds: isSilent ? [] : [{ group: "click", name, volume: 1 }], show: part === 0 ? { beat, isSilent } : {} };
        wait = 1 / parts;
      }
      beat += 1;
    }
  }

  async function start() {
    try {
      await AudioEngine.prepare();
    } catch {
      return Notice.show(t("soundFailed"));
    }
    if (!page?.isConnected) return;
    AudioEngine.setVolume("click", 1.2);
    shown = [];
    AudioEngine.play(clicks(), { secondsPerBeat: () => 60 / tempo, onShow: (show, time) => { if (show.beat !== undefined) shown.push({ ...show, time }); } });
    KeepAwake.start();
    follow();
    draw();
  }

  function stop() {
    cancelAnimationFrame(frameRequest);
    if (!page) return;
    AudioEngine.stop();
    KeepAwake.stop();
    if (page.isConnected) draw();
  }

  function follow() {
    const now = AudioEngine.heardTime();
    while (shown.length && shown[0].time <= now) {
      const { beat, isSilent } = shown.shift();
      page.querySelectorAll(".pulses i").forEach((dot, index) => dot.classList.toggle("on", index === beat));
      page.classList.toggle("silent", isSilent);
    }
    frameRequest = requestAnimationFrame(follow);
  }

  const setTempo = value => { tempo = Math.min(HIGHEST, Math.max(LOWEST, Math.round(value))); draw(); };

  /** The tempo is the average of the last taps. */
  function tap() {
    const now = performance.now();
    if (taps.length && now - taps.at(-1) > FORGET_TAPS_AFTER) taps = [];
    taps = [...taps, now].slice(-6);
    if (taps.length >= 2) setTempo(60000 * (taps.length - 1) / (taps.at(-1) - taps[0]));
  }

  function draw() {
    const { isPlaying } = AudioEngine;
    page.querySelector("output").textContent = tempo;
    page.querySelector("[type=range]").value = tempo;
    page.querySelector("#metronome-play").innerHTML = icon(isPlaying ? "stop" : "play");
    page.querySelector("#metronome-play").setAttribute("aria-label", t(isPlaying ? "stop" : "play"));
    page.querySelector(".pulses").innerHTML = "<i></i>".repeat(beats);
    page.querySelectorAll("[data-beats]").forEach(button => button.setAttribute("aria-checked", Number(button.dataset.beats) === beats));
    page.querySelectorAll("[data-division]").forEach(button => button.setAttribute("aria-checked", Number(button.dataset.division) === division));
    if (!isPlaying) page.classList.remove("silent");
  }

  function show(container) {
    page = document.createElement("div");
    page.className = "metronome";
    page.innerHTML = `<section class="dial"><div class="pulses" aria-hidden="true"></div><output></output><span>${t("bpm")}</span>
        <button type="button" class="play-button" id="metronome-play"></button></section>
      <section class="panel"><div class="stepper wide"><button type="button" data-step="-1" aria-label="${t("slower")}">${icon("minus")}</button>
        <input type="range" min="${LOWEST}" max="${HIGHEST}" aria-label="${t("tempo")}"><button type="button" data-step="1" aria-label="${t("faster")}">${icon("plus")}</button></div>
        <button type="button" class="quiet-button" id="tap">${t("tapTempo")}</button>
        <h2>${t("beatsPerBar")}</h2><div class="chips" role="radiogroup" aria-label="${t("beatsPerBar")}">${[2, 3, 4].map(count => `<button type="button" role="radio" data-beats="${count}">${count}</button>`).join("")}</div>
        <h2>${t("division")}</h2><div class="chips" role="radiogroup" aria-label="${t("division")}">${Object.entries(DIVISIONS).map(([parts, text]) => `<button type="button" role="radio" data-division="${parts}">${t(text)}</button>`).join("")}</div>
        <label class="check"><input type="checkbox" id="silent"${hasSilentBar ? " checked" : ""}><span><b>${t("silentBars")}</b>${t("silentBarsText")}</span></label></section>`;
    container.replaceChildren(page);
    page.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const { step, beats: newBeats, division: newDivision } = button.dataset;
      if (step) setTempo(tempo + Number(step));
      if (newBeats) { beats = Number(newBeats); draw(); }
      if (newDivision) { division = Number(newDivision); draw(); }
      if (button.id === "metronome-play") AudioEngine.isPlaying ? stop() : start();
    });
    page.querySelector("#tap").addEventListener("pointerdown", tap);
    page.querySelector("[type=range]").addEventListener("input", event => setTempo(Number(event.target.value)));
    page.querySelector("#silent").addEventListener("change", event => { hasSilentBar = event.target.checked; });
    draw();
  }

  return { show, stop };
})();
