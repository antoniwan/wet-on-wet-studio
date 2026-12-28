import type {ToolPart} from '../data/hold.ts';
import type {Kit} from '../data/lessons/common.ts';
import {TOOLS, type ToolId} from '../data/tools.ts';
import {Brush, canHold, isStick, type BrushPaint, type PaintSample} from '../engine/index.ts';
import {isReadyOnly} from '../lessons/index.ts';
import {Observable} from '../observable.ts';
import type {SettingsStore} from './settings.ts';
import {groupsWith, knownTools} from './tool-row.ts';

/** Load added by one tap on the palette. */
export const DIP = 0.32;
/** With only a corner of the tool, a tap takes this share of a load: for strong paints. */
export const SMALL_DIP = 1 / 8;

/** Below this level a brush is almost empty. */
export const NEARLY_EMPTY = 0.2;
const USED_UP = 0.5; // of the last load. A small load begins below NEARLY_EMPTY, and is not used up yet

/** The paint of a brush before and after a stroke. */
export interface Held {
  brush: Brush;
  before: BrushPaint;
  after: BrushPaint | null; // null until the stroke ends
  was: object;
}
/** Some paint, and how much of a load it is. */
export interface PaintLoad extends PaintSample {
  amount: number;
}

/** What the hand holds, to be kept for the next visit. A key stands for one of the states that undo compares. */
export interface HandState {
  tool: ToolId;
  part: ToolPart;
  angle: number | null;
  /** position among the kits of the step, or -1 */
  kit: number;
  lastLoad: BrushPaint | null;
  /** missing in records from before 3.11.0 */
  washed?: boolean;
  brushes: {tool: ToolId; paint: BrushPaint; key: string | null}[];
}

/* What the painter is holding: which tool, how it is held, and what paint is on it. */
export class Hand extends Observable {
  tool: ToolId = 'two';
  part: ToolPart = 'full';
  angle: number | null = null; // radians, or null: the tool decides
  pressure: number;
  kit: Kit | null = null; // the lesson kit in use: what to aim for
  mixing: boolean; // the learner mixes and washes, instead of taking up a finished mix
  live: {press: number; angle: number} | null = null; // during a stroke
  #settings: SettingsStore;
  #chosen: readonly ToolId[]; // for the row of tools
  #needed: readonly ToolId[] = []; // by the open lesson: they are in the row too
  #groups = groupsWith(new Set());
  #lastOf = new Map<number, ToolId>(); // per group: the tool that was in the hand last
  #brushes: Partial<Record<ToolId, Brush>> = {};
  #lastLoad: BrushPaint | null = null; // the brush as it was when last loaded, for Reload
  #washed = false; // since it was last loaded: then it is clean on purpose
  #states = new WeakMap<Brush, object>(); // per brush: a token for the paint it holds now, so that undo knows if it is still the same

  constructor(settings: SettingsStore) {
    super();
    this.#settings = settings;
    this.pressure = settings.get('press') / 100;
    this.mixing = settings.get('mix');
    this.#chosen = knownTools(settings.get('tools'));
  }

