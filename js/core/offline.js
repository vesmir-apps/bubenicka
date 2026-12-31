/*
  offline.js - Keeps the app in the phone and puts it on the home screen.

  What it does:  starts service-worker.js, which saves every file; says when the
                 app is ready to be used without internet, when there is a new
                 version, and how to install it on each phone.
  How to use it: Offline.start(); Offline.state is "saving", "ready" or "no";
                 Offline.onChange(() => ...); Offline.install();
  Depends on:    service-worker.js, notice.js, language.js.
*/
const Offline = (() => {

  let state = "saving";
  let installEvent = null;             // given by Android when the app can be installed
  const listeners = [];

  const isInstalled = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isApple = () => /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function change(newState) {
    state = newState;
    listeners.forEach(listener => listener());
  }

  async function start() {
    addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      installEvent = event;
      change(state);
    });
    // Opened as a file (double click) there is no service worker, and it is not needed.
    if (location.protocol === "file:") return change("ready");
    if (!("serviceWorker" in navigator)) return change("no");
    try {
      const registration = await navigator.serviceWorker.register("service-worker.js");
      watchForNewVersion(registration);
      await navigator.serviceWorker.ready;
      change("ready");
      // Asks the browser not to delete the data when the phone is short of space.
      navigator.storage?.persist?.().catch(() => {});
    } catch {
      change(navigator.serviceWorker.controller ? "ready" : "no");
    }
  }

  /** The new version waits until she accepts it: it never cuts a practice. */
  function watchForNewVersion(registration) {
    const offer = worker => Notice.show(t("newVersion"), { label: t("update"), action: () => worker.postMessage("use-new-version") });
    if (registration.waiting && navigator.serviceWorker.controller) offer(registration.waiting);
    registration.addEventListener("updatefound", () => {
      const worker = registration.installing;
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller) offer(worker);
      });
    });
    const hadVersion = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadVersion) location.reload(); });
  }

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    installEvent = null;
    change(state);
  }

  return {
    start, install, isInstalled, isApple,
    get state() { return state; },
    get canInstall() { return installEvent !== null; },
    onChange(listener) { listeners.push(listener); },
  };
})();
