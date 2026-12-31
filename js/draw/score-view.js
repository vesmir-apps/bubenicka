/*
  score-view.js - Shows a piece on the screen and follows the music on it.

  What it does:  shares the bars into lines, according to the width of the screen,
                 and draws them as dots or as notes. While the music plays it
                 lights the notes, moves a vertical line and keeps the bar that
                 sounds in sight.
  How to use it: const score = new ScoreView(container, piece);
                 score.light(beat); score.moveTo(beat); score.clear(); score.redraw();
  Depends on:    score-dots.js, score-staff.js, grid.js, store.js, language.js.
*/
class ScoreView {

  static UNITS_PER_BEAT = 62;          // width of a beat in the drawing...
  static UNITS_PER_BEAT_SIXTEENTHS = 88;   // ...and when it holds four notes
  static SMALLEST_BEAT = { normal: 74, large: 118 };   // pixels on the screen
  static READABLE_SIXTEENTHS = 110;    // pixels that a beat with four notes needs to be read from the stool
  static BARS_WORTH_SPLITTING = 2;     // longer music would run through the lines too fast
  static TEXT_LINE = 17;               // height of the lines with the hands and the count

  constructor(container, piece) {
    this.container = container;
    this.piece = piece;
    this.hasSixteenths = piece.bars.some(bar => bar.stepsPerBeat === 4);
    this.lit = [];
    this.currentLine = null;
    // Turning the phone changes the width: the bars are shared again.
    this.observer = new ResizeObserver(() => {
      if (this.layout !== this.#layoutName()) this.redraw();
      else this.#checkIfFits();
    });
    this.redraw();
    this.observer.observe(container);
  }

  destroy() {
    this.observer.disconnect();
  }

  // ==================== Drawing ====================

  #width() { return this.container.clientWidth || 340; }

  /** On a phone, a bar of 4/4 full of sixteenths is too small: it takes two lines. */
  #mustSplitBars() {
    const isShort = this.piece.bars.length <= ScoreView.BARS_WORTH_SPLITTING || Store.data.settings.size === "large";
    return this.hasSixteenths && isShort && this.piece.beatsPerBar === 4 && this.#width() < ScoreView.READABLE_SIXTEENTHS * 4;
  }

  #barsThatFit() {
    if (this.#mustSplitBars()) return 1;
    const { size } = Store.data.settings;
    const fitting = Math.floor(this.#width() / (ScoreView.SMALLEST_BEAT[size] * this.piece.beatsPerBar));
    // Music is written in groups of four bars, so lines have 1, 2 or 4.
    return Math.min(fitting >= 4 ? 4 : fitting >= 2 ? 2 : 1, Math.max(1, this.piece.bars.length));
  }

  /** When this text changes, the score has to be drawn again. */
  #layoutName() { return `${this.#barsThatFit()} ${this.#mustSplitBars()}`; }

  /** The bars, or their halves. Each one knows on which beat of its bar it starts. */
  #segments() {
    const { bars, beatsPerBar } = this.piece;
    const length = this.#mustSplitBars() ? beatsPerBar / 2 : beatsPerBar;
    return bars.flatMap(bar => Array.from({ length: beatsPerBar / length }, (_, half) => {
      const firstBeat = half * length;
      const within = list => list.filter(({ beat }) => beat >= firstBeat && beat < firstBeat + length).map(item => ({ ...item, beat: item.beat - firstBeat }));
      return { ...bar, beats: length, firstBeat, isEndOfBar: firstBeat + length === beatsPerBar, hits: within(bar.hits), hands: within(bar.hands) };
    }));
  }

  redraw() {
    const { view } = Store.data.settings;
    this.layout = this.#layoutName();
    this.barsPerLine = this.#barsThatFit();
    this.segments = this.#segments();
    this.beatsPerSegment = this.segments[0].beats;
    const unitsPerBeat = this.hasSixteenths ? ScoreView.UNITS_PER_BEAT_SIXTEENTHS : ScoreView.UNITS_PER_BEAT;
    this.barWidth = unitsPerBeat * this.beatsPerSegment;
    this.margin = unitsPerBeat * 0.13;                 // the first note does not touch the bar line
    this.drawing = view === "staff" ? ScoreStaff : ScoreDots;

    const lines = [];
    for (let first = 0; first < this.segments.length; first += this.barsPerLine) lines.push(this.#lineHtml(first));
    this.container.innerHTML = lines.join("");
    this.container.className = `score view-${view}`;
    this.lineBoxes = [...this.container.children];
    this.playheads = this.lineBoxes.map(box => box.querySelector(".playhead"));
    this.elementsByBeat = this.#indexByBeat();
    this.lit = [];
    this.currentLine = null;
    this.#checkIfFits();
  }

  /** A short score goes in the middle of the screen and does not need to scroll. */
  #checkIfFits() {
    const margins = 24;
    const height = this.lineBoxes.reduce((sum, box) => sum + box.offsetHeight + 12, 0);
    this.isAllInSight = height + margins <= this.container.clientHeight;
    this.container.classList.toggle("fits", this.isAllInSight);
  }

