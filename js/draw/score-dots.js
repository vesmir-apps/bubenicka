/*
  score-dots.js - Draws a bar as colored dots: one line for each drum.

  What it does:  returns the SVG of one bar. It says the same as the notes of
                 score-staff.js, for someone who does not want to read music today.
  How to use it: ScoreDots.bar(bar, { x, width, lanes, placeOf })
  Depends on:    language.js and store.js (names of the drums). score-view.js puts bars together.
*/
const ScoreDots = (() => {

  const LANE = 25;                     // height of a line
  const CYMBALS = ["cr", "hh", "rd", "hf"];
  const RADIUS = { normal: 8.2, accent: 10.2, ghost: 5, open: 8 };

  const heightOf = lanes => lanes.length * LANE;
  const middleOf = (lanes, drum) => (lanes.indexOf(drum) + 0.5) * LANE;

  function dot(hit, x, y) {
    const radius = RADIUS[hit.mark];
    let shape;
    if (hit.mark === "open") shape = `<circle class="hollow" cx="${x}" cy="${y}" r="${radius - 1.5}"/>`;
    else if (hit.mark === "ghost") shape = `<circle class="hollow" cx="${x}" cy="${y}" r="${radius}"/>`;
    else if (CYMBALS.includes(hit.drum)) {
      const arm = radius * 0.68;       // cymbals are crosses, also in written music
      shape = `<path class="cross" d="M${x - arm} ${y - arm}l${2 * arm} ${2 * arm}m0 ${-2 * arm}l${-2 * arm} ${2 * arm}"/>`;
    } else shape = `<circle class="round" cx="${x}" cy="${y}" r="${radius}"/>`;
    const ring = hit.mark === "accent" ? `<circle class="accent-ring" cx="${x}" cy="${y}" r="${radius + 2.6}"/>` : "";
    return `<g class="hit d-${hit.drum} m-${hit.mark}" data-beat="${hit.beat}">${ring}${shape}</g>`;
  }

  function bar(content, { x, width, lanes, placeOf }) {
    const height = heightOf(lanes);
    const beatWidth = width / content.beats;
    // Every other beat has a darker background: it is easier to see where you are.
    const stripes = Array.from({ length: content.beats }, (_, beat) =>
      beat % 2 === 0 ? `<rect class="stripe" x="${x + beat * beatWidth}" y="0" width="${beatWidth}" height="${height}"/>` : "").join("");
    const rails = lanes.map(drum => `<path class="rail" d="M${x} ${middleOf(lanes, drum)}h${width}"/>`).join("");
    return stripes + rails + content.hits.map(hit => dot(hit, placeOf(hit.beat), middleOf(lanes, hit.drum))).join("");
  }

  /** Without a drum kit, the lines say what she plays on: a foot, the pad or the pillow. */
  const nameOf = drum => t(Store.data.profile.place === "sticks" ? `floor-${drum}` : `drum-${drum}`);

  /** Beginning of a line: the name of each drum, in its color. */
  const gutter = lanes => lanes.map(drum =>
    `<text class="lane-name d-${drum}" x="0" y="${middleOf(lanes, drum) + 4}">${escapeHtml(nameOf(drum))}</text>`).join("");

  return { bar, gutter, heightOf, GUTTER: 60 };
})();
