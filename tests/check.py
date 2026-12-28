"""Checks the studio in a real browser. Needs: npm ci, pip install playwright && playwright install chromium
It builds the site first. The pages are tested as built, in site/dist. Vite serves the source for the tests of single modules.
Run from anywhere: python3 tests/check.py   (images land in tests/out/)
  CHROME=/path/to/chrome   use an installed browser
  python3 tests/check.py --accept   after a deliberate change to the paint, record it as the new reference
                                    and as the pictures of the finished steps (site/public/images/steps)
Passing does not prove that a painting looks right: look at the images."""
import base64, functools, html, http.server, json, os, pathlib, re, socket, subprocess, sys, threading, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'tests' / 'out'
DIST = ROOT / 'site' / 'dist'
GOLDEN = ROOT / 'tests' / 'golden.json'
TOLERANCE = 4   # of 255, per grid cell
SETTLE = 1500   # ms: longer than the autosave delay
ADDRESS = 'https://sfop.stronghandssoftheart.com/'   # the public address and name: see "Search and link previews" in docs/ARCHITECTURE.md
NAME = 'Sky First Oil Painting'
LAYERS = ['data', 'engine', 'lessons', 'studio', 'saves', 'ui']
BESIDE = ['observable.ts', 'typed.ts']   # every layer after data may use these
START = ['main.tsx', 'create-studio.ts', 'print.tsx']   # these put the layers together

PIXELS = """() => { const c = document.getElementById('cv'), w = c.width, d = c.getContext('2d').getImageData(0, 0, w, c.height).data, across = Math.ceil(w / 20), sums = new Uint32Array(across * Math.ceil(c.height / 20) * 3);
  for (let i = 0, p = 0; i < d.length; i += 4, p++) { const b = (((p / w | 0) / 20 | 0) * across + (p % w / 20 | 0)) * 3; sums[b] += d[i]; sums[b + 1] += d[i + 1]; sums[b + 2] += d[i + 2] } return [...sums] }"""
FRAME = "() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok())))"   # the end of a stroke is drawn on the next frame, which can be late in a tab behind another
RECORDS = """() => new Promise((ok, no) => { const r = indexedDB.open('wow-studio'); r.onerror = no; r.onsuccess = () => {
  const q = r.result.transaction('paintings').objectStore('paintings').getAll(); q.onsuccess = () => { r.result.close(); ok(q.result) } } })"""
PAINT_KEYS = RECORDS.replace("'paintings'", "'pixels'").replace('getAll', 'getAllKeys')   # sorted by the database


class Pixels(list):
    """Sums of blocks of 20 x 20 pixels. Stored paint is rounded, so a mean may differ by a tenth of a level after a reload."""
    def __eq__(self, other): return len(self) == len(other) and max(abs(a - b) for a, b in zip(self, other)) < 40
    def __ne__(self, other): return not self == other
    def __repr__(self): return f'Pixels({sum(self)})'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass


@contextmanager
def browser(*args):
    with sync_playwright() as p:
        exe = os.environ.get('CHROME')
        b = p.chromium.launch(args=list(args), **({'executable_path': exe} if exe else {}))
        yield b
        b.close()


class Page:
    """One visitor with their own storage. Any error or outside request on the page fails the check."""
    def __init__(self, b, url, path='/', before=None, **options):
        self.url, self.problems = url, []
        self.context = b.new_context(**{'viewport': {'width': 1360, 'height': 860}, **options})
        self.page = self.context.new_page()
        self.page.on('pageerror', lambda e: self.problems.append(str(e)))
        self.page.on('request', lambda r: None if r.url.startswith((url, 'data:', 'blob:')) else self.problems.append(f'outside request: {r.url}'))
        if before: before(self)
        self.go(path)

    def go(self, path='/', start=False):
        self.page.goto(self.url + path); self.wait(600)
        if not start and self.page.is_visible('#dnew'): self.click('#dnew .icon-button')   # the start screen of a first visit
    def wait(self, ms): self.page.wait_for_timeout(ms)
    def click(self, selector): self.page.click(selector)
    def js(self, code, *args): return self.page.evaluate(code, *args)
    def pixels(self): self.wait(200); self.js(FRAME); return Pixels(self.js(PIXELS))
    def stroke(self, y=200, dx=220):
        r = self.page.locator('#cv').bounding_box(); m = self.page.mouse
        m.move(r['x'] + 200, r['y'] + y); m.down(); m.move(r['x'] + 200 + dx, r['y'] + y + 30, steps=12); m.up()
    def dip(self, tool, paint): self.click(f'[data-t="{tool}"]'); self.click(f'[data-c="{paint}"]')
    def new_canvas(self, kind='white', size='standard'):
        self.click('#new'); [self.page.check(f'#{name} [value="{value}"]') for name, value in (('what', 'free'), ('size', size), ('surface', kind))]
        self.click('#dnew [value="begin"]'); self.wait(500)
    def edit(self, id, field, text):
        self.click(f'[data-act="edit"][data-id="{id}"]'); self.page.fill(f'#dedit [name="{field}"]', text); self.page.press(f'#dedit [name="{field}"]', 'Enter'); self.wait(200)
    def close(self): self.context.close(); assert not self.problems, self.problems


def sources(folder=ROOT / 'site/src'): return [f for f in sorted(folder.rglob('*')) if f.suffix in ('.ts', '.tsx')]


def check_layers():
    """A module may import from its own layer and the ones before it. BESIDE and START stand outside the layers."""
    src = ROOT / 'site/src'
    for f in sources():
        layer, code = f.relative_to(src).parts[0], f.read_text()
        if layer in START: continue
        if layer in BESIDE: assert 'import' not in code, f'{layer} belongs to no layer, so it imports nothing'; continue
        assert layer in LAYERS, f'{f.relative_to(ROOT)} is in no layer'
        assert layer == 'ui' or f.suffix == '.ts' and not re.search(r"""from ["']react""", code), f'{f.relative_to(ROOT)}: only ui/ uses React'
        for line, link in re.findall(r"""^(.*?\b(?:from|import)\s*\(?\s*["'`](\.[^"'`]+)["'`].*)$""", code, re.M):
            target = (f.parent / link).resolve(); assert target.is_file(), f'{f.relative_to(ROOT)} imports {link}, which does not exist'
            if target == ROOT / 'package.json' and f == src / 'data/version.ts': continue   # the one place that holds the version
            target = target.relative_to(src).parts[0]
            if target in BESIDE and layer != 'data': continue
            if target == 'create-studio.ts' and layer == 'ui' and line.startswith('import type'): continue   # the type of what App is given
            assert target in LAYERS and LAYERS.index(target) <= LAYERS.index(layer), f'{f.relative_to(ROOT)} ({layer}) imports from {target}'


def check_data_in_one_place():
    """Names, sizes and keys that belong to site/src/data are not repeated in the code, and the styles and pages agree with them."""
    src, css = ROOT / 'site/src', ROOT / 'site/css'
    data = lambda name: (src / 'data' / name).read_text()
    names = re.findall(r"name: '([^']+)'", data('paints.ts') + data('tools.ts') + ''.join(data(f'lessons/{f.name}') for f in sorted((src / 'data/lessons').glob('*.ts'))))
    assert len(names) > 20, 'the names in data/ were not found'
    copies = [re.escape(n) for n in names] + [r"""['"`]wow-""", r'\b1200\b']
    for f in sources():
        inside = f.relative_to(src).parts
        if inside[0] == 'data' or 'demos' in inside: continue   # a demo's coordinates belong to it
        code = re.sub(r'/\*.*?\*/|(?<!:)//[^\n]*', '', f.read_text(), flags=re.S)
        for copy in copies: assert not re.search(copy, code), f'{f.relative_to(ROOT)} repeats {copy}, which belongs in site/src/data'
    ground = re.search(r"WHITE = '(#\w+)'", data('canvas.ts'))[1]
    assert f'--canvas: {ground};' in (css / 'tokens.css').read_text(), 'the canvas colour in tokens.css is not the one in data/canvas.ts'
    for page in ('privacy.html', 'legal.html'): assert re.search(r"ISSUES = '([^']+)'", data('feedback.ts'))[1] in (ROOT / 'site' / page).read_text(), f'{page} links to another issues page than data/feedback.ts'
    ratios = set(re.findall(r'aspect-ratio: ([^;]+);', ''.join(f.read_text() for f in css.glob('*.css')))) - {'auto'}; assert ratios == {'4/3', '3/2', 'var(--ratio)'}, f'the shapes of the lesson pictures, the palette and the canvas in css/: {ratios}'
    wide, high = (int(re.search(rf'{k}: (\d+)', data('palette.ts'))[1]) for k in ('width', 'height')); assert wide * 2 == high * 3, 'the styles draw the palette 3 wide by 2 high'
    width, height = (int(re.search(rf'{k}: (\d+)', data('canvas.ts'))[1]) for k in ('width', 'height'))
    assert width * 3 == height * 4, 'the styles draw the canvas 4 wide by 3 high'
    density = int(re.search(r'density: (\d+)', (ROOT / 'site/src/data/canvas.ts').read_text())[1])
    assert f'{int(width) * density} by {int(height) * density} pixels' in (ROOT / 'site/credits.html').read_text(), 'credits.html gives another canvas size'


def check_version():
    """package.json holds the version. The lock file and the newest entry of the changelog must agree, or the release gets the wrong text."""
    version, lock = (json.loads((ROOT / f).read_text()) for f in ('package.json', 'package-lock.json')); version = version['version']
    assert re.fullmatch(r'\d+\.\d+\.\d+', version), version
    assert lock['version'] == lock['packages']['']['version'] == version, f'package-lock.json does not have version {version}: use npm version'
    listed = re.findall(r'^## (.+)$', (ROOT / 'CHANGELOG.md').read_text(), re.M); assert re.fullmatch(re.escape(version) + r' \(\d{4}-\d\d-\d\d\)', listed[0]), f'CHANGELOG.md begins with {listed[0]}, not with version {version} and its date'
    order = [tuple(map(int, l.split()[0].split('.'))) for l in listed]; assert order == sorted(set(order), reverse=True), f'versions in CHANGELOG.md are out of order: {listed}'


def check_guide():
    """The user guide names every tool with its key, every paint, size, surface, lesson and shortcut, and has every picture and video that it shows."""
    data = lambda name: (ROOT / 'site/src/data' / name).read_text(); page = lambda name: html.unescape((ROOT / 'site' / name).read_text()); guide, faq = page('guide.html'), page('faq.html')
    tools = data('tools.ts'); names = dict(re.findall(r"^  (\w+): \{\s*(?:\.\.\.\w+,\s*)?name: '([^']+)'", tools, re.M)); groups = re.findall(r'tools: \[([^\]]+)\]', tools[tools.index('export const TOOL_GROUPS'):tools.index('export const TOOL_ORDER')])
    keys = [(str(i + 1), names[id]) for i, group in enumerate(groups) for id in re.findall(r"'(\w+)'", group)]; assert len(keys) == len(names) > 5, 'the tools in data/tools.ts were not found'
    table = lambda id: re.findall(r'<tr><td>(.*?)</td><td>(.*?)</td>', re.search(rf'<table id="{id}">.*?</table>', guide, re.S)[0])
    assert table('tool-table') == keys, f'the table of tools in guide.html differs from TOOL_GROUPS: {set(table("tool-table")) ^ set(keys) or "another order"}'
    sets = re.findall(r"name: '([^']+)',\s*note: '([^']+)'", tools); assert len(sets) > 5 and table('set-table') == sets, f'the table of sets in guide.html differs from TOOL_SETS: {set(table("set-table")) ^ set(sets) or "another order"}'
    assert f'There are {len(names)} tools' in guide and f'There are {len(names)} tools' in faq, f'the pages give another number of tools than {len(names)}'
    lessons = [re.search(r"\bid: '\w+',\n  name: '([^']+)'", f.read_text())[1] for f in sorted((ROOT / 'site/src/data/lessons').glob('*.ts')) if f.stem not in ('common', 'index')]
    for name in lessons + re.findall(r"label: '([^']+)'", data('canvas.ts')): assert name.lower() in guide.lower(), f'guide.html does not mention {name}'
    paints = {key: one or two for key, one, two in re.findall(r'''^  (\w+): \{name: (?:'([^']+)'|"([^"]+)"), hex''', data('paints.ts'), re.M)}; assert len(paints) > 60, 'the paints in data/paints.ts were not found'
    shelves = [(name, ', '.join(paints[key] for key in re.findall(r"'(\w+)'", keys))) for name, keys in re.findall(r"name: '([^']+)',\s*paints: \[([^\]]+)\]", data('paints.ts'))]
    assert table('paint-table') == shelves, f'the table of paints in guide.html differs from SHELVES: {set(table("paint-table")) ^ set(shelves) or "another order"}'
    sets = re.findall(r"name: '([^']+)',\s*note: '([^']+)'", data('palette.ts')); assert table('palette-table') == sets, f'the table of palettes in guide.html differs from PAINT_SETS: {set(table("palette-table")) ^ set(sets) or "another order"}'
    assert f'There are {len(paints)} paints' in guide and f'There are {len(paints)} paints' in faq, f'the pages give another number of paints than {len(paints)}'
    known = ' '.join(key for key, _ in table('key-table')).lower().replace('esc', 'escape').replace('↑', 'arrowup').replace('↓', 'arrowdown').split()
    pressed = [a or b for keys in re.findall(r'\{keys: \{([^}]*)\}', data('keys.ts')) for a, b in re.findall(r"(?:'([^']+)'|(\w+)): '", keys)]; assert len(pressed) > 5
    for key in pressed: assert key in known, f'the table of keys in guide.html has no {key}'
    assert f'1 to {len(groups)}' in guide, f'guide.html gives another number of groups than {len(groups)}'
    shown, there = set(re.findall(r'"/guide/([^"]+)"', guide + faq)), {f.name for f in (ROOT / 'site/public/guide').iterdir()}; assert shown == there, f'pictures and videos that are missing, or shown nowhere: {shown ^ there}'
    ids = {'guide.html': set(re.findall(r' id="([^"]+)"', guide)), 'faq.html': set(re.findall(r' id="([^"]+)"', faq))}
    for name, text in (('guide.html', guide), ('faq.html', faq)):
        for to, id in re.findall(r'href="([\w.]*)#([^"]+)"', text): assert id in ids[to or name], f'{name} links to {to}#{id}, which does not exist'


def check_search_tags():
    """Every page tells search engines and link previews the same name, address and text as the page itself."""
    site, listed, seen = DIST, [], set()   # the pages as published
    local = lambda link: site / (link.removeprefix(ADDRESS) or 'index.html')
    for f in sorted(site.glob('*.html')):
        page, address = f.read_text(), ADDRESS + ('' if f.name == 'index.html' else f.name)
        if '<meta name="robots" content="noindex">' in page: continue   # hidden from search on purpose, so not in the sitemap either
        def one(pattern):
            found = re.findall(pattern, page); assert len(found) == 1, f'{f.name}: expected one {pattern}, found {len(found)}'
            return found[0]
        og = lambda name: one(f'<meta property="og:{name}" content="([^"]+)">')
        title, text = one('<title>([^<]+)</title>'), one('<meta name="description" content="([^"]+)">')
        assert NAME in title and og('site_name') == NAME, f'{f.name}: the name is not {NAME}'
        assert len(title) <= 60 and len(text) <= 160, f'{f.name}: the title or description is too long for a search result'
        assert not {title, text} & seen, f'{f.name}: another page has the same title or description'
        seen |= {title, text}
        assert og('title') == title and og('description') == text, f'{f.name}: the link preview text differs from the page'
        assert one('<link rel="canonical" href="([^"]+)">') == og('url') == address, f'{f.name}: the address is not {address}'
        assert og('image').startswith(ADDRESS) and local(og('image')).is_file(), f'{f.name}: the preview picture is missing'
        for icon in ('icon" type="image/png" sizes="192x192', 'apple-touch-icon'): assert (site / one(f'<link rel="{icon}" href="/([^"]+)">')).is_file(), f'{f.name}: an icon is missing'
        assert len(re.findall('<h1[ >]', page)) == 1, f'{f.name}: a page needs one h1'
        listed.append(address)
    assert ADDRESS in listed, 'the home page is hidden from search engines'
    home = (site / 'index.html').read_text()
    for item in json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', home, re.S)[1])['@graph']:
        assert (item['name'], item['url']) == (NAME, ADDRESS), f"structured data: {item['@type']} has another name or address"
        assert item.get('description', text := re.search('name="description" content="([^"]+)"', home)[1]) == text, 'structured data: the description differs from the page'
        assert local(item.get('image', ADDRESS)).is_file(), 'structured data: the picture is missing'
    assert sorted(re.findall('<loc>(.*?)</loc>', (site / 'sitemap.xml').read_text())) == sorted(listed), 'sitemap.xml does not list exactly the pages of the site'
    assert f'Sitemap: {ADDRESS}sitemap.xml' in (site / 'robots.txt').read_text(), 'robots.txt does not point to the sitemap'


