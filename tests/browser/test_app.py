#!/usr/bin/env python3
"""
test_app.py - Uses the app in a real browser and checks what a person would see.

What it does:  measures the sound, opens every screen in several sizes, cuts the
               connection, saves and brings back a backup, and tries careless use.
How to use it: python3 tests/browser/test_app.py            (from the folder "app")
               python3 tests/browser/test_app.py --session  also a whole session of
               5 minutes, in real time, touching the screen only once
Depends on:    Python 3, the package "playwright" and Chrome.
"""

import functools
import http.server
import json
import sys
import tempfile
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

APP = Path(__file__).resolve().parents[2]
PORT = 8792
ADDRESS = f"http://127.0.0.1:{PORT}/"
KEY = "bubenicka-v1"
SIZES = {"small phone": (320, 568), "phone": (390, 844), "phone lying": (844, 390), "tablet": (820, 1180), "computer": (1280, 800)}
TABS = ["today", "path", "songs", "song-bella-ciao", "metronome", "me"]
WELCOMED = {"profile": {"isWelcomed": True, "kitColor": "coral", "isLeftHanded": False, "place": "kit", "startStage": "refresh", "songId": "bella-ciao"}}

results = []


def check(name, is_right, detail=""):
    results.append(is_right)
    print(f"{'PASS' if is_right else 'FAIL'}  {name}{'  ' + str(detail) if detail else ''}", flush=True)


# ==================== Server and browser ====================

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(APP))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


class Phone:
    """A clean browser. It writes down every error of the console."""

    def __init__(self, browser, size="phone", data=WELCOMED, is_dark=False, address=ADDRESS):
        width, height = SIZES[size]
        self.context = browser.new_context(viewport={"width": width, "height": height}, color_scheme="dark" if is_dark else "light", accept_downloads=True)
        if data:
            self.context.add_init_script(f"localStorage.getItem('{KEY}') || localStorage.setItem('{KEY}', {json.dumps(json.dumps(data))})")
        self.errors = []
        self.address = address
        self.page = self.new_page()

    def new_page(self):
        page = self.context.new_page()
        page.on("pageerror", lambda error: self.errors.append(str(error)))
        page.on("console", lambda message: self.errors.append(message.text) if message.type in ("error", "warning") else None)
        return page

    def open(self, tab="today"):
        self.page.goto(f"{self.address}#{tab}")
        self.page.wait_for_timeout(150)

    def saved(self):
        return json.loads(self.page.evaluate(f"localStorage.getItem('{KEY}')"))


# ==================== Sound ====================

RENDER = """async () => {
  // Plays every piece in a silent studio (OfflineAudioContext) and measures it.
  const rate = 32000;
  const studio = new OfflineAudioContext(2, rate, rate);
  const samples = await AudioEngine.decodeRecordings(studio);
  async function render(moments, tempo, seconds, only) {
    const context = new OfflineAudioContext(1, Math.ceil(seconds * rate), rate);
    const stage = { context, samples, volumes: AudioEngine.buildMixer(context) };
    let time = 0.1;
    const times = [];
    for (const moment of moments) {
      time += moment.waitSeconds ?? moment.waitBeats * 60 / (tempo * (moment.speed || 1));
      if (time > seconds - 0.5) break;
      for (const sound of moment.sounds) if (!only || only(sound)) { AudioEngine.bookSound(sound, time, 60 / tempo, stage); times.push(time); }
    }
    return { data: (await context.startRendering()).getChannelData(0), times };
  }
  const report = { loudest: 0, where: "", quietest: 9, pieces: 0, latest: 0 };
  const pieces = [...Progress.allExercises().map(e => [e.id, Pieces.fromExercise(e), e.to]),
    ...SONGS.flatMap(song => Pieces.LEVELS.map(level => [`${song.id} ${level}`, Pieces.fromSong(song, level), song.tempo]))];
  for (const [name, piece, tempo] of pieces) {
    const seconds = Math.min(Timeline.secondsOfPass(piece, tempo) + 4, 75);
    const { data } = await render(Timeline.practice(piece, { rounds: 1, passes: 1 }), tempo, seconds);
    let loudest = 0;
    for (const value of data) loudest = Math.max(loudest, Math.abs(value));
    report.pieces += 1;
    if (loudest > report.loudest) Object.assign(report, { loudest, where: name });
    report.quietest = Math.min(report.quietest, loudest);
  }
  // Snare alone: the first sound of each hit against the time that was written.
  const exercise = Progress.allExercises().find(e => e.id === "march-in-place");
  const { data, times } = await render(Timeline.practice(Pieces.fromExercise(exercise), { rounds: 1, passes: 2 }), 90, 18, sound => sound.group === "drums");
  const delays = times.map(time => {
    const start = Math.floor((time - 0.01) * rate);
    let index = start;
    while (index < start + rate * 0.2 && Math.abs(data[index]) < 0.05) index += 1;
    return 1000 * (index / rate - time);
  });
  report.delays = [Math.min(...delays), Math.max(...delays)];
  return report;
}"""


