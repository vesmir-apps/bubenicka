/*
  exercises-basics.js - The first three stages of the path: remembering, a bass
                        drum that moves, and a hi-hat with life of its own.

  What it does:  holds the exercises, with their texts in Slovak and Spanish.
  For whom:      someone who took lessons for a year, played on a stage and has
                 not practiced for some months. She does not begin from zero.
  How to change: the music is written as explained in grid.js.
                 id      never change it: the saved progress is tied to it.
                 from    tempo to begin with.   to   tempo of the goal.
                 warmup  true if it is good to begin a session with it.
                 needsKit  true if it makes no sense without real drums, because
                           it is about moving around them or opening the hi-hat.
                           All the others can also be played on a chair: sticks on
                           a pad and a pillow, and both feet on the floor.
  Depends on:    nothing. pieces.js joins the three files of exercises.
*/
const EXERCISES_BASICS = [
  {
    id: "refresh",
    name: { sk: "Ruky a nohy si spomenú", es: "Manos y pies recuerdan" },
    about: { sk: "Rýchle zopakovanie toho, čo si už hrala. Hneď so štyrmi končatinami.", es: "Un repaso rápido de lo que ya tocabas. Desde el principio, con manos y pies." },
    exercises: [
      {
        id: "march-in-place", from: 75, to: 120, warmup: true,
        name: { sk: "Osminy nad nohami", es: "Corcheas sobre los pies" },
        tip: { sk: "Nohy sa striedajú ako pri chôdzi: [pravá|ľavá] na 1 a 3, [ľavá|pravá] na 2 a 4. Ruky idú rovnomerne nad nimi.", es: "Los pies se alternan como al caminar: [derecho|izquierdo] en 1 y 3, [izquierdo|derecho] en 2 y 4. Las manos van parejas por encima." },
        bars: [{ sn: "xx xx xx xx", bd: "x- -- x- --", hf: "-- x- -- x-", hands: "RL RL RL RL" }, { sn: "xx xx xx xx", bd: "x- -- x- --", hf: "-- x- -- x-", hands: "RL RL RL RL" }],
      },
      {
        id: "doubles", from: 65, to: 105, warmup: true,
        name: { sk: "Dva a dva", es: "De a dos" },
        tip: { sk: "Druhý úder každej ruky nech je rovnako silný ako prvý. Nohy držia dobu.", es: "El segundo golpe de cada mano, tan fuerte como el primero. Los pies llevan el tiempo." },
        bars: [{ sn: "xx xx xx xx", bd: "x- -- x- --", hf: "-- x- -- x-", hands: "RR LL RR LL" }, { sn: "xx xx xx xx", bd: "x- -- x- --", hf: "-- x- -- x-", hands: "RR LL RR LL" }],
      },
      {
        id: "rock-full", from: 75, to: 120,
        name: { sk: "Rockový rytmus", es: "Ritmo de rock" },
        tip: { sk: "Tento poznáš. Skontroluj len, či hi-hat ide rovno aj vtedy, keď padne malý bubon.", es: "Este lo conoces. Solo controla que el hi-hat siga parejo cuando cae la caja." },
        bars: [{ hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -- xx --" }, { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --" }],
      },
      {
        id: "sixteenths-hands", from: 60, to: 90, warmup: true,
        name: { sk: "Šestnástiny s nohami", es: "Semicorcheas con pies" },
        tip: { sk: "Ak cítiš napätie v predlaktí, spomaľ. Prízvuk je len prvý úder každej doby.", es: "Si sientes tensión en el antebrazo, baja el tempo. El acento es solo el primer golpe de cada tiempo." },
        bars: [{ sn: "Xxxx Xxxx Xxxx Xxxx", bd: "x--- ---- x--- ----", hf: "---- x--- ---- x---", hands: "RLRL RLRL RLRL RLRL" }],
      },
      {
        id: "fill-toms", from: 70, to: 110, needsKit: true,
        name: { sk: "Cesta po bubnoch", es: "Paseo por los tambores" },
        tip: { sk: "Dva údery na každom bubne a noha drží štvrtiny. Skonči crashom.", es: "Dos golpes en cada tambor y el pie marca las negras. Termina en el crash." },
        bars: [{ cr: "x- -- -- --", hh: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- -- x- --" }, { sn: "xx -- -- --", t1: "-- xx -- --", t2: "-- -- xx --", ft: "-- -- -- xx", bd: "x- x- x- x-", hands: "RL RL RL RL" }],
      },
      {
        id: "fill-phrase", from: 75, to: 115,
        name: { sk: "Celá fráza", es: "La frase completa" },
        tip: { sk: "Tri takty rytmu a prechod v šestnástinách. Rytmus pred prechodom nezrýchľuj.", es: "Tres compases de ritmo y un relleno en semicorcheas. No aceleres antes del relleno." },
        bars: [
          { cr: "x- -- -- --", hh: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- -- xx --" }, { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --" },
          { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -- xx --" }, { hh: "x-x- x-x- ---- ----", sn: "---- x--- x-x- xxxx", bd: "x--- ---- x--- ----" },
        ],
      },
    ],
  },
  {
    id: "kick",
    name: { sk: "Noha sa rozhýbe", es: "El pie se suelta" },
    about: { sk: "Basový bubon mimo dôb a v šestnástinách. Ruky ostávajú pokojné.", es: "El bombo fuera de los tiempos y en semicorcheas. Las manos, tranquilas." },
    exercises: [
      {
        id: "kick-offbeats", from: 70, to: 110,
        name: { sk: "Noha medzi dobami", es: "El pie entre los tiempos" },
        tip: { sk: "Po jednotke hrá noha len na „a“. Zaspievaj si to skôr, ako to zahráš.", es: "Después del uno, el pie toca solo en los «y». Cántalo antes de tocarlo." },
        bars: [{ hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x -x --" }, { hh: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x -x -x" }],
      },
      {
        id: "kick-four", from: 85, to: 125,
        name: { sk: "Štvrtiny nohou, osminy medzi", es: "Negras en el pie, corcheas en el aire" },
        tip: { sk: "Noha hrá každú dobu a hi-hat len medzi nimi. Nohy a ruky sa nikdy nestretnú na hi-hate.", es: "El pie toca cada tiempo y el hi-hat solo en el medio. El pie y el hi-hat nunca coinciden." },
        bars: [{ hh: "-x -x -x -x", sn: "-- x- -- x-", bd: "x- x- x- x-" }, { hh: "-x -x -x -x", sn: "-- x- -- x-", bd: "x- x- x- xx" }],
      },
      {
        id: "kick-late-two", from: 60, to: 90,
        name: { sk: "Tesne pred trojkou", es: "Justo antes del tres" },
        tip: { sk: "Noha zahrá poslednú šestnástinu druhej doby a hneď trojku. Hi-hat sa nesmie pohnúť.", es: "El pie toca la última semicorchea del segundo tiempo y enseguida el tres. El hi-hat no se mueve." },
        bars: [{ hh: "x-x- x-x- x-x- x-x-", sn: "---- x--- ---- x---", bd: "x--- ---x x--- ----" }, { hh: "x-x- x-x- x-x- x-x-", sn: "---- x--- ---- x---", bd: "x--- ---x x-x- ----" }],
      },
      {
        id: "kick-sixteenths", from: 60, to: 90,
        name: { sk: "Bodkovaná noha", es: "El pie con puntillo" },
        tip: { sk: "Medzi prvým a druhým úderom nohy sú tri šestnástiny. Počúvaj, ako druhý padne medzi hi-haty.", es: "Entre el primer y el segundo golpe del pie hay tres semicorcheas. El segundo cae entre dos hi-hats." },
        bars: [{ hh: "x-x- x-x- x-x- x-x-", sn: "---- x--- ---- x---", bd: "x--x ---- x-x- ----" }, { hh: "x-x- x-x- x-x- x-x-", sn: "---- x--- ---- x---", bd: "x--x --x- --x- ----" }],
      },
      {
        id: "kick-funk", from: 60, to: 88,
        name: { sk: "Funky dva takty", es: "Dos compases funky" },
        tip: { sk: "Dva takty, dve otázky a odpovede medzi nohou a malým bubnom.", es: "Dos compases con preguntas y respuestas entre el pie y la caja." },
        bars: [{ hh: "x-x- x-x- x-x- x-x-", sn: "---- X--- ---- X--g", bd: "x-x- ---x --x- ----" }, { hh: "x-x- x-x- x-x- x-x-", sn: "-g-- X--- ---- X---", bd: "x-x- ---x --x- --x-" }],
      },
      {
        id: "foot-hat-groove", from: 75, to: 115,
        name: { sk: "Ľavá noha sa pridá", es: "Entra el pie del hi-hat" },
        tip: { sk: "Ruka na ride a druhá noha zatvára hi-hat na 2 a 4. Na zemi ťukaj pätou alebo špičkou.", es: "La mano va al ride y el otro pie cierra el hi-hat en 2 y 4. En el piso, golpea con la punta o el talón." },
        bars: [{ rd: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --", hf: "-- x- -- x-" }, { rd: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x -x --", hf: "-- x- -- x-" }],
      },
    ],
  },
  {
    id: "hats",
    name: { sk: "Hi-hat ožije", es: "El hi-hat cobra vida" },
    about: { sk: "Otvorené údery, prízvuky, šestnástiny a tiché noty okolo malého bubna.", es: "Golpes abiertos, acentos, semicorcheas y notas suaves alrededor de la caja." },
    exercises: [
      {
        id: "open-before-one", from: 70, to: 110, needsKit: true,
        name: { sk: "Nádych pred jednotkou", es: "Un respiro antes del uno" },
        tip: { sk: "Krúžok je otvorený hi-hat. Noha ho zavrie presne na jednotku.", es: "El círculo es hi-hat abierto. El pie lo cierra justo en el uno." },
        bars: [{ hh: "xx xx xx xo", sn: "-- x- -- x-", bd: "x- -- xx --" }, { hh: "xx xo xx xo", sn: "-- x- -- x-", bd: "x- -x x- --" }],
      },
      {
        id: "disco", from: 90, to: 122, needsKit: true,
        name: { sk: "Disko", es: "Disco" },
        tip: { sk: "Hi-hat sa otvára medzi dobami. [Ľavá|Pravá] noha ho na každú dobu zavrie.", es: "El hi-hat se abre entre los tiempos. El pie [izquierdo|derecho] lo cierra en cada tiempo." },
        bars: [{ hh: "xo xo xo xo", sn: "-- x- -- x-", bd: "x- x- x- x-" }, { hh: "xo xo xo xo", sn: "-- x- -- xx", bd: "x- x- x- x-" }],
      },
      {
        id: "hat-accents", from: 70, to: 110,
        name: { sk: "Hi-hat, ktorý dýcha", es: "Un hi-hat que respira" },
        tip: { sk: "Doba silno okrajom, medzi dobami ľahko špičkou paličky. Rytmus zrazu pláva.", es: "En el tiempo, fuerte con el cuello de la baqueta; en el medio, liviano con la punta. El ritmo empieza a flotar." },
        bars: [{ hh: "Xx Xx Xx Xx", sn: "-- x- -- x-", bd: "x- -x -x --" }, { hh: "Xx Xx Xx Xo", sn: "-- x- -- x-", bd: "x- -x x- --" }],
      },
      {
        id: "sixteenths-beat", from: 62, to: 95,
        name: { sk: "Obe ruky na hi-hate", es: "Las dos manos en el hi-hat" },
        tip: { sk: "Na 2 a 4 odíde [pravá|ľavá] ruka na malý bubon a hneď sa vráti.", es: "En 2 y 4 la mano [derecha|izquierda] va a la caja y vuelve enseguida." },
        bars: [{ hh: "xxxx -xxx xxxx -xxx", sn: "---- x--- ---- x---", bd: "x--- --x- --x- ----", hands: "RLRL RLRL RLRL RLRL" }, { hh: "xxxx -xxx xxxx -xxo", sn: "---- x--- ---- x---", bd: "x--- --x- x-x- ----", hands: "RLRL RLRL RLRL RLRL" }],
      },
      {
        id: "ghost-notes", from: 62, to: 92,
        name: { sk: "Tiché noty", es: "Notas suaves" },
        tip: { sk: "Malý prázdny krúžok sa sotva dotkne blany. Prízvuky na 2 a 4 ostávajú veľké.", es: "El círculo chico y vacío apenas roza el parche. Los acentos de 2 y 4 siguen grandes." },
        bars: [{ hh: "x-x- x-x- x-x- x-x-", sn: "---- X--g -g-- X---", bd: "x--- --x- x--- ----" }, { hh: "x-x- x-x- x-x- x-x-", sn: "---- X--g -g-- X--g", bd: "x--- --x- --x- ----" }],
      },
      {
        id: "ride-chorus", from: 80, to: 120,
        name: { sk: "Refrén na ride", es: "Estribillo en el ride" },
        tip: { sk: "Štyri takty: crash, ride a druhá noha na 2 a 4. Prechod nech vedie späť na začiatok.", es: "Cuatro compases: crash, ride y el otro pie en 2 y 4. El relleno te lleva de vuelta al principio." },
        bars: [
          { cr: "x- -- -- --", rd: "-x xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --", hf: "-- x- -- x-" }, { rd: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x -x --", hf: "-- x- -- x-" },
          { rd: "xx xx xx xx", sn: "-- x- -- x-", bd: "x- -x x- --", hf: "-- x- -- x-" }, { rd: "xx xx -- --", sn: "-- x- xx --", t1: "-- -- -- x-", ft: "-- -- -- -x", bd: "x- -x -- --" },
        ],
      },
    ],
  },
];