def check_units(b, url):
    p = Page(b, url, '/tests/render.html')
    failed = p.js("""async () => { const {tests} = await import('/tests/unit.ts'), bad = [];
      for (const [name, run] of Object.entries(tests)) try { await run() } catch (e) { bad.push(name + ': ' + e.message) } return bad }""")
    assert not failed, '\n'.join(failed)
    p.close()


def paint_lesson(url, index):
    with browser() as b:
        p = Page(b, url, '/tests/render.html')
        name, steps = p.js('lessonIds')[index], p.js('i => paintLesson(i)', index)
        p.close()
    if '--accept' in sys.argv:
        for s in steps: (ROOT / 'site/public/images/steps' / f"{name}-{s['step']}.jpg").write_bytes(base64.b64decode(s['small'].split(',')[1]))
    for s in steps: (OUT / f"{name}-{s['step']}.jpg").write_bytes(base64.b64decode(s['jpeg'].split(',')[1]))
    return {f"{name}-{s['step']}": s['grid'] for s in steps}, [f"{name} step {s['step']}: {s['ms']:.0f} ms" for s in steps]


def check_paint(grids):
    golden = json.loads(GOLDEN.read_text())
    assert golden.keys() == grids.keys(), 'the lesson steps changed: look at the images, then run with --accept'
    for name, grid in grids.items():
        worst = max(abs(a - b) for a, b in zip(grid, golden[name]))
        assert worst <= TOLERANCE, f'{name} looks different (by {worst} of 255). If that is intended, look at the image and run with --accept'


def check_painting(b, url):
    p = Page(b, url); before = p.pixels()
    p.dip('one', 'red'); p.stroke(); after = p.pixels(); assert after != before, 'stroke did not paint'
    p.click('#undo'); assert p.pixels() == before, 'undo did not restore the canvas'
    p.click('#redo'); assert p.pixels() == after, 'redo did not restore the stroke'
    p.click('[data-l="lake"]'); p.click('#next'); p.click('[data-do="show"]'); p.wait(700); p.click('[data-do="stop"]')
    assert p.pixels() != after, 'the demo did not paint'
    p.click('#undo'); assert p.pixels() == after, 'undo did not clear the demo in one step'
    # the X, Escape and a press outside close a dialog. Selecting its text and letting go outside does not
    shown = lambda: p.page.is_visible('#dshot'); m = p.page.mouse
    p.click('#save'); p.page.wait_for_selector('#dshot[open]'); assert p.js("document.activeElement.id") == 'dshot-title', 'the title has not got the focus'
    box = p.page.locator('#varnish-note').bounding_box(); m.move(box['x'] + 5, box['y'] + 8); m.down(); m.move(20, 400, steps=4); m.up(); assert shown(), 'selecting text closed the dialog'
    m.click(20, 400); assert not shown(), 'a press outside did not close the dialog'
    p.click('#save'); p.page.keyboard.press('Escape'); p.wait(50); assert not shown(), 'Escape did not close the dialog'
    p.click('#save'); p.click('#dshot [aria-label="Close"]'); assert not shown() and p.pixels() == after, 'closing a dialog changed the painting'
    p.click('#save'); p.page.wait_for_selector('#dshot[open]')
    with p.page.expect_download() as d: p.click('#download')
    assert d.value.suggested_filename == 'mountain-lake.png' and pathlib.Path(d.value.path()).stat().st_size > 10000, 'no picture was downloaded'
    p.close()
    host = "window.claude = {use: async n => n === 'downloads' ? {save: async f => { window.saved = [f.filename, f.data.type, f.data.size] }} : null}"
    p = Page(b, url, before=lambda p: p.context.add_init_script(host))
    p.click('#save'); p.page.wait_for_function('window.saved'); assert p.js('saved[1] === "image/png" && saved[2] > 10000'), 'the host did not receive a picture'
    p.close()


def check_drying(b, url):
    """Dry paint stays as it is under new strokes. Undo makes it wet again. All of this also after a reload."""
    p = Page(b, url); m = p.page.mouse; p.dip('one', 'red'); p.stroke(); wet = p.pixels()
    r = p.page.locator('#cv').bounding_box()
    def wipe(): p.click('[data-t="two"]'); p.click('#wash'); m.move(r['x'] + 300, r['y'] + 120); m.down(); m.move(r['x'] + 300, r['y'] + 330, steps=10); m.up()
    far = lambda a, b: max(abs(x - y) / 400 for x, y in zip(a, b))   # mean levels of 255 in a block
    p.click('#dry'); dry = p.pixels(); assert 'dry' in p.page.inner_text('#say') and far(dry, wet) < 3, 'drying changed the picture'
    wipe(); assert p.pixels() == dry, 'a clean brush moved dry paint'
    p.click('#dry'); assert 'no wet paint' in p.page.inner_text('#say')
    p.click('[data-t="sponge"]'); p.click('[data-c="pblue"]'); m.click(r['x'] + 300, r['y'] + 220); over = p.pixels(); assert over != dry, 'the sponge did not paint'
    p.page.screenshot(path=OUT / 'drying.png')
    p.wait(SETTLE + 1500); p.go(); assert p.pixels() == over, 'the painting looks different after a reload'
    p.click('#undo'); assert p.pixels() == dry, 'undo after a reload did not take the sponge mark back'
    row = p.js("[...document.querySelectorAll('#tools [data-t]')].map(e => e.dataset.t)")
    groups = p.js("[...document.querySelectorAll('#tools .line > div')].map(g => [...g.children].map(e => e.dataset.t))"); assert sum(groups, []) == row
    def held(): return p.page.get_attribute('#tools [aria-pressed="true"]', 'data-t')
    for key, tools in enumerate(groups, 1):
        for tool in [*tools, tools[0]]: p.page.keyboard.press(str(key)); assert held() == tool, f'key {key} chose {held()}, not {tool}'
        p.page.keyboard.press(f'Shift+{key}'); assert held() == tools[-1], f'Shift and key {key} chose {held()}, not {tools[-1]}, the tool before'
    p.page.keyboard.press('1'); assert held() == groups[0][-1], 'a key did not bring back the tool of its group that was used last'
    p.click('[data-t="blend"]')
    wipe(); assert p.pixels() == dry, 'the paint was not dry after a reload'
    [p.click('#undo') for _ in range(3)]; assert p.pixels() == wet, 'undo after a reload did not bring the wet paint back'
    p.click('#redo'); assert p.pixels() == dry, 'redo after a reload did not dry it'
    p.wait(SETTLE + 1500); p.go(); p.click('#undo'); assert p.pixels() == wet, 'the wet paint was lost in a second reload'
    p.click('#redo'); p.wait(SETTLE)
    one = p.js(RECORDS)[0]['id']; p.new_canvas('black'); p.dip('one', 'white'); p.stroke(); second = p.pixels(); p.click('#dry'); p.wait(SETTLE + 1500)   # the first is packed now
    assert p.js(PAINT_KEYS) == sorted(k for r in p.js(RECORDS) for k in (r['id'], r['id'] + '.dry')), 'dry paint is not stored once for each painting'
    two = next(r['id'] for r in p.js(RECORDS) if r['id'] != one); show = lambda id: (p.click('#open'), p.click(f'[data-act="open"][data-id="{id}"]'), p.wait(4000))
    show(one); assert p.pixels() == dry, 'switching changed a painting with dry paint'
    wipe(); assert p.pixels() == dry, 'the paint was not dry after switching'
    show(two); assert far(p.pixels(), second) < 3, 'switching back changed the second painting'
    p.click('#open'); p.click(f'[data-act="edit"][data-id="{one}"]'); p.click('#delete'); p.click('#ddelete [value="delete"]'); p.wait(700)
    assert p.js(PAINT_KEYS) == [two, two + '.dry'], 'deleting a painting left its dry paint'
    p.click('#gclose')
    p.new_canvas('white'); p.dip('one', 'red'); p.stroke(); wet = p.pixels(); p.click('#dry'); dry = p.pixels(); wipe()   # the clean stroke is a step of its own
    p.click('#undo'); p.click('#undo'); assert p.pixels() == wet, 'undo did not bring the wet paint back'
    p.click('#redo'); assert p.pixels() == dry, 'redo did not dry it'
    p.click('#undo'); wipe(); assert p.pixels() != wet, 'the paint is not wet after undo'
    p.close()


def check_wiping(b, url):
    """The rag and the handle of a brush remove wet paint and leave dry paint. The brush keeps its paint. Undo and a reload work as for a stroke."""
    p = Page(b, url); m = p.page.mouse; p.dip('two', 'pblue'); p.stroke(); r = p.page.locator('#cv').bounding_box()
    def across(): m.move(r['x'] + 310, r['y'] + 160); m.down(); m.move(r['x'] + 310, r['y'] + 280, steps=10); m.up()
    said = lambda: p.page.inner_text('#say'); load = lambda: p.page.get_attribute('#hand', 'data-load'); part = lambda: p.page.get_attribute('#part [aria-pressed="true"]', 'data-p'); painted = p.pixels()
    def bares(name):
        across(); less = p.pixels(); assert sum(less) > sum(painted) + 40, f'the {name} did not bare the canvas'
        p.page.screenshot(path=OUT / f'wiping-{name}.png'); p.click('#undo'); assert p.pixels() == painted; p.click('#redo'); assert p.pixels() == less; p.click('#undo')
    p.click('[data-t="rag"]'); p.wait(100); assert p.page.is_disabled('#wash') and p.page.inner_text('#heldt') == 'Holds no paint'
    p.click('[data-c="red"]'); assert 'holds no paint' in said() and load() == '0.0000', 'the rag took paint from the palette'; bares('rag')
    for t in ('rag', 'k5', 'sponge', 'charcoal'):
        p.click(f'[data-t="{t}"]'); assert p.page.locator('[data-p="handle"]:enabled').count() == 0, f'{t} has a handle to scratch with'
        p.page.keyboard.press('h'); assert part() != 'handle'
    p.dip('one', 'red'); held = load(); assert float(held) > 0; p.click('[data-p="handle"]'); bares('handle'); assert load() == held, 'the brush did not keep its paint'
    p.page.keyboard.press('h'); assert part() == 'full'; p.page.keyboard.press('h'); assert part() == 'handle'; p.click('[data-t="fan"]'); assert part() == 'full', 'the next brush was taken up by its handle'
    p.click('[data-p="handle"]'); p.click('#redo'); less = p.pixels(); p.wait(SETTLE + 1500); p.go(); assert p.pixels() == less, 'the scratch was lost in a reload'
    p.click('#dry'); dry = p.pixels(); p.click('[data-t="fan"]'); p.click('[data-p="handle"]'); across(); assert p.pixels() == dry and 'no wet paint' in said(), 'dry paint was scratched, or nothing was said'
    p.click('#undo'); assert p.pixels() == less, 'a scratch that changed nothing became an undo step'
    p.close()


def check_varnish(b, url):
    """Varnish dries the painting and changes how it looks, also after a reload. New paint removes it, and Undo brings it back."""
    p = Page(b, url); m = p.page.mouse; p.dip('one', 'pblue'); p.stroke(); wet = p.pixels()
    def finish(kind): p.click('#save'); p.page.wait_for_selector('#dshot[open]'); p.click(f'[data-v="{kind}"]'); p.wait(300)
    on = lambda: p.page.get_attribute('#varnish [aria-pressed="true"]', 'data-v')
    p.click('#save'); p.page.wait_for_selector('#dshot[open]'); assert on() == 'none'; plain = p.page.get_attribute('#shot', 'src')
    p.click('[data-v="gloss"]'); p.wait(300); assert on() == 'gloss' and p.page.get_attribute('#shot', 'src') != plain and p.page.get_attribute('#download', 'href') == p.page.get_attribute('#shot', 'src'), 'the picture to download has no varnish'
    p.page.screenshot(path=OUT / 'varnish.png'); p.page.keyboard.press('Escape'); gloss = p.pixels(); assert sum(gloss) < sum(wet), 'gloss did not deepen the paint'
    finish('matte'); p.page.keyboard.press('Escape'); matte = p.pixels(); assert sum(matte) != sum(gloss) and matte != gloss
    p.wait(SETTLE + 1500); p.go(); assert p.pixels() == matte and p.js(RECORDS)[0]['varnish'] == 'matte', 'the varnish was not kept'
    p.click('#undo'); assert p.pixels() == gloss, 'undo after a reload did not bring the other varnish back'
    p.dip('one', 'red'); p.stroke(400); p.click('#save'); p.page.wait_for_selector('#dshot[open]'); assert on() == 'none', 'new paint did not remove the varnish'; p.page.keyboard.press('Escape')
    p.click('#undo'); assert p.pixels() == gloss, 'undo did not bring the varnish back'
    p.click('#undo'); assert p.pixels() == wet, 'undo did not make the paint wet again'; p.close()


def check_drawing(b, url):
    """A charcoal drawing on a toned canvas is kept, can be fixed, and the palette does not load the charcoal."""
    p = Page(b, url); p.new_canvas('brown'); empty = p.pixels(); assert empty[0] > empty[1] > empty[2], 'the canvas is not brown'
    p.click('[data-t="charcoal"]'); part = lambda: p.page.get_attribute('#part [aria-pressed="true"]', 'data-p'); assert part() == 'corner' and p.page.inner_text('#part').split() == ['Tip', 'Side']
    p.stroke(); line = p.pixels(); assert sum(line) < sum(empty), 'charcoal left no mark'
    p.click('[data-p="full"]'); p.stroke(300); drawing = p.pixels(); assert sum(line) - sum(drawing) > 3 * (sum(empty) - sum(line)), 'the side is not wider than the tip'
    assert p.page.is_disabled('#wash') and p.page.inner_text('#heldt') == 'Needs no paint'; p.page.screenshot(path=OUT / 'drawing.png')
    p.click('[data-c="red"]'); assert 'takes no paint' in p.page.inner_text('#say') and p.page.is_disabled('#re'), 'charcoal took paint from the palette'
    p.wait(SETTLE + 1500); p.go(); assert p.pixels() == drawing, 'the drawing looks different after a reload'; assert p.page.get_attribute('[data-t="charcoal"]', 'aria-pressed') == 'true'
    p.click('#undo'); assert p.pixels() == line; p.click('#redo'); assert p.pixels() == drawing
    p.dip('one', 'white'); assert part() == 'full'; p.click('#wash'); p.stroke(300); assert p.pixels() != drawing, 'a clean brush did not smudge the charcoal'; p.click('#undo')
    p.click('#dry'); dry = p.pixels(); p.stroke(300); assert p.pixels() == dry, 'a clean brush moved the fixed drawing'
    [p.dip('one', 'white') for _ in range(4)]; p.stroke(360); p.click('[data-t="charcoal"]'); p.stroke(100); assert 'no mark on wet paint' in p.page.inner_text('#say'); p.close()


