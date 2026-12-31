/*
  drum-kit.js - Her drum kit, seen from the audience.

  What it does:  draws the kit in the chosen color, with her name on the bass drum
                 and the stickers around it. Every drum sounds when it is tapped.
  How to use it: DrumKit.show(container, { stickers })
  Depends on:    owner.js, stickers.js, language.js, audio-engine.js, store.js.

  From the audience, the hi-hat of a right-handed player is on the right side.
  For left-handed players the whole drawing is turned round, except the words.
*/
const DrumKit = (() => {

  const WIDTH = 400;
  const HEAD = { x: 200, y: 186, radius: 82 };         // front of the bass drum
  const STICKER_SIZE = 34;

  /** Horizontal place, turned round for left-handed players. */
  const placeX = x => Store.data.profile.isLeftHanded ? WIDTH - x : x;

  // ==================== Pieces ====================

  function cymbal(drum, x, y, width, tilt, floor) {
    const place = placeX(x);
    const turn = Store.data.profile.isLeftHanded ? -tilt : tilt;
    return `<path class="stand" d="M${place} ${y}V${floor}M${place - 20} 268L${place} ${floor - 26}L${place + 20} 268"/>
      <g class="piece cymbal" ${buttonOf(drum)}><g transform="rotate(${turn} ${place} ${y})">
        <ellipse class="metal" cx="${place}" cy="${y}" rx="${width}" ry="${width * 0.2}"/>
        <ellipse class="shine" cx="${place - width * 0.3}" cy="${y - width * 0.05}" rx="${width * 0.42}" ry="${width * 0.06}"/>
        <ellipse class="bell" cx="${place}" cy="${y - width * 0.07}" rx="${width * 0.24}" ry="${width * 0.11}"/></g></g>`;
  }

  /** A drum that stands up: its skin is an ellipse and its body a box with a round bottom. */
  function drum(id, x, y, width, height, tilt = 0) {
    const place = placeX(x);
    const turn = Store.data.profile.isLeftHanded ? -tilt : tilt;
    const curve = width * 0.24;
    const left = place - width, right = place + width;
    return `<g class="piece drum" ${buttonOf(id)}><g transform="rotate(${turn} ${place} ${y})">
      <path class="shell" d="M${left} ${y}v${height}a${width} ${curve} 0 0 0 ${2 * width} 0v${-height}z"/>
      <path class="gloss" d="M${left + width * 0.3} ${y + curve * 0.8}v${height}"/>
      <path class="hoop" d="M${left} ${y + height}a${width} ${curve} 0 0 0 ${2 * width} 0"/>
      <ellipse class="skin" cx="${place}" cy="${y}" rx="${width}" ry="${curve}"/>
      ${[left, place, right].map((lug, index) => `<path class="lug" d="M${lug} ${y + (index === 1 ? curve : 4) + 5}v${height * 0.4}"/>`).join("")}</g></g>`;
  }

  const buttonOf = id => `data-drum="${id}" tabindex="0" role="button" aria-label="${escapeHtml(t(`drum-${id}`))}"`;

  /** The front of the bass drum: hoop, white head, stickers and name. */
  function bassDrum(stickers) {
    const { x, y, radius } = HEAD;
    const lugs = Array.from({ length: 8 }, (_, index) => `<rect class="claw" x="${x - 5}" y="${y - radius - 15}" width="10" height="17" rx="4" transform="rotate(${index * 45 + 22.5} ${x} ${y})"/>`).join("");
    return `<path class="stand" d="M132 240L112 270M268 240L288 270"/>
      <g class="piece bass" ${buttonOf("bd")}>
        <circle class="shell" cx="${x}" cy="${y}" r="${radius + 9}"/>${lugs}
        <circle class="skin" cx="${x}" cy="${y}" r="${radius}"/><circle class="ring" cx="${x}" cy="${y}" r="${radius - 6}"/>
        ${stickersAround(stickers)}
        <text class="name" x="${x}" y="${y + sizeOfName(OWNER_NAME) * 0.33}" font-size="${sizeOfName(OWNER_NAME)}">${escapeHtml(OWNER_NAME)}</text>
      </g>`;
  }

  /** Long names get smaller letters, so that they always fit on the drum. */
  function sizeOfName(name) {
    const widest = 112;
    return Math.min(42, widest / Math.max(1, name.length) / 0.56);
  }

  /** Up to twelve: seven above the name and five below, like the hours of a clock. */
  function stickersAround(stickers) {
    const hours = [12, 6, 2, 8, 10, 4, 1, 7, 11, 5, 3, 9];
    return stickers.map((id, index) => {
      const angle = hours[index] * Math.PI / 6;
      const isAtSide = hours[index] % 6 === 3;
      const distance = isAtSide ? 66 : 57;
      return stickerGroup(id, HEAD.x + Math.sin(angle) * distance, HEAD.y - Math.cos(angle) * distance, isAtSide ? 18 : STICKER_SIZE * 0.8, (index * 47) % 30 - 15);
    }).join("");
  }

  // ==================== The whole kit ====================

  function svg({ stickers }) {
    return `<svg class="drum-kit" viewBox="0 6 400 274" role="group" aria-label="${escapeHtml(t("kitLabel"))}">
      <ellipse class="rug" cx="200" cy="262" rx="196" ry="16"/>
      ${cymbal("cr", 292, 40, 50, 9, 250)}${cymbal("rd", 74, 62, 56, -10, 250)}
      ${drum("t2", 156, 66, 38, 34, 7)}${drum("t1", 242, 66, 35, 31, -7)}
      ${bassDrum(stickers)}
      <path class="stand" d="M${placeX(40)} 210v60M${placeX(118)} 210v60M${placeX(296)} 196v70M${placeX(344)} 196v70"/>
      ${drum("ft", 79, 168, 42, 58)}
      ${cymbal("hh", 362, 132, 34, 0, 250)}
      ${drum("sn", 318, 176, 41, 20)}
    </svg>`;
  }

  function show(container, options) {
    container.innerHTML = svg(options);
    const drawing = container.firstElementChild;
    const hit = target => {
      const piece = target.closest(".piece");
      if (!piece) return false;
      shake(piece);
      AudioEngine.tapDrum(piece.dataset.drum).catch(() => Notice.show(t("soundFailed")));
      return true;
    };
    drawing.addEventListener("pointerdown", event => hit(event.target));
    drawing.addEventListener("keydown", event => {
      if ((event.key === "Enter" || event.key === " ") && hit(event.target)) event.preventDefault();
    });
  }

  function shake(piece) {
    piece.classList.remove("hit");
    piece.getBoundingClientRect();     // makes the browser start the movement again
    piece.classList.add("hit");
  }

  return { show };
})();
