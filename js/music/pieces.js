/*
  pieces.js - Turns exercises and songs into "pieces" ready to be drawn and heard.

  What it does:  joins grid.js and melody.js. A piece is the only thing that the
                 screen and the sound need to know:
                   beatsPerBar, bars   the bars, as grid.js reads them
                   beats               length of the whole piece
                   hits                every drum hit, counted from the start
                   band                every note of the band (empty in exercises)
                   sections            where each part begins (songs only)
                   tempo               quarter notes per minute, at 100 %
  How to use it: Pieces.fromExercise(exercise)
                 Pieces.fromSong(song, "easy", 0, 5)   sections 0 to 5
  Depends on:    grid.js, melody.js, exercises-*.js and songs.js.
*/
const Pieces = (() => {

  const LEVELS = ["easy", "medium", "stage"];

  /** Every hit with its beat from the start of the piece. */
  const hitsOf = (bars, beatsPerBar) => bars.flatMap((bar, index) =>
    bar.hits.map(hit => ({ ...hit, beat: hit.beat + index * beatsPerBar })));

  function fromExercise(exercise) {
    const beatsPerBar = exercise.beats || 4;
    const bars = exercise.bars.map(lines => Grid.parseBar(lines, beatsPerBar));
    return { id: exercise.id, beatsPerBar, bars, beats: bars.length * beatsPerBar, hits: hitsOf(bars, beatsPerBar), band: [], sections: [], tempo: exercise.from };
  }

  /** "E*3 F" -> ["E", "E", "E", "F"] */
  function patternNames(text) {
    return text.split(/\s+/).flatMap(word => {
      const [name, times = 1] = word.split("*");
      return Array(Number(times)).fill(name);
    });
  }

  function barsOfSection(song, section, level) {
    return patternNames(section.drums[level]).map(name => {
      if (!song.patterns[name]) throw new Error(`${song.id}: there is no pattern "${name}"`);
      return Grid.parseBar(song.patterns[name], song.beats);
    });
  }

  /** Melody, bass and guitar of a section. Beats are counted from its first bar. */
  function bandOfSection(song, section) {
    const instrument = section.instrument || song.instrument;
    const melody = section.melody ? Melody.parse(section.melody, section.pickup).notes : [];
    return [
      ...melody.map(note => ({ ...note, instrument })),
      ...Melody.accompany(section.chords, section.style, song.beats).events,
    ];
  }

  function fromSong(song, level, first = 0, last = song.sections.length - 1) {
    const chosen = song.sections.slice(first, last + 1);
    const bars = [];
    const band = [];
    const sections = [];
    for (const section of chosen) {
      const start = bars.length * song.beats;
      sections.push({ id: section.id, name: SECTION_NAMES[section.id], beat: start, bar: bars.length, speed: section.speed || 1 });
      // Notes before the start (the pickup of the first section) keep a negative
      // beat: timeline.js plays them during the count.
      for (const note of bandOfSection(song, section)) band.push({ ...note, beat: note.beat + start });
      bars.push(...barsOfSection(song, section, level));
    }
    return { id: song.id, beatsPerBar: song.beats, bars, beats: bars.length * song.beats, hits: hitsOf(bars, song.beats), band, sections, tempo: song.tempo };
  }

  /** How much faster than the written tempo a beat goes: some songs speed up. */
  function speedAt(piece, beat) {
    const section = piece.sections.findLast(item => item.beat <= beat + 0.001);
    return section?.speed ?? piece.sections[0]?.speed ?? 1;
  }

  return { LEVELS, fromExercise, fromSong, speedAt };
})();

/* The whole path: eight stages, from remembering to the stage. */
const PATH = (() => {
  const stages = [...EXERCISES_BASICS, ...EXERCISES_TECHNIQUE, ...EXERCISES_SONGS];
  const ORDER = ["refresh", "kick", "hats", "fills", "hands", "styles", "coordination", "stage"];
  return ORDER.map(id => stages.find(stage => stage.id === id));
})();
