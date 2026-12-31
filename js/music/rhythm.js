/*
  rhythm.js - Decides which musical figures write a bar: quarters, eighths, rests...

  What it does:  a grid only says "there is a hit here". A score needs to know
                 how long each figure lasts, where the silences go and which
                 notes share a beam. This file works that out, beat by beat.
  How to use it: Rhythm.spell(bar) -> { isEmpty, beats: [{ isTriplet, figures }] }
                 figure: { beat, isRest, type, dotted, hits }
                 type: "quarter", "eighth" or "sixteenth"
  Depends on:    bars made by grid.js.
*/
const Rhythm = (() => {

  // Length of a figure, counted in steps, for each way of dividing a beat.
  const FIGURES = {
    1: { 1: ["quarter"] },
    2: { 1: ["eighth"], 2: ["quarter"] },
    3: { 1: ["eighth"], 2: ["quarter"], 3: ["quarter"] },
    4: { 1: ["sixteenth"], 2: ["eighth"], 3: ["eighth", "dotted"], 4: ["quarter"] },
  };

  // Silences at the start of a beat. Three steps are written as two rests.
  const RESTS = {
    1: { 1: [["quarter", 0]] },
    2: { 1: [["eighth", 0]], 2: [["quarter", 0]] },
    3: { 1: [["eighth", 0]], 2: [["eighth", 0], ["eighth", 1]], 3: [["quarter", 0]] },
    4: { 1: [["sixteenth", 0]], 2: [["eighth", 0]], 3: [["eighth", 0], ["sixteenth", 2]], 4: [["quarter", 0]] },
  };

  function spell(bar) {
    const beats = Array.from({ length: bar.beats }, (_, beat) => spellBeat(bar, beat));
    return { isEmpty: bar.hits.length === 0, beats };
  }

  function spellBeat(bar, beat) {
    const steps = bar.stepsPerBeat;
    const hitsByStep = new Map();
    for (const hit of bar.hits) {
      const step = Math.round((hit.beat - beat) * steps);
      if (step >= 0 && step < steps) hitsByStep.set(step, [...(hitsByStep.get(step) || []), hit]);
    }
    const struck = [...hitsByStep.keys()].sort((one, other) => one - other);
    const silentSteps = struck.length ? struck[0] : steps;
    const rests = silentSteps === 0 ? [] : RESTS[steps][silentSteps].map(([type, step]) =>
      ({ beat: beat + step / steps, isRest: true, type, dotted: false, hits: [] }));
    const notes = struck.map((step, index) => {
      const length = (struck[index + 1] ?? steps) - step;
      const [type, dotted] = FIGURES[steps][length];
      return { beat: beat + step / steps, isRest: false, type, dotted: Boolean(dotted), hits: hitsByStep.get(step) };
    });
    // One hit alone on the beat is a normal quarter, not a triplet.
    const isTriplet = steps === 3 && struck.length > 0 && !(struck.length === 1 && struck[0] === 0);
    return { isTriplet, figures: [...rests, ...notes] };
  }

  return { spell };
})();