def check_glaze(b, url):
    """A glaze colours the dry paint under it, and is kept with its undo steps."""
    p = Page(b, url); m = p.page.mouse; p.dip('two', 'white'); p.click('[data-c="pblue"]'); p.stroke(); p.click('#dry'); p.click('#wash')
    for c in ('medium', 'medium', 'medium', 'crimson'): p.click(f'[data-c="{c}"]')
    p.wait(100); assert re.match('Clear medium 7[3-6]%', p.page.get_attribute('#mix', 'aria-description')) and p.page.inner_text('#heldt').startswith('Thinned'), p.page.get_attribute('#mix', 'aria-description')
    p.page.screenshot(path=OUT / 'glaze.png'); before = p.pixels(); p.stroke(230); glazed = p.pixels(); assert glazed != before, 'the glaze did not show'
    p.click('#undo'); assert p.pixels() == before; p.click('#redo'); assert p.pixels() == glazed, 'redo changed the glaze'
    p.wait(SETTLE + 1500); p.go(); assert p.pixels() == glazed, 'the glaze looks different after a reload'
    p.click('#undo'); assert p.pixels() == before, 'undo after a reload'; p.click('#redo'); assert p.pixels() == glazed, 'redo after a reload'
    p.wait(SETTLE); one = p.js(RECORDS)[0]['id']; p.new_canvas('black'); p.dip('one', 'white'); p.stroke(); p.wait(SETTLE + 1500)
    p.click('#open'); p.click(f'[data-act="open"][data-id="{one}"]'); p.wait(1500); assert p.pixels() == glazed, 'switching changed the glaze'
    p.click('#dry'); far = max(abs(x - y) / 400 for x, y in zip(p.pixels(), glazed)); assert far < 3, f'drying changed the glaze by {far}'
    p.close()


def check_impasto(b, url):
    """Impasto medium makes a stroke of the same paint thicker, which the light shows, and the painting keeps it."""
    p = Page(b, url); p.dip('one', 'red'); p.stroke(); flat = p.pixels(); p.click('#undo'); p.click('#wash')
    for c in ('impasto', 'red'): p.click(f'[data-c="{c}"]')
    p.wait(100); assert re.fullmatch(r'(Impasto medium 50%, Bright Red 50%|Bright Red 50%, Impasto medium 50%)', p.page.get_attribute('#mix', 'aria-description')), p.page.get_attribute('#mix', 'aria-description')
    p.stroke(); thick = p.pixels(); assert thick != flat, 'the medium made no difference'; p.page.screenshot(path=OUT / 'impasto.png')
    p.wait(SETTLE + 1500); p.go(); assert p.pixels() == thick, 'the painting looks different after a reload'
    assert 'Impasto medium' in p.page.get_attribute('#mix', 'aria-description'), 'the brush lost the medium in a reload'
    p.click('#undo'); p.click('#redo'); assert p.pixels() == thick, 'redo after a reload'
    p.click('#dry'); far = max(abs(x - y) / 400 for x, y in zip(p.pixels(), thick)); assert far < 6, f'drying changed the stroke by {far}'
    p.click('#save'); p.page.wait_for_selector('#dshot[open]'); p.click('[data-v="gloss"]'); p.wait(300); p.page.keyboard.press('Escape'); p.pixels(); p.page.screenshot(path=OUT / 'impasto-gloss.png'); p.close()


def check_saves(b, url):
    p = Page(b, url); p.click('#open'); p.wait(300); assert 'No paintings yet' in p.page.inner_text('#paintings'), 'an empty Paintings screen does not say so'; p.click('#gclose')
    p.dip('one', 'red'); p.stroke(); first = p.pixels(); p.wait(SETTLE); p.go(); assert p.pixels() == first, 'painting was not kept after reload'
    p.click('#open'); p.wait(400); assert p.page.locator('#paintings img').count() == 1 and p.page.inner_text('#gcount') == '1 painting', 'one painting is not shown'
    p.click('#gnew'); assert p.page.is_visible('#dnew [value="paintings"]'), 'the start screen does not lead back to Paintings'; p.page.keyboard.press('Escape'); p.wait(100)
    p.new_canvas('black'); p.dip('one', 'white'); p.stroke(300); second = p.pixels(); p.wait(SETTLE)
    assert len(p.js(RECORDS)) == 2, 'a new canvas did not become a second painting'
    one, two = [r['id'] for r in sorted(p.js(RECORDS), key=lambda r: r['created'])]
    p.click('#open'); p.wait(400); assert p.page.locator('#paintings img').evaluate_all('l => l.length === 2 && l.every(i => i.naturalWidth === 1200)'), 'pictures are missing or small'
    assert not p.page.is_visible('#gsort') and not p.page.is_visible('#ggroup'), 'two paintings do not need sorting'
    p.click(f'[data-act="open"][data-id="{one}"]'); p.wait(700); assert p.pixels() == first, 'switching did not bring the first painting back'
    p.stroke(500); first = p.pixels()                                   # not yet autosaved: switching must save it
    p.click('#open'); p.click(f'[data-act="open"][data-id="{two}"]'); p.wait(900); assert p.pixels() == second, 'switching did not bring the second painting back'
    p.go(); assert p.pixels() == second, 'reload did not open the last painting'
    p.click('#open'); p.click(f'[data-act="open"][data-id="{one}"]'); p.wait(900); assert p.pixels() == first, 'a late stroke was lost in the switch'
    # an autosave that falls due in the middle of a stroke waits for its end
    updated = lambda: max(r['updated'] for r in p.js(RECORDS)); before, r, m = updated(), p.page.locator('#cv').bounding_box(), p.page.mouse
    p.stroke(120); m.move(r['x'] + 200, r['y'] + 420); m.down(); m.move(r['x'] + 260, r['y'] + 430, steps=4); p.wait(SETTLE); assert updated() == before, 'saved in the middle of a stroke'
    m.up(); p.wait(SETTLE); assert updated() > before, 'the stroke was not saved after its end'
    # names are text, never HTML
    p.click('#open'); p.edit(one, 'name', '<b>Lake</b> "1"')
    assert p.page.locator('.caption b', has_text='<b>Lake</b> "1"').count() == 1, 'the name was not kept as typed'
    # deleting asks first, and the other painting takes its place
    ask = lambda: (p.click(f'[data-act="edit"][data-id="{one}"]'), p.click('#delete'))
    ask(); p.wait(200); assert p.page.locator('#ddelete img').evaluate('i => i.naturalWidth') == 1200, 'the question does not show the painting'
    p.page.screenshot(path=OUT / 'screen-delete.png'); p.click('#ddelete footer [value=""]'); assert len(p.js(RECORDS)) == 2, 'cancel deleted the painting'
    ask(); p.click('#ddelete [value="delete"]'); p.wait(700)
    assert [r['id'] for r in p.js(RECORDS)] == [two] and p.pixels() == second, 'delete did not leave the other painting open'
    p.close()


def check_paints(b, url):
    """The paints on the palette are chosen in a dialog, also for a lesson, and are there again after a reload."""
    p = Page(b, url); set_out = lambda: (p.click('#dpaints [value="set"]'), p.wait(300)); out = lambda: p.js("[...document.querySelectorAll('#names button')].map(e => e.dataset.c)"); standard = out(); assert len(standard) == 16 and 'ultra' not in standard, standard
    every = lambda: (p.click('#paints'), p.click('[data-view="all"]')); clear = lambda *keys: [p.page.uncheck(f'#dpaints [name="{c}"]') for c in keys]; choose = lambda *keys: [p.page.check(f'#dpaints [name="{c}"]') for c in keys]
    p.dip('one', 'red'); every(); assert p.page.is_disabled('#dpaints [name="ultra"]') and '13 of 13' in p.page.inner_text('#chosen'), 'more paints can be chosen than there is room for'
    clear('prus', 'sienna'); choose('ultra', 'bsienna'); p.page.screenshot(path=OUT / 'paints-dialog.png'); p.click('#dpaints .icon-button'); assert out() == standard, 'closing the dialog changed the palette'
    every(); clear('prus', 'sienna'); choose('ultra', 'bsienna'); set_out()
    chosen = out(); assert len(chosen) == 16 and {'ultra', 'bsienna'} < set(chosen) and 'prus' not in chosen, chosen
    p.click('#scrape'); assert out() == standard, 'the previous paints did not come back'
    every(); clear('prus'); choose('ultra'); set_out()
    p.click('#wash'); p.click('[data-c="ultra"]'); p.wait(100); assert p.page.get_attribute('#mix', 'aria-description') == 'Ultramarine Blue 100%'; p.stroke(); p.wait(100)
    every(); clear(*(c for c in out() if c not in ('liquid', 'medium', 'impasto', 'white', 'red'))); choose('magenta'); set_out(); few = out(); assert few == ['white', 'red', 'magenta', 'liquid', 'medium', 'impasto'], few
    p.wait(SETTLE); p.go(); assert out() == few, 'the choice was not kept'; p.click('#wash'); p.click('[data-c="magenta"]'); p.wait(100); assert p.page.get_attribute('#mix', 'aria-description') == 'Quinacridone Magenta 100%', 'the piles were not kept'
    # a lesson says which paint is missing, and can set out its own
    p.click('[data-l="lake"]'); p.click('#next'); p.click('#own'); p.page.mouse.move(5, 5); p.wait(100); assert 'Phthalo Blue' in p.page.inner_text('#reading'), p.page.inner_text('#reading')
    p.click('#paints'); p.click('#ready-sets li:first-child button'); set_out(); p.wait(100); assert 'pblue' in out() and 'Not set out' not in p.page.inner_text('#reading')
    # a ready-made palette is changed and saved by name, used again after a reload, replaced, deleted and brought back
    own = lambda: p.page.locator('#own-sets b').all_inner_texts()
    def save(name): p.click('#dpaints footer button:first-of-type'); p.page.fill('#dpaints [name="name"]', name); p.page.press('#dpaints [name="name"]', 'Enter'); p.wait(100)
    p.click('#paints'); p.click('#ready-sets li:has-text("Seascape") button'); p.click('[data-view="all"]'); clear('payne'); choose('cobgreen', 'peryleneb'); save('  Beach '); assert own() == ['Beach'] and p.page.is_visible('#dpaints'), own()
    p.page.screenshot(path=OUT / 'palettes-dialog.png'); set_out(); beach = out(); assert {'cobgreen', 'peryleneb', 'cobteal'} < set(beach) and 'payne' not in beach, beach
    p.click('#wash'); p.click('[data-c="cobteal"]'); p.stroke(); p.wait(SETTLE); p.go(); p.wait(500); assert out() == beach and p.page.get_attribute('#mix', 'aria-description').startswith('Cobalt Teal 9'), p.page.get_attribute('#mix', 'aria-description')
    p.click('#paints'); p.click('#ready-sets li:has-text("Zorn") button'); save('Beach'); set_out(); assert out() == ['white', 'ochre', 'cadrl', 'liquid', 'ivory', 'medium', 'impasto'], out()
    p.click('#paints'); assert own() == ['Beach']; p.click('#own-sets .icon-button'); p.wait(100); assert own() == []; p.click('.deleted button'); p.wait(100); assert own() == ['Beach']; p.close()


def check_tools(b, url):
    """The tools in the row are chosen in a dialog, and a lesson adds its own. Nothing gets wider than the row."""
    p = Page(b, url); row = lambda: p.js("[...document.querySelectorAll('#tools [data-t]')].map(e => e.dataset.t)"); set_out = lambda: (p.click('#dtools [value="set"]'), p.wait(200)); held = lambda: p.page.get_attribute('#tools [aria-pressed="true"]', 'data-t')
    own = lambda: p.page.locator('#own-sets b').all_inner_texts(); every = lambda: (p.click('#toolset'), p.click('[data-view="all"]'))
    p.new_canvas('white'); standard = row(); assert len(standard) == 15, standard
    p.click('#toolset'); p.click('#ready-sets li:has-text("Portrait") button'); p.page.screenshot(path=OUT / 'tools-dialog.png'); p.click('#dtools .icon-button'); assert row() == standard, 'closing the dialog changed the row'
    p.dip('two', 'red'); p.click('#toolset'); p.click('#ready-sets li:has-text("Portrait") button'); set_out(); portrait = row(); assert 'bflat2' in portrait and 'k10' not in portrait and held() == 'one', (portrait, held())
    p.dip('point', 'pblue'); before = p.pixels(); p.stroke(); assert p.pixels() != before, 'a new brush does not paint'
    every(); [p.page.check(f'#dtools [name="{t}"]') for t in ('k10', 'k5', 'sponge', 'sponges')]; assert p.page.is_disabled('#dtools [name="two"]') and '18 of 18' in p.page.inner_text('#chosen'), 'more tools can be chosen than there is room for'
    p.click('#dtools footer button:first-of-type'); p.page.fill('#dtools [name="name"]', ' Heads '); p.page.press('#dtools [name="name"]', 'Enter'); p.wait(100); assert own() == ['Heads'], own(); set_out(); mine = row(); assert len(mine) == 18, mine
    p.wait(SETTLE); p.go(); p.wait(400); assert row() == mine and held() == 'point', 'the choice was not kept'
    p.click('#chg'); p.click('[data-l="lake"]'); p.wait(200); p.page.is_visible('#dlesson') and p.click('#dlesson [value="new"]'); p.wait(500); lesson = row(); assert set(mine) < set(lesson) and {'two', 'fan'} < set(lesson), lesson
    for w, h in ((1360, 860), (390, 664), (320, 568), (844, 390)):
        p.page.set_viewport_size({'width': w, 'height': h}); p.wait(300)
        if not p.page.is_visible('#tools'): p.click('[data-view="brush"]'); p.wait(200)
        now = p.js("(() => { const r = [...document.querySelectorAll('#tools button')].map(e => e.getBoundingClientRect()), box = document.getElementById('tools').getBoundingClientRect(); return {lines: new Set(r.map(b => Math.round(b.top))).size, least: Math.min(...r.map(b => b.width)), over: Math.max(...r.map(b => b.right)) - box.right}; })()")
        assert now['lines'] == 2 and now['least'] >= 24 and now['over'] < 1, f'the row of tools at {w}x{h}: {now}'
        p.page.screenshot(path=OUT / f'tools-{w}.png')
    p.close()


def check_two_tabs(b, url):
    """One painting open in two tabs: strokes from both are kept."""
    p = Page(b, url); p.dip('one', 'red'); p.stroke(); p.wait(SETTLE); start = p.js(RECORDS)[0]['id']
    q = Page.__new__(Page); q.url, q.problems, q.context, q.page = url, p.problems, p.context, p.context.new_page()
    q.page.on('pageerror', lambda e: q.problems.append(str(e))); q.go(); assert q.pixels() == p.pixels(), 'the second tab shows something else'
    p.stroke(300); first = p.pixels(); p.wait(SETTLE)
    q.js("dispatchEvent(new Event('focus'))"); q.wait(1500); assert q.pixels() == first, 'returning to a tab did not load the newer version'
    q.dip('one', 'white'); q.stroke(400); second = q.pixels(); q.wait(SETTLE)
    assert len(p.js(RECORDS)) == 1, 'strokes made in turn made a copy'
    # now both paint without seeing the other
    p.stroke(500); third = p.pixels(); p.wait(SETTLE); assert len(p.js(RECORDS)) == 2, 'the older tab replaced the newer strokes'
    assert 'another tab' in p.page.inner_text('#say'), 'nothing was said about the separate painting'
    copy = next(r['id'] for r in p.js(RECORDS) if r['id'] != start)
    p.stroke(200); third = p.pixels(); p.wait(SETTLE); assert len(p.js(RECORDS)) == 2, 'each save made another copy'
    for id, want in ((start, second), (copy, third)):
        q.js("dispatchEvent(new Event('focus'))"); q.wait(700); q.click('#open'); q.wait(300)
        if q.js('id => document.querySelector(`[data-act="open"][data-id="${id}"]`).closest("article").ariaCurrent', id): q.click('#gclose')
        else: q.click(f'[data-act="open"][data-id="{id}"]')
        q.wait(900); assert q.pixels() == want, 'a version was lost'
    # an untouched canvas is dropped when you leave it, but not if the other tab painted on it
    q.new_canvas('black'); q.wait(SETTLE); p.go(); blank = p.js("JSON.parse(localStorage.getItem('wow-current'))")
    p.dip('one', 'red'); p.stroke(); p.wait(SETTLE)
    q.click('#open'); q.click(f'[data-act="open"][data-id="{start}"]'); q.wait(900)
    assert blank in [r['id'] for r in p.js(RECORDS)], 'a painting from the other tab was dropped as blank'
    p.close()


