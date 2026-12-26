/* Puts the layers together: engine < lessons < studio < saves < ui. Nothing imports from a layer after its own. */
import {Keeper} from './saves/keeper.js';
import {Library} from './saves/library.js';
import {settings} from './saves/settings.js';
import {Studio} from './studio/studio.js';
import {brushPanel} from './ui/brush-panel.js';
import {$} from './ui/dom.js';
import {gallery} from './ui/gallery.js';
import {header} from './ui/header.js';
import {lessonPanel} from './ui/lesson-panel.js';
import {palettePanel} from './ui/palette-panel.js';
import {PointerPainter} from './ui/pointer.js';
import {shortcuts} from './ui/shortcuts.js';
import {Stage} from './ui/stage.js';
import {say} from './ui/toast.js';
import {views} from './ui/views.js';

const studio = new Studio({canvas: $('cv'), palette: $('pal'), settings, say});
const {painting, palette, hand, course, player} = studio;
const canvas = painting.surface;

const picture = () => {
  canvas.render();
  return canvas.element.toDataURL('image/jpeg', 0.9);
};
studio.keeper = new Keeper({library: new Library(), painting, course, settings, picture, say});

const stage = new Stage(studio);
const brushView = brushPanel(studio),
  paletteView = palettePanel(studio, stage);
stage.onDraw = () => {
  brushView.draw();
  paletteView.describe();
};
const refresh = () => stage.refresh();
for (const part of [painting, hand, course]) part.subscribe(refresh);

let caption = '';
const showCaption = () => {
  if (player.caption !== caption) say((caption = player.caption), true);
};
player.subscribe(() => {
  stage.pointer = null;
  showCaption();
  refresh();
});
player.onFrame = () => {
  stage.draw();
  showCaption();
};

const pointers = new PointerPainter(studio, stage);
pointers.attach($('cv'), canvas, {
  onEnd: held => painting.commit(hand.finish(held)),
  onCancel: () => painting.cancel(),
  warn: () => {
    if (hand.brush.level() < 0.015 && (!hand.kit || hand.kit.mix)) say('The brush is clean. It moves wet paint but adds none.');
    else if (hand.tool === 'liner' && hand.brush.level() > 0.1 && hand.brush.thin < 0.3)
      say('This paint is too thick for the liner. Add liquid white from the palette to thin it.');
  },
});
pointers.attach($('pal'), palette.surface, {
  onEnd: () => {
    palette.surface.span = null;
    palette.used();
    paletteView.use();
    hand.rememberLoad();
  },
  onTap: (x, y) => studio.takePaint(x, y),
});

header(studio);
lessonPanel(studio);
gallery(studio, settings);
shortcuts(studio);
views(course.isNew ? 'lesson' : 'palette', refresh);
new ResizeObserver(refresh).observe($('frame'));

addEventListener('visibilitychange', () => {
  if (document.hidden) studio.keeper.save();
  else studio.returnToTab();
});
addEventListener('focus', () => studio.returnToTab()); // two windows side by side are both visible
studio.keeper.begin();
