/*
  es.js - Texts of the screens in Spanish.

  How to change: same rules as sk.js. Neutral Spanish, speaking to one woman.
  Depends on:    nothing. language.js reads it.
*/
const TEXTS_ES = {
  // Places of the app
  today: "Hoy", path: "Camino", songs: "Canciones", metronome: "Metrónomo", me: "Yo", sections: "Partes de la app",

  // Welcome
  welcomeTitle: "{name}, la batería te espera", welcomeText: "Tocaste, y después vino una pausa. No pasa nada. Empezamos con calma y en unos días estará de vuelta.",
  kitColor: "Color de la batería",
  next: "Seguir", back: "Atrás", start: "Empezar", howYouPlay: "¿Cómo tocas?", rightHanded: "Soy diestra", leftHanded: "Soy zurda",
  whatYouRemember: "¿Qué recuerdas?", rememberLittle: "Casi nada", rememberLittleText: "Un repaso corto: ritmo de rock, semicorcheas y rellenos.",
  rememberSome: "Los ritmos comunes me salen", rememberSomeText: "Empezamos con síncopas en el bombo.",
  rememberMore: "También cosas más difíciles", rememberMoreText: "Empezamos con rellenos por toda la batería y ejercicios para manos y pies.",

  // Today
  hello: "¡Hola, {name}!", howLong: "¿Cuánto tiempo tienes hoy?", minutesLong: "{count} min",
  whereAreYou: "¿Dónde tocas hoy?", placeKit: "En la batería", placeSticks: "Sin batería",
  sticksText: "Baquetas en un pad o una almohada, y los dos pies en el piso: el [derecho|izquierdo] es el bombo y el [izquierdo|derecho], el hi-hat.",
  tapDrums: "Toca la batería para escucharla sonar.", todayPlan: "Hoy te espera", songOfToday: "La canción que estás aprendiendo",
  warmup: "Calentar", review: "Repasar", new: "Nuevo", song: "Canción",
  playedToday: "Hoy tocaste {count} min", startSession: "Empezar {count} min",

  // Path
  pathTitle: "El camino de vuelta al escenario", pathText: "No hay nada bloqueado. Casi todo se puede tocar también sin batería, con los pies en el piso.",
  learnedOf: "{done} de {total}", goalTempo: "meta: {tempo}", needsKitBadge: "necesita batería",

  // Songs
  songsTitle: "La banda toca, la batería eres tú", songsText: "Primero lento y después de verdad.",
  levelEasy: "Base", levelMedium: "A fondo", levelStage: "Escenario", level: "Nivel", speed: "Velocidad", whichPart: "¿Qué parte?",
  wholeSong: "Canción completa", playSong: "Tocar", concert: "Concierto",
  concertText: "La canción completa a velocidad real. La batería de la app calla: tocas solo tú.", bestSpeed: "mejor {speed} %", notPlayedYet: "sin tocar todavía",
  backToSongs: "Todas las canciones",

  // Player
  close: "Cerrar", play: "Tocar", stop: "Parar", listen: "Escuchar", tempo: "Tempo", slower: "Más lento", faster: "Más rápido",
  viewDots: "Puntos", viewStaff: "Notas", drumsSound: "Batería", clickSound: "Clic", bandSound: "Banda",
  soundOptions: "Volumen y tamaño", size: "Tamaño de las notas", sizeNormal: "Normal", sizeLarge: "Grande",
  phaseListen: "Escucha", phaseCount: "Prepárate", phaseTurn: "Tocas tú", phaseRest: "Suelta las manos",
  roundOf: "Vuelta {round} de {rounds}", barOf: "compás {bar} de {bars}",
  howDidItGo: "¿Cómo salió?", ratingEasy: "Fácil", ratingGood: "Justo", ratingHard: "Difícil", ratingAuto: "Si no eliges, anoto «Justo».",
  nextUp: "Sigue", again: "Otra vez", done: "Listo", skip: "Saltar",
  onTheFloor: "Sin batería: platillos en la almohada, tambores en el pad y pies en el piso.",
  sessionDone: "¡Eso es, {name}!", sessionDoneText: "Tocaste {count} min. Mañana, con cinco alcanza.",
  concertDone: "¡Aplausos para {name}!", nextTimeTempo: "La próxima vez empiezas en {tempo} BPM.", nextTimeSpeed: "La próxima vez empiezas en {speed} %.", newSticker: "Sticker nuevo para el bombo", bpm: "BPM", percentOfSpeed: "{speed} %",

  // Metronome
  tapTempo: "Marca el tempo", beatsPerBar: "Tiempos por compás", division: "División", divisionQuarters: "Negras", divisionEighths: "Corcheas", divisionTriplets: "Tresillos",
  silentBars: "Compás en silencio", silentBarsText: "Cada cuatro compases, uno queda en silencio. Mantén el tempo tú sola.",

  // Me
  stickers: "Stickers del bombo", stickersText: "Se ganan tocando. Una pausa no te quita ninguno.", last14: "Últimos 14 días",
  totalTime: "En total, {time}", hoursAndMinutes: "{hours} h {minutes} min", appearance: "Aspecto", language: "Idioma", handedness: "Cómo tocas",
  theme: "Luz", themeAuto: "La del teléfono", themeLight: "Clara", themeDark: "Oscura", 
  offline: "Sin internet", offlineReady: "La app completa está guardada en el dispositivo. Funciona sin internet.",
  offlineSaving: "Guardando la app en el dispositivo…", offlineNo: "Aquí la app no se puede guardar. Ábrela desde su dirección de internet.",
  install: "Agregar a la pantalla de inicio", installText: "Después se abre como cualquier otra app.",
  installIphone: "En iPhone: en Safari, toca Compartir y elige «Agregar a inicio». Así tampoco se pierde tu avance.",
  installAndroid: "En el menú del navegador (⋮), elige «Agregar a la pantalla principal» o «Instalar app».",
  installed: "La app está en la pantalla de inicio.", backup: "Respaldo", backupText: "El avance está solo en este dispositivo. Guárdalo en un archivo si cambias de teléfono.",
  saveFile: "Guardar respaldo", openFile: "Traer respaldo", fileName: "bubenicka-respaldo", fileSaved: "El respaldo está guardado.", fileNotSaved: "No se pudo guardar el respaldo.",
  imported: "Listo, tu avance está de vuelta.", cannotRead: "Ese archivo no es un respaldo de Bubeníčka. Elige uno que empiece con «bubenicka-respaldo».",
  information: "Información", gift: "Un regalo para Lucy.",
  offerToExtend: "Estaré encantado de ampliar la app si quieres. Solo tienes que pedírmelo.",
  privacy: "Sin cuenta y sin publicidad. Nada de lo que hagas aquí sale de tu dispositivo.",
  credits: "Sonidos de batería: {kit}, licencia {license}, recortados. Tipografías Shrikhand y Onest, licencia OFL. Hecha con ayuda de Claude.",

  // Stickers
  "sticker-cherry": "El primer bum", "sticker-bow": "Tres días con baquetas", "sticker-lightning": "La primera hora", "sticker-daisy": "La primera parada completa",
  "sticker-vinyl": "La primera canción entera", "sticker-glasses": "Diez días", "sticker-heart": "Bella ciao a toda velocidad", "sticker-butterfly": "20 ejercicios",
  "sticker-disco": "Cinco horas", "sticker-strawberry": "Todas las canciones", "sticker-crown": "Bella ciao en el escenario", "sticker-rainbow": "El camino completo",

  // Drums (short names, for the lines of the score)
  "drum-cr": "Crash", "drum-hh": "Hi-hat", "drum-rd": "Ride", "drum-t1": "Tom 1", "drum-t2": "Tom 2", "drum-sn": "Caja", "drum-ft": "De piso", "drum-bd": "Bombo", "drum-hf": "Hi-hat ↓",
  // The same lines without a drum kit: what each part is played on
  "floor-cr": "Almohada", "floor-hh": "Almohada", "floor-rd": "Almohada", "floor-t1": "Pad", "floor-t2": "Pad", "floor-sn": "Pad", "floor-ft": "Pad", "floor-bd": "Pie [D|I]", "floor-hf": "Pie [I|D]",
  handR: "D", handL: "I", countHalf: "y", scoreLabel: "Notas del ejercicio", kitLabel: "Batería",

  // Notices
  soundFailed: "El sonido no empezó. Toca otra vez.", cannotSave: "Este navegador no deja guardar. El avance se pierde al cerrar.",
  newVersion: "Hay una versión nueva.", update: "Actualizar", screenMayTurnOff: "La pantalla puede apagarse. Alarga el tiempo en los ajustes del teléfono.",
};