def check_header(b, url):
    """Every button of the header is on screen and wide enough to tap, also with "Not saved"."""
    for w, h in ((320, 568), (360, 640), (375, 553), (390, 664), (430, 740), (667, 331), (750, 342), (820, 1106), (1280, 680)):
        p = Page(b, url, viewport={'width': w, 'height': h}, has_touch=w < 900, is_mobile=w < 900)
        for unsaved in (False, True):
            if unsaved: p.js("() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError') } }"); p.stroke(); p.wait(SETTLE); assert p.page.is_visible('#unsaved'); p.problems.clear()
            boxes = p.js("() => [...document.querySelectorAll('header button, header .divider, #views')].filter(e => e.offsetParent && (e.id !== 'views' || innerWidth > innerHeight)).map(e => { const r = e.getBoundingClientRect(); return {id: e.id || e.className, left: r.left, right: r.right} }).sort((a, b) => a.left - b.left)")
            names = [r['id'] for r in boxes]; p.page.screenshot(path=OUT / f"header-{w}{'-unsaved' if unsaved else ''}.png")
            assert names[(at := names.index('divider')) - 2:at] == ['open', 'new'], f'Paintings and New canvas are not before the line at {w}x{h}: {names}'
            assert boxes[0]['left'] >= 0 and boxes[-1]['right'] <= w and all(a['right'] <= b['left'] + .5 for a, b in zip(boxes, boxes[1:])), f'the header does not fit at {w}x{h}: {boxes}'
            assert all(r['right'] - r['left'] >= 34 for r in boxes if r['id'] != 'divider'), f'a button of the header is too narrow at {w}x{h}: {boxes}'
        p.close()


LABEL = """() => { const l = document.getElementById('label'), r = l.getBoundingClientRect(); return l.matches(':popover-open') ? {text: l.innerText, x: r.x, y: r.y, right: r.right, bottom: r.bottom} : null }"""
# marks every control without readable words, which are the icons and the tools
MARK_ICONS = """() => { document.querySelectorAll('[data-icon]').forEach(e => delete e.dataset.icon); const top = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document; let n = 0;
  for (const e of top.querySelectorAll('button, a')) { const w = e.querySelector(':scope > span'); if (e.checkVisibility() && getComputedStyle(e).pointerEvents !== 'none' && (!e.innerText.trim() || w && w.offsetWidth <= 1)) e.dataset.icon = n++ } return n }"""

# the neighbours of a control that its label covers
COVERED = """e => { const a = document.getElementById('label').getBoundingClientRect(), group = e.closest('#tools, .kits, .nav, #care, #partrow, #strip, #names, .actions, header');
  return !group ? [] : [...group.querySelectorAll('button')].filter(o => { if (o === e || !o.checkVisibility()) return false; const r = o.getBoundingClientRect(); return Math.min(a.right, r.right) - Math.max(a.left, r.left) > 1 && Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 1 }).map(o => o.id || o.ariaLabel || o.innerText) }"""


def check_labels(b, url):
    """Every icon and tool has a label the moment the pointer is over it, inside the window and beside the control."""
    def sweep(p, what):
        seen = []
        for i in range(p.js(MARK_ICONS)):
            control = p.page.locator(f'[data-icon="{i}"]'); name = control.evaluate('e => e.id || e.ariaLabel || e.outerHTML'); control.scroll_into_view_if_needed(); r = control.bounding_box()
            p.page.mouse.move(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2); l = p.js(LABEL); w, h = p.page.viewport_size.values()
            assert l and l['text'].strip(), f'{what}: {name} has no label'
            assert l['x'] >= 0 and l['y'] >= 0 and l['right'] <= w and l['bottom'] <= h, f'{what}: the label of {name} is not all in the window: {l}'
            assert l['bottom'] <= r['y'] or l['y'] >= r['y'] + r['height'] or l['x'] >= r['x'] + r['width'] or l['right'] <= r['x'], f'{what}: the label covers {name}: {l}, {r}'
            assert l['x'] < r['x'] + r['width'] and l['right'] > r['x'] or l['y'] < r['y'] + r['height'] and l['bottom'] > r['y'], f'{what}: the label of {name} is not in line with it: {l}, {r}'
            assert not (over := control.evaluate(COVERED)), f'{what}: the label of {name} covers {over} beside it'
            seen.append(l['text'])
        assert not p.js("document.querySelectorAll('button[title], a[title], [role=slider][title]').length"), f'{what}: a control has a title, so the browser shows a second label'
        return seen
    for w, h in ((1512, 860), (1008, 573), (820, 1106), (390, 664)):
        p = Page(b, url, viewport={'width': w, 'height': h}); at = f'{w}x{h}'; p.click('[data-l="lake"]'); p.click('#next'); sweep(p, f'lesson at {at}')
        if w <= 820: p.click('[data-view=brush]'); sweep(p, f'brush at {at}'); p.click('[data-view=palette]'); sweep(p, f'palette at {at}')
        p.click('#zen'); sweep(p, f'zen at {at}'); p.click('#zen'); p.click('#new'); assert 'Close' in sweep(p, f'dialog at {at}'); p.close()
    # the colours of a step are a list, and the label of one stays off the others
    for w, h in ((1512, 860), (1280, 680)):
        p = Page(b, url, viewport={'width': w, 'height': h})
        for i, lesson in enumerate(('lake', 'dusk', 'cabin', 'falls', 'wave')):
            if i: p.click('#chg')
            p.click(f'[data-l="{lesson}"]')
            while True:
                for kit in p.page.locator('.kit').all():
                    kit.scroll_into_view_if_needed(); p.page.mouse.move(2, 2); kit.hover(); assert p.js(LABEL), f'{lesson}: a colour has no label'
                    assert not (over := kit.evaluate(COVERED)), f'{lesson}, {p.page.inner_text("#steps b")}, at {w}x{h}: the label covers {over}'
                if p.page.is_disabled('#next'): break
                p.click('#next')
        p.close()
    p = Page(b, url); m = p.page.mouse; tool = p.page.locator('[data-t="two"]'); beside = p.page.locator('[data-t="blend"]'); shown = lambda: p.js(LABEL)
    # from one tool to the next, the label is never see-through
    tool.hover(); assert '2-inch' in shown()['text'] and 'in wide' in shown()['text'], shown(); p.page.screenshot(path=OUT / 'label-tool.png'); p.wait(150)
    beside.hover(); assert p.js("getComputedStyle(document.getElementById('label')).opacity") == '1', 'the label fades between two tools'; assert 'blender' in shown()['text']
    m.down(); assert not shown(), 'the label stays during a press'; m.up(); m.move(beside.bounding_box()['x'] + 9, beside.bounding_box()['y'] + 9); assert not shown(), 'the label comes back after a press'
    box = p.page.locator('#cv').bounding_box(); m.move(box['x'] + 200, box['y'] + 200); m.down(); tool.hover(); assert not shown(), 'a stroke opens a label'; m.up()
    m.move(box['x'] + 200, box['y'] + 200); tool.hover(); assert shown(); m.move(box['x'] + 200, box['y'] + 200); assert not shown(), 'the label stays after the pointer has left'
    p.page.focus('#new'); p.page.keyboard.press('Shift+Tab'); assert p.js('document.activeElement.id') == 'open' and shown()['text'] == 'Paintings', 'no label for the keyboard focus'
    p.page.keyboard.press('Escape'); assert not shown(), 'Esc does not close the label'
    p.click('[data-c="red"]'); p.page.hover('#mix'); assert 'Bright Red' in shown()['text'], shown(); p.close()
    p = Page(b, url, viewport={'width': 390, 'height': 664}, has_touch=True, is_mobile=True); p.page.tap('#undo', force=True); p.page.tap('[data-view=brush]'); p.page.tap('[data-t="fan"]'); assert not shown(), 'a tap opens a label'; p.close()


def check_redrawing(b, url):
    """Moving the pointer does not draw again what stays the same, and what changes is still drawn."""
    count = """() => { window.drawn = {}; const P = CanvasRenderingContext2D.prototype; for (const name of ['fill', 'stroke', 'clearRect']) { const f = P[name]; P[name] = function (...a) { drawn[this.canvas.id] = (drawn[this.canvas.id] ?? 0) + 1; return f.apply(this, a) } } }"""
    p = Page(b, url); p.click('[data-l="lake"]'); p.click('#next'); p.wait(100); m = p.page.mouse; p.js(count); r = p.page.locator('#cv').bounding_box(); pal = p.page.locator('#pal').bounding_box()
    marks = lambda id='over': p.js("id => { const c = document.getElementById(id); return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.reduce((s, v, i) => s + (i % 4 === 3 && v > 0 ? 1 : 0), 0) }", id)
    def move(): m.move(r['x'] + 100, r['y'] + 100); p.wait(200); p.js('() => { window.drawn = {} }'); m.move(r['x'] + 300, r['y'] + 200, steps=15); p.wait(200); return p.js('drawn')
    now = move(); assert now.get('over') and not {'side', 'contact', 'mini', 'pover'} & set(now), f'moving the pointer draws more than the outline: {now}'
    m.down(); m.move(r['x'] + 400, r['y'] + 260, steps=10); m.up(); p.wait(200); assert {'side', 'contact'} <= set(p.js('drawn')), 'a stroke does not change the drawings of the brush'
    m.move(pal['x'] + pal['width'] * .6, pal['y'] + pal['height'] * .8); p.wait(200); assert marks('pover'), 'no outline on the palette'
    on = marks(); assert on, 'no guide marks'
    p.click('[data-do="guides"]'); p.wait(200); assert not marks() and not marks('pover'), 'guide marks or outline stay'; p.click('[data-do="guides"]'); p.wait(200); assert marks() == on, 'the guide marks do not come back'
    p.page.set_viewport_size({'width': 1100, 'height': 700}); p.wait(400); assert marks() not in (0, on), 'the guide marks are not drawn for the new size'
    p.close()


def check_big_collection(b, url):
    """Controls appear as the collection grows, and folders can be made and renamed."""
    p = Page(b, url); p.dip('one', 'red'); p.stroke(); p.wait(SETTLE)
    p.js("""() => new Promise(ok => { const r = indexedDB.open('wow-studio'); r.onsuccess = () => { const db = r.result, t = db.transaction(['paintings', 'pixels', 'pictures'], 'readwrite'), P = t.objectStore('paintings');
      P.getAll().onsuccess = e => { const from = e.target.result[0]; t.objectStore('pictures').get(from.id).onsuccess = q => { for (let i = 1; i < 14; i++) { const at = from.created - i * 9 * 864e5;
        P.put({...from, id: 'x' + i, name: 'Study ' + i, created: at, updated: at}); t.objectStore('pictures').put(q.target.result, 'x' + i) } } };
      t.oncomplete = () => { db.close(); ok() } } })""")
    p.go(); p.click('#open'); p.wait(300)
    assert p.page.is_visible('#gsort') and p.page.is_visible('#ggroup') and p.page.locator('#paintings section').count() > 2, 'a big collection is not sorted into months'
    for i in (3, 5):
        p.edit(f'x{i}', 'folder', 'Lakes')
    p.page.select_option('#ggroup', 'folder'); p.wait(150)
    p.page.fill('input.folder', 'Water'); p.page.press('input.folder', 'Enter'); p.wait(300)
    assert sorted(r['id'] for r in p.js(RECORDS) if r['folder'] == 'Water') == ['x3', 'x5'], 'renaming the folder did not move its paintings'
    p.page.screenshot(path=OUT / 'screen-paintings.png')
    # typing a folder name and then pressing a button does both
    p.page.fill('input.folder', 'Ponds'); p.page.click('[data-act="edit"][data-id="x3"]', delay=90); p.wait(300); assert p.page.input_value('#dedit [name="folder"]') == 'Ponds', 'the click after typing was lost'
    p.page.screenshot(path=OUT / 'screen-edit.png'); p.page.fill('#dedit [name="name"]', 'Other'); p.page.keyboard.press('Escape'); assert not any(r['name'] == 'Other' for r in p.js(RECORDS)), 'closing the dialog changed the name'
    # a change that fails says so on top of the screen
    p.js("() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError') } }"); p.page.fill('input.folder', 'Lost'); p.page.press('input.folder', 'Enter'); p.wait(300)
    assert p.page.inner_text('#gallery #say') == 'That change was not saved' and p.page.input_value('input.folder') == 'Ponds'; p.problems.clear()
    p.close()


def check_upgrade(b, url):
    """The single painting saved by the first version becomes the first painting."""
    old = """() => new Promise(ok => { localStorage.setItem('wow-lesson', '"dusk"'); localStorage.setItem('wow-step', '2');
      const r = indexedDB.open('wow-studio', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => { const db = r.result, t = db.transaction('s', 'readwrite');
      t.objectStore('s').put({a: new Float32Array(1200 * 900 * 3).fill(1.5), t: new Float32Array(1200 * 900).fill(1), g: '#141317'}, 'cv'); t.oncomplete = () => { db.close(); ok() } } })"""
    p = Page(b, url, '/legal.html'); p.js(old); p.go(); p.wait(600)
    records = p.js(RECORDS); assert len(records) == 1 and records[0]['lesson'] == 'dusk' and records[0]['ground'] == '#141317', records
    assert p.js("[...document.getElementById('cv').getContext('2d').getImageData(1200, 900, 1, 1).data].slice(0, 3).every(v => v > 110 && v < 150)"), 'the old painting is not on the canvas'
    p.new_canvas(); p.click('#open'); p.wait(400); assert p.page.locator('#paintings img').first.evaluate('i => i.naturalWidth') == 1200, 'the old painting has no picture'
    p.close()


def check_touch(b, url):
    p = Page(b, url, '/site/index.html', viewport={'width': 390, 'height': 664}, has_touch=True, is_mobile=True, device_scale_factor=2)
    p.js("""async () => { const {Brush} = await import('/site/src/engine/index.ts'); window.log = []; for (const n of ['touch', 'dab']) { const o = Brush.prototype[n]; Brush.prototype[n] = function (...a) { if (n === 'dab' || a[6]?.tap == null) log.push(n); return o.apply(this, a) } } }""")
    p.page.tap('[data-view=palette]'); p.page.tap('[data-c="red"]')
    r = p.page.locator('#cv').bounding_box(); x, y = r['x'] + 150, r['y'] + 120; cdp = p.context.new_cdp_session(p.page)
    touch = lambda kind, *pts: cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': a, 'y': d, 'id': i} for i, (a, d) in enumerate(pts)]})
    seen = lambda: p.js('() => { const l = log; log = []; return [l.filter(n => n === "dab").length, l.filter(n => n === "touch").length] }')
    for slip in (0, 3, 6):
        touch('touchStart', (x, y)); touch('touchMove', (x + slip, y)); touch('touchEnd'); got = seen(); assert got == [1, 0], f'a tap that slipped {slip} px gave {got}, not one mark'
    touch('touchStart', (x, y)); [touch('touchMove', (x + i * 8, y)) for i in range(1, 8)]; touch('touchEnd'); got = seen(); assert got[0] == 0 and got[1] > 10, f'a finger stroke gave {got}'
    load = "document.getElementById('hand').dataset.load"; was, held = p.pixels(), p.js(load)
    touch('touchStart', (x, y + 60)); touch('touchMove', (x + 14, y + 60)); touch('touchStart', (x + 14, y + 60), (x + 90, y + 60))
    [touch('touchMove', (x + 14 - i * 5, y + 60), (x + 90 + i * 5, y + 60)) for i in range(1, 6)]; touch('touchEnd')
    assert p.pixels() == was and p.js(load) == held, 'two fingers left or used paint'
    p.close()