def test_sound(browser):
    phone = Phone(browser)
    phone.open()
    report = phone.page.evaluate(RENDER)
    check("every piece sounds and none distorts", 0.1 < report["quietest"] and report["loudest"] < 1,
          f"{report['pieces']} pieces, loudest {report['loudest']:.2f} ({report['where']}), quietest {report['quietest']:.2f}")
    low, high = report["delays"]
    check("the hits fall where they are written", high - low < 12 and abs(low) < 20, f"from {low:.1f} to {high:.1f} ms")


# ==================== What is seen ====================

FIND_CUT = """() => {
  const wide = document.documentElement.clientWidth;
  const bad = [];
  for (const element of document.querySelectorAll("h1,h2,h3,p,button,a,b,small,span,label,input,select,output,li,figure")) {
    if (element.closest(".curtain, .petals, svg, dialog:not([open]), .hidden-text") || !element.checkVisibility()) continue;
    const { left, right, width } = element.getBoundingClientRect();
    if (width && (left < -1 || right > wide + 1)) bad.push(`out: ${element.tagName} ${element.textContent.trim().slice(0, 30)}`);
    if (element.matches("button, a, output") && element.scrollWidth > element.clientWidth + 2) bad.push(`cut: ${element.textContent.trim().slice(0, 30)}`);
  }
  return bad;
}"""


def test_screens(browser):
    problems, count = [], 0
    for size in SIZES:
        for language in ("sk", "es"):
            for is_dark in (False, True):
                phone = Phone(browser, size, {**WELCOMED, "settings": {"language": language}}, is_dark)
                for tab in TABS:
                    phone.open(tab)
                    count += 1
                    problems += [f"{size}, {language}, {tab}: {bad}" for bad in phone.page.evaluate(FIND_CUT)]
                problems += [f"{size}, {language}: {error}" for error in phone.errors]
                phone.context.close()
    check("nothing is cut in any screen, size, language or light", not problems, problems[:8] or f"{count} views")


