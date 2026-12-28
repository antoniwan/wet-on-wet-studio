"""Makes the pictures and videos of the user guide (site/guide.html and site/faq.html) with the studio itself.
Run it again after the interface or the paint has changed, then look at the results. Needs what tests/check.py needs, and ffmpeg.
  python3 tests/guide.py              makes everything, into site/public/guide/
  python3 tests/guide.py mix studio   makes only these scenes. The names are the functions under "Scenes"
Nothing here is a check: tests/check.py finds out whether the pages have every file that they show."""
import functools, http.server, math, subprocess, sys, threading
from concurrent.futures import ThreadPoolExecutor
from check import ALLOW_SLOW, DIST, FRAME, ROOT, SOFTWARE_GL, Page, Quiet, browser

MEDIA = ROOT / 'site/public/guide'
FPS = 25
WINDOW = {'width': 1120, 'height': 640}   # small, so that the words can still be read in a page
SHARP = 1.5   # pixels per px of a video. Pictures have 2
STEP = 1000 // FPS   # ms

# An arrow and the name of the key, because neither shows in a picture of the page. On the canvas the studio draws the brush itself.
POINTER = """() => { const e = document.createElement('div'); e.id = 'filming'; e.style = 'position:fixed;inset:0;z-index:99;pointer-events:none;font:600 17px var(--text)';
  e.innerHTML = '<svg id="arrow" width="26" height="26" viewBox="0 0 26 26" style="position:absolute;display:none"><circle cx="4" cy="4" r="0" fill="#1f5f9a55"/><path d="M4 3v17l4.5-4 3 6.6 3-1.3-3-6.5h6z" fill="#fff" stroke="#111" stroke-width="1.4"/></svg><div id="key" style="position:absolute;left:36px;top:80px;padding:8px 16px;border-radius:9px;background:#1c1c1e;color:#fff;display:none"></div>';
  document.body.append(e);
  window.point = (x, y, down) => { const on = document.elementFromPoint(x, y), seen = on && getComputedStyle(on).cursor !== 'none'; arrow.style.display = seen ? '' : 'none'; arrow.style.overflow = 'visible'; arrow.style.left = x - 4 + 'px'; arrow.style.top = y - 4 + 'px'; arrow.firstChild.setAttribute('r', down ? 16 : 0) };
  window.showKey = text => { key.textContent = text; key.style.display = text ? '' : 'none' } }"""


