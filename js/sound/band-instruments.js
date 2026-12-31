/*
  band-instruments.js - The instruments of the band, made with formulas.

  What it does:  accordion, reed and brass hold their notes: they are made with
                 oscillators. Guitar, bass and marimba are struck or plucked: each
                 note is calculated once and kept. Also makes the clicks and the
                 applause. There are no audio files to download.
  How to use it: BandInstruments.play(context, output, { instrument, midi, time, seconds, volume })
                 -> the sources that sound, so that they can be stopped
  Depends on:    the Web Audio of the browser.
*/
const BandInstruments = (() => {

  const frequencyOf = midi => 440 * 2 ** ((midi - 69) / 12);

  // ==================== Instruments that hold the note ====================

  // harmonics: loudness of each overtone. detune: two slightly different voices
  // give the accordion its trembling sound. octave: moves the note up or down.
  const HELD = {
    accordion: { harmonics: [1, 0.62, 0.5, 0.3, 0.34, 0.16, 0.14, 0.1, 0.06], detune: [-5, 6], attack: 0.03, volume: 0.13, octave: 0 },
    reed: { harmonics: [1, 0.06, 0.55, 0.05, 0.28, 0.04, 0.12], detune: [0], attack: 0.025, volume: 0.24, octave: 0 },
    brass: { harmonics: [0.8, 1, 0.85, 0.6, 0.42, 0.28, 0.18, 0.1], detune: [-2, 3], attack: 0.045, volume: 0.1, octave: 0 },
  };
  const wavesOf = new WeakMap();       // context -> { accordion: PeriodicWave, ... }

  function waveOf(context, name) {
    if (!wavesOf.has(context)) wavesOf.set(context, {});
    const waves = wavesOf.get(context);
    waves[name] ??= context.createPeriodicWave(new Float32Array([0, ...HELD[name].harmonics]), new Float32Array(HELD[name].harmonics.length + 1));
    return waves[name];
  }

  function playHeld(context, output, { instrument, midi, time, seconds, volume }) {
    const { detune, attack, volume: loudness } = HELD[instrument];
    const gain = context.createGain();
    const end = time + Math.max(0.09, seconds * 0.92);              // a small gap separates two equal notes
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(loudness * volume, time + attack);
    gain.gain.setTargetAtTime(loudness * volume * 0.72, time + attack, 0.25);
    gain.gain.setTargetAtTime(0, end, 0.025);
    gain.connect(output);
    return detune.map(cents => {
      const source = context.createOscillator();
      source.setPeriodicWave(waveOf(context, instrument));
      source.frequency.value = frequencyOf(midi);
      source.detune.value = cents;
      source.connect(gain);
      source.start(time);
      source.stop(end + 0.2);
      return source;
    });
  }

  // ==================== Instruments that are struck or plucked ====================

  const STRUCK = {
    guitar: { seconds: 1.1, volume: 0.34, samples: (rate, midi, length) => pluckedString(rate, midi, length, { brightness: 0.55, fading: 0.994 }) },
    bass: { seconds: 1.2, volume: 0.62, samples: (rate, midi, length) => bassString(rate, midi, length) },
    marimba: { seconds: 0.9, volume: 0.62, samples: (rate, midi, length) => woodenBar(rate, midi, length) },
  };

  /**
   * A string: a short burst of noise that goes round and round, losing its
   * bright part on every turn (the Karplus-Strong method).
   */
  function pluckedString(rate, midi, length, { brightness, fading }) {
    const result = new Float32Array(length);
    const period = Math.round(rate / frequencyOf(midi));
    let previous = 0;
    for (let index = 0; index < length; index += 1) {
      if (index < period) {
        previous += brightness * (Math.random() * 2 - 1 - previous);
        result[index] = previous;
      } else {
        const next = result[index - period + 1] ?? 0;
        result[index] = fading * 0.5 * (result[index - period] + next);
      }
    }
    return result;
  }

  /** Low notes hardly sound on a phone, so the octave above goes along. */
  function bassString(rate, midi, length) {
    const result = new Float32Array(length);
    const turn = 2 * Math.PI * frequencyOf(midi) / rate;
    for (let index = 0; index < length; index += 1) {
      const time = index / rate;
      const attack = Math.min(1, time / 0.006);
      result[index] = attack * (0.75 * Math.sin(turn * index) * Math.exp(-time * 2.6)
        + 0.42 * Math.sin(2 * turn * index) * Math.exp(-time * 4) + 0.16 * Math.sin(3 * turn * index) * Math.exp(-time * 8));
    }
    return result;
  }

  function woodenBar(rate, midi, length) {
    const result = new Float32Array(length);
    const turn = 2 * Math.PI * frequencyOf(midi) / rate;
    for (let index = 0; index < length; index += 1) {
      const time = index / rate;
      result[index] = Math.min(1, time / 0.002) * (0.8 * Math.sin(turn * index) * Math.exp(-time * 6) + 0.3 * Math.sin(3.93 * turn * index) * Math.exp(-time * 16));
    }
    return result;
  }

  const buffersOf = new WeakMap();     // context -> Map of notes already calculated

  function bufferOf(context, instrument, midi) {
    if (!buffersOf.has(context)) buffersOf.set(context, new Map());
    const buffers = buffersOf.get(context);
    const key = `${instrument} ${midi}`;
    if (!buffers.has(key)) {
      const { seconds, samples } = STRUCK[instrument];
      const length = Math.ceil(seconds * context.sampleRate);
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const values = samples(context.sampleRate, midi, length);
      fadeEnd(values, context.sampleRate);
      buffer.copyToChannel(values, 0);
      buffers.set(key, buffer);
    }
    return buffers.get(key);
  }

  /** The last hundredths go down to zero: cutting a sound makes a click. */
  function fadeEnd(values, rate) {
    const steps = Math.floor(rate * 0.04);
    for (let index = 0; index < steps; index += 1) values[values.length - 1 - index] *= index / steps;
  }

  function playStruck(context, output, { instrument, midi, time, seconds, volume }) {
    const source = context.createBufferSource();
    source.buffer = bufferOf(context, instrument, midi);
    const gain = context.createGain();
    gain.gain.setValueAtTime(STRUCK[instrument].volume * volume, time);
    // Short chords are muted by the hand; the marimba always rings.
    if (instrument !== "marimba") gain.gain.setTargetAtTime(0, time + Math.max(0.08, seconds), 0.05);
    source.connect(gain).connect(output);
    source.start(time);
    return [source];
  }

  /** Calculates beforehand the notes of a piece, so that nothing is late later. */
  function prepare(context, notes) {
    for (const { instrument, midi } of notes) if (STRUCK[instrument]) bufferOf(context, instrument, midi);
  }

  const play = (context, output, note) => (HELD[note.instrument] ? playHeld : playStruck)(context, output, note);

  // ==================== Clicks and applause ====================

  /** Builds a short sound from a formula: value(seconds) between -1 and 1. */
  function synthesize(context, seconds, value) {
    const buffer = context.createBuffer(1, Math.ceil(seconds * context.sampleRate), context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < channel.length; index += 1) channel[index] = value(index / context.sampleRate);
    return buffer;
  }

  const wave = (hertz, time) => Math.sin(2 * Math.PI * hertz * time);
  const noise = () => Math.random() * 2 - 1;

  function clicks(context) {
    const wood = pitch => time => (wave(pitch, time) + 0.5 * wave(pitch * 2.7, time)) * Math.exp(-time * 75) / 1.5;
    return {
      click: synthesize(context, 0.07, wood(1050)),
      clickFirst: synthesize(context, 0.07, wood(1580)),
      clickSmall: synthesize(context, 0.04, time => 0.6 * wood(780)(time)),
      sticks: synthesize(context, 0.06, time => (0.6 * noise() + 0.6 * wave(2600, time)) * Math.exp(-time * 90)),
      bell: synthesize(context, 1.2, time => (wave(880, time) + 0.6 * wave(1320, time) + 0.3 * wave(2640, time)) * Math.exp(-time * 4.5) / 1.9),
    };
  }

  /** Hundreds of single claps: many at the beginning and fewer at the end. */
  function applause(context) {
    const seconds = 5;
    const rate = context.sampleRate;
    const buffer = context.createBuffer(2, seconds * rate, rate);
    for (let side = 0; side < 2; side += 1) {
      const channel = buffer.getChannelData(side);
      for (let clap = 0; clap < 900; clap += 1) {
        const start = Math.floor((Math.random() ** 1.5) * (seconds - 0.1) * rate);
        const loudness = (0.05 + 0.12 * Math.random()) * Math.min(1, start / rate / 0.4);
        const length = Math.floor(rate * 0.02);
        let smooth = 0;                                             // a softer noise sounds like a hand, not like rain
        for (let index = 0; index < length; index += 1) {
          smooth += 0.45 * (noise() - smooth);
          channel[start + index] += loudness * smooth * Math.exp(-index / rate * 220) * 2.2;
        }
      }
    }
    return buffer;
  }

  return { play, prepare, clicks, applause };
})();
