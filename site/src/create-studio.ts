import {Keeper} from './saves/keeper.ts';
import {Library} from './saves/library.ts';
import {settings} from './saves/settings.ts';
import {Studio} from './studio/studio.ts';
import {PointerPainter} from './ui/pointer.ts';
import {Stage} from './ui/stage.ts';
import {Toast} from './ui/toast.ts';

/* Puts together everything that works without React: the state, saving, the canvases and painting on them. Call it once. */
export function createStudio() {
  const toast = new Toast(),
    {say} = toast,
    canvas = document.createElement('canvas'),
    palette = document.createElement('canvas');
  canvas.id = 'cv';
  canvas.ariaLabel = 'Painting canvas';
  palette.id = 'pal';
  palette.ariaLabel = 'Mixing palette';

  const studio = new Studio<Keeper>({canvas, palette, settings, say}),
    {painting, hand, course, player} = studio;
  studio.keeper = new Keeper({library: new Library(), painting, course, settings, say});

  const stage = new Stage(studio);
  for (const part of [painting, hand, course]) part.subscribe(stage.refresh);

  let caption = '';
  const showCaption = () => {
    if (player.caption !== caption) say((caption = player.caption), true);
  };
  player.subscribe(() => {
    stage.pointer = null;
    showCaption();
    stage.refresh();
  });
  player.onFrame = () => {
    stage.draw();
    showCaption();
  };

  const pointers = new PointerPainter(studio, stage);
  pointers.attach(canvas, painting.surface, {
    onEnd: held => studio.endStroke(held),
    onCancel: () => painting.cancel(),
    onStart: () => {
      if (studio.strokeAdvice) say(studio.strokeAdvice);
    },
  });
  pointers.attach(palette, studio.palette.surface, {
    onEnd: () => studio.endMixing(),
    onTap: (x, y) => studio.takePaint(x, y),
  });

  addEventListener('visibilitychange', () => {
    if (document.hidden) studio.keeper.save();
    else studio.returnToTab();
  });
  addEventListener('focus', () => studio.returnToTab()); // two windows side by side are both visible

  return {studio, stage, settings, toast};
}
export type StudioApp = ReturnType<typeof createStudio>;