  #lineHtml(first) {
    const { drawing, barWidth, piece } = this;
    const bars = this.segments.slice(first, first + this.barsPerLine);
    const isStaff = drawing === ScoreStaff;
    // Each line only shows the drums and the texts that it uses: everything is bigger.
    const used = Grid.drumsUsed(bars);
    // An empty line (a solo) still shows where her drums are.
    const lanes = used.length ? used : Grid.drumsUsed(piece.bars);
    const hasHands = bars.some(bar => bar.hands.length > 0);
    const top = isStaff ? ScoreStaff.TOP : -4;
    const bodyBottom = isStaff ? ScoreStaff.BOTTOM : ScoreDots.heightOf(lanes) + 2;
    const bottom = bodyBottom + ScoreView.TEXT_LINE * (hasHands ? 2 : 1) + 3;
    const width = drawing.GUTTER + barWidth * this.barsPerLine + 2;
    const [lineTop, lineBottom] = isStaff ? [ScoreStaff.staffTop, ScoreStaff.staffBottom] : [0, ScoreDots.heightOf(lanes)];

    const body = bars.map((bar, index) => {
      const x = drawing.GUTTER + index * barWidth;
      const start = (first + index) * this.beatsPerSegment;
      const placeOf = beat => x + this.#placeInBar(beat);
      return `<g data-start="${start}">${drawing.bar(bar, { x, width: barWidth, lanes, placeOf })}
        <path class="bar-line${bar.isEndOfBar ? "" : " half"}" d="M${x + barWidth} ${lineTop}V${lineBottom}"/>${this.#wordsUnder(bar, placeOf, bodyBottom + 12, hasHands)}</g>`;
    }).join("");
    const gutter = isStaff ? ScoreStaff.gutter(ScoreStaff.GUTTER, first === 0 ? piece.beatsPerBar : null) : ScoreDots.gutter(lanes);
    const section = piece.sections.find(item => item.beat >= first * this.beatsPerSegment && item.beat < (first + this.barsPerLine) * this.beatsPerSegment);
    return `<div class="line">${section ? `<h3>${escapeHtml(pick(section.name))}</h3>` : ""}
      <svg viewBox="0 ${top} ${width} ${bottom - top}" role="img" aria-label="${escapeHtml(t("scoreLabel"))}">
        ${gutter}${body}<rect class="playhead" x="0" y="${lineTop - (isStaff ? 36 : 0)}" width="3" height="${lineBottom - lineTop + (isStaff ? 40 : 0)}" rx="1.5"/></svg></div>`;
  }

  #placeInBar(beat) {
    return this.margin + beat * (this.barWidth / this.beatsPerSegment);
  }

  /** The hands (R L) and what to count out loud, under each note. */
  #wordsUnder(bar, placeOf, firstLine, hasHands) {
    const countLine = firstLine + (hasHands ? ScoreView.TEXT_LINE : 0);
    const isLeftHanded = Store.data.profile.isLeftHanded;
    const hands = bar.hands.map(({ beat, hand }) => {
      const isRight = (hand === "R") !== isLeftHanded;
      return `<text class="hand ${isRight ? "right" : "left"}" data-beat="${beat}" x="${placeOf(beat)}" y="${firstLine}">${t(isRight ? "handR" : "handL")}</text>`;
    });
    const counts = [];
    for (let step = 0; step < bar.beats * bar.stepsPerBeat; step += 1) {
      const beat = step / bar.stepsPerBeat;
      const word = step % bar.stepsPerBeat === 0 ? bar.firstBeat + beat + 1 : beat % 1 === 0.5 ? t("countHalf") : "·";
      counts.push(`<text class="count${Number.isInteger(beat) ? " beat" : ""}" data-beat="${beat}" x="${placeOf(beat)}" y="${countLine}">${word}</text>`);
    }
    return hands.join("") + counts.join("");
  }

  /** Beats as whole thousandths: 0.333 and 0.3333 are the same instant. */
  static #keyOf(beat) { return Math.round(beat * 1000); }

  #indexByBeat() {
    const index = new Map();
    for (const group of this.container.querySelectorAll("[data-start]")) {
      for (const element of group.querySelectorAll("[data-beat]")) {
        const key = ScoreView.#keyOf(Number(group.dataset.start) + Number(element.dataset.beat));
        index.set(key, [...(index.get(key) || []), element]);
      }
    }
    return index;
  }

  // ==================== Following the music ====================

  /** Lights the notes of one instant and puts out the previous ones. */
  light(beat) {
    const elements = this.elementsByBeat.get(ScoreView.#keyOf(beat));
    if (!elements) return;
    this.lit.forEach(element => element.classList.remove("on"));
    elements.forEach(element => element.classList.add("on"));
    this.lit = elements;
  }

  /** Moves the vertical line. Called on every frame while the music plays. */
  moveTo(beat) {
    const bar = Math.min(this.segments.length - 1, Math.floor(beat / this.beatsPerSegment + 0.0005));
    const line = Math.floor(bar / this.barsPerLine);
    if (line !== this.currentLine) this.#changeLine(line);
    const x = this.drawing.GUTTER + (bar % this.barsPerLine) * this.barWidth + this.#placeInBar(beat - bar * this.beatsPerSegment);
    this.playheads[line].setAttribute("x", (x - 1.5).toFixed(1));
  }

  #changeLine(line) {
    this.lineBoxes[this.currentLine]?.classList.remove("current");
    this.currentLine = line;
    const box = this.lineBoxes[line];
    box.classList.add("current");
    if (this.isAllInSight) return;
    // The line that sounds goes to the top, so that the next ones can be read.
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.container.scrollTo({ top: box.offsetTop - this.container.offsetTop - 6, behavior: isCalm ? "auto" : "smooth" });
  }

  clear() {
    this.lit.forEach(element => element.classList.remove("on"));
    this.lit = [];
    this.lineBoxes[this.currentLine]?.classList.remove("current");
    this.currentLine = null;
  }
}
