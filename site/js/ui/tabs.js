import {$, onButton, press} from './dom.js';

/* Must match the media query in css/layout.css. On a wide screen the brushes are always out, so only Lesson and Paint
   are tabs. On a compact one, Brushes and Palette are tabs too. */
const COMPACT = matchMedia('(max-width:940px),(max-height:520px)');

export function tabs(onChange) {
  const show = name => {
    if (!COMPACT.matches) name = {brush: 'lesson', palette: 'paint'}[name] ?? name;
    $('app').dataset.show = name;
    press($('tabs'), b => b.dataset.tab === name);
    onChange();
  };
  onButton($('tabs'), b => show(b.dataset.tab));
  COMPACT.addEventListener('change', () => show($('app').dataset.show));
  show('lesson');
}