def test_scores(browser):
    """Every exercise and every song, as dots and as notes."""
    problems, count = [], 0
    for size in SIZES:
        for view in ("dots", "staff"):
            phone = Phone(browser, size, {**WELCOMED, "settings": {"view": view, "language": "sk" if view == "dots" else "es"}})
            phone.open("path")
            bad = phone.page.evaluate("""async findCut => {
              const find = eval(findCut), bad = [];
              let count = 0;
              const look = name => {
                count += 1;
                bad.push(...find().map(text => `${name}: ${text}`));
                const drawn = document.querySelectorAll("#score-place .hit").length;
                const written = window.expectedHits;
                if (drawn !== written) bad.push(`${name}: ${drawn} notes drawn, ${written} written`);
              };
              for (const exercise of Progress.allExercises()) {
                window.expectedHits = Pieces.fromExercise(exercise).hits.length;
                Player.openExercise(exercise); look(exercise.id);
                history.back(); await new Promise(resolve => addEventListener("popstate", () => setTimeout(resolve), { once: true }));
              }
              // The songs, without playing them
              const paper = Object.assign(document.createElement("div"), { style: "position:fixed;inset:0;overflow:auto" });
              document.body.append(paper);
              for (const song of SONGS) for (const level of Pieces.LEVELS) {
                const piece = Pieces.fromSong(song, level), score = new ScoreView(paper, piece);
                count += 1;
                if (paper.querySelectorAll(".hit").length !== piece.hits.length) bad.push(`${song.id} ${level}: notes are missing`);
                if (paper.scrollWidth > paper.clientWidth + 1) bad.push(`${song.id} ${level}: too wide`);
                if (piece.hits.some(hit => !score.elementsByBeat.get(Math.round(hit.beat * 1000)))) bad.push(`${song.id} ${level}: a note cannot light up`);
                score.destroy();
              }
              paper.remove();
              return { bad, count };
            }""", FIND_CUT)
            count += bad["count"]
            problems += [f"{size}, {view}, {text}" for text in bad["bad"]] + phone.errors
            phone.context.close()
    check("every score is complete and fits", not problems, problems[:8] or f"{count} scores")


# ==================== Use ====================

def play_to_the_end(page, seconds=60):
    page.wait_for_selector("#player-card:not([hidden])", timeout=seconds * 1000)


def test_first_day(browser):
    phone = Phone(browser, data=None)
    page = phone.page
    phone.open()
    is_for_lucy = page.text_content(".drum-kit .name") == "Lucy" and "Lucy" in page.inner_text("h1")
    check("the drum and the welcome say Lucy, and nobody asks for a name", is_for_lucy and page.locator("input[type=text]").count() == 0)
    page.locator(".color.kit-mint").click()
    page.click("#next")
    page.get_by_text("Som ľaváčka").click()
    page.get_by_text("Bežné rytmy").click()
    page.click("#start")
    page.reload()
    page.wait_for_timeout(200)
    profile = phone.saved()["profile"]
    check("the welcome is remembered after closing", [profile[key] for key in ("kitColor", "isLeftHanded", "startStage", "isWelcomed")] == ["mint", True, "kick", True], profile)
    check("the first screen says her name", page.inner_text("h1") == "Ahoj, Lucy!", page.inner_text("h1"))
    check("no errors on the first day", not phone.errors, phone.errors)
    phone.context.close()


def test_light_and_note(browser):
    """With light nothing big is white, the letters are readable, and the note is under the drums."""
    phone = Phone(browser, "tablet")
    page = phone.page
    grounds = {}
    for tab in TABS:
        phone.open(tab)
        grounds[tab] = page.evaluate("getComputedStyle(document.body).backgroundColor")
    check("with light every screen stands on sand", set(grounds.values()) == {"rgb(239, 228, 207)"}, set(grounds.values()))
    weak = page.evaluate("""() => {
      const style = getComputedStyle(document.documentElement);
      const light = name => {
        const parts = style.getPropertyValue(name).trim().match(/[0-9a-f]{2}/gi).map(part => parseInt(part, 16) / 255);
        const [r, g, b] = parts.map(part => part <= .04045 ? part / 12.92 : ((part + .055) / 1.055) ** 2.4);
        return .2126 * r + .7152 * g + .0722 * b;
      };
      const weak = [];
      for (const letters of ["--ink", "--ink-soft", "--hh", "--sn", "--bd", "--cr", "--rd", "--t1", "--t2", "--ft", "--hf"])
        for (const ground of ["--ground", "--paper", "--field"]) {
          const contrast = (light(ground) + .05) / (light(letters) + .05);
          if (contrast < 4.5) weak.push(`${letters} on ${ground}: ${contrast.toFixed(2)}`);
        }
      return weak;
    }""")
    check("the letters and the drums are readable on sand", not weak, weak)
    for data, name in ((WELCOMED, "today"), (None, "welcome")):
        other = Phone(browser, data=data)
        other.open()
        kit, note = (other.page.locator(place).bounding_box() for place in (".drum-kit", ".kit-note"))
        check(f"the note is right under the drums ({name})", 0 <= note["y"] - kit["y"] - kit["height"] < 30)
        other.context.close()
    phone.context.close()


