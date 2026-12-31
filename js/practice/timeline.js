/*
  timeline.js - Decides what has to sound, and when. It makes no sound itself.

  What it does:  turns a piece into a list of moments: "wait this long, play
                 these sounds, show this on the screen". audio-engine.js follows
                 the list and player.js shows it.
  How to use it: for (const moment of Timeline.listen(piece)) ...
                 for (const moment of Timeline.practice(piece, plan)) ...
                 plan: { rounds, passes, hasExample }
  Depends on:    pieces.js (speed of each section).

  A moment is { waitBeats, speed, sounds, show } or { waitSeconds, sounds, show }.
  "show" has a phase: "listen", "example", "count", "turn", "rest" or "end".
*/
const Timeline = (() => {

  // ==================== Configuration ====================

  const VOLUME_OF_MARK = { normal: 0.9, accent: 1.35, ghost: 0.28, open: 0.9 };
  const VOLUME_OF_BAND = { bass: 0.8, guitar: 0.42 };   // everything else is melody: 1
  const REST_SECONDS = 4;                               // to let the arms go between two rounds
  const END_SECONDS = 1.6;                              // lets the last cymbal ring

  /** In 2/4 one bar is too short to get ready, so the count lasts two. */
  const countBeatsOf = piece => piece.beatsPerBar === 2 ? 4 : piece.beatsPerBar;

  // ==================== Moments ====================

  /**
   * Puts together everything that happens at the same instant.
   * Beats are rounded because 0.333 and 0.3333 are the same instant.
   */
  class Moments {
    #byKey = new Map();

    at(beat) {
      const key = Math.round(beat * 1000);
      if (!this.#byKey.has(key)) this.#byKey.set(key, { beat, sounds: [], hits: [] });
      return this.#byKey.get(key);
    }

    inOrder() {
      return [...this.#byKey.values()].sort((one, other) => one.beat - other.beat);
    }
  }

  const bandSound = note => ({ group: "band", instrument: note.instrument, midi: note.midi, length: note.length, volume: VOLUME_OF_BAND[note.instrument] ?? 1 });

  /** One time through the piece. A pass that repeats already brings the pickup of the next one. */
  function momentsOfPass(piece, { isRepeated }) {
    const moments = new Moments();
    for (let beat = 0; beat < piece.beats; beat += 1) {
      const moment = moments.at(beat);
      moment.pulse = beat % piece.beatsPerBar;
      moment.sounds.push({ group: "click", name: moment.pulse === 0 ? "clickFirst" : "click", volume: 1 });
    }
    for (const hit of piece.hits) {
      const moment = moments.at(hit.beat);
      moment.sounds.push({ group: "drums", drum: hit.mark === "open" ? "ho" : hit.drum, volume: VOLUME_OF_MARK[hit.mark] });
      moment.hits.push(hit);
    }
    for (const note of piece.band) {
      if (note.beat >= 0) moments.at(note.beat).sounds.push(bandSound(note));
      else if (isRepeated) moments.at(piece.beats + note.beat).sounds.push(bandSound(note));
    }
    return moments.inOrder();
  }

  /** The count before playing: sticks on every beat, and the pickup of the melody. */
  function momentsOfCount(piece) {
    const length = countBeatsOf(piece);
    const moments = new Moments();
    for (let beat = 0; beat < length; beat += 1) {
      const moment = moments.at(beat);
      moment.pulse = beat % piece.beatsPerBar;
      moment.number = beat + 1;
      moment.sounds.push({ group: "count", name: "sticks", volume: 1 });
    }
    for (const note of piece.band) {
      if (note.beat < 0 && length + note.beat >= 0) moments.at(length + note.beat).sounds.push(bandSound(note));
    }
    return moments.inOrder();
  }

  /**
   * Walks through a list of moments. "carry" remembers how many beats are left
   * between the last moment of a pass and the start of the next one.
   */
  function* walk(piece, moments, length, show, carry, speedOf) {
    let previousBeat = 0;
    for (const moment of moments) {
      const isFirst = moment === moments[0];
      yield {
        waitBeats: carry.beats + moment.beat - previousBeat,
        speed: isFirst && carry.beats > 0 ? carry.speed : speedOf(previousBeat),
        sounds: moment.sounds,
        show: { ...show, beat: moment.beat, pulse: moment.pulse, number: moment.number, hits: moment.hits, speed: speedOf(moment.beat) },
      };
      carry.beats = 0;
      previousBeat = moment.beat;
    }
    carry.beats = length - previousBeat;
    carry.speed = speedOf(previousBeat);
  }

  const passOf = (piece, options, show, carry) =>
    walk(piece, momentsOfPass(piece, options), piece.beats, show, carry, beat => Pieces.speedAt(piece, beat));

  const countOf = (piece, show, carry) =>
    walk(piece, momentsOfCount(piece), countBeatsOf(piece), { ...show, phase: "count" }, carry, () => Pieces.speedAt(piece, 0));

  // ==================== The two ways to use a piece ====================

  /** Plays the piece again and again, until someone stops it. */
  function* listen(piece) {
    const carry = { beats: 0, speed: 1 };
    while (true) yield* passOf(piece, { isRepeated: true }, { phase: "listen" }, carry);
  }

  /**
   * Example (only for short pieces), count, her turn and a rest, as many times
   * as "rounds" says. It ends by itself.
   */
  function* practice(piece, { rounds = 1, passes = 1, hasExample = false }) {
    const carry = { beats: 0, speed: 1 };
    if (hasExample) yield* passOf(piece, { isRepeated: false }, { phase: "example" }, carry);
    for (let round = 0; round < rounds; round += 1) {
      yield* countOf(piece, { round, rounds }, carry);
      for (let pass = 0; pass < passes; pass += 1) {
        const isRepeated = pass < passes - 1;
        yield* passOf(piece, { isRepeated }, { phase: "turn", round, rounds, pass, passes }, carry);
      }
      if (round < rounds - 1) {
        yield { waitBeats: carry.beats, speed: carry.speed, sounds: [], show: { phase: "rest", round, rounds } };
        yield { waitSeconds: REST_SECONDS, sounds: [], show: { phase: "rest", round, rounds } };
        carry.beats = 0;
      }
    }
    yield { waitBeats: carry.beats, speed: carry.speed, sounds: [], show: { phase: "end" } };
    yield { waitSeconds: END_SECONDS, sounds: [], show: { phase: "end", isOver: true } };
  }

  // ==================== How long it lasts ====================

  /** Seconds that one pass lasts at a tempo, counting the sections that speed up. */
  function secondsOfPass(piece, tempo) {
    let seconds = 0;
    for (let beat = 0; beat < piece.beats; beat += 1) seconds += 60 / (tempo * Pieces.speedAt(piece, beat));
    return seconds;
  }

  const TURN_SECONDS = 32;             // more than this in a row tires someone who is coming back

  /** Shares some seconds of practice into rounds with pauses. */
  function planFor(piece, tempo, seconds) {
    const pass = secondsOfPass(piece, tempo);
    const count = countBeatsOf(piece) * 60 / tempo;
    const passes = Math.max(1, Math.round(Math.min(TURN_SECONDS, seconds) / pass));
    const round = count + passes * pass + REST_SECONDS;
    return { hasExample: true, passes, rounds: Math.max(1, Math.round((seconds - pass) / round)) };
  }

  return { listen, practice, momentsOfPass, momentsOfCount, countBeatsOf, secondsOfPass, planFor };
})();
