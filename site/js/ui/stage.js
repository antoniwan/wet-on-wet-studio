import {TOOLS} from '../engine/index.js';
import {$} from './dom.js';
import {trace} from './guides.js';

/* Draws what is on the easel: the paint, and over it the guide marks and the brush outline. */
export class Stage {
  #frame = 0;

  constructor(studio) {
    this.studio = studio;
    this.pointer = null; // {surface, x, y, angle} while the brush is over something
    this.onDraw = () => {};
    this.overCanvas = this.#layer('over', studio.painting.surface);
    this.overPalette = this.#layer('pover', studio.palette.surface);
  }

  #layer(id, surface) {
    const element = $(id);
    element.width = surface.width;
    element.height = surface.height;
    return {element, ctx: element.getContext('2d'), surface};
  }

  /** Redraws on the next frame, however often it is called. */
  refresh = () => {
    this.#frame ||= requestAnimationFrame(() => {
      this.#frame = 0;
      this.draw();
    });
  };

  draw = () => {
    const {studio, overCanvas, overPalette, pointer} = this,
      {player, course, hand} = studio;
    for (const l of [overCanvas, overPalette]) {
      l.surface.render();
      l.ctx.clearRect(0, 0, l.surface.width, l.surface.height);
    }
    if (course.guides && !player.playing) for (const guide of course.step?.guide ?? []) this.#guide(trace(guide));
    if (player.playing) {
      if (player.at) this.#outline(overCanvas, player.at);
    } else if (pointer) {
      const angle = hand.angle ?? (TOOLS[hand.tool].follow ? (pointer.angle ?? 0) : 0);
      this.#outline(pointer.surface === overCanvas.surface ? overCanvas : overPalette, {
        ...pointer,
        angle,
        tool: hand.tool,
        part: hand.part,
      });
    }
    this.onDraw();
  };

  /** Canvas px per screen px, so lines look the same width at any size. */
  #scale({element, surface}) {
    return surface.width / (element.clientWidth || surface.width);
  }

  #guide({line, dots, solid}) {
    const {ctx: g} = this.overCanvas,
      s = this.#scale(this.overCanvas);
    if (dots) {
      for (const [colour, radius] of [
        ['#fffd', 5.5],
        ['#c01f4a', 3.5],
      ]) {
        g.fillStyle = colour;
        for (const p of dots) {
          g.beginPath();
          g.arc(...p, radius * s, 0, 7);
          g.fill();
        }
      }
      return;
    }
    const [a, b] = line.slice(-2),
      t = Math.atan2(b[1] - a[1], b[0] - a[0]),
      head = 14 * s;
    g.lineJoin = g.lineCap = 'round';
    for (const [colour, width, dash] of [
      ['#fffd', solid ? 4 : 5.5, []],
      ['#c01f4a', solid ? 2 : 2.6, solid ? [] : [13 * s, 9 * s]],
    ]) {
      g.strokeStyle = colour;
      g.lineWidth = width * s;
      g.setLineDash(dash);
      g.beginPath();
      line.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(b[0] - head * Math.cos(t - 0.5), b[1] - head * Math.sin(t - 0.5));
      g.lineTo(...b);
      g.lineTo(b[0] - head * Math.cos(t + 0.5), b[1] - head * Math.sin(t + 0.5));
      g.stroke();
    }
  }

  #outline(layer, {x, y, angle, tool, part}) {
    const g = layer.ctx,
      s = this.#scale(layer),
      T = TOOLS[tool];
    const w = T.width * (part === 'corner' ? 0.35 : 1),
      full = Math.max(T.depth, 5),
      d = part === 'edge' ? Math.max(4, full * 0.25) : full;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.beginPath();
    if (T.shape === 'oval') g.ellipse(0, 0, w / 2 + 1, d / 2 + 1, 0, 0, 7);
    else if (T.shape === 'fan' && part !== 'corner') {
      g.moveTo(-w / 2, 11);
      g.quadraticCurveTo(0, -20, w / 2, 11);
      g.quadraticCurveTo(0, -6, -w / 2, 11);
    } else g.rect(-w / 2, -d / 2, w, d);
    for (const [colour, width] of [
      ['#fffc', 3.4],
      ['#111', 1.5],
    ]) {
      g.strokeStyle = colour;
      g.lineWidth = width * s;
      g.stroke();
    }
    g.restore();
  }
}
