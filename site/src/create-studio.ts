import {Keeper} from './saves/keeper.ts';
import {Library} from './saves/library.ts';
import {Session} from './saves/session.ts';
import {settings} from './saves/settings.ts';
import {Board} from './engine/index.ts';
import {Studio} from './studio/studio.ts';
import {HoverLabel} from './ui/hover-label.ts';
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

  const studio = new Studio<Keeper>({canvas, palette, settings, say}),
    {painting, hand, course, player} = studio,
    mixing = studio.palette.surface;
  mixing.board = Board.for(mixing);
  mixing.solid = settings.get('palette3d');
  // the palette has a canvas for each view, and the page contains one of them at a time
  const views = mixing.board ? [palette, mixing.board.element] : [palette];
  for (const view of views) {
    view.id = 'pal';
    view.ariaLabel = 'Mixing palette';
  }
  studio.keeper = new Keeper({library: new Library(), painting, course, settings, say});

  const session = new Session({painting, hand, course, player, palette: studio.palette, keeper: studio.keeper});

  const stage = new Stage(studio);
  if (mixing.board) mixing.board.onRestore = stage.refresh;
  for (const part of [painting, hand, course]) part.subscribe(stage.refresh);
  painting.onReplace = () => stage.zoom.reset();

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
    zoom: stage.zoom,
    onStart: () => {
      stage.preview.hide();
      if (studio.strokeAdvice) say(studio.strokeAdvice);
    },
  });
  for (const view of views)
    pointers.attach(view, mixing, {
      onStart: () => studio.canMix(),
      onEnd: () => studio.endMixing(),
      onTap: (x, y) => studio.takePaint(x, y),
    });

  new HoverLabel();

  addEventListener('visibilitychange', () => {
    if (document.hidden) studio.keeper.save().then(() => session.save());
    else studio.returnToTab();
  });
  addEventListener('focus', () => studio.returnToTab()); // two windows side by side are both visible

  /** Opens what was on the easel at the last visit, with the brush, the palette and the undo history as they were. */
  const open = async () => {
    const reading = session.read(), // meanwhile, because the painting is what matters
      untouched = await studio.openLast(),
      kept = await reading;
    await session.start(kept, untouched());
    stage.refresh();
  };

  return {studio, stage, settings, toast, open};
}
export type StudioApp = ReturnType<typeof createStudio>;
