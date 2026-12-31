/*
  load.js - Loads the files of the app that make no use of the screen.

  What it does:  reads the scripts in the same order as index.html and gives
                 their objects to the tests.
  How to use it: const { Grid, Pieces } = require("./load.js");
  Depends on:    Node.js. Nothing has to be installed.
*/
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const FILES = [
  "music/grid.js", "music/rhythm.js", "music/melody.js", "music/exercises-basics.js", "music/exercises-technique.js", "music/exercises-songs.js",
  "music/songs.js", "music/pieces.js", "practice/timeline.js", "practice/progress.js", "practice/session-planner.js",
  "texts/sk.js", "texts/es.js", "core/saved-data-rules.js",
];
const NAMES = ["Grid", "Rhythm", "Melody", "PATH", "SONGS", "SECTION_NAMES", "Pieces", "Timeline", "Progress", "SessionPlanner", "TEXTS_SK", "TEXTS_ES", "SavedDataRules"];

const code = FILES.map(file => fs.readFileSync(path.join(__dirname, "../js", file), "utf8")).join("\n");
// The files declare their objects with "const", which stays inside the script:
// the last line hands them out.
module.exports = vm.runInThisContext(`(() => { ${code}\nreturn { ${NAMES.join(", ")} }; })()`);
