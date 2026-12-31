/*
  music.test.js - Checks the music of the exercises and songs.
  How to use it: node --test tests/      (from the folder "app")
  Depends on:    load.js.
*/
const test = require("node:test");
const assert = require("node:assert/strict");
const { Grid, PATH, SONGS, Pieces, Timeline, Rhythm, Melody } = require("./load.js");

const exercises = PATH.flatMap(stage => stage.exercises);
const songPieces = SONGS.flatMap(song => Pieces.LEVELS.map(level => ({ song, level, piece: Pieces.fromSong(song, level) })));
const allPieces = [
  ...exercises.map(exercise => ({ name: exercise.id, piece: Pieces.fromExercise(exercise), slowest: exercise.from, goal: exercise.to })),
  ...songPieces.map(({ song, level, piece }) => ({ name: `${song.id} ${level}`, piece, goal: song.tempo })),
];

test("every exercise has its own id, both languages and a goal above its first tempo", () => {
  assert.equal(new Set(exercises.map(exercise => exercise.id)).size, exercises.length);
  for (const { id, name, tip, from, to } of exercises) {
    assert.ok(name.sk && name.es && tip.sk && tip.es, id);
    assert.ok(to > from, id);
  }
});

test("the sound has exactly the hits that are written", () => {
  for (const { name, piece } of allPieces) {
    const written = piece.hits.map(hit => `${hit.beat.toFixed(3)} ${hit.mark === "open" ? "ho" : hit.drum}`).sort();
    const heard = Timeline.momentsOfPass(piece, { isRepeated: false }).flatMap(moment =>
      moment.sounds.filter(sound => sound.group === "drums").map(sound => `${moment.beat.toFixed(3)} ${sound.drum}`)).sort();
    assert.deepEqual(heard, written, name);
  }
});

test("the figures of the score fill every bar and hold every hit", () => {
  const LENGTH = { quarter: 1, eighth: 0.5, sixteenth: 0.25 };
  for (const { name, piece } of allPieces) {
    piece.bars.forEach((bar, index) => {
      const { beats } = Rhythm.spell(bar);
      assert.equal(beats.flatMap(beat => beat.figures).flatMap(figure => figure.hits).length, bar.hits.length, `${name}, bar ${index + 1}`);
      beats.forEach(beat => {
        const total = beat.figures.reduce((sum, figure) => sum + LENGTH[figure.type] * (figure.dotted ? 1.5 : 1), 0) * (beat.isTriplet ? 2 / 3 : 1);
        assert.ok(Math.abs(total - 1) < 0.001, `${name}, bar ${index + 1}: a beat lasts ${total}`);
      });
    });
  }
});

test("two hands and one foot are enough: no double pedal", () => {
  for (const { name, piece, goal } of allPieces) {
    const byBeat = new Map();
    for (const hit of piece.hits) byBeat.set(hit.beat, [...(byBeat.get(hit.beat) || []), hit.drum]);
    for (const [beat, drums] of byBeat) {
      assert.ok(drums.filter(drum => !Grid.FEET.includes(drum)).length <= 2, `${name}, beat ${beat}: ${drums}`);
      assert.equal(new Set(drums).size, drums.length);
    }
    const kicks = piece.hits.filter(hit => hit.drum === "bd").map(hit => hit.beat);
    kicks.slice(1).forEach((beat, index) => {
      const seconds = (beat - kicks[index]) * 60 / (goal * Pieces.speedAt(piece, beat));
      assert.ok(seconds >= 0.16, `${name}: two kicks in ${seconds.toFixed(2)} s`);
    });
  }
});

test("the letters of the hands match the notes", () => {
  for (const exercise of exercises) {
    Pieces.fromExercise(exercise).bars.forEach((bar, index) => {
      if (!bar.hands.length) return;
      const withHands = new Set(bar.hits.filter(hit => !Grid.FEET.includes(hit.drum)).map(hit => hit.beat));
      assert.deepEqual(bar.hands.map(({ beat }) => beat), [...withHands].sort((one, other) => one - other), `${exercise.id}, bar ${index + 1}`);
    });
  }
});

test("melodies, chords and drums of each section last the same", () => {
  for (const song of SONGS) {
    for (const section of song.sections) {
      const place = `${song.id}, ${section.id}`;
      const pickup = section.pickup || 0;
      if (section.melody) assert.equal(Melody.parse(section.melody, pickup).end, section.bars * song.beats, `${place}: melody`);
      assert.equal(section.chords.split("|").length, section.bars, `${place}: chords`);
      for (const level of Pieces.LEVELS) {
        const index = song.sections.indexOf(section);
        assert.equal(Pieces.fromSong(song, level, index, index).bars.length, section.bars, `${place}: drums ${level}`);
      }
    }
  }
});

test("each bar line of a melody falls at the end of a bar", () => {
  for (const song of SONGS) for (const section of song.sections.filter(item => item.melody)) {
    let read = "";
    section.melody.split("|").forEach((bar, index) => {
      read += ` ${bar}`;
      const { end } = Melody.parse(read, section.pickup || 0);
      assert.equal(end % song.beats, 0, `${song.id}, ${section.id}, bar ${index + 1} ends in ${end}`);
    });
  }
});

test("higher levels have more to play", () => {
  for (const song of SONGS) {
    const [easy, medium, stage] = Pieces.LEVELS.map(level => Pieces.fromSong(song, level).hits.length);
    assert.ok(easy < medium && medium < stage, `${song.id}: ${easy}, ${medium}, ${stage}`);
  }
});
