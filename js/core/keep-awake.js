/*
  keep-awake.js - Keeps the screen on while the music plays.

  What it does:  drummers have both hands busy and do not touch the screen, so
                 the phone would turn it off.
  How to use it: KeepAwake.start(); KeepAwake.stop();
  Depends on:    notice.js, for phones that do not allow it.
*/
const KeepAwake = (() => {

  let lock = null;
  let wasExplained = false;

  async function start() {
    try {
      lock = await navigator.wakeLock.request("screen");
    } catch {
      const isPhone = matchMedia("(pointer: coarse)").matches;
      if (isPhone && !wasExplained) Notice.show(t("screenMayTurnOff"));
      wasExplained = true;             // saying it once is enough
    }
  }

  function stop() {
    lock?.release().catch(() => {});
    lock = null;
  }

  return { start, stop };
})();
