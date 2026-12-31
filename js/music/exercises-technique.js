/*
  exercises-technique.js - Three stages of the path: fills, hands, and
                           independence of the four limbs.

  What it does:  holds the exercises, with their texts in Slovak and Spanish.
  How to change: same rules as exercises-basics.js.
  Depends on:    nothing. pieces.js joins the three files of exercises.
*/
const EXERCISES_TECHNIQUE = [
  {
    id: "fills",
    name: { sk: "Prechody", es: "Rellenos" },
    about: { sk: "Šestnástiny po celej súprave, trioly a prechody, v ktorých hrá aj noha.", es: "Semicorcheas por toda la batería, tresillos y rellenos donde también toca el pie." },
    exercises: [
      {
        id: "fill-sixteenths", from: 65, to: 95,
        name: { sk: "Pol taktu šestnástin", es: "Medio compás de semicorcheas" },
        tip: { sk: "Štyri na malom, štyri na floor tome. Zápästia, nie ramená.", es: "Cuatro en la caja y cuatro en el tom de piso. Muñecas, no hombros." },
        bars: [{ cr: "x--- ---- ---- ----", hh: "--x- x-x- x-x- x-x-", sn: "---- x--- ---- x---", bd: "x--- --x- x--- ----" }, { hh: "x-x- x-x- ---- ----", sn: "---- x--- xxxx ----", ft: "---- ---- ---- xxxx", bd: "x--- --x- x--- x---" }],
      },
      {
        id: "fill-full-bar", from: 60, to: 90, needsKit: true,
        name: { sk: "Celý takt dokola", es: "Un compás entero, en círculo" },
        tip: { sk: "Štyri údery na každom bubne. Pri zmene bubna vedie vždy tá istá ruka.", es: "Cuatro golpes en cada tambor. En cada cambio guía siempre la misma mano." },
        bars: [{ cr: "x--- ---- ---- ----", hh: "--x- x-x- x-x- x-x-", sn: "---- x--- ---- x---", bd: "x--- --x- x--- ----" }, { sn: "xxxx ---- ---- ----", t1: "---- xxxx ---- ----", t2: "---- ---- xxxx ----", ft: "---- ---- ---- xxxx", bd: "x--- x--- x--- x---", hands: "RLRL RLRL RLRL RLRL" }],
      },
      {
        id: "triplet-fill", from: 65, to: 100,
        name: { sk: "Triolový prechod", es: "Relleno en tresillos" },
        tip: { sk: "Tri údery na každom bubne. Ruka, ktorá začína, sa stále strieda.", es: "Tres golpes en cada tambor. La mano que empieza cambia cada vez." },
        bars: [{ cr: "x-- --- --- ---", hh: "--x x-x x-x x-x", sn: "--- x-- --- x--", bd: "x-- --x x-- ---" }, { sn: "xxx --- --- ---", t1: "--- xxx --- ---", t2: "--- --- xxx ---", ft: "--- --- --- xxx", bd: "x-- x-- x-- x--", hands: "RLR LRL RLR LRL" }],
      },
      {
        id: "fill-with-foot", from: 70, to: 110, warmup: true,
        name: { sk: "Ruka, ruka, noha", es: "Mano, mano, pie" },
        tip: { sk: "Trioly, v ktorých tretiu notu hrá noha. Všetky tri majú znieť rovnako silno.", es: "Tresillos en los que la tercera nota es del pie. Las tres tienen que sonar igual de fuertes." },
        bars: [{ sn: "xx- xx- xx- xx-", bd: "--x --x --x --x", hands: "RL- RL- RL- RL-" }, { sn: "xx- xx- xx- x--", bd: "--x --x --x ---", hands: "RL- RL- RL- R--" }],
      },
      {
        id: "fill-hand-foot", from: 60, to: 88,
        name: { sk: "Tri rukami, jeden nohou", es: "Tres con las manos, uno con el pie" },
        tip: { sk: "Šestnástiny po bubnoch: tri údery rukami a jeden nohou. Noha vypĺňa miesto štvrtej noty.", es: "Semicorcheas por los tambores: tres golpes de mano y uno de pie, que ocupa el lugar de la cuarta nota." },
        bars: [{ hh: "x-x- x-x- x-x- x-x-", sn: "---- x--- ---- x---", bd: "x--- --x- x--- ----" }, { sn: "xxx- ---- ---- ----", t1: "---- xxx- ---- ----", t2: "---- ---- xxx- ----", ft: "---- ---- ---- xxx-", bd: "---x ---x ---x ---x", hands: "RLR- RLR- RLR- RLR-" }],
      },
      {
        id: "fill-syncopated", from: 62, to: 92,
        name: { sk: "Prechod s dierami", es: "Relleno con huecos" },
        tip: { sk: "Ticho medzi údermi robí prechod zaujímavým. Noha drží štvrtiny, aby si sa nestratila.", es: "El silencio entre los golpes hace interesante el relleno. El pie marca las negras para que no te pierdas." },
        bars: [{ hh: "x-x- x-x- x-x- x-x-", sn: "---- x--- ---- x---", bd: "x--- --x- x--- ----" }, { sn: "x--x --x- ---- ----", t1: "---- ---- x--x ----", ft: "---- ---- --x- x-x-", bd: "x--- x--- x--- x---", hands: "R--L --R- L-RL R-L-" }],
      },
    ],
  },
  {
    id: "hands",
    name: { sk: "Šikovné ruky", es: "Manos hábiles" },
    about: { sk: "Rudimenty, ktoré sa dajú hneď použiť. Nohy pri tom nikdy nestoja.", es: "Rudimentos que se usan enseguida. Los pies nunca paran." },
    exercises: [
      {
        id: "paradiddle", from: 60, to: 95, warmup: true,
        name: { sk: "Paradiddle s nohami", es: "Paradiddle con pies" },
        tip: { sk: "Poradie rúk je pod notami. Prízvuk padne raz na jednu ruku, raz na druhú.", es: "El orden de las manos está debajo de las notas. El acento cae una vez en cada mano." },
        bars: [{ sn: "Xxxx Xxxx Xxxx Xxxx", bd: "x--- ---- x--- ----", hf: "---- x--- ---- x---", hands: "RLRR LRLL RLRR LRLL" }],
      },
      {
        id: "accents", from: 60, to: 92, warmup: true,
        name: { sk: "Putujúci prízvuk", es: "El acento viajero" },
        tip: { sk: "Prízvuky v skupinách 3, 3 a 2. Tiché údery nechaj nízko pri blane.", es: "Acentos en grupos de 3, 3 y 2. Los golpes suaves quedan cerca del parche." },
        bars: [{ sn: "XxxX xxXx XxxX xxXx", bd: "x--- x--- x--- x---", hf: "---- x--- ---- x---", hands: "RLRL RLRL RLRL RLRL" }],
      },
      {
        id: "triplets", from: 65, to: 105, warmup: true,
        name: { sk: "Trioly s nohami", es: "Tresillos con pies" },
        tip: { sk: "Prvý z trojice je raz jedna ruka, raz druhá, ale noha hrá stále tú istú dobu.", es: "El primero del grupo cambia de mano, pero el pie sigue en el mismo tiempo." },
        bars: [{ sn: "Xxx Xxx Xxx Xxx", bd: "x-- --- x-- ---", hf: "--- x-- --- x--", hands: "RLR LRL RLR LRL" }, { sn: "Xxx Xxx Xxx Xxx", bd: "x-- --- x-- ---", hf: "--- x-- --- x--", hands: "RLR LRL RLR LRL" }],
      },
      {
        id: "six-stroke", from: 65, to: 105,
        name: { sk: "Šesťúderový vír", es: "Redoble de seis golpes" },
        tip: { sk: "Jeden, dva, dva a jeden: silné sú len krajné údery. Výborné do prechodov.", es: "Uno, dos, dos y uno: solo son fuertes los golpes de los extremos. Muy bueno para rellenos." },
        bars: [{ sn: "Xxx xxX Xxx xxX", bd: "x-- x-- x-- x--", hands: "RLL RRL RLL RRL" }, { sn: "Xxx xxX Xxx xxX", bd: "x-- x-- x-- x--", hands: "RLL RRL RLL RRL" }],
      },
      {
        id: "paradiddle-groove", from: 55, to: 82,
        name: { sk: "Paradiddle ako rytmus", es: "El paradiddle como ritmo" },
        tip: { sk: "Jedna ruka na hi-hate, druhá na malom bubne, poradie ostáva. Silný je len úder na 2 a 4.", es: "Una mano en el hi-hat y la otra en la caja, con el mismo orden. Solo es fuerte el golpe de 2 y 4." },
        bars: [{ hh: "x-xx -x-- x-xx -x--", sn: "-g-- X-gg -g-- X-gg", bd: "x--- ---- x-x- ----", hands: "RLRR LRLL RLRR LRLL" }],
      },
      {
        id: "dynamics", from: 65, to: 95,
        name: { sk: "Od šepotu po hrom", es: "Del susurro al trueno" },
        tip: { sk: "Štyri takty šestnástin: ticho, stredne, silno, ticho. Tempo sa nehne.", es: "Cuatro compases de semicorcheas: suave, medio, fuerte y suave. El tempo no se mueve." },
        bars: ["gggg gggg gggg gggg", "xxxx xxxx xxxx xxxx", "XXXX XXXX XXXX XXXX", "gggg gggg gggg gggg"].map(line =>
          ({ sn: line, bd: "x--- ---- x--- ----", hf: "---- x--- ---- x---", hands: "RLRL RLRL RLRL RLRL" })),
      },
    ],
  },
  {
    id: "coordination",
    name: { sk: "Každá končatina svoje", es: "Cada uno por su lado" },
    about: { sk: "Nezávislosť rúk a nôh. Všetko sa dá cvičiť aj na stoličke, nohami o zem.", es: "Independencia de manos y pies. Todo se puede practicar en una silla, con los pies en el piso." },
    exercises: [
      {
        id: "double-steps", from: 70, to: 110, warmup: true,
        name: { sk: "Nohy po dvoch, ruky po jednej", es: "Pies de a dos, manos de a una" },
        tip: { sk: "Nohy hrajú dva a dva, ruky sa striedajú. Najprv len nohy, potom pridaj ruky.", es: "Los pies van de a dos y las manos se alternan. Primero solo los pies; después suma las manos." },
        bars: [{ sn: "xx xx xx xx", bd: "xx -- xx --", hf: "-- xx -- xx", hands: "RL RL RL RL" }, { sn: "xx xx xx xx", bd: "xx -- xx --", hf: "-- xx -- xx", hands: "RL RL RL RL" }],
      },
      {
        id: "samba-feet", from: 52, to: 72, warmup: true,
        name: { sk: "Samba v nohách", es: "Samba en los pies" },
        tip: { sk: "Noha hrá dobu a šestnástinu pred ďalšou, druhá noha padne medzi. Ruky len pokojne plynú.", es: "Un pie toca el tiempo y la semicorchea anterior al siguiente; el otro cae en el medio. Las manos solo fluyen." },
        bars: [{ sn: "xxxx xxxx xxxx xxxx", bd: "x--x x--x x--x x--x", hf: "--x- --x- --x- --x-", hands: "RLRL RLRL RLRL RLRL" }],
      },
      {
        id: "three-over-four", from: 70, to: 110,
        name: { sk: "Tri proti štyrom", es: "Tres contra cuatro" },
        tip: { sk: "Ruka hrá každú tretiu osminu, nohy rovné štvrtiny. Vráti sa ti to po troch taktoch.", es: "La mano toca cada tres corcheas y los pies, negras derechas. Vuelven a coincidir después de tres compases." },
        bars: [{ hh: "x- -x -- x-", sn: "-- x- -- x-", bd: "x- -- x- --", hf: "-- x- -- x-" }, { hh: "-x -- x- -x", sn: "-- x- -- x-", bd: "x- -- x- --", hf: "-- x- -- x-" }, { hh: "-- x- -x --", sn: "-- x- -- x-", bd: "x- -- x- --", hf: "-- x- -- x-" }],
      },
      {
        id: "linear", from: 55, to: 85,
        name: { sk: "Nikdy dve naraz", es: "Nunca dos a la vez" },
        tip: { sk: "Lineárny rytmus: každý úder je sám. Hraj pomaly, kým nezačne tancovať.", es: "Ritmo lineal: cada golpe va solo. Tócalo lento hasta que empiece a bailar." },
        bars: [{ hh: "-xx- -xx- x-xx -x-x", sn: "---- X--- ---- X---", bd: "x--x ---x -x-- --x-" }],
      },
      {
        id: "jazz-ride", from: 80, to: 135,
        name: { sk: "Swing na ride", es: "Swing en el ride" },
        tip: { sk: "Druhá noha zatvára hi-hat na 2 a 4. Malý bubon len komentuje, potichu.", es: "El otro pie cierra el hi-hat en 2 y 4. La caja solo comenta, bajito." },
        bars: [{ rd: "x-- x-x x-- x-x", sn: "--- --- --g ---", hf: "--- x-- --- x--" }, { rd: "x-- x-x x-- x-x", sn: "--g --- --- --g", bd: "--- --- --x ---", hf: "--- x-- --- x--" }],
      },
    ],
  },
];
