/*
  sk.js - Texts of the screens in Slovak.

  How to change: edit the text on the right. {name} is replaced by a value.
                 The app speaks to one woman, so the texts are in the feminine
                 ("si hrala", "pripravená").
                 [pravá|ľavá] means: the first word for right-handed players, the
                 second one for left-handed ones.
                 Every key must also be in es.js (tests/texts.test.js checks it).
  Depends on:    nothing. language.js reads it.
*/
const TEXTS_SK = {
  // Places of the app
  today: "Dnes", path: "Cesta", songs: "Piesne", metronome: "Metronóm", me: "Ja", sections: "Časti aplikácie",

  // Welcome
  welcomeTitle: "{name}, bicie na teba čakajú", welcomeText: "Hrala si a potom prišla prestávka. Nevadí. Začneme zľahka a za pár dní to bude späť.",
  kitColor: "Farba bicích",
  next: "Ďalej", back: "Späť", start: "Začať", howYouPlay: "Ako hráš?", rightHanded: "Som praváčka", leftHanded: "Som ľaváčka",
  whatYouRemember: "Čo si pamätáš?", rememberLittle: "Skoro nič", rememberLittleText: "Krátke zopakovanie: rockový rytmus, šestnástiny a prechody.",
  rememberSome: "Bežné rytmy mi idú", rememberSomeText: "Začneme synkopami v basovom bubne.",
  rememberMore: "Aj ťažšie veci", rememberMoreText: "Začneme prechodmi po celej súprave a cvičeniami pre všetky štyri končatiny.",

  // Today
  hello: "Ahoj, {name}!", howLong: "Koľko máš dnes času?", minutesLong: "{count} min",
  whereAreYou: "Kde dnes hráš?", placeKit: "Za bicími", placeSticks: "Bez súpravy",
  sticksText: "Paličky na podložke alebo vankúši a obe nohy na zemi: [pravá|ľavá] je basový bubon, [ľavá|pravá] hi-hat.",
  tapDrums: "Ťukni na bicie a budú hrať.", todayPlan: "Dnes ťa čaká", songOfToday: "Pieseň, ktorú sa učíš",
  warmup: "Rozcvička", review: "Opakovanie", new: "Nové", song: "Pieseň",
  playedToday: "Dnes si hrala {count} min", startSession: "Začať {count} min",

  // Path
  pathTitle: "Cesta späť na pódium", pathText: "Nič nie je zamknuté. Skoro všetko sa dá hrať aj bez súpravy, s nohami na zemi.",
  learnedOf: "{done} z {total}", goalTempo: "cieľ: {tempo}", needsKitBadge: "treba súpravu",

  // Songs
  songsTitle: "Kapela hrá, za bicími si ty", songsText: "Najprv pomaly, potom naozaj.",
  levelEasy: "Základ", levelMedium: "Naplno", levelStage: "Pódium", level: "Úroveň", speed: "Rýchlosť", whichPart: "Ktorá časť?",
  wholeSong: "Celá pieseň", playSong: "Hrať", concert: "Koncert",
  concertText: "Celá pieseň v plnej rýchlosti. Bicie z aplikácie mlčia, hráš len ty.", bestSpeed: "najlepšie {speed} %", notPlayedYet: "ešte nehraná",
  backToSongs: "Všetky piesne",

  // Player
  close: "Zavrieť", play: "Hrať", stop: "Zastaviť", listen: "Vypočuť", tempo: "Tempo", slower: "Pomalšie", faster: "Rýchlejšie",
  viewDots: "Bodky", viewStaff: "Noty", drumsSound: "Bicie", clickSound: "Klik", bandSound: "Kapela",
  soundOptions: "Hlasitosť a veľkosť", size: "Veľkosť nôt", sizeNormal: "Normálna", sizeLarge: "Veľká",
  phaseListen: "Počúvaj", phaseCount: "Priprav sa", phaseTurn: "Hráš ty", phaseRest: "Uvoľni ruky",
  roundOf: "{round}. kolo z {rounds}", barOf: "takt {bar} z {bars}",
  howDidItGo: "Ako to išlo?", ratingEasy: "Ľahké", ratingGood: "Akurát", ratingHard: "Ťažké", ratingAuto: "Ak neťukneš, zapíšem „Akurát“.",
  nextUp: "Nasleduje", again: "Ešte raz", done: "Hotovo", skip: "Preskočiť",
  onTheFloor: "Bez súpravy: činely na vankúš, bubny na podložku, nohy o zem.",
  sessionDone: "To bolo ono, {name}!", sessionDoneText: "Hrala si {count} min. Zajtra stačí aj päť.",
  concertDone: "Potlesk pre {name}!", nextTimeTempo: "Nabudúce začneš na {tempo} BPM.", nextTimeSpeed: "Nabudúce začneš na {speed} %.", newSticker: "Nová nálepka na bubon", bpm: "BPM", percentOfSpeed: "{speed} %",

  // Metronome
  tapTempo: "Ťukaj tempo", beatsPerBar: "Doby v takte", division: "Delenie", divisionQuarters: "Štvrtiny", divisionEighths: "Osminy", divisionTriplets: "Trioly",
  silentBars: "Tichý takt", silentBarsText: "Každý štvrtý takt metronóm stíchne. Drž tempo sama.",

  // Me
  stickers: "Nálepky na bubon", stickersText: "Získaš ich hraním. Prestávka ti žiadnu nezoberie.", last14: "Posledných 14 dní",
  totalTime: "Spolu {time}", hoursAndMinutes: "{hours} h {minutes} min", appearance: "Vzhľad", language: "Jazyk", handedness: "Ako hráš",
  theme: "Svetlo", themeAuto: "Podľa telefónu", themeLight: "Svetlé", themeDark: "Tmavé", 
  offline: "Bez internetu", offlineReady: "Celá aplikácia je uložená v zariadení. Funguje aj bez internetu.",
  offlineSaving: "Ukladám aplikáciu do zariadenia…", offlineNo: "Tu sa aplikácia nedá uložiť. Otvor ju z internetovej adresy.",
  install: "Pridať na plochu", installText: "Potom sa otvára ako každá iná aplikácia.",
  installIphone: "Na iPhone: v Safari ťukni na Zdieľať a vyber „Pridať na plochu“. Tak sa nestratí ani tvoj pokrok.",
  installAndroid: "V ponuke prehliadača (⋮) vyber „Pridať na plochu“ alebo „Inštalovať aplikáciu“.",
  installed: "Aplikácia je na ploche.", backup: "Záloha", backupText: "Pokrok je len v tomto zariadení. Ulož si ho do súboru, ak meníš telefón.",
  saveFile: "Uložiť zálohu", openFile: "Načítať zálohu", fileName: "bubenicka-zaloha", fileSaved: "Záloha je uložená.", fileNotSaved: "Zálohu sa nepodarilo uložiť.",
  imported: "Hotovo, pokrok je späť.", cannotRead: "Toto nie je záloha z Bubeníčky. Vyber súbor, ktorý sa začína „bubenicka-zaloha“.",
  information: "Informácie", gift: "Darček pre Lucy.",
  offerToExtend: "Ak budeš chcieť, s radosťou aplikáciu rozšírim. Stačí mi povedať.",
  privacy: "Bez účtu, bez reklám. Nič z toho, čo tu urobíš, neopustí tvoje zariadenie.",
  credits: "Zvuky bicích: {kit}, licencia {license}, skrátené. Písma Shrikhand a Onest, licencia OFL. Vytvorené s pomocou Claude.",

  // Stickers
  "sticker-cherry": "Prvé bum", "sticker-bow": "Tri dni s paličkami", "sticker-lightning": "Prvá hodina", "sticker-daisy": "Celá prvá zastávka",
  "sticker-vinyl": "Prvá celá pieseň", "sticker-glasses": "Desať dní", "sticker-heart": "Bella ciao naplno", "sticker-butterfly": "20 cvičení",
  "sticker-disco": "Päť hodín", "sticker-strawberry": "Všetky piesne", "sticker-crown": "Bella ciao na pódiu", "sticker-rainbow": "Celá cesta",

  // Drums (short names, for the lines of the score)
  "drum-cr": "Crash", "drum-hh": "Hi-hat", "drum-rd": "Ride", "drum-t1": "Tom 1", "drum-t2": "Tom 2", "drum-sn": "Malý", "drum-ft": "Floor", "drum-bd": "Basový", "drum-hf": "Hi-hat ↓",
  // The same lines without a drum kit: what each part is played on
  "floor-cr": "Vankúš", "floor-hh": "Vankúš", "floor-rd": "Vankúš", "floor-t1": "Podložka", "floor-t2": "Podložka", "floor-sn": "Podložka", "floor-ft": "Podložka", "floor-bd": "Noha [P|Ľ]", "floor-hf": "Noha [Ľ|P]",
  handR: "P", handL: "Ľ", countHalf: "a", scoreLabel: "Noty cvičenia", kitLabel: "Bicia súprava",

  // Notices
  soundFailed: "Zvuk sa nespustil. Skús ťuknúť ešte raz.", cannotSave: "Tento prehliadač nedovolí ukladať. Pokrok sa stratí po zavretí.",
  newVersion: "Je tu nová verzia.", update: "Obnoviť", screenMayTurnOff: "Obrazovka sa môže vypnúť. Predĺž si čas v nastaveniach telefónu.",
};
