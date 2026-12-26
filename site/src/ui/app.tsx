import {useCallback, useEffect, useState} from 'react';
import type {StudioApp} from '../create-studio.ts';
import {BrushSettings} from './brush-settings.tsx';
import {BrushSummary} from './brush-summary.tsx';
import {StudioContext} from './context.ts';
import {HelpDialog, NewCanvasDialog, NotSavedDialog, PictureDialog} from './dialogs.tsx';
import {Easel} from './easel.tsx';
import {Gallery} from './gallery.tsx';
import {Header} from './header.tsx';
import {LessonPanel} from './lesson-panel.tsx';
import {PalettePanel} from './palette-panel.tsx';
import {savePicture, type Picture} from './save-picture.ts';
import {useFinishedStep} from './use-finished-step.ts';
import {useShortcuts} from './use-shortcuts.ts';

/** On a wide screen the brush, the palette and the lesson are all on screen. On a compact one they share the space below
    the canvas: the palette, unless the brush settings or the lesson are open. css/layout.css decides which screens are
    compact. */
type View = 'palette' | 'brush' | 'lesson';
type Open = 'help' | 'new' | 'unsaved' | 'paintings';

/** The whole page. It holds only what belongs to the interface: which view, which dialog, and whether colours show as greys. */
export function App({app}: {app: StudioApp}) {
  const {studio, stage} = app,
    {keeper, painting, course, say} = studio,
    [view, setView] = useState<View>(course.isNew ? 'lesson' : 'palette'),
    [open, setOpen] = useState<Open | null>(null),
    [picture, setPicture] = useState<Picture | null>(null),
    [values, setValues] = useState(false),
    result = useFinishedStep(studio);
  const toggleValues = useCallback(() => setValues(on => !on), []);
  useShortcuts(studio, toggleValues);
  useEffect(() => {
    document.body.classList.toggle('values', values);
  }, [values]);
  useEffect(stage.refresh, [stage, view]); // the drawings can have another size now

  const toggle = (name: View) => () => setView(view === name ? 'palette' : name),
    showPalette = () => setView('palette'),
    close = (name: Open) => () => setOpen(now => (now === name ? null : now)); // another dialog may have opened from it
  const save = async () => setPicture(await savePicture(studio));
  const openPaintings = async () => {
    await keeper.save();
    await keeper.library.refresh().catch(() => {}); // the list as it was is still usable
    setOpen('paintings');
  };
  const retry = async () => {
    if (await keeper.retry()) say('Saved');
  };

  return (
    <StudioContext value={app}>
      <Header
        lessonShown={view === 'lesson'}
        onLesson={toggle('lesson')}
        onUnsaved={() => setOpen('unsaved')}
        onPaintings={openPaintings}
        onNew={() => setOpen('new')}
        onSave={save}
      />
      <main id="app" data-show={view}>
        <Easel resultShown={result.shown} onHideResult={() => result.show(false)} />
        <div id="bench">
          <BrushSummary settingsShown={view === 'brush'} onSettings={toggle('brush')} />
          <BrushSettings onPalette={showPalette} />
          <PalettePanel values={values} onValues={toggleValues} />
        </div>
        <LessonPanel resultShown={result.shown} onResult={result.show} onPalette={showPalette} onHelp={() => setOpen('help')} />
      </main>
      {open === 'help' && <HelpDialog onClose={close('help')} />}
      {open === 'new' && <NewCanvasDialog hasPaint={painting.touched} onChoose={kind => studio.newCanvas(kind)} onClose={close('new')} />}
      {open === 'unsaved' && <NotSavedDialog reason={keeper.unsaved} onRetry={retry} onPicture={save} onClose={close('unsaved')} />}
      {open === 'paintings' && <Gallery onNew={() => setOpen('new')} onClose={close('paintings')} />}
      {picture && <PictureDialog picture={picture} onClose={() => setPicture(null)} />}
    </StudioContext>
  );
}