class Visitor(Page):
    def set_pressure(self, percent):   # with the keys, 5% each
        now = self.js('() => parseInt(document.getElementById("pressure").textContent.match(/\\d+/)[0])')
        for _ in range(abs(percent - now) // 5): self.page.keyboard.press('ArrowUp' if percent > now else 'ArrowDown')


class Film(Visitor):
    """A visitor who is filmed. The clock of the page stands still between two frames, so the speed of this computer does not show."""
    def __init__(self, b, url, name, clip=None, start='white', size='standard'):
        super().__init__(b, url, before=self.prepare, viewport=WINDOW, device_scale_factor=SHARP)
        self.name, self.clip, self.at, self.shots, self.out = name, clip, (WINDOW['width'] * .5, WINDOW['height'] * .55), 0, None
        if start: self.new_canvas(start, size); self.click('#lessonToggle')
        self.js(POINTER)
        self.js('() => { const now = performance.now.bind(performance); let calls = 0; performance.now = () => now() + ++calls / 1000 }')   # a demo paints until its time for the frame is over, so a clock that stands still would hold it forever

    @staticmethod
    def prepare(film): film.page.add_init_script(ALLOW_SLOW); film.page.clock.install()

    def roll(self):
        """Everything after this is in the video. What was done before it is only on the canvas."""
        self.js('() => document.activeElement.blur()'); self.wait(4500)   # until the messages have gone
        self.out = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-threads', '1', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2,scale=out_range=tv', '-movflags', '+faststart', MEDIA / f'{self.name}.mp4'], stdin=subprocess.PIPE)
        self.page.clock.pause_at(self.js('() => Date.now() + 50')); self.frame()

    def frame(self, times=1):
        for _ in range(times if self.out else 0):
            self.page.clock.run_for(STEP)
            self.last = self.page.screenshot(type='jpeg', quality=92, **({'clip': self.clip} if self.clip else {})); self.out.stdin.write(self.last); self.shots += 1
    def hold(self, seconds):
        """A few real frames, for what fades, and then the same one."""
        if not self.out: return
        self.frame(4); [self.out.stdin.write(self.last) for _ in range(max(0, round(seconds * FPS) - 4))]
    def play(self, seconds): self.frame(round(seconds * FPS))

    def glide(self, x, y, seconds=None):
        (x0, y0), far = self.at, math.dist(self.at, (x, y)); n = max(3, round((seconds or .25 + far / 1600) * FPS))
        for i in range(1, n + 1):
            t = i / n; t = t * t * (3 - 2 * t); self.move(x0 + (x - x0) * t, y0 + (y - y0) * t); self.frame()
    def move(self, x, y, down=False): self.page.mouse.move(x, y); self.js('a => point(...a)', [x, y, down]); self.at = (x, y)
    def press(self, selector, dx=.5, dy=.5):
        """Goes to a button and clicks it."""
        r = self.page.locator(selector).bounding_box(); self.tap(r['x'] + r['width'] * dx, r['y'] + r['height'] * dy)
    def tap(self, x, y, pause=.25):
        self.glide(x, y); self.js('a => point(...a)', [x, y, True]); self.page.mouse.down(); self.frame(2); self.page.mouse.up(); self.js('a => point(...a)', [x, y, False]); self.hold(pause)
    def take(self, paint, times=1, pause=.3):
        """Taps a pile on the palette."""
        r = self.page.locator(f'[data-c="{paint}"]').bounding_box(); before = float(self.page.get_attribute('#hand', 'data-load'))
        for _ in range(times): self.tap(r['x'] + r['width'] / 2, r['y'] + (r['height'] / 2 if paint in ('medium', 'impasto') else -8), pause)   # the names of the mediums are beside their piles
        self.js(FRAME) if not self.out else None; assert float(self.page.get_attribute('#hand', 'data-load')) > before or before > .9, f'{self.name}: no {paint} on the brush'
    def key(self, key, name=None, seconds=.7):
        self.js('t => { document.activeElement.blur(); showKey(t) }', name or f'Key {key.upper()}'); self.page.keyboard.press(key); self.hold(seconds); self.js('() => showKey("")')

    def place(self, x, y, on='#cv'):
        """From px on the canvas, or from a share of the palette, to the page."""
        r = self.page.locator(on).bounding_box(); w, h = self.js('() => { const s = document.getElementById("cv"); return [s.width / 2, s.height / 2] }') if on == '#cv' else (1, 1)
        return r['x'] + x / w * r['width'], r['y'] + y / h * r['height']
    def draw(self, points, seconds=1, on='#cv'):
        """One stroke through these places, at an even speed."""
        points = [self.place(x, y, on) for x, y in points]; self.glide(*points[0]); self.page.mouse.down(); self.frame(2)
        lengths = [math.dist(a, b) for a, b in zip(points, points[1:])]; n = max(2, round(seconds * FPS))
        for i in range(1, n * 4 + 1):   # four places to a frame, so that curves are round
            left = sum(lengths) * i / (n * 4)
            for a, b, length in zip(points, points[1:], lengths):
                if left <= length + 1e-6: break
                left -= length
            t = min(1, left / (length or 1)); self.page.mouse.move(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
            if i % 4 == 0: self.frame()
        self.at = points[-1]; self.page.mouse.up(); self.frame(2)
    def mark(self, x, y, pause=.12): self.tap(*self.place(x, y), pause)

    def cut(self, poster=None):
        """Ends the video and keeps a still of it, for before it plays."""
        self.hold(1.2); self.out.stdin.close(); assert self.out.wait() == 0, self.name
        (MEDIA / f'{self.name}.jpg').write_bytes(poster or self.last); self.close(); print(f'{self.name}.mp4, {self.shots} shots', flush=True)
    def swell(self, points, light, firm, seconds):
        """A stroke that gets firmer, as with a pen: the pressure is changed with the keys on the way."""
        self.set_pressure(light); self.glide(*self.place(*points[0])); self.page.mouse.down(); n = round(seconds * FPS); places = [self.place(*q) for q in points]
        for i in range(1, n + 1):
            k = i / n * (len(places) - 1); a = min(int(k), len(places) - 2); t = k - a; p, q = places[a], places[a + 1]; self.page.mouse.move(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
            self.set_pressure(round((light + (firm - light) * min(1, i / n * 1.6)) / 5) * 5); self.frame()
        self.at = places[-1]; self.page.mouse.up(); self.frame(2)
    def wave(self, y, x1, x0=90): return [(x0 + (x1 - x0) * i / 40, y + 26 * math.sin(i / 40 * 5)) for i in range(41)]
    def zigzag(self, y, x0=90, x1=1110, high=55, n=20): return [(x0 + (x1 - x0) * i / n, y + (high if i % 2 else -high)) for i in range(n + 1)]


def more(film, percent, name='Up arrow: more pressure'):
    film.js('t => showKey(t)', name); film.hold(.3); film.set_pressure(percent); film.hold(.5); film.js('() => showKey("")')
def less(film, percent): more(film, percent, 'Down arrow: less pressure')


# Scenes: videos. A place on the canvas is in px of a 1200 x 900 canvas, on the palette in shares of it.

def load(b, url):
    """The paint on the brush runs out, and Reload brings it back."""
    f = Film(b, url, 'load'); f.roll(); f.hold(.4); f.press('[data-t="two"]'); f.take('pblue')
    for y in (110, 270, 430): f.draw(f.zigzag(y), 2.4)
    f.hold(.5); f.key('r', 'Key R: Reload'); f.draw([(90, 720), (1000, 720)], 1.4); f.cut()

def mix(b, url):
    """Two paints on the brush, and a mix on the palette."""
    f = Film(b, url, 'mix'); f.click('[data-t="one"]'); f.roll(); f.hold(.3); f.take('cad', 2); f.press('[data-p="corner"]'); f.take('pblue', pause=.6); f.press('[data-p="full"]')
    f.draw([(120, 200), (1000, 200)], 1.4); f.key('w', 'Key W: Wash')
    f.take('white', 2); f.draw([(.66, .73), (.88, .73), (.66, .81), (.88, .81)], 1, '#pal'); f.key('w', 'Key W: Wash')
    f.take('crimson'); f.draw([(.68, .72), (.86, .75), (.68, .78), (.86, .81), (.68, .75), (.86, .73), (.72, .8)], 1.6, '#pal'); f.key('w', 'Key W: Wash')
    f.tap(*f.place(.76, .77, '#pal')); f.tap(*f.place(.79, .77, '#pal'), .6); f.draw([(120, 520), (1000, 520)], 1.4); f.cut()

def blend(b, url):
    """A brush with paint on it colours what it blends. A clean one only softens the edge."""
    f = Film(b, url, 'blend'); f.dip('two', 'pblue'); f.take('pblue', 2)
    for y in (190, 640): f.draw([(60, y - 60), (1140, y - 60)]); f.take('pblue'); f.draw([(60, y), (1140, y)]); f.take('pblue')
    f.click('#wash'); f.take('crimson', 1); f.roll(); f.hold(.8); f.draw(f.zigzag(265, 120, 1080, 40, 18), 2.6); f.hold(.8); f.key('w', 'Key W: Wash', 1)
    f.draw(f.zigzag(715, 120, 1080, 40, 18), 2.6); f.key('w', 'Key W: Wash'); f.draw([(80, 725), (1120, 725)], 1.4); f.cut()

def pressure(b, url):
    """The same tools and paint with much and with little pressure."""
    f = Film(b, url, 'pressure', start='grey'); f.click('[data-t="one"]'); f.set_pressure(90); f.click('[data-c="white"]'); f.click('[data-c="white"]'); f.roll(); f.hold(.5)
    for tool, y, less in (('one', 130, 30), ('k5', 570, 10)):
        if tool == 'k5': f.press('[data-t="k5"]'); f.take('white', 2)
        f.draw([(100, y), (1000, y)], 1.3); f.hold(.3); f.key('r', 'Key R: Reload'); f.js('() => showKey("Down arrow: less pressure")')
        for _ in range((90 - less) // 5): f.page.keyboard.press('ArrowDown'); f.frame(2)
        f.hold(.4); f.js('() => showKey("")'); f.draw([(100, y + 190), (1000, y + 190)], 1.3); f.hold(.5)
        if tool == 'one':
            f.js('() => showKey("Up arrow: more pressure")')
            for _ in range((90 - less) // 5): f.page.keyboard.press('ArrowUp'); f.frame()
            f.js('() => showKey("")')
    f.cut()

def taps(b, url):
    """Single marks: a bush with the round brush, leaves with the sponge."""
    f = Film(b, url, 'taps'); f.click('[data-t="round"]'); f.set_pressure(80); f.click('[data-c="sap"]'); f.click('[data-c="black"]'); f.click('[data-c="sap"]'); f.roll(); f.hold(.4)
    for y, xs in ((520, (270, 330)), (560, (220, 275, 330, 385)), (600, (180, 235, 290, 345, 400, 440)), (645, (170, 225, 280, 335, 390, 445)), (690, (200, 255, 310, 365, 420))):
        for x in xs: f.mark(x, y, 0)
    f.key('w', 'Key W: Wash'); f.take('cad', 2, .15); f.take('sap', pause=.2); f.js('() => showKey("Down arrow: less pressure")')
    for _ in range(8): f.page.keyboard.press('ArrowDown'); f.frame(2)
    f.js('() => showKey("")')
    for x, y in ((225, 545), (265, 505), (320, 500), (370, 535), (190, 590), (290, 570)): f.mark(x, y, .1)
    f.press('[data-t="sponge"]'); f.take('sap', 2, .15)
    for x, y in ((760, 520), (820, 460), (890, 440), (950, 480), (1000, 540), (830, 560), (900, 530), (940, 590), (870, 620), (790, 620)): f.mark(x, y, .1)
    f.cut()

def shapes(b, url):
    """The bristle flat, the angled brush and the rigger, with little and then with more pressure."""
    f = Film(b, url, 'shapes', start='dry'); f.click('[data-t="bflat"]'); f.set_pressure(40); f.take('sienna', 3); f.roll(); f.hold(.4)
    f.draw([(90, 100), (1100, 100)], 1.4); more(f, 85); f.key('r', 'Key R: Reload', .3); f.draw([(90, 200), (1100, 200)], 1.4)
    f.press('[data-t="angled"]'); f.take('crimson', 3, .1)
    for x in range(150, 1100, 180): f.swell([(x, 330), (x + 35, 390), (x + 25, 460), (x - 35, 530)], 10, 95, .7); f.page.keyboard.press('r')
    f.press('[data-t="rigger"]'); f.take('medium', 2, .1); f.take('black', 2, .1); less(f, 25); f.draw(f.wave(660, 1100), 1.8); more(f, 90); f.draw(f.wave(790, 1100), 1.8); f.cut()

def scratch(b, url):
    """The handle of a brush and the rag take wet paint off, down to a dry layer."""
    f = Film(b, url, 'scratch', start='dry'); f.click('[data-t="two"]'); f.set_pressure(85); f.take('cad', 3)
    for y in range(60, 900, 80): f.draw([(40, y), (1160, y)]); f.click('#re')
    f.click('#dry'); f.click('#wash'); f.take('sap', 3); f.take('black', 1)
    for y in range(400, 900, 75): f.draw([(40, y), (1160, y)]); f.click('#re')
    f.click('#wash'); f.set_pressure(100); f.roll(); f.hold(.5); f.press('[data-p="handle"]')
    for i in range(22): x = 90 + i * 23; lean = (-44, 16, 52, -18, 34)[i % 5]; f.draw([(x, 830 - i % 3 * 20), (x + lean * .3, 690), (x + lean, 500 + i * 37 % 90)], .16)
    f.press('[data-t="rag"]'); more(f, 85); f.draw([(680, 520), (1080, 520), (1080, 580), (680, 580)], 1.6); f.hold(.4); f.press('[data-p="corner"]'); f.draw([(700, 740), (1060, 740)], 1); f.hold(.3); f.cut()

def dry(b, url):
    """White on wet blue turns blue. On dry blue it stays white."""
    f = Film(b, url, 'dry'); f.click('[data-t="two"]'); f.take('pblue', 3)
    for y in (300, 390, 480, 570): f.draw([(80, y), (1120, y)]); f.take('pblue')
    f.click('[data-t="one"]'); f.set_pressure(85); f.take('white', 3); f.roll(); f.hold(.5); stroke = [(180, 540), (420, 330), (560, 480), (740, 320), (1000, 540)]
    f.draw(stroke, 2); f.hold(1.2); f.press('#undo'); f.hold(.5); f.press('#dry'); f.hold(1.5); f.draw(stroke, 2); f.hold(1); f.cut()

def glaze(b, url):
    """The same red over dry paint, with clear medium and without."""
    f = Film(b, url, 'glaze'); f.click('[data-t="two"]'); f.take('white', 3)
    for x, paint in ((150, 'black'), (375, 'sap'), (600, 'pblue'), (825, 'ochre'), (1050, 'white')): f.click('#wash'); f.take('white', 2); f.take(paint, 1); f.draw([(x, 90), (x, 810)]); f.draw([(x + 40, 810), (x + 40, 90)])
    f.click('#wash'); f.roll(); f.hold(.5); f.press('#dry'); f.hold(.8); f.take('medium', 4, .1); f.take('crimson', pause=.8); f.draw([(60, 270), (1140, 270)], 1.6); f.draw([(1140, 340), (60, 340)], 1.6); f.hold(.8)
    f.key('w', 'Key W: Wash'); f.take('crimson', 3, .15); f.draw([(60, 640), (1140, 640)], 1.6); f.cut()

def keys(b, url):
    """A number key selects a group of tools, and the same key again the next tool in it."""
    f = Film(b, url, 'keys'); t = f.page.locator('#tools').bounding_box(); f.clip = {'x': t['x'] - 12, 'y': t['y'] - 6, 'width': WINDOW['width'] - t['x'] + 8, 'height': 330}
    f.js(f'() => {{ key.style.left = "{t["x"] + 250}px"; key.style.top = "{t["y"] + 190}px" }}'); f.click('[data-t="liner"]'); f.page.mouse.move(300, 300); f.roll(); f.hold(.8)
    for k in ('1', '1', '1', '2', '2', '4', '4', '1'): f.key(k, seconds=.95)
    f.key('Shift+1', 'Shift + 1', 1); f.key('6', seconds=1); f.cut()

def demo(b, url):
    """A demo paints on the canvas of the learner. Pause and Slow control it, and Undo removes it."""
    f = Film(b, url, 'demo', start=None); f.click('[data-l="lake"]'); f.click('#next'); f.roll(); f.hold(.8); f.press('[data-do="show"]'); f.play(3.5); f.press('[data-do="pause"]'); f.hold(.8); f.press('[data-do="pause"]'); f.play(1)
    for _ in range(30 * FPS):
        if not f.page.locator('[data-do="stop"]').count(): break
        f.frame()
    still = f.last; f.hold(1.5); f.press('#undo'); f.cut(still)

def charcoal(b, url):
    """A charcoal drawing: tip, side, smudge, dry, and paint over it."""
    f = Film(b, url, 'charcoal', start='brown'); f.set_pressure(80); f.roll(); f.hold(.3); f.press('[data-t="charcoal"]'); f.draw([(120, 560), (330, 330), (420, 400), (610, 170), (760, 380), (850, 330), (1080, 560)], 2.4); f.draw([(80, 600), (1120, 600)], 1)
    f.press('[data-p="full"]'); f.draw([(640, 250), (700, 420), (760, 540)], 1); f.draw([(700, 300), (800, 520)], .8); f.press('[data-t="one"]'); f.draw([(660, 300), (760, 520), (720, 330), (820, 530)], 1.4); f.hold(.4)
    f.press('#dry'); f.hold(1); f.take('white', 2, .15); f.take('pblue', pause=.3); f.draw(f.zigzag(110, 80, 1120, 50, 16), 2); f.draw([(100, 300), (330, 230)], .6); f.cut()


# Scenes: pictures

class Still(Visitor):
    """A visitor whose screen is photographed."""
    def __init__(self, b, url, wide=1280, high=800, **options):
        super().__init__(b, url, before=lambda p: p.page.add_init_script(ALLOW_SLOW), viewport={'width': wide, 'height': high}, device_scale_factor=2, **options); self.click('[data-l="lake"]')   # closes the list of lessons
    def paint_to(self, step):
        """A lesson painted up to this step, which is open then."""
        self.js("i => document.querySelector(`#dots [data-s='${i}']`).click()", step - 1); self.click('[data-do="catchup"]')
        if self.page.locator('#dcatchup').count(): self.page.select_option('#dcatchup select', '0'); self.click('#dcatchup [value="paint"]')
        self.page.wait_for_selector('[data-do="stop"]'); self.page.wait_for_selector('[data-do="show"]', timeout=300000); self.wait(4000)
    def number(self, *places):
        """Numbers in circles at the top left of these elements, for the list below the picture. A place: a selector, or one with a shift in px."""
        self.js("""places => { document.querySelectorAll('.number').forEach(e => e.remove()); places.forEach((p, i) => { const [s, dx = 0, dy = 0] = [p].flat(), r = document.querySelector(s).getBoundingClientRect(), e = document.createElement('b'); e.className = 'number'; e.textContent = i + 1;
          e.style = `position:fixed;z-index:99;left:${r.left + dx - 12}px;top:${Math.max(3, r.top + dy - 12)}px;width:25px;height:25px;border-radius:50%;background:#1f5f9a;color:#fff;border:2px solid #fff;font:700 13px/21px var(--text);text-align:center;box-sizing:border-box`; document.body.append(e) }) }""", [p if isinstance(p, str) else list(p) for p in places])
    def shoot(self, name, of=None, around=0, quality=84):
        self.js(FRAME); clip = {}
        if of:
            boxes = [self.page.locator(s).bounding_box() for s in ([of] if isinstance(of, str) else of)]; x0, y0 = min(r['x'] for r in boxes) - around, min(r['y'] for r in boxes) - around
            view = self.page.viewport_size; x0, y0 = max(0, x0), max(0, y0)
            clip = {'clip': {'x': x0, 'y': y0, 'width': min(view['width'], max(r['x'] + r['width'] for r in boxes) + around) - x0, 'height': min(view['height'], max(r['y'] + r['height'] for r in boxes) + around) - y0}}
        self.page.screenshot(path=MEDIA / f'{name}.jpg', type='jpeg', quality=quality, **clip); print(f'{name}.jpg', flush=True)

def studio(b, url):
    """The studio on a computer, its parts, zen mode, varnish, and Save picture."""
    p = Still(b, url); p.paint_to(8); p.click('[data-do="guides"]'); p.js("() => document.querySelector('.how .scrolls').scrollTop = 0"); p.page.mouse.move(5, 795); p.wait(300)
    p.number('#open', '#undo', '#save', ('#zen', 4), ('#cv', 14, 14), ('#pLesson', 4, 4), ('#tools', 0, 4), ('#set', 4, 14), ('#hand', -7, 14), ('#palbox', 14, 4)); p.shoot('studio')
    p.number('#prev', ('.texts', 0, 2), ('.how .scrolls', 2, 48), ('.kits', 4, 4), ('[data-do="show"]', 4, 2), ('[data-do="guides"]', 8), ('[data-do="result"]', 8)); p.shoot('lesson', '#pLesson', 14)
    p.number(('#tools', 6, 2), ('#side', 4, 14), ('#contact', 4, 12), ('#part', 4, 2), ('#hand .meter', 0, 4), ('#mix', 2, 8), ('#wash', 4, 4)); p.shoot('brush', ['#tools', '#set', '#hand', '#partrow'], 12)
    p.number(); p.click('#zen'); p.wait(600); p.page.mouse.move(5, 795); p.wait(300); p.shoot('zen'); p.click('#zen'); p.wait(300)
    r = p.page.locator('#cv').bounding_box(); box = {'x': r['x'] + r['width'] * .3, 'y': r['y'] + r['height'] * .18, 'width': r['width'] * .42, 'height': r['height'] * .55}
    for kind in ('matte', 'gloss'):
        p.click('#save'); p.page.wait_for_selector('#dshot[open]'); p.click(f'[data-v="{kind}"]'); p.wait(500)
        if kind == 'gloss': p.shoot('picture', '#dshot')
        p.page.keyboard.press('Escape'); p.wait(4000); p.js(FRAME); p.page.screenshot(path=MEDIA / f'varnish-{kind}.jpg', type='jpeg', quality=86, clip=box); print(f'varnish-{kind}.jpg', flush=True)
    p.close()

def palette(b, url):
    """The palette with a mix on it, "Mix it yourself", and the start screen."""
    p = Still(b, url); p.click('#new'); p.wait(500); p.page.check('#what [value="free"]'); p.shoot('start'); p.page.keyboard.press('Escape')
    m = p.page.mouse; p.click('[data-t="one"]'); at = lambda x, y: (lambda r: (r['x'] + x * r['width'], r['y'] + y * r['height']))(p.page.locator('#pal').bounding_box())
    def stir(*points): m.move(*at(*points[0])); m.down(); [m.move(*at(*q), steps=8) for q in points[1:]]; m.up()
    for paint in ('white', 'white', 'cad'): p.click(f'[data-c="{paint}"]')
    stir((.66, .73), (.9, .73), (.66, .81), (.9, .81)); p.click('#wash'); p.click('[data-c="pblue"]'); stir((.7, .81), (.87, .74), (.7, .75), (.87, .81)); m.move(*at(.78, .77)); p.wait(500)
    p.shoot('palette', '#palbox', 10); p.click('#next'); p.click('#own'); p.click('#wash'); p.click('[data-c="pblue"]'); p.click('[data-c="white"]'); m.move(5, 795); p.wait(4500); p.shoot('match', '#hand', 4); p.close()

def paints(b, url):
    """The window that chooses the paints: all paints, and the palettes with one that was saved."""
    p = Still(b, url); p.click('#paints'); p.click('[data-view="all"]'); p.js('() => document.activeElement.blur()'); p.wait(400); p.shoot('paints', '#dpaints')
    p.click('[data-view="sets"]'); p.click('#ready-sets li:has-text("Seascape") button'); p.click('[data-view="all"]'); p.page.uncheck('#dpaints [name="payne"]'); p.page.check('#dpaints [name="cobgreen"]')
    p.click('#dpaints footer button:first-of-type'); p.page.fill('#dpaints [name="name"]', 'Beach'); p.page.press('#dpaints [name="name"]', 'Enter'); p.js('() => document.activeElement.blur()'); p.wait(400); p.shoot('palettes', '#dpaints'); p.close()

def toolsets(b, url):
    """The window that chooses the tools, with a set that was saved."""
    p = Still(b, url); p.click('#toolset'); p.click('#ready-sets li:has-text("Landscape") button'); p.click('[data-view="all"]'); p.page.uncheck('#dtools [name="mid"]'); p.page.check('#dtools [name="bflat6"]')
    p.click('#dtools footer button:first-of-type'); p.page.fill('#dtools [name="name"]', 'Small trees'); p.page.press('#dtools [name="name"]', 'Enter'); p.js('() => document.activeElement.blur()'); p.wait(400); p.shoot('toolsets', '#dtools'); p.close()

def feedback(b, url):
    """The Send feedback window with an example."""
    p = Still(b, url, user_agent=b.new_page().evaluate('navigator.userAgent').replace('Headless', '')); p.click('#feedback'); p.page.check('#kind [value="idea"]'); p.page.fill('#dfeedback textarea', 'A lesson with birch trees.\nI would like to practise white bark and yellow leaves, for example beside a lake in autumn.')
    p.js('() => document.activeElement.blur()'); p.wait(400); p.shoot('feedback', '#dfeedback'); p.close()

def impasto(b, url):
    """The same strokes without and with impasto medium, under gloss varnish."""
    p = Still(b, url); p.new_canvas('brown'); r = p.page.locator('#cv').bounding_box(); m = p.page.mouse; at = lambda x, y: (r['x'] + x / 1200 * r['width'], r['y'] + y / 900 * r['height'])
    for y, thick in ((200, False), (420, True)):
        for x, tool, paint in ((130, 'bflat', 'red'), (480, 'k5', 'white')):
            p.click(f'[data-t="{tool}"]'); p.click('#wash'); [p.click(f'[data-c="{c}"]') for c in ([paint, 'impasto'] * 2 if thick else [paint] * 3)]; p.set_pressure(65)
            for dy in (0, 70): m.move(*at(x, y + dy)); m.down(); [m.move(*at(x + i * 9, y + dy + 14 * math.sin(i / 5)), steps=2) for i in range(1, 33)]; m.up(); p.click('#re')
    p.click('#save'); p.page.wait_for_selector('#dshot[open]'); p.click('[data-v="gloss"]'); p.wait(500); p.page.keyboard.press('Escape'); p.wait(4500); p.js(FRAME)
    (x0, y0), (x1, y1) = at(90, 150), at(810, 540); p.page.screenshot(path=MEDIA / 'impasto.jpg', type='jpeg', quality=88, clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}); print('impasto.jpg', flush=True); p.close()

def area(b, url):
    """The pointer is on a colour of a step, and the canvas shows where it goes."""
    p = Still(b, url); p.click('#next'); p.page.hover('[data-k="0"]'); p.wait(900); p.page.add_style_tag(content='#label { display: none !important }'); p.shoot('area', ['#cv', '#pLesson'], 12); p.close()

def phone(b, url):
    """The three views on a phone."""
    p = Still(b, url, 390, 700, has_touch=True, is_mobile=True); p.paint_to(6); p.js("() => document.getElementById('pLesson').scrollTop = 0"); p.shoot('phone-lesson')
    for view in ('brush', 'palette'): p.click(f'[data-view={view}]'); p.wait(500); p.shoot(f'phone-{view}')
    p.close()

def paintings(b, url):
    """The Paintings screen with some paintings."""
    p = Still(b, url)
    for lesson, step in (('lake', 7), ('dusk', 5), ('cabin', 5)):
        if lesson != 'lake': p.click('#new'); p.page.check(f'#what [value="{lesson}"]'); p.click('#dnew [value="begin"]'); p.wait(600)
        p.paint_to(step); p.wait(1500)
    p.click('#open'); p.page.set_viewport_size({'width': 1280, 'height': 440}); p.wait(1000); p.shoot('paintings'); p.close()

SCENES = [studio, paintings, paints, toolsets, feedback, impasto, area, shapes, scratch, load, mix, blend, phone, demo, pressure, taps, dry, glaze, palette, keys, charcoal]


def main():
    subprocess.run(['npm', 'run', '--silent', 'build', '--', '--logLevel', 'warn'], cwd=ROOT, check=True)
    MEDIA.mkdir(exist_ok=True)
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(DIST))); threading.Thread(target=server.serve_forever, daemon=True).start()
    wanted = sys.argv[1:] or [s.__name__ for s in SCENES]; assert not (unknown := set(wanted) - {s.__name__ for s in SCENES}), unknown

    def make(scene):
        with browser(*SOFTWARE_GL) as b: scene(b, f'http://127.0.0.1:{server.server_port}')
    with ThreadPoolExecutor(4) as pool:   # each has its own browser
        jobs = {s.__name__: pool.submit(make, s) for s in SCENES if s.__name__ in wanted}
    failed = {name: e for name, job in jobs.items() if (e := job.exception())}; assert not failed, failed


if __name__ == '__main__': main()
