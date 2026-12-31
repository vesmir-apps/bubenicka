/*
  session-planner.js - Chooses what to practice today.

  What it does:  for 5, 10 or 20 minutes, picks a warm-up, something to review,
                 something new and a song.
  How to use it: SessionPlanner.plan({ minutes: 10, place: "kit", items, startStage, dayNumber, songId })
                 -> [{ kind, seconds, exercise }] and at the end { kind: "song", song }
                 songId: the song that she is learning now; it stays until she changes it
                 place: "kit" or "sticks" (sticks on a pad or a pillow, and both
                 feet on the floor)
  Depends on:    progress.js, songs.js.
*/
const SessionPlanner = (() => {

  // Seconds for each part. The pauses of the player are added to this.
  const PARTS = {
    5: [["warmup", 60], ["new", 90]],
    10: [["warmup", 90], ["review", 90], ["new", 150]],
    20: [["warmup", 150], ["review", 180], ["new", 210], ["review", 150], ["new", 150]],
  };

  /** The first things to learn, from the stage where she begins. */
  function pendingFrom(exercises, items, startStage) {
    const isPending = exercise => !Progress.isLearned(items[exercise.id], exercise);
    const firstOfStage = Math.max(0, exercises.findIndex(exercise => exercise.stage === startStage));
    // What was skipped at the beginning comes back when everything else is done.
    return [...exercises.slice(firstOfStage), ...exercises.slice(0, firstOfStage)].filter(isPending);
  }

  /** Hard ones first, and then the ones that have waited longest. */
  function toReview(exercises, items) {
    return exercises.filter(exercise => items[exercise.id] && !Progress.isMastered(items[exercise.id], exercise))
      .sort((one, other) => {
        const [first, second] = [items[one.id], items[other.id]];
        return (second.rating === "hard") - (first.rating === "hard") || first.last.localeCompare(second.last);
      });
  }

  function plan({ minutes, place, items, startStage, dayNumber, songId }) {
    const all = Progress.allExercises().filter(exercise => place === "kit" || !exercise.needsKit);
    const warmups = all.filter(exercise => exercise.warmup);
    const queues = {
      warmup: [warmups[dayNumber % warmups.length]],
      review: toReview(all, items),
      new: pendingFrom(all, items, startStage),
    };
    const used = new Set();
    const takeFrom = kind => {
      const exercise = queues[kind].find(item => !used.has(item.id));
      if (exercise) used.add(exercise.id);
      return exercise;
    };
    const blocks = [];
    for (const [kind, seconds] of PARTS[minutes]) {
      // On the first days there is nothing to review, and at the end nothing new.
      const other = kind === "new" ? "review" : "new";
      const exercise = takeFrom(kind);
      const instead = exercise ? null : takeFrom(other);
      if (exercise) blocks.push({ kind, seconds, exercise });
      else if (instead) blocks.push({ kind: other, seconds, exercise: instead });
      else {
        const known = all.filter(item => !used.has(item.id));
        if (!known.length) continue;
        const again = known[dayNumber % known.length];
        used.add(again.id);
        blocks.push({ kind: "review", seconds, exercise: again });
      }
    }
    return [...blocks, { kind: "song", song: SONGS.find(song => song.id === songId) || SONGS[0] }];
  }

  return { plan, LENGTHS: Object.keys(PARTS).map(Number) };
})();
