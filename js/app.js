/*
  app.js - Starts the app and changes from one screen to another.

  What it does:  the address decides the screen: #today, #path, #songs,
                 #song-bella-ciao, #metronome or #me. The practice screen
                 (player.js) opens on top of them.
  How to use it: it starts by itself when index.html opens.
  Depends on:    all the other files.
*/
const App = (() => {

  const $ = id => document.getElementById(id);
  const TABS = ["today", "path", "songs", "metronome", "me"];

  const SCREENS = {
    today: TodayScreen.show, path: PathScreen.show, songs: SongsScreen.showList,
    metronome: MetronomeScreen.show, me: MeScreen.show,
  };

  /** "#song-bella-ciao" -> { tab: "songs", songId: "bella-ciao" } */
  function placeOf(address) {
    const songId = address.match(/^#song-([a-z-]+)$/)?.[1];
    if (songId) return { tab: "songs", songId };
    const tab = address.slice(1);
    return { tab: TABS.includes(tab) ? tab : "today" };
  }

  function refresh() {
    if (Player.isOpen) return;
    MetronomeScreen.stop();
    if (!Store.data.profile.isWelcomed) return showWelcome();
    const { tab, songId } = placeOf(location.hash);
    document.body.dataset.tab = tab;
    $("tabs").hidden = false;
    $("tabs").innerHTML = TABS.map(name => `<a href="#${name}"${name === tab ? ' aria-current="page"' : ""}>${icon(name)}<span>${t(name)}</span></a>`).join("");
    if (songId) SongsScreen.showSong($("view"), songId);
    else SCREENS[tab]($("view"));
  }

  function showWelcome() {
    document.body.dataset.tab = "today";
    $("tabs").hidden = true;
    WelcomeScreen.show($("view"), refresh);
  }

  /** Puts language, light, kit color and hand on the page. */
  function applyAppearance() {
    const { settings, profile } = Store.data;
    const root = document.documentElement;
    root.lang = settings.language;
    if (settings.theme === "auto") delete root.dataset.theme;
    else root.dataset.theme = settings.theme;
    root.dataset.kit = profile.kitColor;
    $("tabs").setAttribute("aria-label", t("sections"));
    AudioEngine.setLeftHanded(profile.isLeftHanded);
  }

  function start() {
    applyAppearance();
    Player.connect();
    addEventListener("hashchange", () => { refresh(); scrollTo(0, 0); });
    refresh();
    Offline.start();
  }

  return { start, refresh, applyAppearance };
})();

App.start();
