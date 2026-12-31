/*
  songs.js - The songs that she plays with the band.

  What it does:  holds melody, chords and three drum parts (levels) of each song.
  How to change: a song is a list of sections. Each section has
                   bars     how many bars it lasts
                   pickup   beats of the melody that come before its first bar
                   melody   written as explained in melody.js
                   chords   one bar between each "|"; "-" means the band is silent
                   style    how bass and guitar play (STYLES in melody.js)
                   speed    1 is the tempo of the song, 1.2 is 20 % faster
                   drums    for each level, the names of the patterns, bar by bar.
                            "E*3 F" means pattern E three times and then F
                 The patterns are written as explained in grid.js.
  Where the melodies come from: see "source" in each song. The drum parts, chords
                 and arrangements were written for this app.
  Depends on:    nothing. pieces.js puts it all together.
*/

// Patterns that several songs in 4/4 share.
const COMMON_PATTERNS = {
  // Eighths: the first level. She has played on a stage, so it is not a beginner's part.
  C: { hh: "xx xx xx xx" },
  E: { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -- x- --" },
  EC: { cr: "x- -- -- --", hh: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- -- x- --" },
  EK: { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -- xx --" },
  EF: { hh: "xx xx -- --", sn: "-- x- xx xx", bd: "x- -- x- x-" },
  M: { sn: "X- xx X- xx", bd: "x- -- x- --", hf: "-- x- -- x-", hands: "R- LR L- RL" },
  M2: { sn: "X- xx X- x-", bd: "x- -- x- --", hf: "-- x- -- x-", hands: "R- LR L- R-" },
  T: { sn: "xx -- -- --", t1: "-- xx -- --", t2: "-- -- xx --", ft: "-- -- -- xx", bd: "x- x- x- x-", hands: "RL RL RL RL" },
  H: { cr: "x x - -", bd: "x x - -" },                      // two hits and silence
  Z: { cr: "X X - -", bd: "x x - -" },                      // the end
  // Syncopated kick, ride with the other foot, and fills: the middle level
  K: { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --" },
  KO: { hh: "xx xx xx xo", sn: "-- x- -- x-", bd: "x- -x -x --" },
  KC: { cr: "x- -- -- --", hh: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --" },
  R: { rd: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --", hf: "-- x- -- x-" },
  RC: { cr: "x- -- -- --", rd: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --", hf: "-- x- -- x-" },
  HF: { cr: "x- x- -- --", sn: "-- -- xx xx", bd: "x- x- -- --" },
  V: { hh: "x-x- x-x- ---- ----", sn: "---- x--- x-x- xxxx", bd: "x--- ---- x--- x---" },
  // Ghost notes, sixteenths over the whole kit and fills with the foot: the stage level
  J: { sn: "X-xx X-xx X-xx xxxx", bd: "x--- x--- x--- x---", hands: "R-LR L-RL R-LR LRLR" },
  N: { sn: "xxXx xxXx xxXx xxXx", bd: "x--- x--- x--- x---", hands: "RLRL RLRL RLRL RLRL" },
  G: { hh: "x-x- x-x- x-x- x-x-", sn: "---- X--g -g-- X---", bd: "x--- --x- x--- ----" },
  GO: { hh: "x-x- x-x- x-x- x-o-", sn: "---- X--g -g-- X---", bd: "x--- --x- --x- ----" },
  GC: { cr: "x--- ---- ---- ----", hh: "--x- x-x- x-x- x-x-", sn: "---- X--g -g-- X---", bd: "x--- --x- x--- ----" },
  B: { rd: "X-x- X-x- X-x- X-x-", sn: "---- X--g -g-- X--g", bd: "x--- --x- x--- --x-", hf: "---- x--- ---- x---" },
  BC: { cr: "x--- ---- ---- ----", rd: "--x- X-x- X-x- X-x-", sn: "---- X--g -g-- X--g", bd: "x--- --x- x--- --x-", hf: "---- x--- ---- x---" },
  HV: { cr: "x--- x--- ---- ----", sn: "---- ---- xxxx ----", ft: "---- ---- ---- xxxx", bd: "x--- x--- ---- ----" },
  W: { sn: "xxxx ---- ---- ----", t1: "---- xxxx ---- ----", t2: "---- ---- xxxx ----", ft: "---- ---- ---- xxxx", bd: "x--- x--- x--- x---", hands: "RLRL RLRL RLRL RLRL" },
  L: { sn: "xxx- ---- ---- ----", t1: "---- xxx- ---- ----", t2: "---- ---- xxx- ----", ft: "---- ---- ---- xxxx", bd: "---x ---x ---x ----", hands: "RLR- RLR- RLR- RLRL" },
};

const BELLA_VERSE = {
  bars: 8, pickup: 1.5, style: "march",
  chords: "Dm | Dm | Dm | Dm D7 | Gm | Dm | A7 | Dm",
  melody: `A4:e D5 E5 | F5:e D5:h A4:e D5 E5 | F5:e D5:h A4:e D5 E5 | F5:q E5:e D5 F5:q E5:e D5 | A5:q A5 A5:e A5 G5 A5 |
           Bb5:e Bb5:h Bb5:e A5 G5 | Bb5:e A5:h A5:e G5 F5 | E5:q A5 F5 E5 | D5:h r`,
};

const ODE_THEME_END = "A4:q A4 Bb4 C5 | C5:q Bb4 A4 G4 | F4:q F4 G4 A4 | G4:q. F4:e F4:h";
const ODE_MIDDLE = "G4:q G4 A4 F4 | G4:q A4:e Bb4 A4:q F4 | G4:q A4:e Bb4 A4:q G4 | F4:q G4 C4:h";
const ODE_CHORDS_END = "F | F C | Dm C | C7 F";

const TANCUJ_VERSE = `A4:e A4 C5 C5 | C5:s Bb4 Bb4:e C5:s Bb4 Bb4:e | G4:e G4 Bb4 Bb4 | Bb4:s A4 A4:e Bb4:s A4 A4:e |
                      F4:e F4 A4 A4 | A4:s G4 G4:e A4:s G4 G4:e | C4:e C4 E4 G4 | G4:s F4 F4:e G4:s F4 F4:e`;
const TANCUJ_REFRAIN = "A4:e F4 C4 C4 | Bb4:e G4 E4 D4 | C4:e C4 E4 G4 | G4:s F4 F4:e G4:s F4 F4:e";

const SAINTS_CHORUS = {
  bars: 16, pickup: 3, style: "march", instrument: "brass",
  chords: "F | F | F | F | F | F | C7 | C7 | F | F7 | Bb | Bb | F | F C7 | F | F",
  melody: `F4:q A4 Bb4 | C5:w | r:q F4 A4 Bb4 | C5:w | r:q F4 A4 Bb4 | C5:h A4 | F4:h A4 | G4:w | r:q A4 A4 G4 |
           F4:h. F4:q | A4:h C5 | C5:q Bb4:h. | r:h A4:q Bb4 | C5:h A4 | F4:h G4 | F4:w | r:w`,
};

const KING_CHORDS = "Am | B7 Bb | Am | C | E | E7 | E | E7";
// The same melody in two heights: it starts low and secret, and goes up.
const kingMelody = octave => `
  A${octave}:e B${octave} C${octave + 1} D${octave + 1} E${octave + 1} C${octave + 1} E${octave + 1}:q |
  D#${octave + 1}:e B${octave} D#${octave + 1}:q D${octave + 1}:e Bb${octave} D${octave + 1}:q |
  A${octave}:e B${octave} C${octave + 1} D${octave + 1} E${octave + 1} C${octave + 1} E${octave + 1} A${octave + 1} |
  G${octave + 1}:e E${octave + 1} C${octave + 1} E${octave + 1} G${octave + 1}:h |
  E${octave}:e F#${octave} G#${octave} A${octave} B${octave} G#${octave} B${octave}:q |
  C${octave + 1}:e G#${octave} C${octave + 1}:q B${octave}:e G#${octave} B${octave}:q |
  E${octave}:e F#${octave} G#${octave} A${octave} B${octave} G#${octave} B${octave}:q |
  C${octave + 1}:e G#${octave} C${octave + 1}:q B${octave}:h`;

const SECTION_NAMES = {
  intro: { sk: "Úvod", es: "Introducción" },
  verse1: { sk: "1. sloha", es: "1.ª estrofa" },
  verse2: { sk: "2. sloha", es: "2.ª estrofa" },
  verse3: { sk: "3. sloha", es: "3.ª estrofa" },
  break: { sk: "Bicie samy", es: "Batería sola" },
  theme: { sk: "Téma", es: "Tema" },
  middle: { sk: "Stred", es: "Parte media" },
  again: { sk: "Ešte raz", es: "Otra vez" },
  refrain1: { sk: "1. refrén", es: "1.er estribillo" },
  refrain2: { sk: "2. refrén", es: "2.º estribillo" },
  secret: { sk: "Po špičkách", es: "De puntillas" },
  closer: { sk: "Bližšie", es: "Más cerca" },
  run: { sk: "Útek", es: "La huida" },
  end: { sk: "Záver", es: "Final" },
};

const SONGS = [
  {
    id: "bella-ciao", tempo: 112, beats: 4, instrument: "accordion",
    name: { sk: "Bella ciao", es: "Bella ciao" },
    about: { sk: "Túto už poznáš. Na „ciao, ciao“ v štvrtom takte čakajú dva spoločné údery.", es: "Esta ya la conoces. En el «ciao, ciao» del cuarto compás esperan dos golpes de todos juntos." },
    origin: { sk: "talianska ľudová", es: "popular italiana" },
    source: "Wikipedia, Bella ciao (notes of the melody)",
    patterns: COMMON_PATTERNS,
    sections: [
      { id: "intro", bars: 4, style: "march", chords: "Dm | Dm | A7 | Dm", drums: { easy: "M M2 M EF", medium: "M*3 V", stage: "J*3 W" } },
      { ...BELLA_VERSE, id: "verse1", drums: { easy: "EC E*2 H E*3 EF", medium: "KC K*2 HF KC K*2 V", stage: "GC G GO HV GC G GO V" } },
      { ...BELLA_VERSE, id: "verse2", drums: { easy: "EC EK*2 H EC EK*2 T", medium: "RC R*2 HF RC R*2 V", stage: "BC B*2 HV BC B*2 W" } },
      { id: "break", bars: 4, style: "march", chords: "- | - | - | -", drums: { easy: "M M2 M M2", medium: "M V T V", stage: "N*2 J L" } },
      { ...BELLA_VERSE, id: "verse3", drums: { easy: "EC E*2 HF EC EK*2 EF", medium: "KC KO*2 HF RC R*2 V", stage: "BC B*2 HV N*3 W" } },
      { id: "end", bars: 4, style: "march", chords: "A7 | Dm | A7 | Dm", melody: "E5:q A5 F5 E5 | D5:h r | E5:q A5 F5 E5 | D5:q D5 r:h",
        drums: { easy: "EC E EF Z", medium: "RC T V Z", stage: "BC L W Z" } },
    ],
  },
  {
    id: "ode-to-joy", tempo: 104, beats: 4, instrument: "reed",
    name: { sk: "Óda na radosť", es: "Oda a la alegría" },
    about: { sk: "Beethoven s rockovým rytmom. Melódia je pokojná, máš čas myslieť na nohu.", es: "Beethoven con ritmo de rock. La melodía es tranquila y te da tiempo para pensar en el pie." },
    origin: { sk: "Ludwig van Beethoven, 1824", es: "Ludwig van Beethoven, 1824" },
    source: "MuseTrainer library, through the app Duo",
    patterns: COMMON_PATTERNS,
    sections: [
      { id: "intro", bars: 2, style: "pop", chords: "F | C7", drums: { easy: "C EF", medium: "K V", stage: "G W" } },
      { id: "theme", bars: 8, style: "pop", chords: `F | F C | Dm C | F C | ${ODE_CHORDS_END}`,
        melody: `A4:q A4 Bb4 C5 | C5:q Bb4 A4 G4 | F4:q F4 G4 A4 | A4:q. G4:e G4:h | ${ODE_THEME_END}`,
        drums: { easy: "EC E*2 EF EC EK*2 EF", medium: "KC K*2 T KC KO*2 V", stage: "GC G GO V GC G GO W" } },
      { id: "middle", bars: 4, style: "pop", chords: "C7 F | C7 F | C F | Dm C7", melody: ODE_MIDDLE,
        drums: { easy: "EK*3 T", medium: "RC R*2 V", stage: "BC B*2 L" } },
      { id: "again", bars: 8, style: "pop", chords: `${ODE_CHORDS_END} | ${ODE_CHORDS_END}`, melody: `${ODE_THEME_END} | ${ODE_THEME_END}`,
        drums: { easy: "EC EK*2 EF EC EK*2 T", medium: "RC R*2 V RC R*2 T", stage: "BC B*2 W BC B*2 L" } },
      { id: "end", bars: 2, style: "held", chords: "C7 | F", melody: "G4:q. F4:e F4:h | F4:q F4 r:h", drums: { easy: "EF Z", medium: "V Z", stage: "W Z" } },
    ],
  },
  {
    id: "tancuj", tempo: 112, beats: 2, instrument: "accordion",
    name: { sk: "Tancuj, tancuj, vykrúcaj", es: "Tancuj, tancuj, vykrúcaj" },
    about: { sk: "Poctivá polka: noha na dobu, malý bubon medzi doby.", es: "Canción popular eslovaca con ritmo de polca: el pie en el tiempo y la caja en el medio." },
    origin: { sk: "slovenská ľudová", es: "popular eslovaca" },
    source: "Kredoma (kredoma.sk), through the app Duo",
    patterns: {
      P: { sn: "-x -x", bd: "x- x-" },
      PC: { cr: "x- --", sn: "-x -x", bd: "x- x-" },
      PF: { sn: "xx x-", bd: "x- x-" },
      Y: { cr: "X -", bd: "x -" },
      N: { hh: "xx xx", sn: "-x -x", bd: "x- x-" },
      NC: { cr: "x- --", hh: "-x xx", sn: "-x -x", bd: "x- x-" },
      NF: { sn: "xx --", t1: "-- x-", ft: "-- -x", bd: "x- x-", hands: "RL RL" },
      G: { sn: "x-x- xxxx", bd: "x--- x---" },
      Q: { sn: "xxXx xxXx", bd: "x--- x---", hands: "RLRL RLRL" },
      QC: { cr: "x--- ----", sn: "-xXx xxXx", bd: "x--- x---" },
      D: { rd: "x-x- x-x-", sn: "-gX- -gX-", bd: "x--- x---" },
      DC: { cr: "x--- ----", rd: "--x- x-x-", sn: "-gX- -gX-", bd: "x--- x---" },
      W: { sn: "xxxx ----", t1: "---- xx--", ft: "---- --xx", bd: "x--- x---", hands: "RLRL RLRL" },
    },
    sections: [
      { id: "intro", bars: 4, style: "polka", chords: "F | F | C7 | F", drums: { easy: "P*3 PF", medium: "N*3 G", stage: "Q*3 W" } },
      { id: "verse1", bars: 8, style: "polka", chords: "F | Bb | C | F | Dm | Gm | C7 | F", melody: TANCUJ_VERSE,
        drums: { easy: "P*3 PF P*3 PF", medium: "NC N*2 PF N*3 G", stage: "QC Q*2 G Q*3 W" } },
      { id: "refrain1", bars: 8, style: "polka", chords: "F | C7 | C7 | F | F | C7 | C7 | F", melody: `${TANCUJ_REFRAIN} | ${TANCUJ_REFRAIN}`,
        drums: { easy: "PC P*2 PF PC P*2 PF", medium: "NC N*2 NF NC N*2 G", stage: "DC D*2 G DC D*2 W" } },
      { id: "verse2", bars: 8, style: "polka", chords: "F | Bb | C | F | Dm | Gm | C7 | F", melody: TANCUJ_VERSE,
        drums: { easy: "PC P*2 PF P*3 PF", medium: "NC N*2 PF N*3 NF", stage: "QC Q*2 G Q*3 W" } },
      { id: "refrain2", bars: 8, style: "polka", chords: "F | C7 | C7 | F | F | C7 | C7 | F", melody: `${TANCUJ_REFRAIN} | ${TANCUJ_REFRAIN}`,
        drums: { easy: "PC P*2 PF PC P*2 PF", medium: "NC N*2 NF NC N*2 G", stage: "DC D*2 W DC D*2 W" } },
      { id: "end", bars: 2, style: "polka", chords: "C7 | F", melody: "C4:e C4 E4 G4 | F4:q r", drums: { easy: "PF Y", medium: "G Y", stage: "W Y" } },
    ],
  },
  {
    id: "saints", tempo: 144, beats: 4, instrument: "brass",
    name: { sk: "When the Saints", es: "When the Saints" },
    about: { sk: "Pouličná kapela z New Orleansu. Tempo je svižné, ale rytmus jednoduchý.", es: "Banda callejera de Nueva Orleans. El tempo es rápido, pero el ritmo es sencillo." },
    origin: { sk: "americká tradičná", es: "tradicional estadounidense" },
    source: "Written from memory, through the app Duo",
    // At this tempo sixteenths are too fast: the stage level uses accents and triplets.
    patterns: {
      ...COMMON_PATTERNS,
      O: { sn: "Xx xX xx Xx", bd: "x- -x x- --", hf: "-- x- -- x-", hands: "RL RL RL RL" },
      OC: { cr: "x- -- -- --", sn: "-x xX xx Xx", bd: "x- -x x- --", hf: "-- x- -- x-" },
      I: { rd: "Xx Xx Xx Xx", sn: "-- X- -g X-", bd: "x- -x x- -x", hf: "-- x- -- x-" },
      IC: { cr: "x- -- -- --", rd: "-x Xx Xx Xx", sn: "-- X- -g X-", bd: "x- -x x- -x", hf: "-- x- -- x-" },
      A: { sn: "xxx --- --- ---", t1: "--- xxx --- ---", t2: "--- --- xxx ---", ft: "--- --- --- xxx", bd: "x-- x-- x-- x--", hands: "RLR LRL RLR LRL" },
    },
    sections: [
      { id: "intro", bars: 4, style: "march", chords: "- | - | - | -", drums: { easy: "M M2 M M2", medium: "M*3 T", stage: "O*3 A" } },
      { ...SAINTS_CHORUS, id: "refrain1", drums: { easy: "EC E*6 EF EC E*6 EF", medium: "KC K*6 T KC KO*6 EF", stage: "OC O*6 A OC O*6 T" } },
      { id: "break", bars: 4, style: "march", chords: "- | - | - | -", drums: { easy: "M M2 M EF", medium: "M T M EF", stage: "O T O A" } },
      { ...SAINTS_CHORUS, id: "refrain2", drums: { easy: "EC EK*6 T EC EK*6 EF", medium: "RC R*6 T RC R*6 EF", stage: "IC I*6 A IC I*6 A" } },
      { id: "end", bars: 2, style: "march", chords: "C7 | F", melody: "F4:h G4 | F4:q F4 r:h", drums: { easy: "EF Z", medium: "T Z", stage: "A Z" } },
    ],
  },
  {
    id: "mountain-king", tempo: 96, beats: 4, instrument: "marimba",
    name: { sk: "V jaskyni kráľa hôr", es: "En la gruta del rey de la montaña" },
    about: { sk: "Začína po špičkách a stále zrýchľuje. Nechaj sa viesť klikom.", es: "Empieza de puntillas y se acelera cada vez más. Déjate llevar por el clic." },
    origin: { sk: "Edvard Grieg, 1875", es: "Edvard Grieg, 1875" },
    source: "Written from memory, through the app Duo",
    patterns: {
      ...COMMON_PATTERNS,
      O2: { bd: "x - x -", hf: "- x - x" },                      // only feet, on tiptoe
      O3: { hh: "-x -x -x -x", bd: "x- -- x- --", hf: "-- x- -- x-" },
      O4: { sn: "-g-g -g-g -g-g -ggg", bd: "x--- ---- x--- ----", hf: "---- x--- ---- x---" },
      F: { hh: "x-xx x-xx x-xx x-xx", sn: "---- X--- ---- X---", bd: "x--- x--- x--- x---" },
      FC: { cr: "x--- ---- ---- ----", hh: "--xx x-xx x-xx x-xx", sn: "---- X--- ---- X---", bd: "x--- x--- x--- x---" },
      D: { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- x- x- x-" },
      DC: { cr: "x- -- -- --", hh: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- x- x- x-" },
      X: { cr: "x - x -", bd: "x - x -" },
    },
    sections: [
      { id: "secret", bars: 8, style: "tiptoe", chords: KING_CHORDS, melody: kingMelody(3), speed: 1, drums: { easy: "O2*4 O3*4", medium: "O3*7 EF", stage: "O4*7 V" } },
      { id: "closer", bars: 8, style: "march", instrument: "reed", chords: KING_CHORDS, melody: kingMelody(4), speed: 1.12,
        drums: { easy: "E*7 EF", medium: "KC K*3 KC K*2 T", stage: "GC G*3 GC GO*2 W" } },
      { id: "run", bars: 8, style: "pop", instrument: "brass", chords: KING_CHORDS, melody: kingMelody(4), speed: 1.25,
        drums: { easy: "EC E*3 EC E*2 EF", medium: "DC D*3 DC D*2 V", stage: "FC F*3 FC F*2 W" } },
      { id: "end", bars: 2, style: "march", instrument: "brass", chords: "Am | Am", melody: "E5:q r E5 r | C5:q C5:e C5 A4:q r", speed: 1.35,
        drums: { easy: "X Z", medium: "X Z", stage: "X Z" } },
    ],
  },
];
