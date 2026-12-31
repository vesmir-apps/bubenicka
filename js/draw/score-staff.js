/*
  score-staff.js - Draws a bar as music: notes on five lines.

  What it does:  returns the SVG of one bar. All the notes that sound together
                 hang from the same stem, which goes up.
  How to use it: ScoreStaff.bar(bar, { x, width })    ScoreStaff.gutter(width, beatsPerBar)
  Depends on:    rhythm.js. score-view.js puts the bars together.

  Heights: 10 units between two lines. 0 is the top line and 40 the bottom one.
*/
const ScoreStaff = (() => {

  // Where each drum goes, as in most drum books (hi-hat above the staff, snare in
  // the middle, bass drum at the bottom and the hi-hat foot under it).
  const HEIGHT_OF = { cr: -10, hh: -5, rd: 0, t1: 5, t2: 10, sn: 15, ft: 25, bd: 35, hf: 46 };
  const CYMBALS = ["cr", "hh", "rd", "hf"];
  const TOP = -44;                     // top of the drawing
  const BOTTOM = 56;
  const BEAM_Y = -34;                  // where every stem ends
  const HEAD = 6.4;                    // half the width of a note
  const STEM_AT = HEAD - 0.6;

  const lines = (x, width) => [0, 10, 20, 30, 40].map(y => `<path class="line" d="M${x} ${y}h${width}"/>`).join("");

  // ==================== Heads, stems and beams ====================

  function head(hit, x) {
    const y = HEIGHT_OF[hit.drum];
    const size = hit.mark === "ghost" ? 0.72 : 1;
    const shape = CYMBALS.includes(hit.drum)
      ? `<path class="cross" d="M${x - 5} ${y - 5}l10 10m0 -10l-10 10"/>`
      : `<ellipse class="round" cx="${x}" cy="${y}" rx="${HEAD * size}" ry="${4.7 * size}" transform="rotate(-20 ${x} ${y})"/>`;
    const extra = hit.mark === "ghost" ? `<path class="mark" d="M${x - 8} ${y - 5}q-4 5 0 10M${x + 8} ${y - 5}q4 5 0 10"/>`
      : hit.mark === "open" ? `<circle class="mark" cx="${x}" cy="${y - 11}" r="3.2"/>`
      : hit.mark === "accent" ? `<path class="mark" d="M${x - 6} ${BEAM_Y - 9}l11 3.5l-11 3.5"/>` : "";
    const ledger = hit.drum === "cr" ? `<path class="line" d="M${x - 9} -10h18"/>` : "";
    return `<g class="hit d-${hit.drum} m-${hit.mark}" data-beat="${hit.beat}">${ledger}${shape}${extra}</g>`;
  }

  /** The stem goes from the lowest note up to the beam. */
  function stem(figure, x) {
    const lowest = Math.max(...figure.hits.map(hit => HEIGHT_OF[hit.drum]));
    return `<path class="stem" d="M${x + STEM_AT} ${lowest - 1}V${BEAM_Y}"/>`;
  }

  const beamPiece = (from, to, level) => `<path class="beam" d="M${from} ${BEAM_Y + level * 7.5}H${to}"/>`;

  /** Joins the eighths and sixteenths of a beat, or gives a tail to a lonely one. */
  function beams(notes, placeOf) {
    const short = notes.filter(note => note.type !== "quarter");
    if (short.length === 1) return tail(short[0], placeOf(short[0].beat) + STEM_AT);
    if (short.length < 2) return "";
    const places = short.map(note => placeOf(note.beat) + STEM_AT);
    let result = beamPiece(places[0] - 0.8, places.at(-1) + 0.8, 0);
    short.forEach((note, index) => {
      if (note.type !== "sixteenth") return;
      if (short[index + 1]?.type === "sixteenth") result += beamPiece(places[index] - 0.8, places[index + 1] + 0.8, 1);
      else if (short[index - 1]?.type !== "sixteenth") {
        const isLast = index === short.length - 1;     // a half beam looks towards its neighbour
        result += isLast ? beamPiece(places[index] - 8, places[index], 1) : beamPiece(places[index], places[index] + 8, 1);
      }
    });
    return result;
  }

  function tail(note, x) {
    const one = y => `<path class="tail" d="M${x} ${y}c1 7 9 9 6 19"/>`;
    return one(BEAM_Y) + (note.type === "sixteenth" ? one(BEAM_Y + 8) : "");
  }

  // ==================== Silences ====================

  function rest(figure, x) {
    const drop = (px, py) => `<circle class="solid" cx="${px}" cy="${py}" r="2.7"/><path class="rest" d="M${px} ${py + 1}c3 3 6 1 8 -3"/>`;
    const shape = figure.type === "quarter"
      ? `<path class="rest thick" d="M${x - 3} 6l6 8c-5 4-4 6 1 11c-7-2-8 3-3 8"/>`
      : figure.type === "eighth"
        ? `${drop(x - 4, 14)}<path class="rest" d="M${x + 4} 12L${x - 1} 30"/>`
        : `${drop(x - 3, 14)}${drop(x - 5, 23)}<path class="rest" d="M${x + 5} 12L${x - 2} 38"/>`;
    return `<g class="silence">${shape}</g>`;
  }

  // ==================== A whole bar ====================

  function bar(content, { x, width, placeOf }) {
    const { isEmpty, beats } = Rhythm.spell(content);
    if (isEmpty) return `${lines(x, width)}<rect class="solid" x="${x + width / 2 - 6}" y="10" width="12" height="5"/>`;
    const drawn = beats.map(({ figures, isTriplet }) => {
      const notes = figures.filter(figure => !figure.isRest);
      const middle = (placeOf(figures[0].beat) + placeOf(figures[0].beat + 2 / 3)) / 2 + STEM_AT;
      return [
        ...figures.map(figure => figure.isRest ? rest(figure, placeOf(figure.beat))
          : stem(figure, placeOf(figure.beat)) + figure.hits.map(hit => head(hit, placeOf(hit.beat))).join("")
            + (figure.dotted ? `<circle class="solid" cx="${placeOf(figure.beat) + 11}" cy="12" r="1.9"/>` : "")),
        beams(notes, placeOf),
        isTriplet ? `<text class="triplet" x="${middle}" y="${BEAM_Y - 4}">3</text>` : "",
      ].join("");
    }).join("");
    return lines(x, width) + drawn;
  }

  /** Beginning of a line: the percussion clef, and the meter only in the first line. */
  const gutter = (width, beatsPerBar) => `${lines(0, width)}<path class="clef" d="M9 10v20M16 10v20"/>
    ${beatsPerBar === null ? "" : `<text class="meter" x="34" y="18.5">${beatsPerBar}</text><text class="meter" x="34" y="38.5">4</text>`}`;

  return { bar, gutter, TOP, BOTTOM, GUTTER: 48, staffTop: 0, staffBottom: 40 };
})();