  /** The tools to choose from: the visitor's own choice, what the lesson needs, and the one in the hand. The same object
      until one of them changes. */
  get groups() {
    const shown = new Set([...this.#chosen, ...this.#needed, this.tool]);
    if (this.#groups.some(({tools}) => tools.some(id => !shown.delete(id))) || shown.size)
      this.#groups = groupsWith(new Set([...this.#chosen, ...this.#needed, this.tool]));
    return this.#groups;
  }
  get chosen() {
    return this.#chosen;
  }
  /** Puts other tools in the row. If the one in the hand is not among them, takes one of the same group. */
  setOut(tools: readonly ToolId[]) {
    const group = this.groups.findIndex(({tools}) => tools.includes(this.tool));
    this.#chosen = knownTools(tools);
    this.#settings.set('tools', this.#chosen);
    const row = [...this.#chosen, ...this.#needed];
    if (!row.includes(this.tool)) this.pick(groupsWith(new Set(row))[group].tools[0] ?? row[0]);
    else this.notify();
  }
  /** The tools of the open lesson. */
  need(tools: readonly ToolId[]) {
    if (tools.join() === this.#needed.join()) return;
    this.#needed = tools;
    this.notify();
  }

  get brush() {
    return this.brushOf(this.tool);
  }
  brushOf(tool: ToolId) {
    return (this.#brushes[tool] ??= new Brush(tool));
  }
  get canReload() {
    return this.#lastLoad != null;
  }

  /** Has painting used up most of the last load? Not after a wash, and not for the handle, which needs none. */
  get ranLow() {
    if (!this.#lastLoad || this.#washed || this.part === 'handle') return false;
    const {load} = this.#lastLoad,
      loaded = load.reduce((sum, v) => sum + v, 0) / load.length;
    return this.brush.level() < Math.min(NEARLY_EMPTY, loaded * USED_UP);
  }

  pick(tool: ToolId) {
    if (tool !== this.tool) {
      if (isStick(tool))
        this.part = 'corner'; // its tip
      else if (isStick(this.tool) || this.part === 'handle') this.part = 'full'; // a brush is taken up to paint
      this.#lastOf.set(
        this.groups.findIndex(group => group.tools.includes(this.tool)),
        this.tool,
      );
      this.tool = tool;
      this.#lastLoad = null;
      this.kit = null;
    }
    if (!canHold(tool, this.part)) this.part = 'full';
    this.notify();
  }
  /** Takes the tool of a group that was used last. If the hand holds one of the group, takes the next, or the one before. */
  pickFrom(group: number, back = false) {
    const {tools} = this.groups[group],
      at = tools.indexOf(this.tool),
      last = this.#lastOf.get(group);
    if (!tools.length) return;
    if (at >= 0) this.pick(tools[(at + (back ? tools.length - 1 : 1)) % tools.length]);
    else this.pick(last && tools.includes(last) ? last : tools[0]);
  }
  hold(part: ToolPart) {
    if (!canHold(this.tool, part)) return;
    this.part = part;
    this.notify();
  }
  turn(angle: number | null) {
    this.angle = angle;
    this.notify();
  }
  press(pressure: number) {
    this.pressure = pressure;
    this.#settings.set('press', Math.round(pressure * 100));
    this.notify();
  }

  /** Takes up a lesson kit: right tool, washed, loaded. When the learner mixes, only the right tool. */
  take(kit: Kit) {
    if (this.part === 'handle') this.part = 'full';
    this.pick(kit.tool);
    this.kit = kit;
    if (!this.mixing || isReadyOnly(kit)) {
      this.brush.prepare(kit);
      this.#lastLoad = kit.mix ? this.brush.snapshot() : null;
      this.#washed = false;
      this.#changed();
    }
    this.notify();
  }
  /** No kit: free painting, or a step without one. */
  leaveKit() {
    this.kit = null;
    this.notify();
  }
  setMixing(on: boolean) {
    this.mixing = on;
    this.#settings.set('mix', on);
    this.notify();
  }
  /** The mix to aim for, {paintKey: parts}, or null. */
  get target() {
    return this.mixing && this.kit?.mix && !isReadyOnly(this.kit) ? this.kit.mix : null;
  }

  /* A stroke. begin() gives the record that undo and redo use to give the brush its paint back. They do so only if
     the brush was not washed or loaded since, because that was the painter's own choice. */
  begin(press: number): Held {
    this.live = {press, angle: this.angle ?? 0};
    const {brush} = this;
    if (!this.#states.has(brush)) this.#changed();
    return {brush, before: brush.snapshot(), after: null, was: this.#states.get(brush)!};
  }
  /** The stroke in progress has moved on. Does not notify: the page redraws on every move anyway. */
  move(press: number, angle: number | null) {
    this.live = {press, angle: angle ?? this.angle ?? 0};
  }
  finish(held: Held) {
    this.live = null;
    held.after = held.brush.snapshot();
    this.#states.set(held.brush, held);
    return held;
  }
  /** Ends a stroke that did not count. */
  cancel(held: Held) {
    this.live = null;
    held.brush.restore(held.before);
  }
  putBack(held: Held) {
    if (this.#states.get(held.brush) !== held) return;
    held.brush.restore(held.before);
    this.#states.set(held.brush, held.was);
    this.notify();
  }
  putForward(held: Held) {
    if (!held.after || this.#states.get(held.brush) !== held.was) return;
    held.brush.restore(held.after);
    this.#states.set(held.brush, held);
    this.notify();
  }
  #changed() {
    this.#states.set(this.brush, {});
  }

  /** @param kits of the step that is open   @param keyOf gives the key of a state */
  state(kits: Kit[] = [], keyOf: (state: object) => string): HandState {
    const {tool, part, angle} = this,
      brushes = Object.values(this.#brushes).map(brush => {
        const state = this.#states.get(brush);
        return {tool: brush.id, paint: brush.snapshot(), key: state ? keyOf(state) : null};
      });
    return {tool, part, angle, kit: this.kit ? kits.indexOf(this.kit) : -1, lastLoad: this.#lastLoad, washed: this.#washed, brushes};
  }
  restore({tool, part, angle, kit, lastLoad, washed, brushes}: HandState, kits: Kit[] = [], stateOf: (key: string) => object) {
    if (tool in TOOLS) this.tool = tool; // a newer version may have stored a tool that this one does not have
    this.part = part;
    this.angle = angle;
    this.kit = kits[kit] ?? null;
    this.#lastLoad = lastLoad;
    for (const {tool, paint, key} of brushes) {
      if (!(tool in TOOLS)) continue;
      const brush = this.brushOf(tool);
      brush.restore(paint);
      this.#states.set(brush, key ? stateOf(key) : {});
    }
    this.#washed = washed ?? this.brush.clean;
    this.notify();
  }

  /** Mixes paint from the palette into the brush. */
  load(paint: PaintLoad) {
    this.brush.add(paint, paint.amount);
    this.#lastLoad = this.brush.snapshot();
    this.#washed = false;
    this.#changed();
    this.notify();
  }
  wash() {
    this.brush.wash();
    this.#washed = true;
    this.#changed();
    this.notify();
  }
  reload() {
    if (this.#lastLoad) {
      this.brush.restore(this.#lastLoad);
      this.#washed = false;
      this.#changed();
      this.notify();
    }
  }
  /** After mixing on the palette: what is on the brush now is what Reload brings back. */
  rememberLoad() {
    this.live = null;
    this.#changed();
    this.#washed = false;
    this.#lastLoad = this.brush.clean ? null : this.brush.snapshot();
    this.notify();
  }
}
