import {$} from './dom.js';

/* Undo, redo, new canvas, help and saving a picture. On claude.ai a page may not download by itself, so the host is asked. */
export function header(studio) {
  const {painting, player, course, keeper} = studio;
  let host = null;
  window.claude?.use?.('downloads').then(
    d => {
      host = d;
    },
    () => {},
  );

  $('undo').onclick = () => studio.undo();
  $('redo').onclick = () => studio.redo();
  $('new').onclick = () => {
    $('newnote').textContent = painting.touched ? 'The current painting stays saved.' : 'Choose a surface.';
    $('dnew').returnValue = '';
    $('dnew').showModal();
  };
  $('dnew').onclose = () => {
    if ($('dnew').returnValue) studio.newCanvas($('dnew').returnValue);
  };
  $('unsaved').onclick = () => {
    $('unsavednote').textContent = keeper.unsaved;
    $('dunsaved').returnValue = '';
    $('dunsaved').showModal();
  };
  $('dunsaved').onclose = async () => {
    if ($('dunsaved').returnValue === 'picture') savePicture();
    if ($('dunsaved').returnValue === 'again' && (await keeper.save())) studio.say('Saved');
  };
  keeper.subscribe(() => ($('unsaved').hidden = !keeper.unsaved));
  $('save').onclick = savePicture;
  $('help').onclick = () => $('dhelp').showModal();

  const history = () => {
    $('undo').disabled = !painting.canUndo || player.playing;
    $('redo').disabled = !painting.canRedo || player.playing;
  };
  painting.subscribe(history);
  player.subscribe(history);
  history();

  async function savePicture() {
    painting.surface.render();
    const url = painting.surface.element.toDataURL('image/png'); // not toBlob: it can stall here
    const filename =
      (keeper.current?.name || course.name)
        .replace(/[^\p{L}\p{N} _-]/gu, '')
        .trim()
        .replace(/\s+/g, '-')
        .toLowerCase() + '.png';
    if (host) {
      const bytes = Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0));
      try {
        await host.save({filename, data: new Blob([bytes], {type: 'image/png'})});
        return;
      } catch (e) {
        if (/declin|cancel|denied/i.test((e?.code || '') + (e?.message || ''))) return;
      }
    }
    $('shot').src = $('download').href = url;
    $('download').download = filename;
    $('dshot').showModal();
  }
}
