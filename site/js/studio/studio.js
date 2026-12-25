import {demoOps} from '../lessons/demo.js';
import {Course} from './course.js';
import {DIP, Hand} from './hand.js';
import {Painting, STARTS} from './painting.js';
import {Palette} from './palette.js';
import {Player} from './player.js';

/* Everything the painter can do, in one place. The page calls these; nothing in here knows about buttons.
   `say` shows a short message. `keeper` is attached by main.js, because saving needs the studio to exist first. */
export class Studio {
  constructor({canvas, palette, settings, say}) {
    this.say = say;
    this.painting = new Painting(canvas);
    this.palette = new Palette(palette);
    this.painting.start('white');
    this.hand = new Hand(settings);
    this.course = new Course(settings);
    this.player = new Player(this.painting);
    this.#takeFirstKit();
  }

  undo() {
    this.player.stop();
    this.painting.undo();
  }
  redo() {
    if (!this.player.playing) this.painting.redo();
  }

  wash() {
    this.hand.wash();
    this.say('Brush washed and dried');
  }

  /** Loads the brush from the palette. False where there is no paint. */
  takePaint(x, y) {
    if (this.player.playing) return true;
    const {brush} = this.hand,
      paint = this.palette.take(x, y, DIP, brush.room);
    if (paint) this.hand.load(paint);
    return paint != null;
  }

  /** What is painting now: the demo's brush while one plays, otherwise the brush in hand. */
  get inUse() {
    const {hand, player} = this,
      at = player.brush && player.at;
    if (at) return {brush: player.brush, press: at.press, part: at.part, angle: at.angle};
    return {brush: hand.brush, press: hand.pressure, part: hand.part, angle: hand.angle ?? 0};
  }

  /** A new canvas. The one on the easel is saved first, never painted over. */
  async newCanvas(kind) {
    this.player.stop();
    const kept = this.painting.touched;
    if (await this.keeper.setAside()) {
      this.painting.start(kind);
      this.say(STARTS[kind].says + (kept ? '. The previous painting is saved in Paintings.' : ''));
    }
  }

  async openPainting(id) {
    this.player.stop();
    const record = await this.keeper.open(id);
    if (record) this.course.choose(record.lesson, record.step);
  }

  async deletePainting(id) {
    const wasOpen = id === this.keeper.current?.id;
    if (wasOpen) this.player.stop();
    const record = await this.keeper.remove(id);
    if (wasOpen && record) this.course.choose(record.lesson, record.step);
  }

  /** Another tab may have painted on this painting while this one was in the background. */
  returnToTab() {
    return this.keeper.catchUp(() => !this.player.playing);
  }

  goTo(index) {
    this.player.stop();
    this.course.goTo(index);
    this.#takeFirstKit();
  }
  chooseLesson(id) {
    if (id === this.course.id) {
      this.course.choose(id, this.course.index);
      return;
    }
    this.player.stop();
    this.course.choose(id);
    this.#takeFirstKit();
  }
  takeKit(i) {
    if (!this.player.playing) this.hand.take(this.course.step.kits[i]);
  }

  showStep() {
    const {lesson, index, step} = this.course;
    this.player.play(demoOps(lesson, index), {
      caption: 'Playing demo',
      onDone: () => {
        this.hand.take(step.kits[0]);
        this.say('Demo finished. Undo removes it.');
      },
    });
  }
  catchUp() {
    const {lesson, index} = this.course,
      ops = [];
    for (let i = 0; i < index; i++) ops.push(...demoOps(lesson, i));
    this.player.play(ops, {caption: 'Painting the previous steps', instant: true, onDone: () => this.say('Previous steps painted')});
  }

  #takeFirstKit() {
    const kit = this.course.step?.kits[0];
    if (kit) this.hand.take(kit);
  }
}