def test_exercise(browser):
    phone = Phone(browser)
    page = phone.page
    phone.open("path")
    page.click("[data-exercise=march-in-place]")
    first = int(page.inner_text("#tempo-value b"))
    page.click("[data-action=faster]")
    second = int(page.inner_text("#tempo-value b"))
    page.click("[data-action=slower]")
    check("the tempo changes one BPM at a time", (second, int(page.inner_text("#tempo-value b"))) == (first + 1, first))
    for _ in range(160):
        page.click("[data-action=faster]")
    page.click("[data-action=play]")
    page.wait_for_function("document.querySelector('#player').dataset.phase === 'count'", timeout=20000)
    page.wait_for_function("document.querySelector('#player').dataset.phase === 'turn'", timeout=20000)
    page.wait_for_timeout(400)
    check("the notes light up and the line moves", page.locator("#score-place .hit.on").count() > 0 and page.locator(".line.current .playhead").count() == 1)
    page.click("[data-toggle=drumsOn]")
    page.click("[data-action=view]")
    check("changing to notes while it plays does not stop it", page.evaluate("AudioEngine.isPlaying"))
    page.go_back()
    page.wait_for_timeout(200)
    check("the back button closes the practice and the sound", page.is_hidden("#player") and not page.evaluate("AudioEngine.isPlaying"))
    check("something stopped half way is not written down", phone.saved()["items"] == {})

    phone.open("songs")
    page.click("text=Bella ciao")
    page.click("[data-part='5']")                     # the end: four bars
    for _ in range(8):
        page.click("[data-step='5']")
    page.click("#play-song")
    play_to_the_end(page)
    page.click("[data-rating=easy]")
    saved = phone.saved()["songs"]["bella-ciao"]
    check("a part of a song is not counted as the whole song", saved["plays"] == 0 and saved["best"] == {}, saved)
    page.click("#player-card [data-action=close]")
    page.wait_for_timeout(200)
    check("no errors while playing", not phone.errors, phone.errors)
    phone.context.close()


def test_player_buttons(browser):
    """The speakers are crossed out alone, "skip" stands out and "+" is not next to "play"."""
    phone = Phone(browser)
    page = phone.page
    phone.open()
    page.click("#start-session")
    for toggle in ("drumsOn", "clickOn"):
        button = page.locator(f"[data-toggle={toggle}]")
        was_on = button.get_attribute("aria-pressed") == "true"
        looks = {}
        for _ in range(2):
            looks[button.get_attribute("aria-pressed")] = button.locator(".gap").count()
            button.click()
        line = button.evaluate("element => getComputedStyle(element).textDecorationLine")
        check(f"only the speaker is crossed out ({toggle})", looks == {"true": 0, "false": 1} and line == "none", looks)
        check(f"two taps leave it as it was ({toggle})", (button.get_attribute("aria-pressed") == "true") == was_on)
    color = "element => getComputedStyle(element).backgroundColor"
    others = {button.evaluate(color) for button in page.locator(".toggles button:not([data-action=skip])").all()}
    check("skip does not look like the other buttons", page.locator("[data-action=skip]").evaluate(color) not in others)
    phone.context.close()
    for size in ("small phone", "phone", "tablet"):
        phone = Phone(browser, size)
        phone.open("path")
        phone.page.click("[data-exercise=march-in-place]")
        plus, play = (phone.page.locator(f"[data-action={name}]").bounding_box() for name in ("faster", "play"))
        gap = play["x"] - plus["x"] - plus["width"]
        check(f"there is space between + and play ({size})", gap >= 18, f"{gap:.0f} px")
        phone.context.close()


