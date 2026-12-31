/*
  language.js - Gives the texts in the chosen language.

  How to use it: t("play")                      a text of texts/sk.js or es.js
                 t("hello", { name: "Eva" })    with a value inside
                 pick(exercise.name)            a text { sk, es } of the music files
                 escapeHtml(text)               any text, safe inside HTML
  Depends on:    texts/sk.js, texts/es.js, store.js.
*/
const LANGUAGES = { sk: { name: "Slovenčina", texts: TEXTS_SK }, es: { name: "Castellano", texts: TEXTS_ES } };

const currentLanguage = () => Store.data.settings.language;

/** [first|second]: the first one for right-handed players, the second for left-handed. */
const chooseHand = text => text.replace(/\[([^|\]]+)\|([^\]]+)\]/g, (_mark, right, left) => Store.data.profile.isLeftHanded ? left : right);

function t(key, values = {}) {
  const text = LANGUAGES[currentLanguage()].texts[key];
  if (text === undefined) throw new Error(`Missing text: ${key}`);
  return chooseHand(text).replace(/\{(\w+)\}/g, (_mark, name) => values[name]);
}

const pick = text => chooseHand(text[currentLanguage()]);

const escapeHtml = text => String(text).replace(/[&<>"']/g, letter => `&#${letter.charCodeAt(0)};`);

/** "1 h 5 min", or only the minutes when it is less than one hour. */
function writeDuration(seconds) {
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? t("minutesLong", { count: minutes }) : t("hoursAndMinutes", { hours: Math.floor(minutes / 60), minutes: minutes % 60 });
}
