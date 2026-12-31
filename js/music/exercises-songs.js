/*
  exercises-songs.js - Two stages of the path: styles of music, and what is
                       needed on a stage.

  What it does:  holds the exercises, with their texts in Slovak and Spanish.
  How to change: same rules as exercises-basics.js.
  Depends on:    nothing. pieces.js joins the three files of exercises.
*/
const EXERCISES_SONGS = [
  {
    id: "styles",
    name: { sk: "Štýly", es: "Estilos" },
    about: { sk: "Osem rytmov, s ktorými zahráš takmer čokoľvek.", es: "Ocho ritmos para tocar casi cualquier cosa." },
    exercises: [
      {
        id: "train", from: 75, to: 110,
        name: { sk: "Vlak", es: "Tren" },
        tip: { sk: "Šestnástiny na malom bubne, prízvuky medzi dobami. Hodí sa aj k Bella ciao.", es: "Semicorcheas en la caja con acentos entre los tiempos. También va con Bella ciao." },
        bars: [{ sn: "xxXx xxXx xxXx xxXx", bd: "x--- x--- x--- x---", hands: "RLRL RLRL RLRL RLRL" }, { sn: "xxXx xxXx xxXx XxXx", bd: "x--- x--- x--- x---", hands: "RLRL RLRL RLRL RLRL" }],
      },
      {
        id: "polka", from: 95, to: 130, beats: 2,
        name: { sk: "Polka", es: "Polca" },
        tip: { sk: "Noha na dobu, malý bubon medzi doby a každé štyri takty malý prechod.", es: "El pie en el tiempo, la caja en el medio y un relleno corto cada cuatro compases." },
        bars: [{ hh: "xx xx", sn: "-x -x", bd: "x- x-" }, { hh: "xx xx", sn: "-x -x", bd: "x- x-" }, { hh: "xx xx", sn: "-x -x", bd: "x- x-" }, { sn: "x-xx x-x-", bd: "x--- x---" }],
      },
      {
        id: "shuffle", from: 80, to: 120,
        name: { sk: "Shuffle", es: "Shuffle" },
        tip: { sk: "Z trioly hráš prvú a tretiu. Aj noha sa hojdá.", es: "Del tresillo tocas la primera y la tercera. El pie también se balancea." },
        bars: [{ hh: "x-x x-x x-x x-x", sn: "--- x-- --- x--", bd: "x-- --x x-- ---" }, { hh: "x-x x-x x-x x-x", sn: "--- x-- --- x--", bd: "x-- --x x-x ---" }],
      },
      {
        id: "half-time-shuffle", from: 55, to: 85,
        name: { sk: "Polovičný shuffle", es: "Shuffle a medio tiempo" },
        tip: { sk: "Tichá nota uprostred každej trioly, veľký úder len na 3. Ťažké, ale nádherné.", es: "Una nota suave en el medio de cada tresillo y el golpe grande solo en el 3. Difícil y hermoso." },
        bars: [{ hh: "x-x x-x x-x x-x", sn: "-g- -g- Xg- -g-", bd: "x-- --x --- ---" }, { hh: "x-x x-x x-x x-x", sn: "-g- -g- Xg- -g-", bd: "x-- --- --x --x" }],
      },
      {
        id: "reggae", from: 65, to: 90,
        name: { sk: "Reggae", es: "Reggae" },
        tip: { sk: "Jednotka je prázdna. Noha a malý bubon padnú spolu až na 3.", es: "El uno queda vacío. El pie y la caja caen juntos en el 3." },
        bars: [{ hh: "-x xx -x xx", sn: "-- -- x- --", bd: "-- -- x- --" }, { hh: "-x xx -x xo", sn: "-- -- x- --", bd: "-- -- x- --" }],
      },
      {
        id: "bossa", from: 80, to: 125,
        name: { sk: "Bossa nova", es: "Bossa nova" },
        tip: { sk: "Nohy hojdajú stále to isté. Ruka na malom bubne hrá päť úderov cez dva takty.", es: "Los pies mecen siempre lo mismo. La mano de la caja toca cinco golpes en dos compases." },
        bars: [{ hh: "xx xx xx xx", sn: "x- -x -- x-", bd: "x- -x x- -x", hf: "-- x- -- x-" }, { hh: "xx xx xx xx", sn: "-- x- -x --", bd: "x- -x x- -x", hf: "-- x- -- x-" }],
      },
      {
        id: "half-time", from: 75, to: 115,
        name: { sk: "Pomalý a veľký", es: "Lento y grande" },
        tip: { sk: "Malý bubon len na 3. Medzi údermi nechaj miesto, tam je tá sila.", es: "La caja solo en el 3. Deja espacio entre los golpes: ahí está la fuerza." },
        bars: [{ cr: "x- -- -- --", hh: "-x xx xx xx", sn: "-- -- X- --", bd: "x- -x -- -x" }, { hh: "xx xx xx xo", sn: "-- -- X- --", bd: "xx -- -- x-" }],
      },
      {
        id: "waltz", from: 100, to: 160, beats: 3,
        name: { sk: "Jazzový valčík", es: "Vals de jazz" },
        tip: { sk: "Ride sa hojdá, noha na 1 a druhá noha zatvára hi-hat na 2 a 3.", es: "El ride se balancea, un pie en el 1 y el otro cierra el hi-hat en 2 y 3." },
        bars: [{ rd: "x-- x-x x--", bd: "x-- --- ---", hf: "--- x-- x--" }, { rd: "x-- x-x x--", sn: "--- --g ---", bd: "x-- --- ---", hf: "--- x-- x--" }],
      },
    ],
  },
  {
    id: "stage",
    name: { sk: "Na pódium", es: "Al escenario" },
    about: { sk: "Zastavenia, gradácie a sólo. Presne to, čo treba do divadla.", es: "Cortes, crescendos y solos. Justo lo que hace falta en un teatro." },
    exercises: [
      {
        id: "stops", from: 80, to: 120,
        name: { sk: "Spoločné zastavenie", es: "Cortes" },
        tip: { sk: "Dva údery, ticho a prechod, ktorý ťa vráti do rytmu. Ticho počítaj ďalej.", es: "Dos golpes, silencio y un relleno que te devuelve al ritmo. Sigue contando durante el silencio." },
        bars: [{ cr: "x- -- -- --", hh: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --" }, { cr: "x--- x--- ---- ----", sn: "---- ---- ---- xxxx", bd: "x--- x--- ---- ----" }],
      },
      {
        id: "build-up", from: 80, to: 120,
        name: { sk: "Gradácia", es: "Crescendo" },
        tip: { sk: "Štyri takty stále hustejšie a silnejšie, noha na každú dobu. Potom vybuchne refrén.", es: "Cuatro compases cada vez más llenos y fuertes, con el pie en cada tiempo. Después estalla el estribillo." },
        bars: [
          { sn: "x x x x", ft: "x x x x", bd: "x x x x" }, { sn: "xx xx xx xx", bd: "x- x- x- x-", hands: "RL RL RL RL" },
          { sn: "xxxx xxxx xxxx xxxx", bd: "x--- x--- x--- x---", hands: "RLRL RLRL RLRL RLRL" }, { sn: "XXXX XXXX X--- ----", cr: "---- ---- ---- X---", bd: "x--- x--- x--- x---" },
        ],
      },
      {
        id: "trading", from: 75, to: 115,
        name: { sk: "Štyri takty pre teba", es: "Cuatro compases para ti" },
        tip: { sk: "Štyri takty rytmu a štyri prázdne: tie si vymyslíš sama. Klik ide ďalej.", es: "Cuatro compases de ritmo y cuatro vacíos: esos los inventas tú. El clic sigue." },
        bars: [
          { cr: "x- -- -- --", hh: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --" }, { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x -x --" },
          { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --" }, { hh: "xx xx xx xo", sn: "-- x- -- x-", bd: "x- -x -x --" }, {}, {}, {}, {},
        ],
      },
      {
        id: "small-piece", from: 78, to: 118,
        name: { sk: "Malá skladba", es: "Pequeña pieza" },
        tip: { sk: "Osem taktov: sloha, prechod, refrén a koniec. Zahraj ich ako na koncerte.", es: "Ocho compases: estrofa, relleno, estribillo y final. Tócalos como en un concierto." },
        bars: [
          { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x -x --" }, { hh: "xx xx xx xo", sn: "-- x- -- x-", bd: "x- -x x- --" },
          { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x -x --" }, { sn: "xxxx ---- ---- ----", t1: "---- xxxx ---- ----", t2: "---- ---- x-x- ----", ft: "---- ---- ---- x-x-", bd: "x--- x--- x--- x---" },
          { cr: "x- -- -- --", rd: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- -x", hf: "-- x- -- x-" }, { rd: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --", hf: "-- x- -- x-" },
          { hh: "x-x- x-x- ---- ----", sn: "---- x--- xxxx xxxx", bd: "x--- --x- x--- x---" }, { cr: "X- -- -- --", bd: "x- -- -- --" },
        ],
      },
    ],
  },
];