def test_backup(browser):
    phone = Phone(browser, data={**WELCOMED, "items": {"doubles": {"tempo": 70, "best": 70, "plays": 2, "rating": "good", "last": "2026-12-20"}}, "days": {"2026-12-20": 600}, "stickers": {"cherry": "2026-12-20"}})
    phone.open("me")
    with phone.page.expect_download() as download:
        phone.page.click("#save-file")
    path = Path(tempfile.mkdtemp()) / "backup.json"
    download.value.save_as(path)
    other = Phone(browser)
    other.open("me")
    other.page.set_input_files("#backup-file", str(path))
    other.page.wait_for_timeout(300)
    saved = other.saved()
    check("a backup comes back in another phone", saved["items"]["doubles"]["best"] == 70 and saved["days"] == {"2026-12-20": 600} and "cherry" in saved["stickers"])
    wrong = path.with_name("wrong.json")
    for content in ("not json", "[]", '{"app": "other"}', ""):
        wrong.write_text(content)
        other.page.set_input_files("#backup-file", str(wrong))
        other.page.wait_for_timeout(150)
        is_warned = "Bubeníčky" in other.page.inner_text("#notice")
        check(f"a wrong file only gives a message ({content or 'empty'})", is_warned and other.saved()["items"] == saved["items"])
    check("no errors with backups", not other.errors, other.errors)
    phone.context.close()
    other.context.close()


def test_careless_use(browser):
    phone = Phone(browser)
    page = phone.page
    phone.open("songs")
    page.click("text=When the Saints")
    page.click("#concert")
    for _ in range(9):
        page.locator("[data-action=play]").first.click()      # play, stop, play, stop...
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)
    check("many taps in a row leave it silent and closed", page.is_hidden("#player") and not page.evaluate("AudioEngine.isPlaying"))
    phone.open("metronome")
    page.click("#metronome-play")
    page.wait_for_timeout(400)
    page.click("[data-beats='3']")
    page.click("[data-division='3']")
    page.click("#tabs a[href='#path']")
    page.wait_for_timeout(200)
    check("the metronome stops when she leaves", not page.evaluate("AudioEngine.isPlaying"))
    page.click("[data-exercise=polka]")
    page.click("[data-action=play]")
    page.wait_for_timeout(500)
    page.reload()
    page.wait_for_timeout(300)
    check("reloading in the middle returns to the screen", page.is_visible("#view h1") and page.is_hidden("#player"))
    phone.open("nothing-here")
    check("an unknown address shows the first screen", page.is_visible("#start-session"))
    phone.open("song-nothing")
    check("an unknown song shows the list", page.locator(".song-list li").count() == 5)
    page.set_viewport_size({"width": 844, "height": 390})
    check("no errors with careless use", not phone.errors, phone.errors)
    phone.context.close()

    damaged = Phone(browser, data=None)
    damaged.context.add_init_script(f"localStorage.setItem('{KEY}', '{{damaged')")
    damaged.open()
    check("damaged data opens the welcome instead of failing", damaged.page.is_visible("#next") and not damaged.errors, damaged.errors)
    damaged.context.close()


def test_concert(browser):
    phone = Phone(browser)
    page = phone.page
    phone.open("songs")
    # The shortest song, much faster: only the end of the concert matters here.
    page.evaluate("() => { SONGS.forEach(song => { song.tempo = 900; }); }")
    page.click("text=Tancuj")
    page.click("#concert")
    play_to_the_end(page)
    saved = phone.saved()
    check("the concert ends with applause and is written down", "Potlesk" in page.inner_text("#player-card") and saved["songs"]["tancuj"]["best"] == {"easy": 100}, saved["songs"])
    check("the first song gives its sticker", "vinyl" in saved["stickers"] and page.locator(".new-stickers figure").count() >= 1)
    phone.context.close()


# ==================== Without internet ====================

