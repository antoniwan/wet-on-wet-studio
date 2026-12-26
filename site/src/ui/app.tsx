import {useCallback, useEffect, useState} from 'react';
import type {StudioApp} from '../create-studio.ts';
import {findLesson} from '../lessons/index.ts';
import {BrushSettings} from './brush-settings.tsx';
import {BrushSummary} from './brush-summary.tsx';
import {StudioContext} from './context.ts';
import {HelpDialog, NotSavedDialog, PictureDialog} from './dialogs.tsx';
import {Easel} from './easel.tsx';
import {Gallery} from './gallery.tsx';
import {Header} from './header.tsx';
import {LessonPanel} from './lesson-panel.tsx';
import {PalettePanel} from './palette-panel.tsx';
import {ratioOf} from './numbers.ts';
import {savePicture, type Picture} from './save-picture.ts';
import {StartScreen, type Beginning} from './start-screen.tsx';
import {useFinishedStep} from './use-finished-step.ts';
import {useShortcuts} from './use-shortcuts.ts';
import {useWatch} from './use-watch.ts';
import {useWide} from './use-wide.ts';

/** On a wide screen the brush, the palette and the lesson are all on screen. On a compact one they share the space below
    the canvas: the palette, unless the brush settings or the lesson are open. css/layout.css decides which screens are
    compact. */
type View = 'palette' | 'brush' | 'lesson';
type Open = 'help' | 'new' | 'unsaved' | 'paintings';

/** The whole page. It holds only what belongs to the interface: which view, which panels and dialog are open, zen mode, and
    whether colours show as greys. */
export function App({app}: {app: StudioApp}) {
  const {studio, stage, settings} = app,
    {keeper, painting, course, say} = studio,
    [view, setView] = useState<View>(course.isNew ? 'lesson' : 'palette'),
    [open, setOpen] = useState<Open | null>(() => (course.isNew && settings.get('current') == null ? 'new' : null)),
    [picture, setPicture] = useState<Picture | null>(null),
    [values, setValues] = useState(false),
    [zen, setZen] = useState(false),
    [panels, setPanels] = useState(() => settings.get('panels')),
    wide = useWide(),
    result = useFinishedStep(studio);
  const toggleValues = useCallback(() => setValues(on => !on), []);
  const toggleZen = useCallback(() => {
    setZen(on => !on);
    setView('palette');
  }, []);
  const leaveZen = useCallback(() => setZen(false), []);
  useShortcuts(studio, {toggleValues, toggleZen, leaveZen});
  useEffect(() => {
    document.body.classList.toggle('values', values);
  }, [values]);
  useWatch(painting); // its size
  useEffect(stage.refresh, [stage, view, zen, panels]); // the drawings can have another size now

  const toggle = (name: View) => () => setView(view === name ? 'palette' : name),
    closed = (name: keyof typeof panels) => wide && !zen && !panels[name],
    togglePanel = (name: keyof typeof panels) => () => {
      const now = {...panels, [name]: !panels[name]};
      settings.set('panels', now);
      setPanels(now);
    },
    showPalette = () => setView('palette'),
    close = (name: Open) => () => setOpen(now => (now === name ? null : now)); // another dialog may have opened from it
  const save = async () => setPicture(await savePicture(studio));
  const begin = ({id, kind, size}: Beginning) => {
    setView(findLesson(id) ? 'lesson' : 'palette');
    studio.begin(id, kind, size);
  };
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
        zen={zen}
        onZen={toggleZen}
        lessonShown={view === 'lesson'}
        onLesson={toggle('lesson')}
        onUnsaved={() => setOpen('unsaved')}
        onPaintings={openPaintings}
        onNew={() => setOpen('new')}
        onSave={save}
      />
      <main
        id="app"
        style={ratioOf(painting.surface)}
        data-show={view}
        data-upright={painting.surface.height > painting.surface.width || undefined}
        data-lesson={closed('lesson') ? 'closed' : undefined}
        data-brush={closed('brush') ? 'closed' : undefined}
        data-zen={zen || undefined}
      >
        <Easel resultShown={result.shown} onHideResult={() => result.show(false)} />
        <div id="bench">
          <BrushSummary
            settingsShown={view === 'brush'}
            onSettings={closed('brush') ? togglePanel('brush') : toggle('brush')}
            closed={closed('brush')}
            onToggle={togglePanel('brush')}
          />
          <BrushSettings zen={zen} onPalette={showPalette} />
          <PalettePanel values={values} onValues={toggleValues} />
        </div>
        <LessonPanel
          closed={closed('lesson')}
          onToggle={togglePanel('lesson')}
          resultShown={result.shown}
          onResult={result.show}
          onPalette={showPalette}
          onHelp={() => setOpen('help')}
        />
      </main>
      {open === 'help' && <HelpDialog onClose={close('help')} />}
      {open === 'new' && <StartScreen onBegin={begin} onPaintings={openPaintings} onClose={close('new')} />}
      {open === 'unsaved' && <NotSavedDialog reason={keeper.unsaved} onRetry={retry} onPicture={save} onClose={close('unsaved')} />}
      {open === 'paintings' && <Gallery onNew={() => setOpen('new')} onClose={close('paintings')} />}
      {picture && <PictureDialog picture={picture} onClose={() => setPicture(null)} />}
    </StudioContext>
  );
}
