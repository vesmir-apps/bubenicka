/*
  stickers.js - The twelve stickers that decorate the bass drum.

  What it does:  draws each sticker in a box of 100 x 100, with the white edge of
                 a real sticker.
  How to use it: stickerSvg("cherry")          a drawing on its own
                 stickerGroup("cherry", x, y, size)   inside another drawing
  Depends on:    nothing.
*/
const STICKER_SHAPES = {
  cherry: `<path d="M34 62C38 40 48 26 66 18M66 66C66 44 66 30 66 18" fill="none" stroke="#1E8E5A" stroke-width="6"/>
    <path d="M66 18c10-8 22-6 26 2-10 6-20 5-26-2z" fill="#2FB574"/><circle cx="31" cy="70" r="18" fill="#E0187B"/><circle cx="67" cy="74" r="18" fill="#E0187B"/>
    <path d="M22 66c1-5 4-8 8-9M58 70c1-5 4-8 8-9" fill="none" stroke="#FFC2DC" stroke-width="5"/>`,
  bow: `<path d="M50 48C34 24 14 22 12 34s2 34 10 36 20-8 28-22z" fill="#FF5B4A"/><path d="M50 48C66 24 86 22 88 34s-2 34-10 36-20-8-28-22z" fill="#FF5B4A"/>
    <path d="M46 52L32 86l12-4 6-24 6 24 12 4-14-34z" fill="#D93B2C"/><rect x="41" y="39" width="18" height="20" rx="8" fill="#FFC93C"/>`,
  lightning: `<path d="M58 8L20 56h22l-8 36 44-52H54z" fill="#FFC93C"/><path d="M54 20L34 48" fill="none" stroke="#FFF1C4" stroke-width="6"/>`,
  daisy: `${[0, 45, 90, 135, 180, 225, 270, 315].map(turn => `<ellipse cx="50" cy="24" rx="12" ry="19" fill="#FFFFFF" stroke="#F7B5CF" stroke-width="3" transform="rotate(${turn} 50 50)"/>`).join("")}
    <circle cx="50" cy="50" r="14" fill="#FFC93C"/>`,
  vinyl: `<circle cx="50" cy="50" r="41" fill="#3A0B33"/><circle cx="50" cy="50" r="33" fill="none" stroke="#7A3A6E" stroke-width="2.5"/><circle cx="50" cy="50" r="26" fill="none" stroke="#7A3A6E" stroke-width="2.5"/>
    <circle cx="50" cy="50" r="17" fill="#FF5B4A"/><circle cx="50" cy="50" r="4" fill="#FFF"/>`,
  glasses: `<path d="M6 36h88v8c-3 0-5 2-5 6 0 16-8 24-20 24S51 66 51 54h-2c0 12-6 20-18 20S11 66 11 50c0-4-2-6-5-6z" fill="#E0187B"/>
    <path d="M20 46h20c0 12-3 19-10 19s-10-7-10-19zM60 46h20c0 12-3 19-10 19s-10-7-10-19z" fill="#3A0B33"/><path d="M25 50l7 10M65 50l7 10" stroke="#FFC2DC" stroke-width="4"/>`,
  heart: `<path d="M50 88C18 64 8 48 8 34 8 20 19 12 30 12c9 0 16 5 20 13 4-8 11-13 20-13 11 0 22 8 22 22 0 14-10 30-42 54z" fill="#E0187B"/>
    <path d="M20 34c0-7 4-11 10-12" fill="none" stroke="#FFC2DC" stroke-width="7"/>`,
  butterfly: `<path d="M48 48C36 16 8 14 8 32s18 24 40 18zM52 48C64 16 92 14 92 32S74 56 52 50z" fill="#8E5BE0"/><path d="M48 52C26 50 14 62 20 76s26 8 28-22zM52 52c22-2 34 10 28 24s-26 8-28-22z" fill="#FF8FC0"/>
    <circle cx="24" cy="33" r="6" fill="#FFC93C"/><circle cx="76" cy="33" r="6" fill="#FFC93C"/><rect x="46" y="30" width="8" height="46" rx="4" fill="#3A0B33"/><path d="M49 32L40 16M51 32l9-16" stroke="#3A0B33" stroke-width="4"/>`,
  disco: `<path d="M50 6v12" stroke="#3A0B33" stroke-width="5"/><circle cx="50" cy="54" r="37" fill="#12B0A8"/>
    <path d="M13 54h74M18 36h64M18 72h64M50 17v74M50 17c-26 18-26 56 0 74M50 17c26 18 26 56 0 74" fill="none" stroke="#FFFFFF" stroke-width="3"/><path d="M50 36h13v18H50z" fill="#FFF"/><path d="M36 54h14v18H38z" fill="#FFC93C"/>`,
  strawberry: `<path d="M50 92C24 76 14 54 18 40c4-13 20-14 32-8 12-6 28-5 32 8 4 14-6 36-32 52z" fill="#FF3F5F"/>
    <path d="M50 34L30 24l10-4-2-10 12 8 12-8-2 10 10 4z" fill="#2FB574"/>${[[34, 48], [50, 52], [66, 48], [42, 64], [58, 64], [50, 78]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="#FFE08A"/>`).join("")}`,
  crown: `<path d="M12 76L8 30l22 18 20-32 20 32 22-18-4 46z" fill="#FFC93C"/><rect x="12" y="74" width="76" height="12" rx="4" fill="#F29F05"/>
    <circle cx="50" cy="58" r="7" fill="#E0187B"/><circle cx="28" cy="62" r="5" fill="#12B0A8"/><circle cx="72" cy="62" r="5" fill="#12B0A8"/>`,
  rainbow: `${[["#FF5B4A", 40], ["#FFC93C", 31], ["#12B0A8", 22], ["#8E5BE0", 13]].map(([color, radius]) => `<path d="M${50 - radius} 66a${radius} ${radius} 0 0 1 ${2 * radius} 0" fill="none" stroke="${color}" stroke-width="9.5"/>`).join("")}
    <path d="M4 76a9 9 0 0 1 8-13 11 11 0 0 1 20 3 8 8 0 0 1 2 15H10a8 8 0 0 1-6-5zM66 76a9 9 0 0 1 8-13 11 11 0 0 1 20 3 8 8 0 0 1 2 15H72a8 8 0 0 1-6-5z" fill="#FFF" stroke="#F7B5CF" stroke-width="3"/>`,
};

/** The white edge: the same shapes behind, with a thick white line. */
const stickerDrawing = id => `<g class="edge" aria-hidden="true">${STICKER_SHAPES[id]}</g><g stroke-linecap="round" stroke-linejoin="round">${STICKER_SHAPES[id]}</g>`;

const stickerSvg = id => `<svg class="sticker" viewBox="-6 -6 112 112" aria-hidden="true">${stickerDrawing(id)}</svg>`;

const stickerGroup = (id, x, y, size, turn = 0) =>
  `<g class="sticker" transform="translate(${x} ${y}) rotate(${turn}) scale(${size / 100}) translate(-50 -50)">${stickerDrawing(id)}</g>`;