def check_screens(b, url):
    """The canvas and what you need next to it are on screen together, without scrolling."""
    need = {'palette': '#palbox', 'brush': '#set', 'lesson': '.kit'}
    tab_of = '[data-view={}]'.format
    for w, h in ((390, 664), (375, 553), (750, 342), (820, 1106)):
        p = Page(b, url, viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=2)
        p.page.tap('[data-l="lake"]'); p.page.tap('#next')
        for tab, thing in need.items():
            p.page.tap(tab_of(tab)); p.wait(100); p.page.screenshot(path=OUT / f'screen-{w}x{h}-{tab}.png')
            c, t = p.page.locator('#cv').bounding_box(), p.page.locator(thing).first.bounding_box(); end = h if w > h else p.page.locator('#views').bounding_box()['y']
            assert c['y'] >= 0 and c['y'] + c['height'] <= h and c['width'] >= 280, f'canvas at {w}x{h}: {c}'
            assert t['y'] + (min(t['height'], 44) if tab == 'lesson' else t['height']) <= end + 1, f'{tab} at {w}x{h} needs scrolling: {t}'
            assert p.js('document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight'), f'the page scrolls at {w}x{h}'
        p.close()
    # the brush can be washed and reloaded in the Brush tab, and in zen mode washed, with the whole row on one line
    row = "() => [...document.querySelectorAll('#partrow button')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(); return [e.innerText.trim(), r.left, r.right, r.top + r.height / 2, r.bottom] })"
    for w, h in ((390, 664), (375, 553), (360, 640), (320, 568), (430, 760), (750, 342), (667, 320)):
        p = Page(b, url, viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=2); load = lambda: float(p.page.get_attribute('#hand', 'data-load')); fill = lambda: (p.page.tap('[data-view=palette]'), p.page.tap('[data-c="red"]'), p.page.tap('[data-view=brush]'), p.wait(100))
        def fits(*last):
            parts = p.js(row); assert [n[0] for n in parts] == ['Full', 'Corner', 'Edge', 'Handle', *last], f'below the brush drawings at {w}x{h}: {parts}'
            for one, two in zip(parts, parts[1:]): assert one[2] <= two[1] + 1 and abs(one[3] - two[3]) < 2, f'{one} and {two} are not side by side at {w}x{h}'
            assert parts[0][1] >= 0 and parts[-1][2] <= w and parts[0][4] <= h, f'the row is not fully on screen at {w}x{h}: {parts}'
        fill(); fits('Wash', 'Reload'); full = load(); p.page.tap('#partrow .care button'); assert load() == 0 < full, 'Wash in the Brush tab did not wash'
        p.page.tap('#partrow .care button + button'); assert load() == full, 'Reload in the Brush tab did not reload'
        p.page.tap('#zen'); p.wait(100); p.page.tap('#toBrush'); p.wait(100); fits(*(['Close'] if w > h else ['Wash', 'Close'])); p.close()
    # on a phone, every step shows its demo button and the first two brushes to load
    p = Page(b, url, viewport={'width': 390, 'height': 664}, has_touch=True, is_mobile=True, device_scale_factor=2)
    for i, lesson in enumerate(('lake', 'dusk', 'cabin', 'falls', 'wave')):
        if i: p.page.locator('#chg').scroll_into_view_if_needed(); p.page.tap('#chg')
        p.page.tap(f'[data-l="{lesson}"]')
        while True:
            hidden = p.js("""() => { const v = document.getElementById('pLesson').getBoundingClientRect();
              return [...document.querySelectorAll('.actions button'), ...[...document.querySelectorAll('.kit')].slice(0, 2)].filter(e => { const r = e.getBoundingClientRect(); return !r.width || r.top < v.top || r.bottom > v.bottom || r.left < v.left || r.right > v.right }).map(e => e.innerText) }""")
            assert not hidden, f'{lesson}, {p.page.inner_text("#steps b")}: {hidden} need scrolling'
            if p.page.is_disabled('#next'): break
            p.page.tap('#next')
    p.page.tap('[data-view=palette]'); assert p.page.is_visible('#palbox') and not p.page.is_visible('#pLesson'), 'the Palette tab does not open the palette'
    p.close()
    for name, w, h in (('macbook', 1512, 860), ('windows', 1920, 950), ('small-laptop', 1280, 680), ('zoom-125', 1210, 688), ('zoom-150', 1008, 573)):
        p = Page(b, url, viewport={'width': w, 'height': h})
        p.click('[data-l="lake"]'); p.click('#next'); p.wait(100); p.page.screenshot(path=OUT / f'screen-{name}.png')
        inside = "s => { const r = document.querySelector(s).getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }"
        assert p.js("document.getElementById('where').getBoundingClientRect().right <= document.getElementById('prev').getBoundingClientRect().left"), f'the title covers Back at {w}x{h}'
        for thing in ('#cv', '#tools', '#set', '#care', '#palbox', '.kit', '.actions'): assert p.js(inside, thing), f'{thing} is not fully on screen at {w}x{h}'
        overlap = p.js("() => { const a = document.getElementById('mix').getBoundingClientRect(), e = document.querySelector('.effect').getBoundingClientRect(), c = document.getElementById('care').getBoundingClientRect(); return e.bottom > c.top || document.querySelector('.mounds').getBoundingClientRect().bottom > c.top + 4 }")
        assert not overlap, f'the mix covers the buttons at {w}x{h}'
        assert p.js("document.getElementById('pressure').getBoundingClientRect().bottom <= document.getElementById('part').getBoundingClientRect().top + 1"), f'the pressure covers the buttons at {w}x{h}'
        assert p.js("parseFloat(getComputedStyle(document.querySelector('#names button')).fontSize) > 10"), f'no paint names at {w}x{h}'
        p.close()


def check_mix_room(b, url):
    """While mixing a step's colour, Wash and Reload do not cover what is on the brush."""
    p = Page(b, url); p.click('[data-l="lake"]'); p.click('#next'); p.click('#own'); p.dip('two', 'white'); p.click('[data-c="pblue"]')
    for w, h in ((1512, 860), (1440, 789), (1366, 650), (1280, 680), (1920, 950), (1512, 982)):
        p.page.set_viewport_size({'width': w, 'height': h})
        p.wait(300); assert p.js("document.getElementById('side').getBoundingClientRect().bottom <= document.getElementById('part').getBoundingClientRect().top"), f'the brush drawing did not shrink with the window to {w}x{h}'
        for step in range(8):
            for kit in range(p.page.locator('.kit').count()):
                p.click(f'[data-k="{kit}"]'); p.click('#wash'); [p.click(f'[data-c="{c}"]') for c in ('white', 'pblue')]; p.wait(40)
                over = p.js("() => Math.max(...[...document.querySelectorAll('#mix *')].map(e => e.getBoundingClientRect()).filter(r => r.height).map(r => r.bottom)) - document.getElementById('care').getBoundingClientRect().top")
                assert over <= 1, f'Wash covers {over:.0f} px of the mix at {w}x{h}, step {step + 2}, kit {kit}'
            p.click('#next')
        for _ in range(8): p.click('#prev')
        p.page.screenshot(path=OUT / f'screen-mix-{h}.png')
    p.close()


def check_practice(b, url):
    """Trying a stroke again, palette reset, changing lessons, mixing a step's colour, demos, focus, and a failed save."""
    p = Page(b, url); load = lambda: float(p.page.get_attribute('#hand', 'data-load')); m = p.page.mouse; key = p.page.keyboard.press
    start = p.pixels(); p.dip('one', 'red'); p.click('[data-c="red"]'); full = load()
    p.stroke(); once, left = p.pixels(), load(); assert left < full
    p.click('#undo'); assert load() == full, 'undo did not give the brush its paint back'
    p.click('#redo'); assert p.pixels() == once and load() == left, 'redo did not take the paint again'
    p.click('#wash'); p.click('#undo'); assert load() == 0, 'undo loaded a brush that was washed'
    p.click('#redo'); assert load() == 0 and p.pixels() == once
    # undo during a stroke waits
    r = p.page.locator('#cv').bounding_box(); p.click('[data-c="red"]')
    m.move(r['x'] + 100, r['y'] + 400); m.down(); m.move(r['x'] + 300, r['y'] + 400, steps=8); key('Control+z'); m.move(r['x'] + 500, r['y'] + 420, steps=8); m.up()
    assert p.pixels() != once; p.click('#undo'); assert p.pixels() == once, 'half a stroke was left'
    p.click('#undo'); assert p.pixels() == start
    p.click('#redo')
    # a small amount, and a palette reset that can be taken back
    p.click('#wash'); p.click('[data-c="pblue"]'); whole = load(); p.click('#wash'); p.click('[data-p="corner"]'); p.click('[data-c="pblue"]')
    assert .08 < load() / whole < .17, f'a corner took {load() / whole} of a load'
    p.click('[data-p="full"]'); s = p.page.locator('#pal').bounding_box(); at = lambda x, y: (s['x'] + x * s['width'] / 720, s['y'] + y * s['height'] / 480)
    m.move(*at(250, 330)); m.down(); m.move(*at(420, 370), steps=8); m.up()
    look = "() => { const d = document.getElementById('pal').getContext('2d').getImageData(0, 0, 720, 480).data; return [...d.filter((_, i) => i % 4 === 0)] }"
    far = lambda a, b: sum(abs(x - y) > 12 for x, y in zip(a, b))
    p.wait(100); mixed = p.js(look); p.click('#scrape'); p.wait(100); assert far(p.js(look), mixed) > 3000; p.click('#scrape'); p.wait(100)
    assert far(p.js(look), mixed) < 50, f'{far(p.js(look), mixed)} pixels of the palette did not come back'; assert p.page.inner_text('#scrape') == 'Reset palette'
    # another lesson: the painting keeps its own
    p.click('[data-l="dusk"]'); assert p.page.is_visible('#dlesson'); p.click('#dlesson [value=""]'); assert 'Mountain' in p.page.inner_text('#chg')
    p.click('[data-l="dusk"]'); p.click('#dlesson [value="new"]'); p.wait(SETTLE); p.stroke(); p.wait(SETTLE)
    assert sorted(r['lesson'] for r in p.js(RECORDS)) == ['dusk', 'lake'], 'the painting changed its lesson'
    # mixing the colour of a step
    p.click('#next'); assert load() > 0; p.click('#wash'); p.click('#own'); p.click('[data-k="1"]'); assert load() == 0, 'the step loaded a mix'
    assert p.page.inner_text('.compare p') == 'No paint yet'; p.click('[data-c="white"]'); p.wait(100); assert 'Too light' in p.page.inner_text('.compare p')
    p.click('#wash'); [p.click(f'[data-c="{c}"]') for c in ('indian', 'indian', 'red')]; p.wait(100); assert p.page.inner_text('.compare p') == 'Close to the target', p.page.inner_text('.compare p')
    p.page.screenshot(path=OUT / 'screen-mixing.png'); p.click('#own')
    # keyboard: focus stays, arrows set the pressure, Escape stops a demo
    focus = lambda: p.js("(document.activeElement.id || '') + (document.activeElement.dataset.do || '')")
    p.page.focus('#next'); key('Enter'); assert focus() == 'next', focus()
    key('ArrowUp'); assert p.page.inner_text('#pressure') == 'Pressure 55%'
    p.page.focus('[data-do="show"]'); key('Enter'); p.wait(500); assert focus() == 'stop', focus()
    p.click('[data-do="pause"]'); p.wait(150); still = p.pixels(); p.wait(300); assert p.pixels() == still, 'the demo did not pause'
    p.click('[data-do="pause"]'); p.wait(400); assert p.pixels() != still, 'the demo did not go on'
    key('Escape'); p.wait(100); assert focus() == 'show', focus()
    p.click('[data-do="result"]'); p.page.wait_for_function("document.getElementById('result').naturalWidth === 800"); p.page.screenshot(path=OUT / 'screen-finished-step.png')
    p.click('#result'); assert not p.page.is_visible('#result')
    # a failed save stays visible until one works
    p.js("() => { window.put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError') } }")
    p.stroke(500); p.wait(SETTLE); p.click('#wash'); assert p.page.is_visible('#unsaved'), 'nothing says that the painting is not saved'
    p.js("() => { IDBObjectStore.prototype.put = window.put }"); p.problems.clear(); p.click('#unsaved'); p.click('#dunsaved [value="again"]'); p.wait(700); assert not p.page.is_visible('#unsaved')
    p.go('/print.html?lesson=lake'); assert p.page.locator('section').count() == 10 and p.js("[...document.images].every(i => i.naturalWidth === 800)"); p.page.screenshot(path=OUT / 'screen-print.png', full_page=True)
    p.close()


def check_low(b, url):
    """The canvas says when painting has used up the paint, and only then."""
    p = Page(b, url); m, key = p.page.mouse, p.page.keyboard.press; load = lambda: float(p.page.get_attribute('#hand', 'data-load')); shown = lambda: (p.wait(100), p.page.is_visible('#low'))[1]
    r = p.page.locator('#cv').bounding_box(); at = lambda x, y: (r['x'] + x * r['width'], r['y'] + y * r['height'])
    def wear():
        for i in range(60):
            if load() < .15: return
            y = .1 + i * 7 % 20 / 25; m.move(*at(.1, y)); m.down(); m.move(*at(.8, y), steps=8); m.up(); p.wait(30)
        raise AssertionError('the brush does not run out of paint')
    p.dip('two', 'pblue'); m.move(*at(.4, .4)); assert not shown(), 'a loaded brush is called almost empty'
    wear(); m.move(*at(.4, .4)); assert shown(), 'nothing says that the brush is almost empty'; p.page.screenshot(path=OUT / 'screen-low.png')
    assert ''.join(p.page.inner_text('#low').split()) == 'AlmostemptyRReloadWWash', p.page.inner_text('#low')
    for x, y in ((.02, .02), (.98, .02), (.98, .98), (.02, .98), (.5, .5)):
        m.move(*at(x, y)); p.wait(100); t = p.page.locator('#low').bounding_box(); x, y = at(x, y)
        assert t['x'] >= r['x'] and t['y'] >= r['y'] and t['x'] + t['width'] <= r['x'] + r['width'] and t['y'] + t['height'] <= r['y'] + r['height'], f'the reminder leaves the canvas: {t}'
        assert not t['y'] <= y <= t['y'] + t['height'], 'the reminder covers the brush'
    m.down(); m.move(*at(.6, .5), steps=3); assert not shown(), 'the reminder is there during a stroke'; m.up(); assert shown()
    p.click('[data-p="handle"]'); m.move(*at(.4, .4)); assert not shown(), 'the handle needs no paint'; p.click('[data-p="full"]'); m.move(*at(.4, .4)); assert shown()
    p.page.hover('#heldn'); assert not shown(), 'the reminder is there without a brush over the canvas'
    m.move(*at(.4, .4)); key('r'); assert load() > .2 and not shown(), 'R did not reload'
    wear(); assert shown(); key('w'); assert load() == 0 and not shown(), 'a washed brush is called almost empty'
    m.down(); m.move(*at(.7, .6), steps=8); m.up(); assert not shown(), 'a clean brush that took up paint is called almost empty'
    p.wait(SETTLE); p.go(start=True); m.move(*at(.4, .4)); m.move(*at(.41, .4)); assert not shown(), 'after a reload of the page a washed brush is called almost empty'
    p.click('[data-p="corner"]'); p.click('[data-c="red"]'); p.click('[data-p="full"]'); m.move(*at(.4, .4)); assert not shown(), 'a small load is called almost empty at once'
    p.close()
    p = Page(b, url, viewport={'width': 390, 'height': 664}, has_touch=True, is_mobile=True, device_scale_factor=2)
    p.page.tap('[data-view=palette]'); p.page.tap('[data-c="pblue"]'); r = p.page.locator('#cv').bounding_box(); cdp = p.context.new_cdp_session(p.page)
    touch = lambda kind, *pts: cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y} for x, y in pts]})
    for i in range(60):
        if shown(): break
        y = .1 + i * 7 % 20 / 30; touch('touchStart', at(.1, y)); [touch('touchMove', at(.1 + j / 10, y)) for j in range(1, 8)]; touch('touchEnd')
    assert shown(), 'nothing says on a phone that the brush is almost empty'; p.page.screenshot(path=OUT / 'screen-low-phone.png')
    before = p.pixels(); p.page.tap('#low button'); assert load() > .2 and not shown() and p.pixels() == before, 'the button on the canvas did not reload, or painted'
    p.close()


