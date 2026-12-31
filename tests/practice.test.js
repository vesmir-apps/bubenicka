/*
  practice.test.js - Checks the order of the practice, the progress and the plan of the day.
  How to use it: node --test tests/      (from the folder "app")
  Depends on:    load.js.
*/
const test = require("node:test");
const assert = require("node:assert/strict");
const { PATH, SONGS, Pieces, Timeline, Progress, SessionPlanner, SavedDataRules } = require("./load.js");

const TODAY = "2026-12-30";
const everyExercise = Progress.allExercises();
const pieceOf = id => Pieces.fromExercise(everyExercise.find(exercise => exercise.id === id));

/** Adds up the waits, in seconds, and notes when each phase begins. */
function run(moments, tempo) {
  let time = 0;
  const list = [];
  for (const moment of moments) {
    time += moment.waitSeconds ?? moment.waitBeats * 60 / (tempo * moment.speed);
    list.push({ time, ...moment });
  }
  return list;
}

test("a practice goes example, count, turn, rest, count, turn, end", () => {
  const list = run(Timeline.practice(pieceOf("rock-full"), { rounds: 2, passes: 3, hasExample: true }), 60);
  const phases = list.map(moment => moment.show.phase).filter((phase, index, all) => phase !== all[index - 1]);
  assert.deepEqual(phases, ["example", "count", "turn", "rest", "count", "turn", "end"]);
});

test("nothing is early or late: beats are evenly spaced from the count to the last bar", () => {
  const list = run(Timeline.practice(pieceOf("rock-full"), { rounds: 1, passes: 4, hasExample: true }), 60);
  const pulses = list.filter(moment => moment.show.pulse !== undefined).map(moment => moment.time);
  pulses.slice(1).forEach((time, index) => assert.ok(Math.abs(time - pulses[index] - 1) < 1e-9, `beat ${index}`));
});

test("songs keep the length of the written music, also when they speed up", () => {
  for (const song of SONGS) {
    const piece = Pieces.fromSong(song, "medium");
    const list = run(Timeline.practice(piece, { rounds: 1, passes: 1 }), song.tempo);
    const start = list.find(moment => moment.show.phase === "turn").time;
    const end = list.find(moment => moment.show.phase === "end").time;
    assert.ok(Math.abs(end - start - Timeline.secondsOfPass(piece, song.tempo)) < 0.001, song.id);
  }
});

test("the pickup of Bella ciao sounds inside the count", () => {
  const verse = Pieces.fromSong(SONGS[0], "easy", 1, 1);
  const list = [...Timeline.practice(verse, { rounds: 1, passes: 1 })];
  const inCount = list.filter(moment => moment.show.phase === "count").flatMap(moment => moment.sounds).filter(sound => sound.group === "band");
  assert.deepEqual(inCount.map(sound => sound.midi), [69, 74, 76]);      // A, D, E
});

test("a block lasts more or less what the plan says", () => {
  for (const exercise of everyExercise) {
    const piece = Pieces.fromExercise(exercise);
    for (const seconds of [60, 90, 150, 210]) {
      const list = run(Timeline.practice(piece, Timeline.planFor(piece, exercise.from, seconds)), exercise.from);
      const lasted = list.at(-1).time;
      assert.ok(lasted > seconds * 0.6 && lasted < seconds * 1.5, `${exercise.id}: ${Math.round(lasted)} s instead of ${seconds}`);
    }
  }
});

test("the tempo follows how it went", () => {
  const exercise = everyExercise[0];
  const first = Progress.afterRating("easy", undefined, exercise, 60, TODAY);
  assert.deepEqual([first.tempo, first.best, first.plays], [68, 60, 1]);
  const second = Progress.afterRating("hard", first, exercise, 68, TODAY);
  assert.deepEqual([second.tempo, second.best], [63, 60]);
  assert.equal(Progress.isLearned(second, exercise), false);
  const third = Progress.afterRating("good", second, exercise, 63, TODAY);
  assert.equal(Progress.isLearned(third, exercise), true);
  assert.equal(Progress.isMastered({ best: exercise.to }, exercise), true);
});

