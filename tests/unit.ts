/* Checks of the parts that need no page. check.py runs them in the browser; each returns nothing or throws. */
import * as canvas from '../site/src/data/canvas.ts';
import * as hold from '../site/src/data/hold.ts';
import * as keys from '../site/src/data/keys.ts';
import {LESSON_DATA} from '../site/src/data/lessons/index.ts';
import type {Kit} from '../site/src/data/lessons/common.ts';
import {
  CLEAR_MEDIUM,
  IMPASTO,
  IMPASTO_MEDIUM,
  LIQUID,
  LIQUID_WHITE,
  MEDIUM,
  PAINTS,
  SHELVES,
  type Mix,
  type MixKey,
  type PaintKey,
} from '../site/src/data/paints.ts';
import {MOST_PAINTS, PAINT_SETS, PALETTE, type PaintSet} from '../site/src/data/palette.ts';
import {SETTINGS} from '../site/src/data/storage.ts';
import {CHARCOAL, MOST_TOOLS, STARTER_TOOLS, TOOL_GROUPS, TOOL_ORDER, TOOL_SETS, TOOLS, type ToolId} from '../site/src/data/tools.ts';
import {VARNISHES, type VarnishId} from '../site/src/data/varnish.ts';
import {
  ABSORPTION,
  Brush,
  canHold,
  CANVAS_KEY,
  cssColour,
  describeMix,
  FIXED,
  enlarge,
  mix,
  OLD_SLOTS,
  readMixes,
  reseed,
  shareOf,
  shares,
  SLOTS,
  strength,
  Stroke,
  Surface,
  type Rgb,
} from '../site/src/engine/index.ts';
import {lightOn} from '../site/src/engine/light.ts';
import {demoOps, strokesWith} from '../site/src/lessons/demo.ts';
import {trace} from '../site/src/ui/guides.ts';
import {placesOf} from '../site/src/ui/kit-preview.ts';
import {partsOf} from '../site/src/ui/kit-words.ts';
import {DEMOS, LESSONS} from '../site/src/lessons/index.ts';
import {Hand} from '../site/src/studio/hand.ts';
import {Palette, settable} from '../site/src/studio/palette.ts';
import {savedPalettes, savedToolSets} from '../site/src/studio/saved-sets.ts';
import {linesOf} from '../site/src/ui/tool-lines.ts';
import {FOLDERS_FROM, SORT_FROM} from '../site/src/data/paintings.ts';
import {arrange, plan} from '../site/src/saves/arrange.ts';
import type {PaintingRecord} from '../site/src/saves/library.ts';
import {keysOf} from '../site/src/typed.ts';
import {pack, packDry, toStore, unpack} from '../site/src/saves/packing.ts';

const is = (got: unknown, want: unknown, what: string) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what}: got ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
};
function ok(test: unknown, what: string): asserts test {
  if (!test) throw new Error(what);
}
const rgb = (a: Rgb) => cssColour(a).match(/\d+/g)!.map(Number);
const day = (y: number, m: number, d: number) => new Date(y, m, d).getTime();
const many = (n: number): PaintingRecord[] =>
  Array.from({length: n}, (_, i) => ({
    id: `${i}`,
    name: `Painting ${i}`,
    folder: '',
    lesson: 'free',
    step: 0,
    ground: canvas.CANVAS.ground,
    blank: false,
    created: day(2026, 0, 1 + i),
    updated: day(2026, 0, 1 + i),
  }));
/** A palette with its own settings, which begin with these paints. */
const newPalette = (paints: PaintKey[] = PALETTE.standard) => {
  const kept = {...SETTINGS, paints};
  return new Palette(document.createElement('canvas'), {get: key => kept[key], set: (key, value) => void (kept[key] = value)});
};
const nameOf = (r: PaintingRecord) => r.name;

/** Every plain value inside, with its path. Freezes on the way, so that code that changes data fails here. */
function* values(thing: unknown, path = ''): Generator<[path: string, value: unknown]> {
  if (thing === null || typeof thing !== 'object') yield [path, thing];
  else for (const [key, value] of Object.entries(Object.freeze(thing))) yield* values(value, `${path}.${key}`);
}

