/*
  grid.js - Reads the drum music, which is written as small grids of letters.

  What it does:  turns the text of a bar into a list of hits, each one with its
                 beat. The drawings (draw/) and the sound (practice/, sound/) both
                 use that same list, so they can never disagree.
  How to use it: Grid.parseBar({ hh: "xxxx xxxx", sn: "--x- --x-" }, 4)
  Depends on:    nothing.

  HOW A BAR IS WRITTEN
  --------------------
  One line for each drum and one letter for each step. All the lines of a bar
  have the same number of steps; spaces are only there to help the eye.
  In a bar of 4 beats: 4 steps = quarters, 8 = eighths, 16 = sixteenths,
  12 = triplets.

    Drums:  cr crash    hh hi-hat    rd ride    t1 high tom   t2 middle tom
            sn snare    ft floor tom bd bass drum   hf hi-hat with the foot
    Marks:  x hit    X accent    g ghost note (very soft)    o open hi-hat
            - nothing
    Hands:  the line "hands" says which hand plays: R, L or - (nothing).
            R means "strong hand": left-handed players see the letters swapped.
*/
const Grid = (() => {

  // Drums from the highest place of the staff to the lowest one.
  const DRUMS = ["cr", "hh", "rd", "t1", "t2", "sn", "ft", "bd", "hf"];
  const FEET = ["bd", "hf"];
  const MARKS = { x: "normal", X: "accent", g: "ghost", o: "open" };
  const STEPS_ALLOWED_IN_A_BEAT = [1, 2, 3, 4];

  const withoutSpaces = line => line.replace(/\s/g, "");

  /**
   * Reads one bar. Returns { beats, stepsPerBeat, hits, hands }:
   *   hits:  [{ beat, drum, mark }]   hands: [{ beat, hand }]
   */
  function parseBar(lines, beats) {
    const steps = withoutSpaces(Object.values(lines)[0] || "-".repeat(beats)).length;
    const stepsPerBeat = steps / beats;
    if (!STEPS_ALLOWED_IN_A_BEAT.includes(stepsPerBeat)) throw new Error(`A bar of ${beats} beats cannot have ${steps} steps`);
    const hits = [];
    const hands = [];
    for (const [name, line] of Object.entries(lines)) {
      const letters = [...withoutSpaces(line)];
      if (letters.length !== steps) throw new Error(`The line "${name}" has ${letters.length} steps, not ${steps}`);
      letters.forEach((letter, step) => {
        if (letter === "-") return;
        const beat = step / stepsPerBeat;
        if (name === "hands") hands.push({ beat, hand: letter });
        else hits.push({ beat, drum: checkedDrum(name), mark: checkedMark(letter) });
      });
    }
    hits.sort((one, other) => one.beat - other.beat || DRUMS.indexOf(one.drum) - DRUMS.indexOf(other.drum));
    return { beats, stepsPerBeat, hits, hands };
  }

  function checkedDrum(name) {
    if (!DRUMS.includes(name)) throw new Error(`Unknown drum: ${name}`);
    return name;
  }

  function checkedMark(letter) {
    if (!MARKS[letter]) throw new Error(`Unknown mark: ${letter}`);
    return MARKS[letter];
  }

  /** The drums that a list of bars uses, from top to bottom. */
  function drumsUsed(bars) {
    const used = new Set(bars.flatMap(bar => bar.hits.map(hit => hit.drum)));
    return DRUMS.filter(drum => used.has(drum));
  }

  return { DRUMS, FEET, parseBar, drumsUsed };
})();