def check_kit_preview(b, url):
    """Pointing at a colour of a step shows on the canvas where it goes, without painting. A tap with a finger shows it for a moment."""
    seen = "() => { const c = document.getElementById('over'), at = (x, y) => [...c.getContext('2d').getImageData(x, y, 1, 1).data]; return [at(600, 120), at(600, 480)] }"   # in the sky, and in the light band below it
    p = Page(b, url); p.click('[data-l="lake"]'); p.click('#next'); p.wait(200); before, none = p.pixels(), p.js(seen); assert none[1][3] == 0
    p.page.emulate_media(reduced_motion='reduce'); p.page.hover('[data-k="0"]'); p.wait(500); (r, g, blue, alpha), rest = p.js(seen)
    assert blue > r + 60 and 100 < alpha < 255, f'the sky is not shown in blue: {(r, g, blue, alpha)}'; assert 0 < rest[3] < 100, f'the rest of the canvas is not dimmed: {rest}'
    p.page.screenshot(path=OUT / 'screen-kit-preview.png'); assert p.pixels() == before, 'the preview painted'
    p.page.hover('#where'); p.wait(200); assert p.js(seen) == none, 'the preview stayed'
    p.page.focus('[data-do="show"]'); p.page.keyboard.press('Shift+Tab'); p.wait(500); assert p.js(seen)[1][3], 'the keyboard focus shows nothing'
    p.stroke(); p.page.hover('#where'); p.wait(200); assert p.js(seen) == none, 'the preview stayed after a stroke'
    p.page.emulate_media(reduced_motion='no-preference'); p.page.hover('[data-k="0"]'); p.wait(500); frame = "document.getElementById('over').toDataURL()"; was = p.js(frame); p.wait(300); assert p.js(frame) != was, 'the brush outline does not move'
    p.click('#next'); p.wait(200); assert p.js(seen)[1][3] == 0, 'the preview stayed on the next step'; p.close()
    p = Page(b, url, viewport={'width': 390, 'height': 664}, has_touch=True, is_mobile=True, device_scale_factor=2)
    p.page.tap('[data-l="lake"]'); p.page.tap('#next'); p.page.tap('[data-k="0"]'); p.wait(500); assert p.js(seen)[1][3], 'a tap shows nothing'
    p.page.screenshot(path=OUT / 'screen-kit-preview-phone.png'); p.wait(3200); assert p.js(seen)[1][3] == 0, 'the preview stayed after a tap'; p.close()


def check_feedback(b, url):
    """Feedback opens a filled-in GitHub issue, and the text is not lost. GitHub is replaced by an empty page."""
    note = lambda p: p.page.inner_text('#dfeedback [role=status]'); send = '#dfeedback footer .primary'
    asked = lambda tab: {k: v[0] for k, v in urllib.parse.parse_qs(urllib.parse.urlparse(tab.url).query).items()}
    stand_in = lambda p: p.context.route('https://github.com/**', lambda r: r.fulfill(body='GitHub'))
    p = Page(b, url, before=stand_in); p.click('#feedback'); p.click(send); assert 'Write your feedback' in note(p), note(p)
    text = 'El pincel no carga & "salta" #1 🎨\nSecond line'; p.page.check('#kind [value="idea"]'); p.page.fill('#dfeedback textarea', text); assert not note(p)
    p.page.screenshot(path=OUT / 'screen-feedback.png'); shown = p.page.locator('.details li').all_inner_texts()
    with p.context.expect_page() as opened: p.click(send)
    tab = opened.value; tab.wait_for_load_state(); assert tab.url.startswith('https://github.com/antoniwan/wet-on-wet-studio/issues/new?'), tab.url
    assert asked(tab)['title'] == 'Idea: El pincel no carga & "salta" #1 🎨' and asked(tab)['body'] == f'{text}\n\n---\n' + '\n'.join(f'- {d}' for d in shown), asked(tab)
    assert tab.evaluate('window.opener') is None, 'GitHub gets a hold on the studio'; tab.close(); assert 'new tab' in note(p)
    # closed and opened again: the text is still there. Without the details only the text goes
    p.click('#dfeedback .icon-button'); p.click('#help'); version = json.loads((ROOT / 'package.json').read_text())['version']; assert f'Version {version}.' in p.page.inner_text('#version') and shown[0] == f'Version: {version}', shown
    p.page.locator('#version').scroll_into_view_if_needed(); p.page.screenshot(path=OUT / 'screen-help-version.png'); p.click('#dhelp [value="feedback"]'); assert p.page.input_value('#dfeedback textarea') == text, 'the text was lost'
    p.page.uncheck('[name="details"]'); p.page.fill('#dfeedback textarea', 'x' * 200)
    with p.context.expect_page() as opened: p.click(send)
    opened.value.wait_for_load_state(); assert asked(opened.value) == {'title': 'Idea: ' + 'x' * 70 + '…', 'body': 'x' * 200}, asked(opened.value); opened.value.close()
    p.page.fill('#dfeedback textarea', 'ñ' * 1000); p.click(send); assert 'too long' in note(p), note(p)
    p.js('() => { window.open = () => null }'); p.page.fill('#dfeedback textarea', 'Blocked'); p.click(send); assert 'body=Blocked' in p.page.get_attribute('#dfeedback .notice a', 'href')
    p.close()
    for w, h in ((390, 664), (750, 342)):   # from Help, where the header has no room
        p = Page(b, url, before=stand_in, viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=2)
        assert not p.page.is_visible('#feedback'); p.page.tap('#help'); p.wait(100); p.page.screenshot(path=OUT / f'screen-help-{w}x{h}.png'); p.page.tap('#dhelp [value="feedback"]'); p.wait(100); p.page.screenshot(path=OUT / f'screen-feedback-{w}x{h}.png')
        r = p.page.locator(send).bounding_box(); assert r['y'] + r['height'] <= h, f'the button is off the screen at {w}x{h}'
        p.page.tap(send); p.wait(100); n = p.page.locator('#dfeedback .notice').bounding_box(); assert n['y'] + n['height'] <= p.page.locator('#dfeedback footer').bounding_box()['y'] + 1, f'the message is off the screen at {w}x{h}'
        assert p.js("() => { const d = document.querySelector('#dfeedback .body'); return d.scrollWidth <= d.clientWidth }"), f'the dialog is too wide at {w}x{h}'; p.close()


def check_recovery(b, url):
    """Nothing is lost or blocked when storage fails, is slow, or changes in another tab."""
    erase = """id => new Promise(ok => { const r = indexedDB.open('wow-studio'); r.onsuccess = () => { const t = r.result.transaction(['paintings', 'pixels', 'pictures'], 'readwrite');
      for (const s of t.objectStoreNames) t.objectStore(s).delete(id); t.oncomplete = () => { r.result.close(); ok() } } })"""
    lessons = lambda p: sorted(r['lesson'] for r in p.js(RECORDS))
    said = lambda p: p.page.inner_text('#say')
    p = Page(b, url); p.dip('one', 'red'); p.stroke(); p.wait(SETTLE); gone = p.js(RECORDS)[0]['id']
    p.new_canvas(); p.dip('one', 'red'); p.stroke(300); p.wait(SETTLE)
    # a painting that was deleted in another tab cannot be opened: the open one stays as it is
    p.click('#open'); p.wait(200); p.js(erase, gone); p.click(f'[data-act="open"][data-id="{gone}"]'); p.wait(600)
    assert said(p).startswith('Not opened'), said(p); assert p.js("document.getElementById('say').parentElement.id") == 'frame'; p.stroke(400); p.wait(SETTLE); assert len(p.js(RECORDS)) == 1, 'the open painting was saved twice'
    p.new_canvas(); p.stroke(); p.wait(SETTLE); assert len(p.js(RECORDS)) == 2, 'nothing can be painted after a failed open'
    # focus goes back to the button that opened the dialog, and a change that fails keeps the dialog and its text
    one, two = [r['id'] for r in sorted(p.js(RECORDS), key=lambda r: r['created'])]; focus = lambda: p.js("(document.activeElement.dataset.act || '') + (document.activeElement.dataset.id || '')")
    p.click('#open'); p.edit(two, 'name', 'Third'); assert focus() == 'edit' + two, focus()
    p.click(f'[data-act="edit"][data-id="{two}"]'); p.click('#delete'); p.click('#ddelete footer [value=""]'); assert focus() == 'edit' + two, focus()
    p.js("() => { window.put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError') } }")
    p.edit(two, 'name', 'Fourth'); assert p.page.is_visible('#dedit .notice') and p.page.input_value('#dedit [name="name"]') == 'Fourth', 'nothing says that the name was not saved'
    p.click('#dedit [aria-label="Close"]'); p.click('#gclose')
    p.js("() => { IDBObjectStore.prototype.put = window.put }"); p.problems.clear()
    p.click('#save'); assert p.page.get_attribute('#download', 'download') == 'third.png', 'the picture has an old name'; p.click('#dshot button')
    # the lesson is saved with the painting, also without another stroke
    p.click('#chg'); p.click('[data-l="dusk"]'); p.click('#dlesson [value="keep"]'); p.wait(300); assert lessons(p) == ['dusk', 'free'], lessons(p)
    # another tab chose another lesson: this painting comes back with its own
    p.js("localStorage.setItem('wow-lesson', '\"lake\"')"); p.go(); p.page.wait_for_selector('#chg:has-text("Evening glow")')   # once the painting is open, which takes longer on a busy computer
    # undo while a painting opens does not change which lesson it belongs to
    p.stroke(); p.click('#open'); p.click(f'[data-act="open"][data-id="{one}"]'); p.page.keyboard.press('Control+z'); p.wait(SETTLE); assert lessons(p) == ['dusk', 'free'], lessons(p)
    # a painting that could not be saved is deleted: nothing is unsaved any more
    p.new_canvas(); p.dip('one', 'red'); p.stroke(); p.wait(SETTLE); last = p.js("JSON.parse(localStorage.getItem('wow-current'))")
    p.js("() => { window.put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError') } }"); p.stroke(500); p.wait(SETTLE); assert p.page.is_visible('#unsaved')
    p.click('#open'); p.click(f'[data-act="edit"][data-id="{last}"]'); p.click('#delete'); p.click('#ddelete [value="delete"]'); p.wait(700); assert not p.page.is_visible('#unsaved'), 'it still says Not saved'
    p.click('#gclose'); p.js("() => { IDBObjectStore.prototype.put = window.put }")
    # the same when opening saves something first, and a painting that nobody painted on is dropped with its button
    p.new_canvas(); p.dip('one', 'red'); p.stroke(); p.wait(SETTLE); gone = p.js("JSON.parse(localStorage.getItem('wow-current'))"); p.click('#open'); p.click(f'[data-act="open"][data-id="{one}"]'); p.wait(700)
    p.js(erase, two); p.click('#chg'); p.click('[data-l="lake"]'); p.click('#dlesson [value="keep"]'); p.click('#next'); p.click('[data-do="show"]'); p.wait(300); p.click('#open'); p.page.wait_for_selector(f'[data-act="open"][data-id="{gone}"]'); p.js(erase, gone); p.click(f'[data-act="open"][data-id="{gone}"]'); p.wait(600); p.stroke(350); p.wait(SETTLE); assert len(p.js(RECORDS)) == 1, 'a failed open made a copy'
    p.new_canvas(); p.wait(SETTLE); p.click('#open'); p.click(f'[data-act="open"][data-id="{one}"]'); p.wait(900); assert len(p.js(RECORDS)) == 1, 'an untouched canvas was not dropped'
    # a stroke made before the last painting has loaded is kept
    slow = "const all = IDBObjectStore.prototype.getAll; IDBObjectStore.prototype.getAll = function () { const real = all.call(this), late = {}; real.onsuccess = () => setTimeout(() => { late.result = real.result; late.onsuccess() }, 1500); return late }"
    p.context.add_init_script(slow); p.go(); p.dip('one', 'red'); p.stroke(450); early = p.pixels(); p.wait(3000)
    assert p.pixels() == early, 'loading replaced a new stroke'
    p.wait(SETTLE); p.go(); was = p.page.inner_text('#chg'); other = 'dusk' if 'Mountain' in was else 'lake'
    p.js("id => document.querySelector(`[data-l='${id}']`).click()", other); p.wait(3000); assert p.page.inner_text('#chg') != was, 'loading changed the lesson back'; p.problems.clear(); p.close()   # the failed saves above report themselves
    # blocked storage: a new canvas would lose the painting, so it is refused with a message
    p = Page(b, url, before=lambda p: p.context.add_init_script("indexedDB.open = () => { throw new DOMException('blocked', 'SecurityError') }"))
    p.dip('one', 'red'); p.stroke(); kept = p.pixels(); p.js("document.getElementById('say').textContent = ''"); p.new_canvas(); assert p.pixels() == kept and said(p).startswith('Not saved'), said(p)
    p.close()


def check_bench(b, url):
    """The palette and the brush: loading, mixing, and setting pressure and angle by dragging."""
    p = Page(b, url); mix, load = (lambda: p.page.get_attribute('#mix', 'aria-description')), (lambda: float(p.page.get_attribute('#hand', 'data-load')))
    r = p.page.locator('#pal').bounding_box(); at = lambda x, y: (r['x'] + x * r['width'] / 720, r['y'] + y * r['height'] / 480); m = p.page.mouse
    def drag(*points, to=at):
        m.move(*to(*points[0])); m.down(); [m.move(*to(*q), steps=8) for q in points[1:]]; m.up(); p.wait(100)
    p.click('[data-t="one"]'); assert load() == 0 and p.page.inner_text('#heldt') == 'Clean'
    m.click(*at(54, 60)); p.wait(100); assert mix() == 'Titanium White 100%', mix()              # a pile
    p.click('[data-c="pblue"]'); p.wait(100); assert mix() == 'Titanium White 50%, Phthalo Blue 50%', mix()   # and a name
    blue = p.js("+document.querySelectorAll('.effect i')[1].style.flexGrow"); assert blue > .9, f'half blue has an effect of only {blue}'
    drag((250, 330), (420, 380), (260, 400)); p.click('#wash'); assert load() == 0
    m.click(*at(330, 356)); p.wait(100); assert load() > 0 and 'Titanium White' in mix() and 'Phthalo Blue' in mix(), f'a tap on a mix loaded {mix()}'
    p.click('#wash'); before = p.pixels(); drag((250, 330), (420, 380)); assert load() > 0, 'dragging through paint did not load the brush'; assert p.pixels() == before
    p.click('#wash'); p.click('[data-c="liquid"]'); p.wait(100); assert p.page.inner_text('#heldt').startswith('Thinned'), 'liquid white did not thin'
    p.click('#wash'); p.click('[data-c="red"]'); p.stroke(); p.wait(100); assert 'Canvas paint' in mix(), f'paint from the canvas is not counted: {mix()}'
    s = p.page.locator('#side').bounding_box(); here = lambda x, y: (s['x'] + s['width'] / 2 + x, s['y'] + s['height'] / 2 + y)
    drag((0, 0), (0, -26), to=here); assert p.page.inner_text('#pressure') == 'Pressure 70%', p.page.inner_text('#pressure')
    c = p.page.locator('#contact').bounding_box(); here = lambda x, y: (c['x'] + c['width'] / 2 + x, c['y'] + c['height'] / 2 + y)
    drag((40, 0), (30, 30), to=here); assert p.page.inner_text('#angle') == 'Angle 45°', p.page.inner_text('#angle')
    p.page.press('#contact', 'ArrowUp'); assert p.page.inner_text('#angle') == 'Angle 50°'
    p.click('#auto'); assert p.page.inner_text('#angle') == 'Angle'
    assert p.js("['min', 'now', 'max'].map(k => +document.getElementById('side').getAttribute('aria-value' + k))") == [10, 70, 100]
    p.click('#wash'); p.click('[data-p="corner"]'); m.click(*at(54, 60)); p.wait(100); assert p.page.is_enabled('#re'), 'a small load cannot be loaded again'; p.click('[data-p="full"]')
    p.page.screenshot(path=OUT / 'screen-bench.png'); p.go(); assert p.page.inner_text('#pressure') == 'Pressure 70%', 'pressure was not kept'
    p.close()


