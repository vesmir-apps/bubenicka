/*
  icons.js - The small drawings of buttons and tabs.

  How to use it: icon("play") -> the HTML of the drawing
  Depends on:    nothing. The color comes from the text around it.
*/
const ICON_SHAPES = {
  // Tabs
  today: `<ellipse cx="12" cy="8" rx="8.5" ry="3.6"/><path d="M3.5 8v7.5c0 2 3.8 3.6 8.5 3.6s8.5-1.6 8.5-3.6V8"/><path d="M8 11.2l3 7.4M16 11.2l-3 7.4"/>`,
  path: `<path d="M6 20c7 0 1.5-7 8-7s2-8 7-8"/><circle cx="4.5" cy="20" r="1.8"/><path d="M17 2.5l4.5 2.5-4.5 2.5z"/>`,
  songs: `<path d="M9 17.5V5.5l11-2.5v12"/><circle cx="6.2" cy="17.5" r="2.8"/><circle cx="17.2" cy="15" r="2.8"/>`,
  metronome: `<path d="M8.5 3h7l4 18h-15z"/><path d="M12 17L19.5 5M6 15.5h12"/>`,
  me: `<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 2.4 3 4 3s3-1 4-3M8.8 9.2v.6M15.2 9.2v.6"/>`,
  // Buttons
  play: `<path class="solid" d="M7.5 4.2v15.6L20 12z"/>`,
  stop: `<rect class="solid" x="6" y="6" width="12" height="12" rx="2.5"/>`,
  listen: `<path class="solid" d="M4 9.5v5h3.5l5 4.5V5l-5 4.5z"/><path d="M16 9c1.5 1.8 1.5 4.2 0 6M18.8 6.5c3 3.3 3 7.7 0 11"/>`,
  // The speaker of "listen" with a line across. "gap" clears a border around that line.
  muted: `<path class="solid" d="M4 9.5v5h3.5l5 4.5V5l-5 4.5z"/><path d="M16 9c1.5 1.8 1.5 4.2 0 6M18.8 6.5c3 3.3 3 7.7 0 11"/><path class="gap" d="M3 3l18 18"/><path d="M3 3l18 18"/>`,
  skip: `<path class="solid" d="M5 5v14l10-7z"/><path d="M18.5 5.5v13"/>`,
  close: `<path d="M6 6l12 12M18 6L6 18"/>`,
  back: `<path d="M14.5 5L8 12l6.5 7"/>`,
  minus: `<path d="M5 12h14"/>`,
  plus: `<path d="M5 12h14M12 5v14"/>`,
  sliders: `<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>`,
  check: `<path d="M5 12.5l4.5 4.5L19 7.5"/>`,
  // Faces of "how did it go?"
  easy: `<circle cx="12" cy="12" r="9.5"/><path d="M7 13.5c1.2 2.7 3 4 5 4s3.8-1.3 5-4z"/><path d="M7.5 9.5c.5-.9 1.9-.9 2.4 0M14.1 9.5c.5-.9 1.9-.9 2.4 0"/>`,
  good: `<circle cx="12" cy="12" r="9.5"/><path d="M8 14.5c1.2 1.3 2.5 1.9 4 1.9s2.8-.6 4-1.9M8.8 9v.8M15.2 9v.8"/>`,
  hard: `<circle cx="12" cy="12" r="9.5"/><path d="M8 15.5c1-1 1.8-1 2.7 0s1.7 1 2.6 0 1.7-1 2.7 0M7.4 9.9l2.4-1.3M16.6 9.9l-2.4-1.3"/>`,
};

const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON_SHAPES[name]}</svg>`;
