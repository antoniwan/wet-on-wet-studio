import type {ToolPart} from '../data/hold.ts';
import type {VarnishId} from '../data/varnish.ts';
import {CHARCOAL, TOOL_ORDER, type ToolId} from '../data/tools.ts';
import {isCloth, isStick, type Brush} from '../engine/index.ts';
import {CANVAS, LESSON_START, STARTS, type Size, type StartKey} from '../data/canvas.ts';
import {LIQUID, MEDIUM, type Mix, type PaintKey} from '../data/paints.ts';
import {demoOps, type Op} from '../lessons/demo.ts';
import {keysOf} from '../typed.ts';
import {Course} from './course.ts';
import {DIP, Hand, SMALL_DIP, type Held} from './hand.ts';
import {Painting} from './painting.ts';
import {Palette} from './palette.ts';
import {Player} from './player.ts';
import {savedPalettes, savedToolSets, type SavedSets} from './saved-sets.ts';
import type {Say, SettingsStore} from './settings.ts';

/** What the studio needs from saving. saves/keeper.ts does it. */
export interface PaintingKeeper {
  readonly busy: boolean;
  readonly current: Place | null;
  begin(): Promise<Place | null>;
  setAside(): Promise<boolean>;
  open(id: string): Promise<Place | null>;
  remove(id: string): Promise<Place | null>;
  loadNewer(idle: () => boolean): Promise<void>;
  placeChanged(): void;
}
/** A saved painting, and the lesson and step that it belongs to. */
interface Place {
  id: string;
  lesson: string;
  step: number;
  reached?: number;
}
/** A brush and how it is held. */
export interface BrushInUse {
  brush: Brush;
  press: number;
  part: ToolPart;
  angle: number;
}
interface StudioParts {
  canvas: HTMLCanvasElement;
  palette: HTMLCanvasElement;
  settings: SettingsStore;
  say: Say;
}

const LINE_BRUSHES: readonly ToolId[] = ['rigger', 'liner6', 'liner']; // they paint with thinned paint

const paintsOf = (mixes: Mix[]) =>
  [...new Set(mixes.flatMap(mix => keysOf(mix)))].filter((key): key is PaintKey => key !== LIQUID && key !== MEDIUM);

/* Everything the painter can do, in one place. The page calls these; nothing in here knows about buttons.
   `say` shows a short message. `keeper` is attached by create-studio.ts, because saving needs the studio to exist first. */
export class Studio<K extends PaintingKeeper = PaintingKeeper> {
  keeper!: K;
  readonly say: Say;
  readonly painting: Painting;
  readonly palette: Palette;
  readonly savedPalettes: SavedSets<'palettes'>;
  readonly savedToolSets: SavedSets<'toolsets'>;
  readonly hand: Hand;
  readonly course: Course;
  readonly player: Player;

  constructor({canvas, palette, settings, say}: StudioParts) {
    this.say = say;
    this.painting = new Painting(canvas);
    this.palette = new Palette(palette, settings);
    this.savedPalettes = savedPalettes(settings);
    this.savedToolSets = savedToolSets(settings);
    this.painting.start(LESSON_START);
    this.hand = new Hand(settings);
    this.course = new Course(settings);
    this.player = new Player(this.painting);
    this.hand.need(this.lessonTools ?? []);
    this.course.subscribe(() => this.hand.need(this.lessonTools ?? []));
    this.#takeFirstKit();
  }

