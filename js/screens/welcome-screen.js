/*
  welcome-screen.js - The first time: the color of her drums and where to begin.

  What it does:  two steps. First the color of the kit, which is seen at once on
                 the drawing; then the hand and what she remembers.
  How to use it: WelcomeScreen.show(container, whenDone)
  Depends on:    drum-kit.js, store.js, language.js.
*/
const WelcomeScreen = (() => {

  const START_STAGES = [
    { stage: "refresh", title: "rememberLittle", text: "rememberLittleText" },
    { stage: "kick", title: "rememberSome", text: "rememberSomeText" },
    { stage: "fills", title: "rememberMore", text: "rememberMoreText" },
  ];

  /** The colors of the kit. The screen "me" uses it too. */
  const colorButtons = () => SavedDataRules.KIT_COLORS.map(color =>
    `<label class="color kit-${color}"><input type="radio" name="kitColor" value="${color}"${Store.data.profile.kitColor === color ? " checked" : ""} aria-label="${color}"><i></i></label>`).join("");

  function firstStep() {
    return `<section class="welcome">
      <div class="languages">${Object.entries(LANGUAGES).map(([code, { name }]) =>
        `<button type="button" data-language="${code}" aria-pressed="${code === currentLanguage()}">${name}</button>`).join("")}</div>
      <div><div class="kit-place"></div><p class="kit-note">${t("tapDrums")}</p></div>
      <h1>${t("welcomeTitle", { name: OWNER_NAME })}</h1><p>${t("welcomeText")}</p>
      <fieldset class="colors"><legend>${t("kitColor")}</legend>${colorButtons()}</fieldset>
      <button class="big-button" type="button" id="next">${t("next")}</button></section>`;
  }

  function secondStep() {
    const { isLeftHanded, startStage } = Store.data.profile;
    return `<section class="welcome">
      <fieldset class="choices two"><legend>${t("howYouPlay")}</legend>
        <label><input type="radio" name="hand" value="right"${isLeftHanded ? "" : " checked"}><span>${t("rightHanded")}</span></label>
        <label><input type="radio" name="hand" value="left"${isLeftHanded ? " checked" : ""}><span>${t("leftHanded")}</span></label></fieldset>
      <fieldset class="choices"><legend>${t("whatYouRemember")}</legend>${START_STAGES.map(({ stage, title, text }) =>
        `<label><input type="radio" name="stage" value="${stage}"${stage === startStage ? " checked" : ""}><span><b>${t(title)}</b>${t(text)}</span></label>`).join("")}</fieldset>
      <div class="row"><button class="quiet-button" type="button" id="back">${t("back")}</button><button class="big-button" type="button" id="start">${t("start")}</button></div></section>`;
  }

  function show(container, whenDone) {
    const drawKit = () => DrumKit.show(container.querySelector(".kit-place"), { stickers: [] });

    function showFirst() {
      container.innerHTML = firstStep();
      drawKit();
      container.querySelector(".colors").addEventListener("change", event => {
        Store.data.profile.kitColor = event.target.value;
        App.applyAppearance();
      });
      container.querySelector(".languages").addEventListener("click", event => {
        if (!event.target.dataset.language) return;
        Store.data.settings.language = event.target.dataset.language;
        App.applyAppearance();
        showFirst();
      });
      container.querySelector("#next").addEventListener("click", () => { Store.save(); showSecond(); });
    }

    function showSecond() {
      container.innerHTML = secondStep();
      window.scrollTo(0, 0);
      container.addEventListener("change", readChoices);
      container.querySelector("#back").addEventListener("click", showFirst);
      container.querySelector("#start").addEventListener("click", () => {
        container.removeEventListener("change", readChoices);
        Store.data.profile.isWelcomed = true;
        if (!Store.save()) Notice.show(t("cannotSave"));
        App.applyAppearance();
        whenDone();
      });
    }

    function readChoices({ target }) {
      if (target.name === "hand") Store.data.profile.isLeftHanded = target.value === "left";
      if (target.name === "stage") Store.data.profile.startStage = target.value;
    }

    showFirst();
  }

  return { show, colorButtons };
})();