OFF_SCREEN = """() => [...document.querySelectorAll('button, #cv, #palbox')].filter(e => { const r = e.getBoundingClientRect();
  if (!e.checkVisibility() || !r.width || e.closest('.scrolls')) return false;
  const on = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || e.tagName === 'BUTTON' && on && !e.contains(on) && !on.contains(e) })
  .map(e => e.id || e.innerText)"""


def check_room(b, url):
    """Closed panels and zen mode: the canvas grows, everything stays within reach, and it can all be undone."""
    size = lambda p: p.page.locator('#cv').bounding_box()['width']
    def stays(p, button, press):
        spot = lambda: [round(v, 1) for v in p.page.locator(button).bounding_box().values()]
        before = spot(); press(button); p.wait(100); after = spot(); press(button); p.wait(100)
        assert after == before == spot(), f'{button} moves from {before} to {after} at {p.page.viewport_size}'
    def fits(p, what): p.wait(150); off = p.js(OFF_SCREEN); assert not off, f'{what} at {p.page.viewport_size}: {off} covered or off the screen'
    for name, w, h in (('macbook', 1512, 860), ('windows', 1920, 950), ('small-laptop', 1280, 680), ('zoom-125', 1210, 688), ('zoom-150', 1008, 573), ('large', 2560, 1300)):
        p = Page(b, url, viewport={'width': w, 'height': h}); p.click('[data-l="lake"]'); fits(p, 'open panels'); before = size(p); stays(p, '#zen', p.click); stays(p, '#brushToggle', p.click)
        p.click('#lessonToggle'); p.click('#brushToggle'); assert size(p) > before * 1.15, f'the canvas went from {before} to {size(p)} px at {w}x{h}'
        for step in range(10):
            fits(p, f'closed panels, step {step + 1}')
            while p.page.locator('#actionNext').count() and p.page.is_enabled('#actionNext'): p.click('#actionNext')
            if step == 4: p.page.screenshot(path=OUT / f'screen-closed-{name}.png'); assert p.page.inner_text('.one b') == 'Check'
            if step < 9: p.click('#next')
        small = size(p); p.click('#zen'); fits(p, 'zen mode'); assert size(p) > small, 'zen mode did not enlarge the canvas'; p.page.screenshot(path=OUT / f'screen-zen-{name}.png')
        p.click('#toBrush'); assert p.page.is_visible('#set'); fits(p, 'zen mode, brush settings'); p.click('#pBrush .toPalette'); assert p.page.is_visible('#palbox') and not p.page.is_visible('#set')
        p.close()
    p = Page(b, url); p.click('[data-l="lake"]'); p.click('#next'); p.click('#lessonToggle'); p.click('#brushToggle'); p.go()
    assert p.page.get_attribute('#lessonToggle', 'aria-label') == 'Show lesson' and not p.page.is_visible('#set'), 'closed panels were not kept'
    p.click('.kit'); assert p.page.inner_text('#heldt').startswith('Loaded'), 'a colour in the closed lesson did not load the brush'
    p.click('#toBrush'); assert p.page.is_visible('#set'), 'the drawing of the brush did not open the settings'
    p.click('#lessonToggle'); assert p.page.is_visible('.reading'); p.click('[data-action="1"]'); assert p.page.get_attribute('[data-action="1"]', 'aria-current') == 'step'
    p.click('#chg'); p.click('[data-l="free"]'); p.click('#lessonToggle'); fits(p, 'free painting'); p.click('#lessonToggle'); p.click('#chg'); p.click('[data-l="lake"]')
    p.page.keyboard.press('z'); assert p.page.get_attribute('#zen', 'aria-pressed') == 'true' and not p.page.is_visible('#pLesson'); was = p.pixels()
    p.click('[data-c="red"]'); p.stroke(); assert p.pixels() != was, 'no paint in zen mode'; p.click('#undo'); assert p.pixels() == was
    p.page.keyboard.press('Escape'); assert p.page.is_visible('#pLesson') and p.page.is_visible('#zen')
    p.click('#next'); p.click('[data-do="show"]'); p.page.keyboard.press('z'); assert p.page.is_visible('#stop'), 'a demo cannot be stopped in zen mode'
    p.page.keyboard.press('Escape'); p.wait(100); assert not p.page.is_visible('#pLesson') and p.page.is_visible('#undo'), 'the first Esc stops the demo, the second leaves'
    p.click('#zen'); assert p.js('document.activeElement.id') == 'zen', 'the focus was lost'; p.close()
    for w, h in ((390, 664), (375, 553), (750, 342), (844, 390), (820, 1106)):
        p = Page(b, url, viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=2); before = size(p)
        assert not p.page.is_visible('#lessonToggle') and not p.page.is_visible('#brushToggle')
        fits(p, 'header'); stays(p, '#zen', p.page.tap); p.page.tap('#zen'); fits(p, 'zen mode'); assert p.page.is_visible('#palbox') and size(p) >= before; p.page.screenshot(path=OUT / f'screen-zen-{w}x{h}.png')
        p.page.tap('#toBrush'); assert p.page.is_visible('#set'); fits(p, 'zen mode, brush settings'); p.page.tap('#pBrush .toPalette'); p.page.tap('#zen'); assert p.page.is_visible('#zen')
        p.close()


# The test computer has no graphics processor. The page refuses 3D there because it is slow, so the check gives it another name.
SOFTWARE_GL = ('--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader')
ALLOW_SLOW = """const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, options) {
  if (kind !== 'webgl2') return get.call(this, kind, options);
  const c = window.gl3 = get.call(this, kind), ask = c.getParameter; c.getParameter = n => n === 0x9246 ? 'test' : ask.call(c, n); return c }"""


def check_board(b, url):
    """The palette in 3D. Every other check sees it without, as in a browser that has no WebGL 2."""
    allow = lambda p: p.page.add_init_script(ALLOW_SLOW)
    for name, w, h in (('laptop', 1280, 680), ('phone', 390, 664), ('tall-phone', 390, 844), ('small-phone', 375, 553), ('phone-sideways', 750, 342)):
        p = Page(b, url, before=allow, viewport={'width': w, 'height': h}, has_touch=w < 900, is_mobile=w < 900)
        if w < 900: p.click('[data-view=palette]')
        p.wait(300); assert p.page.locator('.solid canvas#pal').count() == 1, 'the palette is not in 3D'
        for mode in ('', '-zen'):
            if mode: p.click('#zen'); p.wait(500)
            r = p.page.locator('#palbox').bounding_box(); assert r['x'] >= 0 and r['y'] + r['height'] <= h, f'the palette is not fully on screen on a {name}{mode}: {r}'
            covered = p.js("""() => { const all = [...document.querySelectorAll('#names button')], box = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect() };
              return all.filter((e, i) => i % 7 < 6 && all[i + 1] && box(e).right > box(all[i + 1]).left + 1).map(e => e.innerText) }""")
            assert not covered, f'names run into the next one on a {name}{mode}: {covered}'
            p.click('[data-c="red"]'); p.wait(200)
            for view in ('3d', 'flat'):   # the buttons below the palette
                wide = p.js("() => { const s = strip.getBoundingClientRect(), b = [...strip.querySelectorAll('button')].map(e => e.getBoundingClientRect()); return b[0].width > 0 && b.every((r, i) => r.right <= (b[i + 1]?.left ?? s.right) + 1 && r.left >= s.left) }")
                p.page.screenshot(path=OUT / f'palette-{view}-{name}{mode}.png'); assert wide, f'the buttons below the {view} palette do not fit on a {name}{mode}'
                p.click('#solid'); p.wait(300)
        p.click('#zen'); p.wait(300)
        if name != 'laptop': p.close(); continue
        # a tap on a pile, above its name, and a stroke in the free space
        mix, load, m = (lambda: p.page.get_attribute('#mix', 'aria-description')), (lambda: float(p.page.get_attribute('#hand', 'data-load'))), p.page.mouse
        p.click('[data-t="one"]'); pile = p.page.locator('[data-c="red"]').bounding_box()
        for dy in (6, 22): p.click('#wash'); m.click(pile['x'] + pile['width'] / 2, pile['y'] - dy); p.wait(200); assert mix() == 'Bright Red 100%', f'a tap {dy} px above the name of a pile gave {mix()}'
        r = p.page.locator('#pal').bounding_box(); at = lambda x, y: (r['x'] + x * r['width'], r['y'] + y * r['height'])
        shot = lambda: (p.page.mouse.move(5, 5), p.wait(300), p.page.locator('#pal').screenshot())[2]; clean = shot()
        m.move(*at(.62, .75)); m.down(); m.move(*at(.87, .8), steps=5); p.wait(300); m.up(); mixed = shot(); assert mixed != clean, 'a stroke on the palette does not show'
        p.click('#wash'); m.click(*at(.72, .77)); p.wait(200); assert load() > 0 and 'Bright Red' in mix(), f'a tap on the stroke gave {mix()}'
        used = shot(); p.click('#scrape'); assert shot() != used; p.click('#scrape'); assert shot() == used, 'the palette did not come back'
        # the flat view shows the same paint, the brush works in it, and the choice is kept
        p.click('#wash'); p.click('#solid'); p.wait(300); assert p.page.locator('.solid').count() == 0 and p.page.locator('canvas#pal').count() == 1 and shot() != used
        p.page.screenshot(path=OUT / 'palette-flat.png'); pile = p.page.locator('[data-c="pblue"]').bounding_box(); m.click(pile['x'] + pile['width'] / 2, pile['y'] - 12); p.wait(200); assert 'Blue' in mix(), f'a tap on a pile in the flat view gave {mix()}'
        r = p.page.locator('#pal').bounding_box(); before = shot(); m.move(*at(.35, .72)); m.down(); m.move(*at(.6, .78), steps=5); m.up(); assert shot() != before, 'a stroke in the flat view does not show'
        p.click('#solid'); p.wait(300); assert p.page.locator('.solid canvas#pal').count() == 1; used, r = shot(), p.page.locator('#pal').bounding_box(); assert used != clean
        p.click('#solid'); p.go(); assert p.page.locator('#pal').count() == 1 and p.page.locator('.solid').count() == 0, 'the flat view was not kept'
        p.click('#solid'); p.wait(300); used = shot()
        # the browser may take the graphics processor away, for example from a page in the background
        p.js('() => { window.lost = gl3.getExtension("WEBGL_lose_context"); lost.loseContext() }'); p.wait(200); p.js('() => lost.restoreContext()'); p.wait(500)
        assert shot() == used, 'the palette was not drawn again after the graphics processor was lost'
        p.close()


def check_sizes(b, url):
    """The start screen, and paintings of every size: painted, saved, opened again and turned into a lesson."""
    record = lambda p: [r for r in p.js(RECORDS) if json.dumps(r['id']) == p.js("localStorage.getItem('wow-current')")][0]
    for w, h in ((1512, 860), (1008, 573), (820, 1106), (390, 664), (750, 342)):
        p = Page(b, url, path='/print.html', viewport={'width': w, 'height': h}); p.go(start=True); assert p.page.is_visible('#dnew'), 'the start screen does not open on the first visit'
        assert p.page.inner_text('#dnew-title') == NAME, 'the first visit does not show the name'
        p.page.screenshot(path=OUT / f'screen-start-{w}x{h}.png'); assert p.page.is_checked('#what [value="lake"]') and p.page.is_disabled('#size [value="small"]') and p.page.is_disabled('#surface [value="dry"]')
        p.page.check('#what [value="free"]'); assert not p.page.is_visible('#locked'); p.page.press('#what [value="free"]', 'Enter'); assert p.page.is_visible('#dnew'), 'Enter closed the start screen'
        assert p.js("document.querySelector('#dnew').scrollWidth <= innerWidth"); p.click('[value="begin"]'); p.wait(300); assert not p.page.is_visible('#pick')
        for size, (wide, high) in {'upright': (900, 1200), 'wide': (1200, 600), 'square': (900, 900), 'small': (800, 600)}.items():
            p.new_canvas('clear', size); assert p.page.inner_text('header h1') == NAME if w > 800 else not p.page.is_visible('header h1'); box = p.page.locator('#cv').bounding_box()
            assert abs(box['width'] / box['height'] - wide / high) < .02 and p.js("[cv.width, cv.height, over.width, over.height]") == [wide * 2, high * 2, wide, high], f'{size} is shown as {box}'
            p.wait(150); off = p.js(OFF_SCREEN); assert not off, f'{size} at {w}x{h}: {off} covered or off the screen'
            p.click('#zen'); p.wait(150); off = p.js(OFF_SCREEN); assert not off, f'{size} in zen mode at {w}x{h}: {off} covered or off the screen'; p.click('#zen')
        p.page.screenshot(path=OUT / f'screen-size-{w}x{h}.png'); p.close()
    p = Page(b, url); p.dip('one', 'red'); p.stroke(); first = p.pixels(); kept = {}
    for size, dims in (('upright', [900, 1200]), ('wide', [1200, 600])):
        p.new_canvas('dry', size); empty = p.pixels(); p.dip('one', 'red'); m, r = p.page.mouse, p.page.locator('#cv').bounding_box()
        m.move(r['x'] + r['width'] - 90, r['y'] + r['height'] - 40); m.down(); m.move(r['x'] + r['width'] - 10, r['y'] + r['height'] - 8, steps=9); m.up(); painted = p.pixels(); assert painted != empty, f'no paint in the corner of {size}'
        p.click('#undo'); assert p.pixels() == empty; p.click('#redo'); assert p.pixels() == painted
        p.wait(SETTLE); saved = record(p); assert [saved['width'], saved['height']] == dims, saved; p.go(); assert p.pixels() == painted, f'{size} changed on reload'; kept[saved['id']] = painted
    p.click('#save'); assert '2400 × 1200' in p.page.inner_text('#dshot'); p.page.keyboard.press('Escape')
    p.click('#open'); p.wait(500); assert sorted(p.page.locator('#paintings img').evaluate_all('l => l.map(i => i.naturalWidth + "x" + i.naturalHeight + (Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight) < .02))')) == ['1200x600true', '1200x900true', '900x1200true']
    p.page.screenshot(path=OUT / 'screen-sizes-gallery.png'); p.page.keyboard.press('Escape')
    for r in p.js(RECORDS):
        if r['id'] in kept or r['width'] == 1200:
            p.click('#open'); p.click(f'[data-act="open"][data-id="{r["id"]}"]'); p.wait(900); assert p.pixels() == kept.get(r['id'], first), 'a painting changed after one of another size was open'
    p.click('#open'); p.click(f'[data-act="open"][data-id="{list(kept)[0]}"]'); p.wait(900); assert p.js('cv.height') == 2400
    p.click('#chg'); p.click('[data-l="lake"]'); assert p.page.locator('#dlesson [value="keep"]').count() == 0, 'a lesson can be put on a canvas it does not fit'
    p.click('#dlesson [value="new"]'); p.wait(500); assert p.js('[cv.width, cv.height]') == [2400, 1800] and p.page.inner_text('#where').startswith('1 of 10')
    p.new_canvas('dry', 'small'); p.click('#chg'); p.click('[data-l="dusk"]'); p.wait(300); assert p.js('[cv.width, cv.height]') == [2400, 1800], 'a lesson was started on a small canvas'
    p.close()