def test_offline(browser, server):
    phone = Phone(browser)
    page = phone.page
    phone.open("me")
    page.wait_for_selector(".offline-state.ready", timeout=20000)
    page.close()
    server.shutdown()
    server.server_close()
    phone.page = page = phone.new_page()
    phone.errors.clear()
    works = []
    for tab in TABS:
        phone.open(tab)
        works.append(page.is_visible("#view h1, .dial"))
    check("closed and opened again without a server, every screen works", all(works), works)
    phone.open("path")
    page.click("[data-exercise=rock-full]")
    page.click("[data-action=play]")
    page.wait_for_timeout(1500)
    check("it also sounds without a server", page.evaluate("AudioEngine.isPlaying") and page.evaluate("AudioEngine.heardTime()") > 0.5)
    check("the letters are there without a server", page.evaluate("document.fonts.check('20px Shrikhand') && document.fonts.check('20px Onest', 'ľščťž')"))
    check("no errors without internet", not phone.errors, phone.errors)
    phone.context.close()


def test_own_identity(browser):
    """Several apps share the same github.io address: each one needs an identity of its own."""
    phone = Phone(browser)
    phone.open()
    identity = phone.context.new_cdp_session(phone.page).send("Page.getAppId")["appId"]
    start = phone.page.evaluate("""async () => {
      const address = document.querySelector("link[rel=manifest]").href;
      return new URL((await (await fetch(address)).json()).start_url, address).href;
    }""")
    is_in_manifest = "id" in json.loads((APP / "manifest.webmanifest").read_text(encoding="utf-8"))
    check("the phone does not confuse it with another app of the same address", identity == start and not is_in_manifest, identity)
    phone.context.close()


def test_double_click(browser):
    phone = Phone(browser, address=APP.joinpath("index.html").as_uri())
    phone.open("songs")
    phone.page.click("text=Tancuj")
    phone.page.click("#play-song")
    phone.page.wait_for_timeout(1200)
    check("opened as a file, with a double click, it works", phone.page.evaluate("AudioEngine.isPlaying") and not phone.errors, phone.errors)
    phone.context.close()


def test_no_outside_requests(browser):
    phone = Phone(browser)
    outside = []
    phone.context.on("request", lambda request: outside.append(request.url) if not request.url.startswith((ADDRESS, "data:", "blob:")) else None)
    for tab in TABS:
        phone.open(tab)
    check("nothing is asked to other sites", not outside, outside)
    phone.context.close()


# ==================== A whole session ====================

def test_session(browser):
    phone = Phone(browser)
    page = phone.page
    phone.open()
    page.click("[data-place=sticks]")
    page.click("[data-minutes='5']")
    page.click("#start-session")
    seen = []
    for second in range(600):
        page.wait_for_timeout(1000)
        title = page.text_content("#player-title")
        if not seen or seen[-1][1] != title:
            seen.append((second, title))
        if page.locator("#player-card [data-action=close]").count():
            break
    saved = phone.saved()
    check("a session goes from beginning to end with one tap", len(saved["items"]) == 2 and saved["songs"]["bella-ciao"]["plays"] == 1, f"{second} s: {seen}")
    check("the minutes are written down", sum(saved["days"].values()) > 200, saved["days"])
    page.screenshot(path=str(Path(tempfile.gettempdir()) / "session-end.png"))
    check("no errors in the session", not phone.errors, phone.errors)
    phone.context.close()


def main():
    server = start_server()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required"])
        for test in (test_sound, test_first_day, test_light_and_note, test_exercise, test_player_buttons, test_backup, test_careless_use, test_concert, test_own_identity, test_double_click, test_no_outside_requests, test_screens, test_scores):
            test(browser)
        if "--session" in sys.argv:
            test_session(browser)
        test_offline(browser, server)
        browser.close()
    print(f"\n{sum(results)} of {len(results)} checks pass")
    sys.exit(0 if all(results) else 1)


if __name__ == "__main__":
    main()
