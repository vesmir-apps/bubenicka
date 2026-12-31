/*
  audio-engine.js - Makes the sound, exactly on time.

  What it does:  plays the moments that timeline.js gives. Browsers cannot start
                 a sound on time from a normal timer, so sounds are booked a little
                 ahead on the audio clock, which is exact.
  How to use it: await AudioEngine.prepare();              always from a tap
                 AudioEngine.play(moments, options);
                 AudioEngine.tapDrum("sn");                one drum, right now
  Depends on:    drum-recordings.js and band-instruments.js. It grew from audio.js
                 of "Baqueta", with a band and a separate volume for it.
*/
const AudioEngine = (() => {

  // ==================== Configuration ====================

  const BOOK_AHEAD = 0.2;              // seconds of sound booked in advance
  const CHECK_EVERY = 30;              // milliseconds
  const GROUPS = ["drums", "click", "count", "band"];

  // Which recording plays each drum. rate changes the pitch, and pan goes from
  // -1 (left) to 1 (right), as heard from the drum stool.
  const DRUMS = {
    bd: { sample: "kick", volume: 0.95 },
    hf: { sample: "hihat_closed", volume: 0.34, pan: -0.25, rate: 0.82 },
    sn: { sample: "snare", volume: 0.62 },
    hh: { sample: "hihat_closed", volume: 0.38, pan: -0.25 },
    ho: { sample: "hihat_open", volume: 0.36, pan: -0.25 },
    rd: { sample: "ride", volume: 0.42, pan: 0.3 },
    cr: { sample: "crash", volume: 0.46, pan: -0.3 },
    t1: { sample: "tom_high", volume: 0.72, pan: -0.15 },
    t2: { sample: "tom_high", volume: 0.74, pan: 0.1, rate: 0.8 },
    ft: { sample: "tom_low", volume: 0.8, pan: 0.35 },
  };
  const EFFECTS = { click: 0.5, clickFirst: 0.62, clickSmall: 0.4, sticks: 0.75, bell: 0.3, applause: 0.9 };

  let context = null;
  let samples = null;
  let volumes = null;                  // one volume control for each group
  let loading = null;
  let session = null;                  // what is playing now, or null
  let side = 1;                        // -1 puts the kit the other way round, for left-handers

  // ==================== Preparing ====================

  async function decodeRecordings(target) {
    const decoded = {};
    for (const [name, text] of Object.entries(DRUM_RECORDINGS)) {
      const bytes = Uint8Array.from(atob(text), letter => letter.charCodeAt(0));
      decoded[name] = await target.decodeAudioData(bytes.buffer);
    }
    return { ...decoded, ...BandInstruments.clicks(target), applause: BandInstruments.applause(target) };
  }

  /** Leaves soft sounds as they are and bends the loud ones, which never reach 1. */
  function roundingCurve() {
    const POINTS = 2049, STRAIGHT_UNTIL = 0.6, INPUT_GAIN = 0.8;
    return Float32Array.from({ length: POINTS }, (_, index) => {
      const input = (2 * index / (POINTS - 1) - 1) * INPUT_GAIN;
      const level = Math.abs(input);
      if (level <= STRAIGHT_UNTIL) return input;
      const room = 0.97 - STRAIGHT_UNTIL;
      return Math.sign(input) * (STRAIGHT_UNTIL + room * Math.tanh((level - STRAIGHT_UNTIL) / room));
    });
  }

  /** Each group has its own volume; a limiter protects the ears. */
  function buildMixer(target) {
    const limiter = target.createDynamicsCompressor();
    limiter.threshold.value = -5;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.09;
    // The limiter lets the first instant of a loud hit through; this rounds it off.
    const rounder = target.createWaveShaper();
    rounder.curve = roundingCurve();
    limiter.connect(rounder).connect(target.destination);
    return Object.fromEntries(GROUPS.map(group => {
      const gain = target.createGain();
      gain.connect(limiter);
      return [group, gain];
    }));
  }

  /** Must be called from a tap: browsers only allow sound after one. */
  async function prepare() {
    if (!context) {
      context = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
      // On iPhone, this makes the app sound even in silent mode, like a music player.
      try { navigator.audioSession.type = "playback"; } catch { /* older systems */ }
      volumes = buildMixer(context);
    }
    context.resume();
    loading ??= decodeRecordings(context).then(result => { samples = result; });
    try {
      await loading;
    } catch (error) {
      loading = null;                  // so that the next tap tries again
      throw error;
    }
    if (context.state !== "running") await context.resume();
  }

  function setVolume(group, volume) {
    volumes?.[group].gain.setTargetAtTime(volume, context.currentTime, 0.015);
  }

  // ==================== Playing one sound ====================

  function playSample(target, bank, output, { sample, volume, pan = 0, rate = 1, time }) {
    const source = target.createBufferSource();
    source.buffer = bank[sample];
    source.playbackRate.value = rate;
    const gain = target.createGain();
    gain.gain.value = volume;
    const panner = target.createStereoPanner();
    panner.pan.value = pan * side;
    source.connect(gain).connect(panner).connect(output);
    source.start(Math.max(0, time));
    return source;
  }

  /**
   * Books one sound of a moment and returns its sources, so that they can be
   * stopped. "stage" is where it sounds; the tests use their own.
   */
  function bookSound(sound, time, secondsPerBeat, stage = { context, samples, volumes }) {
    const output = stage.volumes[sound.group];
    if (sound.group === "band") {
      return BandInstruments.play(stage.context, output, { ...sound, time, seconds: sound.length * secondsPerBeat });
    }
    const options = sound.group === "drums"
      ? { ...DRUMS[sound.drum], volume: DRUMS[sound.drum].volume * sound.volume }
      : { sample: sound.name, volume: EFFECTS[sound.name] * sound.volume };
    return [playSample(stage.context, stage.samples, output, { ...options, time })];
  }

  // ==================== Playing a list of moments ====================

  /**
   * secondsPerBeat()  asked every time, so the tempo can change on the way
   * isMuted(moment, sound)  skips a sound
   * onShow(show, time)  each moment, with the time at which it will be heard
   */
  function play(moments, { secondsPerBeat, isMuted = () => false, onShow }) {
    stop();
    const mine = { time: context.currentTime + 0.15, sources: new Set(), timer: 0 };
    session = mine;

    function bookNext() {
      if (session !== mine) return;
      while (mine.time < context.currentTime + BOOK_AHEAD) {
        const { value: moment, done } = moments.next();
        if (done) return stop({ isSoft: true });
        const beat = secondsPerBeat() / (moment.speed || 1);
        mine.time += moment.waitSeconds ?? moment.waitBeats * beat;
        const beatFromHere = secondsPerBeat() / (moment.show.speed || moment.speed || 1);
        for (const sound of moment.sounds) {
          if (isMuted(moment, sound)) continue;
          for (const source of bookSound(sound, mine.time, beatFromHere)) {
            mine.sources.add(source);
            source.onended = () => mine.sources.delete(source);
          }
        }
        onShow({ ...moment.show, secondsPerBeat: beatFromHere }, mine.time);
      }
    }
    mine.timer = setInterval(bookNext, CHECK_EVERY);
    bookNext();
  }

  /** isSoft lets the last notes ring; otherwise everything is silent at once. */
  function stop({ isSoft = false } = {}) {
    if (!session) return;
    clearInterval(session.timer);
    if (!isSoft) {
      for (const source of session.sources) {
        try { source.stop(); } catch { /* it had already ended */ }
      }
    }
    session = null;
  }

  // ==================== Single sounds ====================

  /** Plays one drum right now: for the kit on the screen. */
  async function tapDrum(drum) {
    await prepare();
    volumes.drums.gain.value = 1;
    bookSound({ group: "drums", drum, volume: 1 }, context.currentTime, 1);
  }

  function effect(name) {
    if (!samples) return;
    volumes.count.gain.value = 1;
    bookSound({ group: "count", name, volume: 1 }, context.currentTime + 0.02, 1);
  }

  /** The instant that is coming out of the speakers right now (Bluetooth is late). */
  const heardTime = () => context ? context.currentTime - (context.outputLatency || 0) : 0;

  return {
    prepare, play, stop, tapDrum, effect, setVolume, heardTime, bookSound, buildMixer, decodeRecordings,
    prepareNotes: notes => BandInstruments.prepare(context, notes),
    setLeftHanded(isLeft) { side = isLeft ? -1 : 1; },
    get isPlaying() { return session !== null; },
  };
})();
