import {$} from './dom.js';

/* On a wide screen the brush, the palette and the lesson are all on screen. On a compact one they share the space below
   the canvas: the palette, unless the brush settings or the lesson are open. css/layout.css decides which screens are
   compact. */
export function views(first, onChange) {
  const show = name => {
    $('app').dataset.show = name;
    $('toBrush').setAttribute('aria-pressed', name === 'brush');
    $('toLesson').setAttribute('aria-pressed', name === 'lesson');
    onChange();
  };
  const toggle = name => () => show($('app').dataset.show === name ? 'palette' : name);
  $('toBrush').onclick = toggle('brush');
  $('toLesson').onclick = toggle('lesson');
  // on the parent, because the lesson panel rebuilds its own Palette button
  $('app').addEventListener('click', e => {
    if (e.target.closest('.toPalette')) show('palette');
  });
  show(first);
}