export const tests = {
  'data holds only values'() {
    for (const [path, v] of values({
      canvas: {...canvas},
      hold: {...hold},
      keys: {...keys},
      LESSON_DATA,
      PAINTS,
      PALETTE,
      SETTINGS,
      TOOL_GROUPS,
      TOOLS,
      VARNISHES,
    }))
      ok(v === null || ['string', 'number', 'boolean'].includes(typeof v), `${path} is a ${typeof v}`);
  },
  'paints, tools, starts and the palette are complete'() {
    for (const {name, hex} of [...Object.values(PAINTS), LIQUID_WHITE, CLEAR_MEDIUM, IMPASTO_MEDIUM])
      ok(name && /^#[0-9a-f]{6}$/.test(hex), `${name}: ${hex}`);
    is(PALETTE.rows.flat().sort(), keysOf(PAINTS).sort(), 'paints on the palette');
    ok(FIXED.length + MOST_PAINTS < SLOTS, 'a mix has no room for all that can be set out');
    is(SHELVES.flatMap(shelf => shelf.paints).sort(), keysOf(PAINTS).sort(), 'paints in the list');
    is(new Set(Object.values(PAINTS).map(p => p.name)).size, keysOf(PAINTS).length, 'number of different names of paints');
    for (const {name, paints} of PAINT_SETS)
      is(
        settable(paints),
        PALETTE.rows.flat().filter(key => paints.includes(key)),
        name,
      );
    for (const {name, paints} of PAINT_SETS) ok(paints.length <= MOST_PAINTS, `${name} has too many paints`);
    is(new Set(PAINT_SETS.map(set => set.name)).size, PAINT_SETS.length, 'number of different names of palettes');
    const fields = Object.keys(TOOLS.two);
    for (const id of keysOf(TOOLS)) is(Object.keys(TOOLS[id]), fields, `fields of ${id}`);
    is([...TOOL_ORDER].sort(), keysOf(TOOLS).sort(), 'tools in the row');
    for (const {name, tools} of TOOL_GROUPS)
      ok(
        tools.every((id, i) => !i || TOOLS[tools[i - 1]].width >= TOOLS[id].width),
        `${name}: not from wide to narrow`,
      );
    is(new Set(Object.values(TOOLS).map(tool => tool.name)).size, TOOL_ORDER.length, 'number of different names of tools');
    for (const {name, tools} of TOOL_SETS)
      is(
        tools,
        TOOL_ORDER.filter(id => tools.includes(id)),
        name,
      );
    ok(
      TOOL_SETS.every(({tools}) => tools.length <= MOST_TOOLS),
      'a set has too many tools',
    );
    ok(
      LESSONS.every(l => l.steps.every(s => s.kits.every(k => STARTER_TOOLS.includes(k.tool)))),
      'a lesson needs a tool outside the starter set',
    );
    ok(TOOL_GROUPS.length <= 9, 'a group of tools without a number key');
    for (const {ground, coat, label, note, says} of Object.values(canvas.STARTS))
      ok(ground && label && note && says && keysOf(coat ?? {}).every(k => ABSORPTION[k]), label);
  },
  'every demo belongs to a step, and every step without one is meant to have none'() {
    is(LESSONS.map(l => l.id).sort(), Object.keys(DEMOS).sort(), 'lessons with demos');
    for (const {id, steps} of LESSONS) {
      is(new Set(steps.map(s => s.id)).size, steps.length, `${id}: number of different step ids`);
      for (const key in DEMOS[id])
        ok(
          steps.some(s => s.id === key),
          `${id}: no step for the demo ${key}`,
        );
      for (const s of steps) ok(s.demo || s.coat || s.id === 'signature', `${id} ${s.id}: no demo`);
    }
  },
  'blue and yellow make green'() {
    const [r, g, b] = rgb(mix({pblue: 1, cad: 4}));
    ok(g > r && g > b, `got ${[r, g, b]}`);
  },
  'white makes a clear tint, not a grey one'() {
    const [r, g, b] = rgb(mix({pblue: 1, white: 9}));
    ok(b > g && g > r && b - r > 80, `got ${[r, g, b]}`);
  },
  'dragging moves paint without making or losing any'() {
    for (const id of ['two', 'one', 'fan', 'blend'] as const) {
      const s = new Surface(document.createElement('canvas'), 1000, 300, '#ffffff', 0),
        b = new Brush(id);
      s.coat({white: 1}, 0.3);
      for (let y = 100; y < 200; y++) for (let x = 200; x < 300; x++) s.colour.set(ABSORPTION.pblue, (y * 1000 + x) * 3);
      const blue = () => {
          let sum = 0;
          for (let i = 0; i < s.thick.length; i++) sum += s.thick[i] * (s.colour[i * 3] - ABSORPTION.white[0]);
          for (let i = 0; i < b.load.length; i++) sum += (b.load[i] * b.room * (b.colour[i * 3] - ABSORPTION.white[0])) / b.load.length;
          return sum;
        },
        before = blue(),
        k = new Stroke(s, b);
      // it starts and ends far from the blue, so that nothing blue is on the bristles then
      k.to(80, 150, 0.5);
      for (let r = 0; r < 4; r++) for (const x of [220, 280]) k.to(x, 150, 0.4 + 0.1 * r);
      k.to(900, 150, 0.5);
      ok(Math.abs(blue() / before - 1) < 0.05, `${id}: ${blue() / before} of the blue is left`);
    }
  },
  'dry paint looks the same, and nothing moves it or mixes with it'() {
    const s = new Surface(document.createElement('canvas'), 300, 200, '#ffffff', 0.05, 2),
      look = () => {
        s.render();
        return s.ctx.getImageData(0, 0, s.columns, s.rows).data;
      },
      apart = (a: Uint8ClampedArray, b: Uint8ClampedArray) => a.reduce((most, v, i) => Math.max(most, Math.abs(v - b[i])), 0);
    s.coat({liquid: 1}, 0.2);
    const blue = new Brush('one');
    blue.fill({pblue: 1, white: 2});
    const across = (b: Brush, y: number) => {
      const k = new Stroke(s, b);
      k.to(40, y, 0.7);
      k.to(260, y, 0.7);
    };
    across(blue, 100);
    const wet = look();
    s.dryOut();
    const dry = look();
    ok(!s.wet && apart(wet, dry) <= 12, `drying changed the picture by ${apart(wet, dry)}`);
    for (const id of ['two', 'k10', 'sponge', 'blend'] as const) {
      const b = new Brush(id);
      across(b, 100);
      b.dab(s, 150, 100, null, 0.8, 'full');
      ok(b.clean, `${id} took up dry paint`);
    }
    is(apart(dry, look()), 0, 'clean tools changed dry paint');
    const yellow = new Brush('one');
    yellow.fill({cad: 1});
    across(yellow, 100);
    const [r, g, b] = yellow.averageColour()!.map((v, k) => v - ABSORPTION.cad[k]);
    ok(Math.abs(r) + Math.abs(g) + Math.abs(b) < 1e-3, 'yellow took up dry blue');
    s.clear();
    ok(!s.dry, 'a cleared canvas has dry paint');
  },
  'clear medium lets the dry paint show, and a glaze only colours it'() {
    const under = {white: 1, ochre: 1, black: 1} as const,
      glazed = (ground: Mix, glaze: Mix, times = 1) => {
        const s = new Surface(document.createElement('canvas'), 120, 120, '#ffffff', 0);
        s.coat(ground, 0.4);
        s.dryOut();
        const before = s.flat().colour.slice();
        for (let n = 0; n < times; n++) {
          const b = new Brush('two');
          b.fill(glaze, 1, 0.9);
          for (let k = 0; k < 3; k++) {
            const stroke = new Stroke(s, b);
            stroke.to(20, 60, 0.7);
            stroke.to(100, 60, 0.7);
          }
          s.render();
          const shown = s.ctx.getImageData(60, 60, 1, 1).data;
          s.dryOut();
          s.render();
          const dried = s.ctx.getImageData(60, 60, 1, 1).data;
          ok(
            shown.every((v, i) => Math.abs(v - dried[i]) <= 12),
            'a glaze changed when it dried',
          );
        }
        const j = (60 * s.columns + 60) * 3;
        return {before: [...before.subarray(j, j + 3)], after: [...s.flat().colour.subarray(j, j + 3)]};
      };
    for (const paint of keysOf(under)) {
      const {before, after} = glazed({[paint]: 1}, {medium: 1});
      ok(
        after.every((v, k) => Math.abs(v - before[k]) < 0.01),
        `medium alone changed ${paint} from ${before} to ${after}`,
      );
    }
    const red = {crimson: 1, medium: 9},
      once = glazed({white: 1}, red),
      twice = glazed({white: 1}, red, 2),
      dark = glazed({black: 1}, {white: 1, medium: 9});
    ok(once.after[1] > once.before[1] + 0.3 && once.after[1] > once.after[0] * 1.5, `one glaze: ${once.after}`);
    ok(twice.after[1] > once.after[1] + 0.2, `two glazes are not stronger than one: ${twice.after}`);
    ok(dark.after[0] > 0.8 * dark.before[0], `a white glaze hides black: ${dark.after}`);
  },
  'clear medium is moved and lifted with the paint, in the same share'() {
    const s = new Surface(document.createElement('canvas'), 300, 200, '#ffffff', 0, 2),
      held = (b: Brush) => shareOf(b.averageParts(), MEDIUM),
      lying = () => s.medium!.reduce((sum, m, i) => sum + m * s.thick[i], 0) / s.thick.reduce((sum, t) => sum + t, 0),
      across = (b: Brush) => {
        const k = new Stroke(s, b);
        k.to(80, 100, 0.7);
        k.to(200, 100, 0.7);
      },
      glaze = new Brush('one');
    ok(!s.medium, 'memory is used for medium before there is any');
    glaze.fill({pblue: 1, medium: 3}, 0.5);
    across(glaze);
    ok(
      Math.abs(held(glaze) - 0.75) < 0.005 && Math.abs(lying() - 0.75) < 0.005,
      `laid: ${held(glaze)} on the brush, ${lying()} on the canvas`,
    );
    const clean = new Brush('one');
    across(clean);
    ok(
      clean.level() > 0 && Math.abs(held(clean) - 0.75) < 0.005 && Math.abs(lying() - 0.75) < 0.005,
      `lifted: ${held(clean)}, left: ${lying()}`,
    );
    const blue = new Brush('one');
    blue.fill({pblue: 1});
    across(blue);
    ok(lying() < 0.6, `paint without medium did not lower its share: ${lying()}`);
  },
  'mixes stored without a list of their paints are still read'() {
    const b = new Brush('one');
    b.fill({red: 1, white: 1});
    const {slots, parts: now, ...rest} = b.snapshot(),
      n = b.load.length;
    for (const old of [OLD_SLOTS.indexOf(MEDIUM), OLD_SLOTS.indexOf(IMPASTO), OLD_SLOTS.indexOf(IMPASTO) + 1, OLD_SLOTS.length]) {
      const parts = new Float32Array(n * old);
      for (let i = 0; i < n; i++) slots!.forEach((key, k) => (parts[i * old + OLD_SLOTS.indexOf(key)] = now[i * SLOTS + k]));
      b.wash();
      b.restore({...rest, parts});
      is(
        (['red', 'white', 'liquid'] as const).map(key => Math.round(shareOf(b.averageParts(), key) * 100)),
        [50, 50, 0],
        `shares, stored with ${old}`,
      );
    }
    const unknown = readMixes(new Float32Array([0.25, 0.75]), 1, ['red', 'no longer sold' as MixKey]);
    is([shareOf(unknown, 'red'), shareOf(unknown, CANVAS_KEY)], [0.25, 0.75], 'a paint that this version does not know');
  },
  'a mix can hold any paints of the library, and drops the smallest when it is full'() {
    const b = new Brush('one'),
      all = keysOf(PAINTS);
    b.fill({[all[0]]: 1}, 0.01);
    for (const key of all) b.add({colour: ABSORPTION[key], ...shares({[key]: 1})}, 0.05);
    const {parts, slots} = b.averageParts(),
      total = parts.reduce((sum, v) => sum + v, 0),
      last = all[all.length - 1];
    ok(slots.length <= SLOTS && Math.abs(total - 1) < 0.001, `${slots.length} paints, together ${total}`);
    ok(shareOf({parts, slots}, last) > 0.02, 'the newest paint is not in the mix');
    ok(all.length < SLOTS || shareOf({parts, slots}, CANVAS_KEY) > 0, 'what was dropped does not count as other paint');
  },
  'a brush brings its paint to a palette that does not have it'() {
    const p = newPalette(['white', 'red']),
      b = new Brush('one');
    b.fill({magenta: 1});
    for (let i = 0; i < 40; i++) b.touch(p.surface, 300 + i * 3, 400, 0, 0.8, 'full');
    const found = p.at(330, 400)!;
    ok(shareOf(found, 'magenta') > 0.95, `share of the paint brought: ${shareOf(found, 'magenta')}`);
    is(b.slots, p.surface.slots, 'paints of the brush and the palette');
    ok(shareOf(p.at(p.piles[0].x, p.piles[0].y)!, 'white') > 0.99, 'the piles are recorded as something else');
  },
  'impasto medium makes strokes stand up and keeps the colour, up to equal parts'() {
    const stroke = (mix: Mix, ground: Mix | null = null) => {
        reseed(3);
        const s = new Surface(document.createElement('canvas'), 300, 160, '#ffffff', 0, 2);
        if (ground) {
          s.coat(ground, 0.4);
          s.dryOut();
        }
        const b = new Brush('fil');
        b.fill(mix);
        const k = new Stroke(s, b);
        k.to(40, 80, 0.7);
        k.to(240, 80, 0.7);
        return s;
      },
      height = (s: Surface) => s.thick.reduce((most, t) => Math.max(most, t), 0),
      volume = (s: Surface) => s.thick.reduce((sum, t) => sum + t, 0),
      middle = (s: Surface, row = 160) => {
        const j = (row * s.columns + 280) * 3;
        return [...s.flat().colour.subarray(j, j + 3)];
      },
      plain = stroke({red: 1}),
      [some, thick] = [stroke({red: 3, impasto: 1}), stroke({red: 1, impasto: 1})];
    ok(volume(some) > 1.5 * volume(plain) && volume(thick) > 1.3 * volume(some), `paint laid: ${[plain, some, thick].map(volume)}`);
    // a stroke of plain paint is thin enough to let the canvas through, so compare with the paint itself
    ok(
      middle(thick).every((v, k) => Math.abs(v - ABSORPTION.red[k]) < 0.05),
      `the medium changed the colour: ${middle(thick)}, not ${ABSORPTION.red}`,
    );
    ok(!thick.medium, 'equal parts use memory for transparency');
    ok(height(stroke({red: 1, impasto: 1, medium: 0.1})) <= 65535 / 16000, 'paint is thicker than a saved painting can hold');
    const ground = {ochre: 1},
      before = middle(stroke({white: 1}, ground)),
      clear = stroke({[IMPASTO]: 1}, ground),
      [alone, around] = [middle(clear), middle(clear, 10)],
      mostly = middle(stroke({white: 1, impasto: 9}, ground));
    ok(
      clear.thick[160 * clear.columns + 280] > 0.5 && alone.every((v, k) => Math.abs(v - around[k]) < 0.02 * around[k]),
      `the medium alone is not clear: ${alone}, over ${around}`,
    );
    ok(mostly[2] > before[2] + 0.2, `a little white in much medium hides as much as white: ${mostly}, ${before}`);
  },
  'varnish changes dark colours in the order matte, satin, gloss, and new paint removes it'() {
    const s = new Surface(document.createElement('canvas'), 120, 120, '#ffffff', 0),
      look = (varnish: VarnishId | null) => {
        s.varnish = varnish;
        s.render();
        return s.ctx.getImageData(60, 60, 1, 1).data[1];
      };
    s.coat({ochre: 1, black: 1}, 0.4);
    s.dryOut();
    const [none, matte, satin, gloss] = [look(null), look('matte'), look('satin'), look('gloss')];
    ok(matte > none && matte > satin && satin > gloss && gloss < none, `none ${none}, matte ${matte}, satin ${satin}, gloss ${gloss}`);
    is(look(null), none, 'without varnish again');
    look('gloss');
    const b = new Brush('one');
    b.fill({red: 1});
    b.dab(s, 60, 60, null, 0.7, 'full');
    ok(!s.varnish, 'the varnish is still there under new paint');
  },
  'no two taps of the sponge are the same, and pressure fills them'() {
    const tap = (b: Brush, press: number) => {
      const s = new Surface(document.createElement('canvas'), 160, 160, '#ffffff', 0);
      b.fill({red: 1});
      b.dab(s, 80, 80, null, press, 'full');
      return s.thick.map(t => (t > 0 ? 1 : 0));
    };
    const b = new Brush('sponge'),
      [one, two, light] = [tap(b, 0.6), tap(b, 0.6), tap(b, 0.2)],
      area = (a: Float32Array) => a.reduce((sum, v) => sum + v, 0),
      both = one.reduce((sum, v, i) => sum + v * two[i], 0);
    ok(both < 0.9 * area(one), `${both} of ${area(one)} px are in both marks`);
    ok(area(light) < 0.5 * area(one), `${area(light)} px with light pressure, ${area(one)} with more`);
  },
  'the rag wipes wet paint off and holds none, and leaves dry paint and varnish alone'() {
    for (const dry of [false, true]) {
      const s = new Surface(document.createElement('canvas'), 300, 200, '#ffffff', 0),
        rag = new Brush('rag'),
        across = () => {
          const k = new Stroke(s, rag);
          k.to(40, 100, 0.9);
          k.to(260, 100, 0.9);
        },
        at = 100 * 300 + 150;
      if (dry) {
        s.coat({cad: 1}, 0.4);
        s.dryOut();
      }
      const below = s.flat().colour.slice(at * 3, at * 3 + 3);
      s.coat({pblue: 1}, 0.4);
      across();
      across();
      ok(s.thick[at] < 0.02 && s.thick[150] > 0.3, `${s.thick[at]} left in the middle, ${s.thick[150]} beside the stroke`);
      const shows = s.flat().colour.slice(at * 3, at * 3 + 3);
      ok(
        below.every((v, k) => Math.abs(v - shows[k]) < 0.5),
        `below ${below}, now ${shows}`,
      );
      ok(rag.clean, 'the rag holds paint');
      s.dryOut();
      s.varnish = 'gloss';
      const {dry: layer} = s;
      s.span = null;
      across();
      rag.dab(s, 150, 100, null, 0.9, 'full');
      new Brush('one').dab(s, 150, 100, null, 0.9, 'handle');
      ok(s.dry === layer && s.varnish === 'gloss' && !s.span, 'dry paint or its varnish was changed');
    }
  },
  'a scratch bares the canvas and pushes the paint to both sides, without losing any'() {
    for (const density of [1, 2]) {
      const s = new Surface(document.createElement('canvas'), 200, 100, '#ffffff', 0, density);
      s.recordParts();
      s.coat({pblue: 1}, 0.3);
      s.admit(['pblue']);
      s.parts!.forEach((_, i, parts) => (parts[i] = i % SLOTS === s.slots.indexOf('pblue') ? 1 : 0));
      const total = () => s.thick.reduce((sum, t) => sum + t, 0),
        before = total(),
        k = new Stroke(s, new Brush('one'), {part: 'handle'}),
        height = (y: number) => s.thick[y * density * s.columns + 100 * density];
      k.to(40, 50, 0.8);
      k.to(160, 50, 0.8);
      ok(height(50) < 0.02, `${height(50)} left in the line`);
      ok(height(47) + height(46) > 0.8 && height(53) + height(54) > 0.8, 'there is no ridge on both sides');
      ok(Math.abs(total() / before - 1) < 0.002, `${total() / before} of the paint is left`);
      ok(
        s.parts!.every(v => v > -1e-6 && v < 1 + 1e-6) && s.colour.every((v, i) => Math.abs(v - ABSORPTION.pblue[i % 3]) < 1e-3),
        'the paint changed',
      );
    }
  },
  'every brush scratches with its handle, a large one wider than a small one, and keeps its paint'() {
    const scratched = (id: ToolId) => {
      const s = new Surface(document.createElement('canvas'), 200, 100, '#ffffff', 0),
        b = new Brush(id);
      s.coat({white: 1}, 0.3);
      b.fill({pblue: 1}, 1, 0);
      const {load, colour} = structuredClone(b.snapshot()),
        k = new Stroke(s, b, {part: 'handle'});
      k.to(40, 50, 0.8);
      k.to(160, 50, 0.8);
      ok(load.every((v, i) => v === b.load[i]) && colour.every((v, i) => v === b.colour[i]), `${id} lost paint or took some up`);
      return s.thick.filter((v, i) => i % 200 === 100 && v < 0.1).length;
    };
    const brushes = keysOf(TOOLS).filter(id => canHold(id, 'handle')),
      widths = brushes.map(scratched);
    ok(brushes.every(id => ['flat', 'oval', 'fan'].includes(TOOLS[id].shape)) && brushes.length === 21, brushes.join());
    ok(scratched('two') > scratched('liner') && Math.min(...widths) > 0, `${brushes}: ${widths} px`);
  },
  'the soft blender softens an edge on both sides, and carries paint less far than a brush'() {
    const blurred = (id: 'two' | 'blend') => {
      const s = new Surface(document.createElement('canvas'), 400, 200, '#ffffff', 0),
        b = new Brush(id);
      s.coat({white: 1}, 0.3);
      for (let y = 0; y < 200; y++) for (let x = 0; x < 200; x++) s.colour.set(ABSORPTION.pblue, (y * 400 + x) * 3);
      const blue = (x: number) => {
        let sum = 0;
        for (let y = 85; y < 115; y++) sum += (s.colour[(y * 400 + x) * 3] - ABSORPTION.white[0]) / 30;
        return sum / (ABSORPTION.pblue[0] - ABSORPTION.white[0]);
      };
      const k = new Stroke(s, b);
      k.to(120, 100, 0.4);
      k.to(280, 100, 0.4);
      return {left: 1 - blue(194), right: blue(206), far: blue(230)};
    };
    const [brush, soft] = [blurred('two'), blurred('blend')];
    ok(soft.left > 0.03 && soft.right > 0.03, `the edge is still sharp: ${JSON.stringify(soft)}`);
    ok(soft.far < 0.3 * brush.far, `30 px past the edge: ${soft.far} blue, and ${brush.far} with a brush`);
  },
  'charcoal catches on the cloth, darkens with pressure, and leaves wet paint alone'() {
    const drawn = (press: number, part: 'corner' | 'full', coat = 0) => {
      const s = new Surface(document.createElement('canvas'), 300, 200, '#ffffff', 0),
        k = new Stroke(s, new Brush('charcoal'), {part});
      if (coat) s.coat({white: 1}, coat);
      const before = s.thick.slice();
      k.to(80, 100, press);
      k.to(220, 100, press);
      return s.thick.map((v, i) => v - before[i]);
    };
    const sum = (a: Float32Array) => a.reduce((x, v) => x + v, 0),
      [light, firm, side] = [drawn(0.2, 'corner'), drawn(0.9, 'corner'), drawn(0.2, 'full')];
    ok(sum(light) > 0 && sum(firm) > 4 * sum(light), `${sum(light)} with light pressure, ${sum(firm)} with more`);
    ok(sum(side) > 4 * sum(light), `${sum(side)} with the side, ${sum(light)} with the tip`);
    let bare = 0;
    for (let x = 100; x < 200; x++) if (light[100 * 300 + x] === 0) bare++;
    ok(bare > 20 && bare < 95, `${bare} of 100 px on a light line are bare`);
    ok(Math.max(...firm) <= CHARCOAL.most + 1e-6, 'the film is too thick');
    is(sum(drawn(1, 'full', 0.3)), 0, 'charcoal on wet paint');
  },
  'a clean brush smudges charcoal, but not when it is dry, and charcoal takes no paint'() {
    const s = new Surface(document.createElement('canvas'), 300, 300, '#ffffff', 0),
      stick = new Brush('charcoal'),
      line = (b: Brush, part: 'corner' | 'full', to: [number, number, number, number]) => {
        const k = new Stroke(s, b, {part});
        k.to(to[0], to[1], 0.7);
        k.to(to[2], to[3], 0.7);
      },
      below = () => {
        let sum = 0;
        for (let y = 162; y < 180; y++) for (let x = 130; x < 170; x++) sum += s.thick[y * 300 + x];
        return sum;
      };
    line(stick, 'full', [50, 150, 250, 150]);
    s.dryOut();
    const tone = s.dry;
    line(new Brush('one'), 'full', [150, 100, 150, 200]);
    ok(s.dry === tone && !s.wet, 'a brush moved the fixed drawing');
    s.clear();
    for (let x = 120; x <= 180; x += 4) line(stick, 'corner', [x, 120, x, 155]);
    is(below(), 0, 'charcoal below the drawing');
    line(new Brush('one'), 'full', [150, 100, 150, 200]);
    ok(below() > 0.2, `${below()} below the drawing after a clean stroke`);
    stick.add({colour: ABSORPTION.red, ...shares({red: 1})}, 1);
    stick.wash();
    ok(!stick.clean && stick.colour[0] === new Brush('charcoal').colour[0], 'the charcoal was washed or loaded');
  },
  'white lightens'() {
    ok(rgb(mix({red: 1, white: 3}))[1] > rgb(ABSORPTION.red)[1], 'white did not lighten red');
  },
  'a clean brush lays no paint'() {
    const s = new Surface(document.createElement('canvas'), 200, 200, '#ffffff', 0),
      b = new Brush('one');
    b.dab(s, 100, 100, 0, 0.8, 'full');
    ok(
      s.thick.every(t => t === 0),
      'paint appeared',
    );
  },
  'a stroke lays the same paint at every density'() {
    for (const id of ['two', 'one', 'fan', 'k10', 'blend'] as const) {
      const [plain, fine] = [1, 2].map(density => {
        reseed(3);
        const s = new Surface(document.createElement('canvas'), 500, 200, '#ffffff', 0, density),
          b = new Brush(id);
        b.fill({red: 1});
        const k = new Stroke(s, b);
        k.to(100, 100, 0.6);
        k.to(400, 100, 0.6);
        return s.thick.reduce((sum, t) => sum + t, 0) / density ** 2;
      });
      ok(plain > 100 && Math.abs(fine / plain - 1) < 0.03, `${id}: ${plain.toFixed()} and ${fine.toFixed()}`);
    }
  },
  'a loaded brush lays paint and empties'() {
    const s = new Surface(document.createElement('canvas'), 200, 200, '#ffffff', 0),
      b = new Brush('one');
    b.fill({red: 1});
    const before = b.level();
    b.touch(s, 100, 100, 0, 0.8, 'full');
    ok(s.thick.some(t => t > 0) && b.level() < before, 'no paint moved');
  },
  'liquid white thins, firm paint thickens'() {
    const b = new Brush('liner'),
      dip = (key: MixKey) => b.add({colour: ABSORPTION[key], ...shares({[key]: 1})}, 0.3);
    dip('red');
    dip('liquid');
    const thin = b.thin;
    dip('red');
    ok(thin > 0.3 && b.thin < thin, `thin ${thin}, then ${b.thin}`);
  },
  'a clean tool dragged through a pile never takes more paint than there is'() {
    for (const id of keysOf(TOOLS)) {
      const {surface, piles} = newPalette(),
        stroke = new Stroke(surface, new Brush(id));
      for (let i = 0; i <= 40; i++) stroke.to(piles[0].x + i * 6, piles[0].y + Math.sin(i / 2) * 8, 0.5);
      ok(
        surface.thick.every(t => t >= 0),
        `${id}: less than no paint`,
      );
      ok(
        surface.colour.every(a => a >= 0 && a <= 13.4),
        `${id}: a colour that does not exist`,
      );
    }
  },
  'the keys of the groups work when only some tools are shown'() {
    const hand = new Hand({get: () => 0, set() {}} as never);
    hand.pick('fil');
    hand.pick('two');
    hand.setOut(STARTER_TOOLS.filter(id => !['fil', 'round', 'rag', 'k10', 'k5'].includes(id)));
    const press = (group: number, back = false) => (hand.pickFrom(group, back), hand.tool);
    is([press(1), press(1), press(1, true), press(1, true)], ['fan', 'bflat', 'fan', 'angled'], 'tools of the second group');
    is(
      [press(3), press(4), press(4), press(1)],
      ['angled', 'sponge', 'sponge', 'angled'],
      'an empty group, a single tool, the tool used last',
    );
  },
  'the row shows the chosen tools, those of the lesson and the one in the hand'() {
    const kept: Partial<typeof SETTINGS> = {},
      hand = new Hand({get: key => ({...SETTINGS, ...kept})[key], set: (key, value) => void (kept[key] = value)}),
      row = () => hand.groups.flatMap(group => group.tools);
    is(row(), STARTER_TOOLS, 'the first row');
    ok(hand.groups === hand.groups, 'new groups without a change');
    hand.pick('fan');
    hand.setOut(['k2', 'bflat2', 'fil10']);
    is([row(), hand.tool], [['fil10', 'bflat2', 'k2'], 'fil10'], 'the chosen tools');
    is(kept.tools, ['fil10', 'bflat2', 'k2'], 'the setting');
    hand.need(['two', 'k2']);
    is(row(), ['two', 'fil10', 'bflat2', 'k2'], 'with the tools of a lesson');
    hand.pick('two');
    hand.need([]);
    is(row(), ['two', 'fil10', 'bflat2', 'k2'], 'with the tool in the hand');
    hand.pick('k2');
    is(row(), ['fil10', 'bflat2', 'k2'], 'after another one is picked');
    hand.setOut(['liner']);
    is(hand.tool, 'liner', 'a tool of a group that is not in the row');
    hand.setOut(['no longer made'] as unknown as ToolId[]);
    is(row(), STARTER_TOOLS, 'unknown tools only');
    const sets = savedToolSets({get: key => ({...SETTINGS, ...kept})[key], set: (key, value) => void (kept[key] = value)});
    ok(sets.save({name: 'Small', tools: ['liner', 'k2']}), 'not saved');
    is(sets.list, [{name: 'Small', tools: ['liner', 'k2']}], 'saved sets');
  },
  'the row has two lines of equal buttons, and splits a group only if it must'() {
    const lines = (...counts: number[]) => {
      const {lines, columns} = linesOf(counts, 1);
      return [columns, ...lines.map(line => line.map(({group, from, to}) => `${group}:${to - from}`).join(' '))];
    };
    is(lines(3, 5, 2, 2, 2, 1), [8, '0:3 1:5', '2:2 3:2 4:2 5:1'], 'the starter set');
    is(lines(2, 0, 0, 3), [8, '0:2 3:3'], 'five tools');
    is(lines(1, 13, 1, 1, 1, 1), [10, '0:1 1:9', '1:4 2:1 3:1 4:1 5:1'], 'a large group');
    is(lines(0, 0, 0, 0, 0, 1), [8, '5:1'], 'one tool');
    const all = [0, 1, 2, 3];
    for (const a of all)
      for (const b of [...all, 7, 11])
        for (const c of all)
          for (const d of [0, 4]) {
            const {lines, columns} = linesOf([a, b, c, d], 1),
              used = lines.map(line => line.reduce((sum, {from, to}) => sum + to - from, 0));
            ok(used.reduce((x, y) => x + y, 0) === a + b + c + d, 'a tool is missing');
            ok(lines.length <= 2 && used.every((n, i) => n + (i === lines.length - 1 ? 1 : 0) <= columns), `${[a, b, c, d]}: ${used}`);
          }
  },
  'pressure sets the width of a slanted and of a pointed brush'() {
    const rows = (id: ToolId, press: number) => {
      const s = new Surface(document.createElement('canvas'), 200, 120, '#ffffff', 0),
        b = new Brush(id),
        k = new Stroke(s, b);
      b.fill({red: 1}, 1, 0.9);
      k.to(40, 60, press);
      k.to(160, 60, press);
      return Array.from({length: 120}, (_, y) => y).filter(y => s.thick[(y * s.density * s.columns + 100 * s.density) | 0] > 0.02);
    };
    for (const id of ['angled', 'rigger'] as const) {
      const light = rows(id, 0.1),
        firm = rows(id, 1);
      ok(light.length > 0 && light.length * 2 < firm.length, `${id}: ${light.length} px wide, then ${firm.length}`);
      ok(firm.length < TOOLS[id].width + 6, `${id}: ${firm.length} px wide`);
    }
    ok(Math.min(...rows('angled', 0.1)) > 60, 'the long corner of the angled brush does not touch first');
  },
  'a curve goes through the middle of far points and ends at the last one'() {
    const s = new Surface(document.createElement('canvas'), 300, 300, '#ffffff', 0),
      k = new Stroke(s, new Brush('liner')),
      seen: number[] = [];
    const touch = k.brush.touch.bind(k.brush);
    k.brush.touch = (...a) => {
      seen.push(Math.hypot(a[1] - 150, a[2] - 150));
      touch(...a);
    };
    for (let i = 0; i <= 14; i++)
      k.curveTo(150 + 100 * Math.cos((i / 14) * 2 * Math.PI), 150 + 100 * Math.sin((i / 14) * 2 * Math.PI), 0.5);
    k.finish();
    ok(k.x === 250 && Math.abs(k.y - 150) < 0.001, `it ends at ${k.x}, ${k.y}`);
    ok(Math.max(...seen) - Math.min(...seen) < 3, `distance from the centre: ${Math.min(...seen)} to ${Math.max(...seen)}`);
  },
  'a turning brush makes more contacts, which add up to the same paint'() {
    const laid = (turns: number[]) => {
      const s = new Surface(document.createElement('canvas'), 600, 300, '#ffffff', 0),
        b = new Brush('two');
      b.fill({pblue: 1});
      const k = new Stroke(s, b),
        touch = b.touch.bind(b);
      let contacts = 0;
      b.touch = (...a) => {
        contacts++;
        touch(...a);
      };
      turns.forEach((y, i) => k.to(80 + i * 40, 150 + y, 0.5));
      return {contacts, paint: s.thick.reduce((sum, v) => sum + v, 0)};
    };
    const straight = laid([0, 0, 0, 0, 0, 0]),
      bent = laid([0, 14, 0, -14, 0, 14]);
    ok(bent.contacts > straight.contacts * 1.2, `contacts ${straight.contacts}, ${bent.contacts}`);
    ok(Math.abs(bent.paint / straight.paint - 1) < 0.15, `paint ${straight.paint}, ${bent.paint}`);
  },
  'flat paint keeps its colour in the light, and only slopes that face it shine'() {
    const {dim, shine} = lightOn(0, 0);
    ok(Math.abs(dim) < 1e-6 && shine === 0, `flat: ${dim}, ${shine}`);
    const facing = {...lightOn(0.4, 0.5)},
      away = {...lightOn(-0.4, -0.5)};
    ok(facing.dim < 0 && facing.shine > 0 && away.dim > 0 && away.shine === 0, 'the light comes from the wrong side');
  },
  'drawing only what changed gives the same picture as drawing everything'() {
    const s = new Surface(document.createElement('canvas'), 400, 300, '#f4f2ec', 0.05),
      b = new Brush('fan');
    s.coat({liquid: 1}, 0.2);
    s.render();
    b.fill({crimson: 1});
    const k = new Stroke(s, b);
    for (let i = 0; i < 20; i++) {
      k.to(20 + i * 20, 150 + 60 * Math.sin(i), 0.6);
      s.render();
    }
    const read = () => s.ctx.getImageData(0, 0, 400, 300).data,
      parts = read();
    s.redrawAll();
    s.render();
    const whole = read();
    ok(
      parts.every((v, i) => v === whole[i]),
      'the pictures differ',
    );
  },
  'a tool marks every pixel that it changes, and not much more'() {
    const S = new Surface(document.createElement('canvas'), 300, 300, canvas.CANVAS.ground, canvas.CANVAS.weave, 2);
    for (const id of TOOL_ORDER)
      for (const part of ['full', 'corner', 'edge'] as const)
        for (const tap of [false, true]) {
          S.clear();
          S.coat({liquid: 1}, 0.06);
          const brush = new Brush(id),
            colour = S.colour.slice(),
            thick = S.thick.slice(),
            stroke = new Stroke(S, brush, {part, angle: 0.4});
          brush.fill({crimson: 1});
          S.span = null;
          stroke.to(150, 150, 0.7);
          if (tap) stroke.dab();
          else stroke.to(170, 158, 0.7);
          const [x0, y0, x1, y1] = S.span ?? [0, 0, 0, 0],
            what = `${id}, ${part}, ${tap ? 'tap' : 'stroke'}`;
          let changed = 0;
          for (let i = 0; i < thick.length; i++) {
            if (S.thick[i] === thick[i] && [0, 1, 2].every(k => S.colour[i * 3 + k] === colour[i * 3 + k])) continue;
            const x = i % S.columns,
              y = (i / S.columns) | 0;
            ok(x >= x0 && x < x1 && y >= y0 && y < y1, `${what}: a changed pixel is not marked`);
            changed++;
          }
          if (id === 'two' && part === 'edge') ok(changed && (x1 - x0) * (y1 - y0) < 80000, `${what}: marks far more than it changes`);
        }
  },
  'a canvas that changes size is lit over its whole new area'() {
    const s = new Surface(document.createElement('canvas'), 100, 80, '#ffffff', 0);
    s.render();
    s.resize(200, 150);
    s.render();
    const {data} = s.ctx.getImageData(0, 0, 200, 150);
    ok(
      data.every(v => v === data[0] && v > 250),
      'bare canvas is not one even colour',
    );
  },
  'new piles hold equal amounts, and stay within reach of a tap'() {
    const {surface, piles} = newPalette(),
      amounts = piles.map(({x, y}) => {
        let sum = 0;
        for (let dy = -50; dy <= 50; dy++)
          for (let dx = -50; dx <= 50; dx++) {
            const thick = surface.thick[(y + dy) * surface.width + x + dx] || 0;
            sum += thick;
            ok(!thick || Math.hypot(dx, dy) <= 40, `paint ${dx}, ${dy} from the middle of a pile`);
          }
        return sum;
      });
    ok(Math.max(...amounts) / Math.min(...amounts) < 1.02, `amounts ${amounts.map(Math.round)}`);
  },
  'any choice of paints has its piles in order, on the palette and apart from each other'() {
    const all = PALETTE.rows.flat();
    for (let round = 0; round < 60; round++) {
      const start = round % all.length,
        count = 1 + (round % MOST_PAINTS),
        choice = Array.from({length: count}, (_, i) => all[(start + i * (round % 2 ? 1 : 5)) % all.length]),
        {piles, paints} = newPalette(choice);
      is([...paints].sort(), [...new Set(choice)].sort(), 'paints set out');
      is(
        piles.map(p => p.key).filter(key => key !== LIQUID && !PALETTE.mediums.includes(key)),
        all.filter(key => choice.includes(key)),
        'order of the piles',
      );
      for (const [i, a] of piles.entries()) {
        ok(a.x >= 40 && a.x <= PALETTE.width - 40, `${a.key} is not on the palette`);
        for (const b of piles.slice(0, i)) ok(Math.hypot(a.x - b.x, a.y - b.y) > 80, `${a.key} is too close to ${b.key}`);
      }
    }
    is(newPalette([...all]).paints.length, MOST_PAINTS, 'the most paints');
    is(newPalette([]).paints, PALETTE.standard, 'paints when none are chosen');
    is(newPalette(['no longer sold' as PaintKey]).paints, PALETTE.standard, 'paints when none are known');
  },
  'choosing paints keeps the mixes in front, and can be taken back'() {
    const p = newPalette(),
      {thick, colour, width} = p.surface,
      mixed = 400 * width + 500,
      own = () => p.piles.filter(({key, x, y}) => shareOf(p.at(x, y)!, key) > 0.99).length;
    thick[mixed] = 2;
    colour[mixed * 3] = 3;
    p.surface.parts![mixed * SLOTS + p.surface.slots.indexOf('white')] = 1;
    const before = thick.slice();
    p.setOut(['white', 'ultra', 'bsienna', 'umber']);
    is([p.paints, thick[mixed], own()], [['white', 'bsienna', 'ultra', 'umber'], 2, p.piles.length], 'the new palette');
    const kept = {...p.state(), thick: thick.slice(), colour: colour.slice(), parts: p.surface.parts!.slice()};
    p.restore();
    is(p.paints, PALETTE.standard, 'paints after restoring');
    ok(
      thick.every((v, i) => v === before[i]),
      'the paint did not come back',
    );
    const next = newPalette(['white', 'magenta']);
    next.load(kept);
    is(next.paints, ['white', 'magenta'], 'the choice after loading paint from before it');
    ok(next.surface.thick[mixed] === 2 && shareOf(next.at(next.piles[1].x, next.piles[1].y)!, 'magenta') > 0.99, 'the paint loaded');
  },
  'saved palettes are kept by name, and damaged ones are left out'() {
    const kept = {...SETTINGS},
      saved = savedPalettes({get: key => kept[key], set: (key, value) => void (kept[key] = value)});
    ok(saved.save({name: 'Sea', paints: ['ultra', 'white']}) && saved.save({name: 'Hills', paints: ['sap']}), 'not saved');
    saved.save({name: 'Sea', paints: ['cobalt', 'white']});
    const sea = {name: 'Sea', paints: ['white', 'cobalt']};
    is(saved.list, [{name: 'Hills', paints: ['sap']}, sea], 'saved palettes');
    saved.delete('Hills');
    is(saved.list, [sea], 'after deleting one');
    kept.palettes = [null, {name: 'No paints'}, {name: 'Sea', paints: ['white', 'no longer sold', 'cobalt']}] as unknown as PaintSet[];
    is(saved.list, [sea], 'damaged palettes');
    kept.palettes = {} as unknown as PaintSet[];
    is(saved.list, [], 'something else in the setting');
    const blocked = savedPalettes({get: key => SETTINGS[key], set: () => {}});
    ok(!blocked.save(sea as PaintSet), 'says that it is kept when the browser keeps nothing');
  },
  'the added paints mix as their pigments do'() {
    const grey = rgb(mix({ultra: 1, bsienna: 1, white: 8})),
      violet = rgb(mix({ultra: 1, magenta: 1, white: 8})),
      warm = rgb(mix({ultra: 1, white: 4})),
      cool = rgb(mix({pblue: 1, white: 4}));
    ok(Math.max(...grey) - Math.min(...grey) < 30, `ultramarine and burnt sienna: ${grey}`);
    ok(violet[2] > violet[1] + 60 && violet[0] > violet[1] + 30, `ultramarine and magenta: ${violet}`);
    ok(warm[0] - warm[1] > cool[0] - cool[1] + 30, `ultramarine ${warm} is not warmer than phthalo ${cool}`);
    ok(strength(ABSORPTION.cerulean) < strength(ABSORPTION.pblue) / 2, 'cerulean is too strong');
  },
  'the recorded mix gives the colour of the paint'() {
    const s = new Surface(document.createElement('canvas'), 300, 120, '#ffffff', 0),
      b = new Brush('one');
    s.grab = 7;
    s.recordParts();
    b.fill({white: 3, pblue: 1});
    for (let i = 0; i < 60; i++) b.touch(s, 40 + i * 3, 60, 0, 0.6, 'full');
    b.wash();
    b.fill({cad: 1});
    for (let i = 0; i < 60; i++) b.touch(s, 40 + i * 3, 62, 0, 0.6, 'full');
    const colour = b.averageColour(),
      {parts, slots} = b.averageParts(),
      again = mix(Object.fromEntries(slots.flatMap((k, i) => (k === CANVAS_KEY ? [] : [[k, parts[i]]]))));
    ok(colour, 'the brush is clean');
    ok(parts.filter(v => v > 0.002).length === 3, `parts ${parts}`);
    colour.forEach((v, k) => ok(Math.abs(v - again[k]) < 0.1, `colour ${colour}, from the parts ${again}`));
  },
  'amounts add up, and a strong paint has more effect than its amount'() {
    const b = new Brush('one');
    b.fill({white: 9, black: 1});
    const [white, black] = describeMix(b.averageParts(), b.averageColour()!);
    ok(white.key === 'white' && Math.abs(white.amount + black.amount - 1) < 0.001, 'amounts');
    ok(black.amount < 0.11 && black.effect > 0.8, `black: amount ${black.amount}, effect ${black.effect}`);
  },
  'taking paint lowers a pile, and a low pile is filled up'() {
    const p = newPalette(),
      height = () => p.surface.thick[60 * p.surface.width + 54],
      room = new Brush('two').room,
      full = height();
    ok(p.take(54, 66, 0.32, room)!.amount > 0 && height() < full, 'the pile did not get lower');
    for (let i = 0; i < 30; i++) ok(p.take(54, 66, 0.32, room), `nothing left after ${i} loads`);
    ok(height() > full * 0.2, 'the pile was not filled up');
    ok(p.take(360, 400, 0.32, room) === null, 'an empty spot gave paint');
  },
  'every kit of a step with a demo has an area to show on the canvas'() {
    for (const l of LESSONS)
      l.steps.forEach((s, i) => {
        if (!s.demo) return;
        let strokes = 0;
        for (const kit of new Set(s.kits)) {
          const mine = strokesWith(kit, l, i),
            {places, ms} = placesOf(kit, mine),
            {width, height} = canvas.CANVAS;
          strokes += mine.length;
          ok(
            places.some(({x, y}) => x >= 0 && y >= 0 && x <= width && y <= height),
            `${l.id} ${s.title}, ${kit.does}: nothing to show`,
          );
          ok(
            ms > 0 && places.every((p, n) => !n || p.ms >= places[n - 1].ms),
            `${l.id} ${s.title}, ${kit.does}: the times are not in order`,
          );
        }
        is(strokes, demoOps(l, i).filter(op => 'pts' in op).length, `${l.id} ${s.title}: strokes that belong to a kit`);
      });
  },
  'every kit names a real tool and real paints'() {
    for (const l of LESSONS)
      for (const s of l.steps)
        for (const k of s.kits) {
          ok(TOOLS[k.tool], `${l.id}: ${k.tool}`);
          for (const key of keysOf(k.mix ?? {})) ok(ABSORPTION[key], `${l.id}: ${key}`);
          const {part, press = [1, 1], angle = 0} = k.hold ?? {};
          for (const p of partsOf({part})) ok(hold.TOOL_PARTS[p], `${l.id} ${s.id}: ${p}`);
          ok(press[0] >= hold.PRESSURE.min && press[0] <= press[1] && press[1] <= hold.PRESSURE.max, `${l.id} ${s.id}: pressure ${press}`);
          ok(angle >= hold.ANGLE.min && angle <= hold.ANGLE.max, `${l.id} ${s.id}: angle ${angle}`);
        }
  },
  'every step has its texts, and what a kit asks for is what the demo does'() {
    for (const l of LESSONS)
      l.steps.forEach((s, i) => {
        ok(s.brief && s.actions.length && (s.check || !s.demo) && s.why && s.real && s.fix.length, `${l.id} ${s.title}: a text is missing`);
        for (const g of s.guide) ok((trace(g).line ?? trace(g).dots ?? []).length > 1, `${l.id} ${s.title}: a guide draws nothing`);
        const used = new Map<Kit, number[]>(),
          parts = new Map<Kit, Set<string>>();
        let kit: Kit | null = null;
        for (const op of demoOps(l, i)) {
          ok('coat' in op || 'pts' in op || op.kit, `${l.id} ${s.title}: the demo asks for a kit that does not exist`);
          if ('kit' in op) kit = op.kit;
          else if ('pts' in op && kit) {
            used.set(kit, [...(used.get(kit) ?? []), op.press]);
            parts.set(kit, (parts.get(kit) ?? new Set()).add(op.part ?? 'full'));
          }
        }
        for (const [k, presses] of used) {
          for (const p of partsOf(k.hold ?? {})) ok(parts.get(k)?.has(p), `${l.id} ${s.title}, ${k.does}: the demo never uses ${p}`);
          const [from, to] = k.hold?.press ?? [0, 1];
          ok(
            presses.some(v => v >= from && v <= to),
            `${l.id} ${s.title}, ${k.does}: the demo presses ${Math.min(...presses)} to ${Math.max(...presses)}`,
          );
        }
      });
  },
  'a small collection offers no sorting or folders'() {
    is(plan(many(SORT_FROM - 1)), {canSort: false, canGroup: false, sort: 'painted', group: 'none'}, 'plan');
  },
  'sorting comes first, then folders'() {
    is(plan(many(SORT_FROM), {sort: 'name'}), {canSort: true, canGroup: false, sort: 'name', group: 'none'}, 'some');
    is(plan(many(FOLDERS_FROM)), {canSort: true, canGroup: true, sort: 'painted', group: 'month'}, 'many');
    is(plan(many(FOLDERS_FROM), {group: 'folder'}).group, 'folder', 'chosen group');
  },
  'a folder in use keeps its control'() {
    is(plan([{...many(1)[0], folder: 'A'}]).canGroup, true, 'canGroup');
  },
  'sorts by date and by name'() {
    const r = many(11);
    is(arrange(r, {sort: 'painted', group: 'none'}, nameOf)[0].records[0].id, '10', 'newest');
    is(
      arrange(r, {sort: 'name', group: 'none'}, nameOf)[0]
        .records.map(x => x.id)
        .slice(0, 3),
      ['0', '1', '2'],
      'names, 2 before 10',
    );
  },
  'groups by month, newest first'() {
    const r = [
      {...many(1)[0], updated: day(2026, 2, 5)},
      {...many(1)[0], updated: day(2026, 4, 1)},
      {...many(1)[0], updated: day(2026, 2, 9)},
    ];
    is(
      arrange(r, {sort: 'painted', group: 'month'}, nameOf).map(s => s.records.length),
      [1, 2],
      'sizes',
    );
  },
  'paintings without a folder come last'() {
    const r = many(3);
    r[0].folder = 'Lakes';
    is(
      arrange(r, {sort: 'painted', group: 'folder'}, nameOf).map(s => s.title),
      ['Lakes', 'No folder'],
      'folders',
    );
  },
  async 'a painting from before the new mixing keeps its colours, on more pixels'() {
    const old = [0.05, 1, 5.88],
      size = {width: 6, height: 4},
      back = await unpack({colour: Float32Array.from({length: 72}, (_, i) => old[i % 3]), thick: new Float32Array(24).fill(0.5)}, size);
    ok(back && back.thick.length === 24 * canvas.CANVAS.density ** 2, 'number of pixels');
    ok(
      back.thick.every(t => Math.abs(t - 0.5) < 1e-5),
      'thickness',
    );
    const seen = old.map(a => Math.round(255 * (1.055 * Math.exp(-a) ** (1 / 2.4) - 0.055)));
    for (let i = 0; i < back.colour.length; i += 3) is(rgb([...back.colour.subarray(i, i + 3)] as Rgb), seen, 'colour');
  },
  'enlarging mixes neighbours by how much paint there is'() {
    const {colour, thick} = enlarge({colour: Float32Array.of(1, 1, 1, 5, 5, 5), thick: Float32Array.of(1, 0)}, 2, 2);
    ok(
      [1, 0.75, 0.25, 0].every((t, i) => Math.abs(thick[i] - t) < 1e-5),
      `thickness ${thick}`,
    );
    ok(Math.abs(colour[3] - 1) < 1e-3 && Math.abs(colour[6] - 1) < 1e-3 && Math.abs(colour[9] - 5) < 1e-3, `colour ${colour}`);
  },
  async 'stored paint comes back as it was'() {
    const size = {width: 10, height: 5},
      pixels = size.width * size.height * canvas.CANVAS.density ** 2,
      from = {
        colour: Float32Array.from({length: pixels * 3}, () => Math.random() * 13.4),
        thick: Float32Array.from({length: pixels}, () => Math.random() * 2.3),
        medium: null as Float32Array | null,
        dry: null,
      };
    const packed = await pack(toStore(from));
    ok(packed, 'this browser cannot pack');
    for (const stored of [toStore(from), packed]) {
      const back = await unpack(stored, size);
      ok(back, 'it was not read');
      ok(
        back.colour.every((v, i) => Math.abs(v - from.colour[i]) < 0.0002) &&
          back.thick.every((v, i) => Math.abs(v - from.thick[i]) < 0.0001),
        'values changed',
      );
      is(await unpack(stored, {width: 9, height: 5}), null, 'paint of the wrong size');
    }
  },
  async 'clear medium is stored, and versions that do not know it refuse the painting'() {
    const size = {width: 10, height: 5},
      pixels = size.width * size.height * canvas.CANVAS.density ** 2,
      from = {
        colour: new Float32Array(pixels * 3).fill(2),
        thick: new Float32Array(pixels).fill(0.5),
        medium: Float32Array.from({length: pixels}, () => Math.random()),
        dry: null,
      },
      dry = {colour: new Uint16Array(pixels * 3).fill(7), height: new Uint16Array(pixels).fill(9)};
    for (const layer of [null, dry]) {
      const loose = toStore({...from, dry: layer}),
        packed = await pack(loose);
      ok(packed, 'this browser cannot pack');
      is(await pack(packed), null, 'packed twice');
      for (const stored of [loose, packed]) {
        const back = await unpack(stored, size, layer ?? undefined);
        ok(
          back?.medium?.every((v, i) => Math.abs(v - from.medium[i]) < 1e-4),
          'medium changed',
        );
        is(!!back?.dry, !!layer, 'dry paint');
        if (layer) is(await unpack(stored, size), null, 'opened without its dry paint');
        ok(!('thick' in stored) && !('onDry' in stored) && stored.packed, 'an older version would open it, or write over it');
      }
    }
    ok('thick' in toStore({...from, medium: new Float32Array(pixels)}), 'a painting without medium is stored in a new way');
  },
  async 'dry paint comes back exactly, and a painting without its dry paint is not opened'() {
    const size = {width: 10, height: 5},
      pixels = size.width * size.height * canvas.CANVAS.density ** 2,
      dry = {
        colour: Uint16Array.from({length: pixels * 3}, () => Math.random() * 65535),
        height: Uint16Array.from({length: pixels}, () => Math.random() * 65535),
      },
      stored = toStore({colour: new Float32Array(pixels * 3).fill(2), thick: new Float32Array(pixels).fill(0.5), medium: null, dry}),
      [packed, packedDry] = [await pack(stored), await packDry(dry)];
    ok(packed && packedDry, 'this browser cannot pack');
    is(await pack(packed), null, 'packed twice');
    is(await packDry(packedDry), null, 'dry paint packed twice');
    for (const [wet, layer] of [
      [stored, dry],
      [packed, packedDry],
    ] as const) {
      const back = await unpack(wet, size, layer);
      ok(back?.dry, 'it was not read');
      ok(back.dry.colour.every((v, i) => v === dry.colour[i]) && back.dry.height.every((v, i) => v === dry.height[i]), 'dry paint changed');
      ok(
        back.thick.every(t => Math.abs(t - 0.5) < 1e-4),
        'wet paint changed',
      );
      is(await unpack(wet, size), null, 'opened without its dry paint');
      is(await unpack(wet, size, {colour: dry.colour, height: dry.height.subarray(1)}), null, 'dry paint of the wrong size');
      // what versions before 2.0.0 look at: they refuse paint without `thick`, and pack paint without `packed`
      ok(!('thick' in wet) && wet.packed, 'an older version would open it, or write over it');
    }
  },
};
