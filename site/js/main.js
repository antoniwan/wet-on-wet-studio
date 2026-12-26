/* Puts the layers together: data < engine < lessons < studio < saves < ui. Nothing imports from a layer after its own. */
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

studio.keeper = new Keeper({library: new Library(), painting, course, settings, say});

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
pointers.attach($('cv'), painting.surface, {
  onEnd: held => studio.endStroke(held),
  onCancel: () => painting.cancel(),
  onStart: () => {
    if (studio.strokeAdvice) say(studio.strokeAdvice);
  },
});
pointers.attach($('pal'), palette.surface, {
  onEnd: () => {
    studio.endMixing();
    paletteView.use();
  },
  onTap: (x, y) => studio.takePaint(x, y),
});

const {askNewCanvas} = header(studio);
lessonPanel(studio);
gallery(studio, settings, {askNewCanvas});
shortcuts(studio, paletteView);
views(course.isNew ? 'lesson' : 'palette', refresh);
new ResizeObserver(refresh).observe($('frame'));

addEventListener('visibilitychange', () => {
  if (document.hidden) studio.keeper.save();
  else studio.returnToTab();
});
addEventListener('focus', () => studio.returnToTab()); // two windows side by side are both visible
studio.keeper.begin();