test("a song only counts when it is played whole", () => {
  const part = Progress.afterSong("easy", undefined, { level: "easy", speed: 100, isWhole: false }, TODAY);
  assert.equal(Progress.isSongComplete(part, "easy"), false);
  const whole = Progress.afterSong("good", part, { level: "easy", speed: 100, isWhole: true }, TODAY);
  assert.equal(Progress.isSongComplete(whole, "easy"), true);
  assert.equal(whole.speed, 100);
});

test("every day has a plan, for any place, length and progress", () => {
  const played = Object.fromEntries(everyExercise.map(exercise => [exercise.id, { tempo: exercise.to, best: exercise.to, plays: 9, rating: "easy", last: TODAY }]));
  const halfway = Object.fromEntries(everyExercise.slice(0, 12).map((exercise, index) =>
    [exercise.id, { tempo: 60, best: 60, plays: 2, rating: index % 3 ? "good" : "hard", last: `2026-12-${10 + index}` }]));
  for (const items of [{}, halfway, played]) for (const place of ["kit", "sticks"]) for (const minutes of SessionPlanner.LENGTHS) {
    for (let dayNumber = 0; dayNumber < 40; dayNumber += 1) {
      const blocks = SessionPlanner.plan({ minutes, place, items, startStage: "refresh", dayNumber, songId: "bella-ciao" });
      const chosen = blocks.filter(block => block.exercise);
      assert.equal(blocks.at(-1).kind, "song");
      assert.equal(new Set(chosen.map(block => block.exercise.id)).size, chosen.length, "an exercise is repeated");
      assert.ok(chosen.length >= 2);
      if (place === "sticks") assert.ok(chosen.every(block => !block.exercise.needsKit), "it needs a drum kit");
    }
  }
});

test("without a drum kit the feet play too, in every session", () => {
  for (const startStage of ["refresh", "kick", "fills"]) for (let dayNumber = 0; dayNumber < 20; dayNumber += 1) {
    const blocks = SessionPlanner.plan({ minutes: 10, place: "sticks", items: {}, startStage, dayNumber, songId: "bella-ciao" });
    for (const { exercise } of blocks.filter(block => block.exercise)) {
      const drums = new Set(Pieces.fromExercise(exercise).hits.map(hit => hit.drum));
      assert.ok(drums.has("bd") || drums.has("hf"), `${exercise.id} has no feet`);
    }
  }
});

test("she begins at the stage that she chose, and the hard ones come back first", () => {
  const options = { minutes: 10, place: "kit", startStage: "kick", dayNumber: 1, songId: "nothing" };
  const first = SessionPlanner.plan({ ...options, items: {} });
  assert.equal(first.find(block => block.kind === "new").exercise.stage, "kick");
  const items = { polka: { tempo: 75, best: 75, plays: 2, rating: "good", last: "2026-12-01" }, disco: { tempo: 75, best: 0, plays: 1, rating: "hard", last: "2026-12-20" } };
  assert.equal(SessionPlanner.plan({ ...options, items }).find(block => block.kind === "review").exercise.id, "disco");
});

test("stickers: the first day gives the first one, and none is given twice", () => {
  const data = { ...SavedDataRules.empty(), days: { [TODAY]: 300 } };
  assert.deepEqual(Progress.newStickers(data), ["cherry"]);
  data.stickers.cherry = TODAY;
  assert.deepEqual(Progress.newStickers(data), []);
});

test("all the stickers can be won", () => {
  const items = Object.fromEntries(everyExercise.map(exercise => [exercise.id, { tempo: 200, best: 200, plays: 5, rating: "easy", last: TODAY }]));
  const songs = Object.fromEntries(SONGS.map(song => [song.id, { plays: 1, best: { easy: 100, medium: 100, stage: 100 } }]));
  const days = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`2026-12-${10 + index}`, 3600]));
  assert.equal(Progress.newStickers({ ...SavedDataRules.empty(), items, songs, days }).length, Progress.STICKER_IDS.length);
  assert.equal(PATH.length, 8);
});