def check_next_visit(b, url):
    """The palette, the brushes and the undo history are there again after a reload."""
    look = "() => { const c = document.getElementById('pal'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return [...d.filter((_, i) => i % 16 === 0)] }"
    far = lambda a, b: sum(abs(x - y) > 12 for x, y in zip(a, b))
    p = Page(b, url); load = lambda: float(p.page.get_attribute('#hand', 'data-load')); m = p.page.mouse; blank = p.pixels()
    p.dip('one', 'red'); p.stroke(); once = p.pixels(); p.dip('fan', 'white'); p.stroke(400); twice = p.pixels()
    plain = p.js(look); s = p.page.locator('#pal').bounding_box(); at = lambda x, y: (s['x'] + x * s['width'] / 720, s['y'] + y * s['height'] / 480)
    m.move(*at(250, 330)); m.down(); m.move(*at(420, 370), steps=8); m.up(); p.wait(200); mixed, left = p.js(look), load(); assert far(mixed, plain) > 100 and left > 0, (far(mixed, plain), left)
    p.wait(SETTLE + 1200); saved = p.js(RECORDS)[0]['updated']; p.go(); p.wait(SETTLE + 400)
    assert p.js(RECORDS)[0]['updated'] == saved, 'a visit without painting saved the painting again'
    assert p.pixels() == twice and abs(load() - left) < 1e-6 and p.page.get_attribute('[data-t="fan"]', 'aria-pressed') == 'true', f'the brush in the hand was not kept: {load()}, not {left}'
    assert far(p.js(look), mixed) < 20, f'{far(p.js(look), mixed)} values of the palette differ after a reload'
    p.click('#undo'); assert p.pixels() == once, 'undo does not work after a reload'
    p.click('#undo'); assert p.pixels() == blank; p.click('#redo'); assert p.pixels() == once, 'redo does not work after a reload'
    p.wait(SETTLE + 1200); p.go(); p.wait(400); p.click('#redo'); assert p.pixels() == twice, 'what was undone was not kept'
    p.click('[data-t="one"]'); assert load() > 0, 'the other brush lost its paint'
    # brushes as older versions stored them, and a tool of a newer version. Changed from another page, because the studio stores them when it is left
    edit = "change => new Promise(ok => { const r = indexedDB.open('wow-session'); r.onsuccess = () => { const t = r.result.transaction('state', 'readwrite'), s = t.objectStore('state'), q = s.get('now'); q.onsuccess = () => { const {inHand, hand = inHand, ...rest} = q.result; s.put(change === 'old' ? {...rest, hand} : {...rest, inHand: {...hand, tool: 'gone', brushes: [{...hand.brushes[0], tool: 'gone'}, ...hand.brushes]}}, 'now') }; t.oncomplete = () => { r.result.close(); ok() } } })"
    p.wait(SETTLE + 1200); held = load(); p.go('/privacy.html'); p.js(edit, 'old'); p.go(); p.wait(400); assert p.page.get_attribute('[data-t="one"]', 'aria-pressed') == 'true' and abs(load() - held) < 1e-6, 'brushes stored by an older version were lost'
    p.wait(SETTLE + 1200); p.go('/privacy.html'); p.js(edit, 'new'); p.go(); p.wait(400); assert p.page.get_attribute('[data-t="two"]', 'aria-pressed') == 'true', 'a tool of a newer version was not skipped'
    p.click('[data-t="one"]'); assert load() > 0, 'the other brushes were not kept beside an unknown one'
    # the history belongs to one painting
    p.new_canvas('black'); p.dip('one', 'red'); p.stroke(); p.wait(SETTLE + 1200); one = next(r['id'] for r in p.js(RECORDS) if r['ground'] != '#141317' and r['id'] != p.js("JSON.parse(localStorage.getItem('wow-current'))"))
    p.js("id => localStorage.setItem('wow-current', JSON.stringify(id))", one); p.go(); p.wait(400); assert p.page.is_disabled('#undo'), 'the undo history of another painting was used'
    # without room for all of it, the painting comes first
    p.js("""() => { const put = IDBObjectStore.prototype.put; let steps = true;
      IDBObjectStore.prototype.put = function (...a) { if (this.transaction.db.name === 'wow-session' && this.name === 'steps') window.wrote = true; else if (steps && this.name === 'pictures') { steps = false; Object.defineProperty(this.transaction, 'error', {value: new DOMException('full', 'QuotaExceededError')}); this.transaction.abort(); return } return put.apply(this, a) } }""")
    p.stroke(300); full = p.pixels(); p.wait(SETTLE * 2); assert not p.page.is_visible('#unsaved'), p.page.inner_text('#say') + ': the undo history kept a painting from being saved'
    p.go(); assert p.pixels() == full, 'the painting was not saved when storage was full'
    # storage that does not work at all stops nothing
    p.context.add_init_script("const open = indexedDB.open.bind(indexedDB); indexedDB.open = (name, ...a) => { if (name === 'wow-session') throw new DOMException('no', 'InvalidStateError'); return open(name, ...a) }")
    p.go(); p.dip('one', 'red'); p.stroke(200); assert p.pixels() != full; p.close()


def check_catch_up(b, url):
    """Painting the previous steps can keep what the learner painted."""
    p = Page(b, url); p.click('[data-l="dusk"]'); blank = p.pixels(); do = '[data-do="catchup"]'
    done = lambda: (p.page.wait_for_selector('[data-do="stop"]'), p.page.wait_for_selector('[data-do="stop"]', state='detached', timeout=120000), p.wait(300))
    [p.click('#next') for _ in range(2)]; p.click(do); done(); assert not p.page.is_visible('#dcatchup') and p.pixels() != blank, 'an empty canvas needs no question'
    p.dip('one', 'red'); p.stroke(120); mine = p.pixels(); p.click('#next'); p.click('#next'); p.click(do); assert p.page.input_value('#dcatchup select') == '3', p.page.input_value('#dcatchup select')
    p.page.screenshot(path=OUT / 'screen-catch-up.png'); p.page.keyboard.press('Escape'); assert p.pixels() == mine, 'closing the question painted'
    p.click(do); p.click('#dcatchup [value="paint"]'); done(); kept = p.pixels(); assert kept != mine
    across, row = 120, 120 * 2 // 20   # the stroke is in the sky, above the hills
    x = lambda pix, r: pix[r * across * 3:(r + 1) * across * 3]
    same = sum(abs(a - c) < 40 for r in range(8, 16) for a, c in zip(x(kept, r), x(mine, r))) / (8 * across * 3); assert same > .97, f'only {same:.0%} of the sky was kept'
    p.click('#undo'); assert p.pixels() == mine, 'undo did not take the steps back at once'
    p.click(do); p.page.select_option('#dcatchup select', '0'); p.click('#dcatchup [value="paint"]'); done(); assert p.pixels() != kept
    p.click('#undo'); assert p.pixels() == mine, 'undo did not bring the painting back'
    p.wait(SETTLE); assert p.js(RECORDS)[0]['reached'] == 4, p.js(RECORDS)[0]; p.close()


def check_zoom(b, url):
    """Two fingers, a touchpad or the wheel enlarge the canvas. Strokes land under the pointer, and the button shows it all again."""
    p = Page(b, url, viewport={'width': 390, 'height': 664}, has_touch=True, is_mobile=True, device_scale_factor=2)
    p.page.tap('[data-view=palette]'); p.page.tap('[data-c="red"]'); box = lambda: p.page.locator('#cv').bounding_box(); r = box(); cdp = p.context.new_cdp_session(p.page); blank = p.pixels()
    touch = lambda kind, *pts: cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': a, 'y': d, 'id': i} for i, (a, d) in enumerate(pts)]})
    x, y = r['x'] + r['width'] * .25, r['y'] + r['height'] * .25
    touch('touchStart', (x - 10, y)); touch('touchStart', (x - 10, y), (x + 10, y)); [touch('touchMove', (x - 10 - i * 2, y), (x + 10 + i * 2, y)) for i in range(1, 11)]; touch('touchEnd'); p.wait(100)
    z = box(); scale = z['width'] / r['width']; assert 2.5 < scale < 3.5 and p.pixels() == blank, f'two fingers gave {scale}, or painted'
    assert abs(z['x'] + z['width'] * .25 - x) < 12 and abs(z['y'] + z['height'] * .25 - y) < 12, 'the place between the fingers moved'
    assert p.js('document.documentElement.scrollWidth <= innerWidth'), 'the enlarged canvas makes the page wider'
    # one finger paints under itself
    touch('touchStart', (x, y)); [touch('touchMove', (x + i * 4, y)) for i in range(1, 8)]; touch('touchEnd'); now = p.pixels(); across = 120
    changed = [i // 3 for i, (a, c) in enumerate(zip(now, blank)) if abs(a - c) > 4000]; assert changed, 'nothing was painted while zoomed in'
    cx, cy = (sum(f(i) for i in changed) / len(changed) * 20 + 10 for f in (lambda i: i % across, lambda i: i // across)); want = ((x + 14 - z['x']) / z['width'] * 2400, (y - z['y']) / z['height'] * 1800)
    assert abs(cx - want[0]) < 90 and abs(cy - want[1]) < 60, f'painted at {cx, cy}, not {want}'
    p.page.screenshot(path=OUT / 'screen-zoom.png'); p.page.tap('#fit'); p.wait(100); assert abs(box()['width'] - r['width']) < 1 and not p.page.is_visible('#fit') and p.pixels() == now, 'the button did not show the whole canvas'
    p.close()
    p = Page(b, url); r, m = p.page.locator('#cv').bounding_box(), p.page.mouse; wide = lambda: p.page.locator('#cv').bounding_box()
    m.move(r['x'] + 300, r['y'] + 200); m.wheel(0, -100); p.wait(100); assert wide()['width'] == r['width'], 'the wheel alone zooms'
    p.page.keyboard.down('Control'); m.wheel(0, -100); p.page.keyboard.up('Control'); p.wait(100); z = wide(); assert z['width'] > 2 * r['width'], 'Ctrl and the wheel do not zoom'
    m.wheel(50, 40); p.wait(100); assert abs(wide()['x'] - z['x'] + 50) < 2 and abs(wide()['y'] - z['y'] + 40) < 2, 'scrolling does not move the enlarged canvas'
    p.new_canvas('black'); assert abs(wide()['width'] - r['width']) < 2, 'a new canvas starts enlarged'; p.close()


def check_pen(b, url):
    """A pen paints over a resting palm, fingers work again after it, full force is needed for full pressure, and its other end is a clean brush."""
    p = Page(b, url); p.dip('one', 'red'); r = p.page.locator('#cv').bounding_box(); load = lambda: float(p.page.get_attribute('#hand', 'data-load')); blank = p.pixels()
    send = """([type, id, kind, x, y, pressure, button, buttons]) => document.getElementById('cv').dispatchEvent(new PointerEvent('pointer' + type, {pointerId: id, pointerType: kind, clientX: x, clientY: y, pressure, button, buttons, isPrimary: true, bubbles: true, cancelable: true}))"""
    def ev(type, id, kind, x, y, pressure=.5, button=0, buttons=1): p.js(send, [type, id, kind, r['x'] + x, r['y'] + y, pressure, button, buttons])
    def line(id, kind, y, pressure=.5, button=0, buttons=1):
        ev('down', id, kind, 200, y, pressure, button, buttons); [ev('move', id, kind, 200 + i * 20, y, pressure, -1, buttons) for i in range(1, 11)]; ev('up', id, kind, 400, y, 0, button, 0); return p.pixels()
    whole = load(); ev('down', 11, 'touch', 500, 400); [ev('move', 11, 'touch', 500 + i * 9, 400, .5, -1) for i in range(1, 6)]
    ev('down', 12, 'pen', 200, 150); ev('up', 12, 'pen', 200, 150, 0, 0, 0); ev('move', 11, 'touch', 600, 420, .5, -1); ev('up', 11, 'touch', 600, 420, 0, 0, 0); p.pixels(); p.click('#undo'); assert p.pixels() == blank and load() == whole, 'the palm left paint, or the pen did not paint'
    one = line(12, 'pen', 150); assert one != blank, 'the pen does not paint'
    assert line(13, 'touch', 300) == one, 'a palm painted right after the pen'
    p.wait(2200); two = line(14, 'touch', 300); assert two != one, 'fingers do not paint after the pen was put away'
    # the pressure shown while painting
    shown = lambda force: (ev('down', 15, 'pen', 300, 500, force), p.wait(150), p.page.inner_text('#pressure'), ev('up', 15, 'pen', 300, 500, 0, 0, 0))[2]
    levels = [int(re.search(r'\d+', shown(f))[0]) for f in (.1, .5, .8, .95, 1)]; assert levels == sorted(set(levels)) and levels[-1] == 100 and 8 <= levels[0] < 20 and 50 < levels[1] < 70, f'the pressure for more and more force: {levels}'
    # the eraser smears paint, and the brush in the hand keeps its own
    before, held = p.pixels(), load(); after = line(16, 'pen', 150, .8, 5, 32); assert after != before and load() == held, 'the other end of the pen is not a clean brush'; p.click('#undo'); assert p.pixels() == before and load() == held; p.close()


@contextmanager
def source_server():
    """Vite, serving the source one module at a time."""
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]
    vite = subprocess.Popen(['node', ROOT / 'node_modules/vite/bin/vite.js', '--config', ROOT / 'tests/vite.config.ts', '--port', str(port), '--strictPort', '--bypass-lock'], cwd=ROOT, stdout=subprocess.DEVNULL)
    url = f'http://127.0.0.1:{port}'
    try:
        for _ in range(100):
            assert vite.poll() is None, 'Vite did not start'
            try: urllib.request.urlopen(url + '/tests/render.html').close(); break
            except OSError: time.sleep(.1)
        yield url
    finally: vite.terminate()


def main():
    OUT.mkdir(exist_ok=True)
    subprocess.run(['npm', 'run', '--silent', 'build', '--', '--logLevel', 'warn'], cwd=ROOT, check=True); print('ok types and build')
    with source_server() as source: run_checks(source)


def run_checks(source):
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(DIST)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}'

    def group(*checks, url=url, args=()):
        with browser(*args) as b:
            for check in checks: check(b, url); print('ok', check.__name__.replace('check_', '').replace('_', ' '))

    check_layers(); print('ok layers')
    check_data_in_one_place(); print('ok data in one place')
    check_version(); print('ok version')
    check_guide(); print('ok guide')
    check_search_tags(); print('ok search tags')
    with ThreadPoolExecutor(4) as pool:   # each has its own browser
        lessons = [pool.submit(paint_lesson, source, i) for i in range(len(list((ROOT / 'site/src/lessons/demos').glob('*.ts'))))]
        groups = [pool.submit(group, check_units, check_touch, url=source), pool.submit(group, check_drying, check_varnish, check_drawing, check_wiping, check_glaze, check_impasto, check_painting, check_bench, check_saves), pool.submit(group, check_upgrade, check_two_tabs, check_redrawing, check_big_collection, check_header, check_screens, check_practice, check_low, check_feedback), pool.submit(group, check_recovery, check_kit_preview, check_mix_room, check_paints, check_tools), pool.submit(group, check_room), pool.submit(group, check_next_visit, check_catch_up, check_zoom, check_pen), pool.submit(group, check_labels), pool.submit(group, check_sizes), pool.submit(group, check_board, args=SOFTWARE_GL)]
        grids = {}
        for f in lessons: grid, times = f.result(); grids |= grid; print('\n'.join(times))
        if '--accept' in sys.argv: GOLDEN.write_text(json.dumps(grids, separators=(',', ':')) + '\n'); print('recorded a new reference')
        check_paint(grids); print('ok paint')
        for f in groups: f.result()
    print('ALL CHECKS PASSED')


if __name__ == '__main__': main()
