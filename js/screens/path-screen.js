/*
  path-screen.js - All the exercises, stage by stage.

  How to use it: PathScreen.show(container)
  Depends on:    progress.js, player.js, store.js.
*/
const PathScreen = (() => {

  const CIRCLE = 2 * Math.PI * 19;     // length of the ring around each drum head

  /** A drum head whose ring fills up as the tempo gets closer to the goal. */
  function ring(state, exercise) {
    const share = Progress.shareOfGoal(state, exercise);
    const isLearned = Progress.isLearned(state, exercise);
    return `<svg class="ring${isLearned ? " learned" : ""}" viewBox="0 0 48 48" aria-hidden="true"><circle class="base" cx="24" cy="24" r="19"/>
      <circle class="filled" cx="24" cy="24" r="19" stroke-dasharray="${share * CIRCLE} ${CIRCLE}" transform="rotate(-90 24 24)"/>
      ${isLearned ? `<path class="tick" d="M16.5 24.5l5 5L32 19"/>` : ""}</svg>`;
  }

  function exerciseRow(exercise) {
    const state = Store.data.items[exercise.id];
    const mark = state?.best ? `${state.best} BPM, ${t("goalTempo", { tempo: exercise.to })}` : t("goalTempo", { tempo: exercise.to });
    return `<li><button type="button" data-exercise="${exercise.id}">${ring(state, exercise)}
      <span><b>${escapeHtml(pick(exercise.name))}</b><small>${mark}${exercise.needsKit ? `<em>${t("needsKitBadge")}</em>` : ""}</small></span></button></li>`;
  }

  function stageHtml(stage) {
    const done = stage.exercises.filter(exercise => Progress.isLearned(Store.data.items[exercise.id], exercise)).length;
    return `<section class="panel stage"><header><h2>${escapeHtml(pick(stage.name))}</h2><span class="tally">${t("learnedOf", { done, total: stage.exercises.length })}</span></header>
      <p>${escapeHtml(pick(stage.about))}</p><ul>${stage.exercises.map(exerciseRow).join("")}</ul></section>`;
  }

  function show(container) {
    container.innerHTML = `<header class="title"><h1>${t("pathTitle")}</h1><p>${t("pathText")}</p></header><div class="columns">${PATH.map(stageHtml).join("")}</div>`;
    container.querySelector(".columns").addEventListener("click", event => {
      const id = event.target.closest("[data-exercise]")?.dataset.exercise;
      if (id) Player.openExercise(Progress.allExercises().find(exercise => exercise.id === id));
    });
  }

  return { show };
})();
