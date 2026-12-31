/*
  progress.js - The rules of the progress: next tempo, what is learned, stickers.

  What it does:  pure calculations. It neither saves nor draws anything.
  How to use it: Progress.afterRating("easy", state, exercise)
  Depends on:    PATH (pieces.js) and SONGS (songs.js).

  What is saved for each exercise: { tempo, plays, rating, last }
  What is saved for each song:     { level, speed, plays, last, best: { easy: 80 } }
*/
const Progress = (() => {

  // ==================== Exercises ====================

  // How the tempo changes for the next time.
  const TEMPO_STEP = { easy: 8, good: 3, hard: -5 };
  const LOWEST_TEMPO = 40;
  const HIGHEST_TEMPO = 200;
  const PLAYS_TO_LEARN = 2;

  const clamp = (value, lowest, highest) => Math.min(highest, Math.max(lowest, value));

  const tempoOf = (state, exercise) => state?.tempo ?? exercise.from;

  /** The new state after playing an exercise at "tempo" and saying how it went. */
  function afterRating(rating, state, exercise, tempo, today) {
    return {
      tempo: clamp(tempo + TEMPO_STEP[rating], LOWEST_TEMPO, HIGHEST_TEMPO),
      best: rating === "hard" ? state?.best || 0 : Math.max(state?.best || 0, tempo),
      plays: (state?.plays || 0) + 1,
      rating,
      last: today,
    };
  }

  /** From 0 to 1: how far the best tempo is on the way from the first one to the goal. */
  function shareOfGoal(state, exercise) {
    if (!state?.best) return 0;
    const start = exercise.from - 10;                       // so that the first good one already shows
    return clamp((state.best - start) / (exercise.to - start), 0.1, 1);
  }

  const isMastered = (state, exercise) => (state?.best || 0) >= exercise.to;

  /** Learned means "you may go on": played twice without trouble, or at the goal. */
  const isLearned = (state, exercise) =>
    isMastered(state, exercise) || ((state?.plays || 0) >= PLAYS_TO_LEARN && state.rating !== "hard");

  const allExercises = () => PATH.flatMap(stage => stage.exercises.map(exercise => ({ ...exercise, stage: stage.id })));

  // ==================== Songs ====================

  const FIRST_SPEED = 80;              // percent of the real tempo
  const SPEED_STEP = { easy: 10, good: 5, hard: -10 };
  const LOWEST_SPEED = 50;
  const FULL_SPEED = 100;

  function songStateOf(state) {
    return { level: "easy", speed: FIRST_SPEED, plays: 0, best: {}, ...state };
  }

  /** Only a whole song counts as played, so "isWhole" says if every section was chosen. */
  function afterSong(rating, state, { level, speed, isWhole }, today) {
    const before = songStateOf(state);
    const best = { ...before.best };
    if (isWhole && rating !== "hard") best[level] = Math.max(best[level] || 0, speed);
    return {
      ...before, level, best, last: today,
      plays: before.plays + (isWhole ? 1 : 0),
      // Going beyond the real tempo is only for those who ask for it by hand.
      speed: clamp(speed + SPEED_STEP[rating], LOWEST_SPEED, Math.max(FULL_SPEED, speed)),
    };
  }

  const isSongComplete = (state, level) => (state?.best?.[level] || 0) >= FULL_SPEED;

  // ==================== Stickers of the drum ====================

  const HOUR = 3600;

  /**
   * Each sticker has a rule that looks at everything saved. None of them asks for
   * days in a row: a week without playing must not feel like losing something.
   */
  const STICKERS = [
    { id: "cherry", isWon: ({ facts }) => facts.days >= 1 },
    { id: "bow", isWon: ({ facts }) => facts.days >= 3 },
    { id: "lightning", isWon: ({ facts }) => facts.seconds >= HOUR },
    { id: "daisy", isWon: ({ facts }) => facts.stagesLearned >= 1 },
    { id: "vinyl", isWon: ({ facts }) => facts.songsPlayed >= 1 },
    { id: "glasses", isWon: ({ facts }) => facts.days >= 10 },
    { id: "heart", isWon: ({ songs }) => Pieces.LEVELS.some(level => isSongComplete(songs["bella-ciao"], level)) },
    { id: "butterfly", isWon: ({ facts }) => facts.learned >= 20 },
    { id: "disco", isWon: ({ facts }) => facts.seconds >= 5 * HOUR },
    { id: "strawberry", isWon: ({ facts }) => facts.songsPlayed >= SONGS.length },
    { id: "crown", isWon: ({ songs }) => isSongComplete(songs["bella-ciao"], "stage") },
    { id: "rainbow", isWon: ({ facts }) => facts.stagesLearned >= PATH.length },
  ];

  /** Numbers that sum up everything saved. */
  function factsOf({ items, songs, days }) {
    const learnedIn = stage => stage.exercises.filter(exercise => isLearned(items[exercise.id], exercise)).length;
    return {
      days: Object.values(days).filter(seconds => seconds >= 60).length,
      seconds: Object.values(days).reduce((sum, seconds) => sum + seconds, 0),
      learned: PATH.reduce((sum, stage) => sum + learnedIn(stage), 0),
      stagesLearned: PATH.filter(stage => learnedIn(stage) === stage.exercises.length).length,
      songsPlayed: SONGS.filter(song => songs[song.id]?.plays > 0).length,
    };
  }

  /** The stickers that are won now and were not saved yet. */
  function newStickers(data) {
    const facts = factsOf(data);
    return STICKERS.filter(sticker => !data.stickers[sticker.id] && sticker.isWon({ ...data, facts })).map(sticker => sticker.id);
  }

  return {
    tempoOf, afterRating, shareOfGoal, isMastered, isLearned, allExercises,
    songStateOf, afterSong, isSongComplete, factsOf, newStickers,
    STICKER_IDS: STICKERS.map(sticker => sticker.id), LOWEST_TEMPO, HIGHEST_TEMPO, LOWEST_SPEED,
  };
})();
