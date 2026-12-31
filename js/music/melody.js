/*
  melody.js - Reads the melodies and chords of the songs, and writes the band.

  What it does:  a) turns "A4:e D5 E5 | F5:q" into notes with their beat;
                 b) turns chords and a style into the notes of bass and guitar.
  How to use it: Melody.parse("A4:e D5 E5 | F5:q r", 1.5)
                 Melody.accompany("Dm | A7", "march", 4)
  Depends on:    nothing. The way of writing comes from the app "Duo".

  HOW A MELODY IS WRITTEN
    C4 Bb4 F#5   the note and its octave (C4 is middle C)      r   a rest
    :q           length, until another one appears: w whole, h half, q quarter,
                 e eighth, s sixteenth.   :q.  with a dot (half as long again)
    |            bar line: only to help the reader
*/
const Melody = (() => {

  // ==================== Notes ====================

  const LENGTHS = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };        // in quarter notes
  const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const NOTE = /^([A-G])([#b]?)(\d)$/;

  /** "A4" -> 69, the number that MIDI gives to each key of a piano. */
  function midiOf(name) {
    const [, letter, sign, octave] = name.match(NOTE) || [];
    if (!letter) throw new Error(`Unknown note: ${name}`);
    return 12 * (Number(octave) + 1) + SEMITONES[letter] + (sign === "#" ? 1 : sign === "b" ? -1 : 0);
  }

  /**
   * Notes as [{ beat, length, midi }]. "pickup" is how many beats of the melody
   * come before the first bar: those notes get a negative beat.
   */
  function parse(text, pickup = 0) {
    const notes = [];
    let position = -pickup;
    let length = 1;
    for (const word of text.split(/[\s|]+/).filter(Boolean)) {
      const [name, value] = word.split(":");
      if (value) length = LENGTHS[value[0]] * (value[1] === "." ? 1.5 : 1);
      if (!length) throw new Error(`Unknown length: ${word}`);
      if (name !== "r") notes.push({ beat: position, length, midi: midiOf(name) });
      position += length;
    }
    return { notes, end: position };
  }

  // ==================== Chords ====================

  const CHORD = /^([A-G][#b]?)(m?)(7?)$/;
  const LOWEST_CHORD_NOTE = 54;        // guitar notes go from here to one octave above
  const LOWEST_BASS_NOTE = 40;         // lower notes do not sound on a phone

  function parseChord(name) {
    const [, root, minor, seventh] = name.match(CHORD) || [];
    if (!root) throw new Error(`Unknown chord: ${name}`);
    const pitch = midiOf(`${root}4`) % 12;
    const intervals = [0, minor ? 3 : 4, 7, ...(seventh ? [10] : [])];
    return { pitch, intervals };
  }

  /** The first note with this pitch from "lowest" upwards. */
  const noteFrom = (lowest, pitch) => lowest + (((pitch - lowest) % 12) + 12) % 12;

  const guitarNotes = chord => chord.intervals.map(interval => noteFrom(LOWEST_CHORD_NOTE, chord.pitch + interval));
  const bassNote = (chord, isFifth) => noteFrom(LOWEST_BASS_NOTE, chord.pitch + (isFifth ? 7 : 0));

  // ==================== Styles of the band ====================

  // Each style says on which beats the bass plays (r: the root, f: the fifth of
  // the chord) and on which beats the guitar plays, always as [beat, length].
  const STYLES = {
    march: { bass: [[0, 1, "r"], [2, 1, "f"]], guitar: [[1, 0.4], [3, 0.4]] },
    polka: { bass: [[0, 0.5, "r"], [1, 0.5, "f"]], guitar: [[0.5, 0.3], [1.5, 0.3]] },
    pop: { bass: [[0, 0.5, "r"], [0.5, 0.5, "r"], [1, 0.5, "r"], [1.5, 0.5, "r"], [2, 0.5, "r"], [2.5, 0.5, "r"], [3, 0.5, "r"], [3.5, 0.5, "r"]],
           guitar: [[0, 1.4], [1.5, 0.4], [2, 1.4], [3.5, 0.4]] },
    tiptoe: { bass: [[0, 0.4, "r"], [2, 0.4, "f"]], guitar: [[1, 0.2], [3, 0.2]] },
    held: { bass: [[0, 3.5, "r"]], guitar: [[0, 3.5]] },
  };

  /** Writes bass and guitar for "Dm | Gm A7 | ...". A bar with two chords gives half to each. */
  function accompany(chordText, styleName, beatsPerBar) {
    const style = STYLES[styleName];
    const events = [];
    const bars = chordText.split("|").map(bar => bar.trim()).filter(Boolean);
    bars.forEach((bar, barIndex) => {
      if (bar === "-") return;                       // "-" is a bar in which the band is silent
      const chords = bar.split(/\s+/).map(parseChord);
      const chordAt = beat => chords[Math.floor(beat / beatsPerBar * chords.length)];
      const start = barIndex * beatsPerBar;
      for (const [beat, length, degree] of style.bass) {
        if (beat < beatsPerBar) events.push({ beat: start + beat, length, midi: bassNote(chordAt(beat), degree === "f"), instrument: "bass" });
      }
      for (const [beat, length] of style.guitar) {
        if (beat >= beatsPerBar) continue;
        for (const midi of guitarNotes(chordAt(beat))) events.push({ beat: start + beat, length, midi, instrument: "guitar" });
      }
    });
    return { events, bars: bars.length };
  }

  return { parse, accompany, midiOf };
})();