  /** While the keeper changes paintings, nothing else may change the canvas or the lesson. */
  get #swapping() {
    return this.keeper.busy;
  }

  /** Undo and redo also give the brush the paint it had, so that a stroke can be tried again with the same load.
      Not during a stroke: its paint is not an undo step yet. */
  undo() {
    if (this.hand.live || this.#swapping) return;
    this.player.stop();
    const held = this.painting.undo();
    if (held) this.hand.putBack(held);
  }
  redo() {
    if (this.player.playing || this.hand.live || this.#swapping) return;
    const held = this.painting.redo();
    if (held) this.hand.putForward(held);
  }

  /** Something worth saying before a stroke with this brush, or nothing. */
  get strokeAdvice() {
    const {brush, kit, tool, part} = this.hand;
    if (isCloth(tool) || part === 'handle')
      return this.painting.surface.wet
        ? ''
        : `There is no wet paint on the canvas. The ${part === 'handle' ? 'handle' : 'rag'} does not change dry paint.`;
    if (this.painting.surface.varnish) return 'New paint removes the varnish. Undo brings it back.';
    if (isStick(tool)) {
      const {most} = CHARCOAL;
      return this.painting.surface.thick.some(v => v > most * 1.05)
        ? `${brush.tool.name} leaves no mark on wet paint. Dry the paint first.`
        : '';
    }
    if (brush.clean && (!kit || kit.mix)) return 'The brush is clean. It moves wet paint but adds none.';
    if (LINE_BRUSHES.includes(tool) && brush.level() > 0.1 && brush.thin < 0.3)
      return 'This paint is too thick for this brush. Add liquid white or clear medium from the palette to thin it.';
    return '';
  }
  /** After a stroke on the canvas. @param held from Hand.begin */
  endStroke(held: Held) {
    this.course.paint();
    this.painting.commit(this.hand.finish(held));
  }
  /** After a stroke or a tap on the palette. */
  endMixing() {
    this.palette.used();
    this.hand.rememberLoad();
  }

  /** Lets all paint on the canvas dry, so that the next layer does not mix with it. */
  dryCanvas() {
    if (this.player.playing || this.hand.live || this.#swapping) return;
    this.say(this.painting.dryOut() ? 'The paint is dry. New paint does not mix with it.' : 'There is no wet paint on the canvas.');
  }

  /** Varnishes the finished painting, or takes the varnish off with null. False if that is not possible now. */
  varnish(kind: VarnishId | null) {
    if (this.player.playing || this.hand.live || this.#swapping) return false;
    this.painting.setVarnish(kind);
    return true;
  }

  wash() {
    if (isStick(this.hand.tool) || isCloth(this.hand.tool)) return;
    this.hand.wash();
    this.say('Brush washed and dried');
  }

  /** Can the tool in hand be used on the palette? If not, says so. */
  canMix() {
    const {tool, brush} = this.hand;
    if (!isStick(tool)) return true;
    this.say(`${brush.tool.name} takes no paint. Select a brush to use the palette.`);
    return false;
  }

  /** Loads the brush from the palette. False where there is no paint. */
  takePaint(x: number, y: number) {
    if (this.player.playing || !this.canMix()) return true;
    if (isCloth(this.hand.tool)) {
      this.say(`${this.hand.brush.tool.name} holds no paint. Select a brush, a knife or the sponge to load paint.`);
      return true;
    }
    const {brush} = this.hand,
      paint = this.palette.take(x, y, DIP * (this.hand.part === 'corner' ? SMALL_DIP : 1), brush.room);
    if (paint) this.hand.load(paint);
    return paint != null;
  }

  /** The paints of a step's mix that are not on the palette, while the learner mixes it. */
  get missingPaints() {
    const {target} = this.hand;
    return target ? paintsOf([target]).filter(key => !this.palette.paints.includes(key)) : [];
  }
  /** The paints that the open lesson uses, or null in free painting. */
  get lessonPaints() {
    const {lesson} = this.course;
    return lesson ? paintsOf(lesson.steps.flatMap(s => s.kits.map(k => k.mix ?? {}))) : null;
  }
  setOutPaints(paints: readonly PaintKey[]) {
    this.palette.setOut(paints);
    this.say('The paints are set out. Restore palette brings the previous ones back.');
  }

  /** The tools that the open lesson uses, in the order of the row, or null in free painting. */
  get lessonTools(): readonly ToolId[] | null {
    const {lesson} = this.course,
      used = lesson?.steps.flatMap(s => s.kits.map(k => k.tool));
    return used ? TOOL_ORDER.filter(id => used.includes(id)) : null;
  }

  setOutTools(tools: readonly ToolId[]) {
    this.hand.setOut(tools);
    this.say('The tools are set out.');
  }

  /** What is painting now: the demo's brush while one plays, otherwise the brush in hand. */
  get inUse(): BrushInUse {
    const {hand, player} = this,
      {brush, at} = player;
    if (brush && at) return {brush, press: at.press, part: at.part, angle: at.angle};
    return {brush: hand.brush, press: hand.live?.press ?? hand.pressure, part: hand.part, angle: hand.live?.angle ?? hand.angle ?? 0};
  }

  /** A new canvas for the same lesson. The one on the easel is saved first, never painted over. */
  async newCanvas(kind: StartKey) {
    this.player.stop();
    const kept = this.painting.touched;
    if (await this.keeper.setAside()) {
      this.painting.start(kind);
      this.course.reached = 0;
      this.say(STARTS[kind].says + (kept ? '. The previous painting is saved in Paintings.' : ''));
    }
  }

  /** At the start of a visit: the last painting, with its own lesson. Another tab may have chosen a different one.
      Gives a function that tells whether the brush and the palette are still as the page made them. */
  async openLast() {
    const {id} = this.course,
      {version} = this.hand,
      record = await this.keeper.begin(),
      untouched = this.hand.version === version;
    if (record && this.course.id === id) {
      if (record.lesson === id) this.course.reached = record.reached ?? record.step;
      else this.#follow(record);
    }
    const now = this.hand.version;
    return () => untouched && this.hand.version === now && !this.hand.live && !this.palette.touched;
  }
  async openPainting(id: string) {
    this.player.stop();
    const record = await this.keeper.open(id);
    if (record) this.#follow(record);
  }

  async deletePainting(id: string) {
    const wasOpen = id === this.keeper.current?.id;
    if (wasOpen) this.player.stop();
    const record = await this.keeper.remove(id);
    if (wasOpen && record) this.#follow(record);
  }

  /** Goes to the lesson and step of a painting. The brush in hand and its paint stay. */
  #follow({lesson, step, reached = step}: Place) {
    const moves = lesson !== this.course.id || step !== this.course.index;
    if (moves) this.course.choose(lesson, step);
    this.course.reached = reached;
    if (moves) this.hand.leaveKit();
  }

  /** Another tab may have painted on this painting while this one was in the background. */
  returnToTab() {
    return this.keeper.loadNewer(() => !this.player.playing);
  }

  goTo(index: number) {
    if (this.#swapping) return;
    this.player.stop();
    this.course.goTo(index);
    this.keeper.placeChanged();
    this.#takeFirstKit();
  }
  /** Another lesson for the canvas on the easel. A canvas of another size cannot be used for a lesson. */
  chooseLesson(id: string) {
    if (id === this.course.id) {
      this.course.choose(id, this.course.index);
      return;
    }
    if (this.#swapping) return;
    this.player.stop();
    this.course.choose(id);
    if (this.course.lesson && !this.painting.fitsLessons) {
      this.begin(id);
      return;
    }
    this.keeper.placeChanged();
    this.#takeFirstKit();
  }
  /** A lesson or free painting on a new canvas. The painting on the easel is saved first, under its own lesson. Lessons
      have one size and one surface. */
  async begin(id: string, kind: StartKey = LESSON_START, size: Size = CANVAS) {
    this.player.stop();
    const kept = this.painting.touched;
    if (!(await this.keeper.setAside())) return;
    this.course.choose(id);
    this.course.reached = 0;
    if (this.course.lesson) this.painting.start(LESSON_START);
    else this.painting.start(kind, size);
    this.#takeFirstKit();
    this.say(STARTS[this.course.lesson ? LESSON_START : kind].says + (kept ? '. The previous painting is saved in Paintings.' : ''));
  }
  takeKit(i: number) {
    const kit = this.course.step?.kits[i];
    if (kit && !this.player.playing) this.hand.take(kit);
  }

  showStep() {
    const {lesson, index, step} = this.course;
    if (!lesson || !step || this.#swapping) return;
    this.course.paint();
    this.player.play(demoOps(lesson, index), {
      caption: 'Playing demo',
      onDone: () => {
        this.hand.take(step.kits[0]);
        this.say('Demo finished. Undo removes it.');
      },
    });
  }
  /** The first of the previous steps that is probably missing on this canvas. */
  get missingFrom() {
    const {index, reached} = this.course;
    return Math.max(1, Math.min(reached, index - 1));
  }
  /** Paints the steps before this one, as one undo step.
      @param from the first of them. The first step of a lesson lays a fresh coat; from a later one, the painting stays below */
  paintPrevious(from = 0) {
    const {lesson, index} = this.course,
      ops: Op[] = [];
    if (!lesson || this.#swapping) return;
    this.course.paint(index);
    for (let i = from; i < index; i++) ops.push(...demoOps(lesson, i));
    this.player.play(ops, {caption: 'Painting the previous steps', instant: true, onDone: () => this.say('Previous steps painted')});
  }

  #takeFirstKit() {
    const kit = this.course.step?.kits[0];
    if (kit) this.hand.take(kit);
    else this.hand.leaveKit();
  }
}
