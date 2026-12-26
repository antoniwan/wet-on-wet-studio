import {SUPPLIES} from '../data/lessons/index.js';
import {LIQUID, PAINTS} from '../data/paints.js';
import {TOOLS} from '../data/tools.js';
import {paintName} from '../engine/index.js';
import {findLesson, LESSONS, resultPicture} from '../lessons/index.js';
import {$} from './dom.js';
import {fixList, recipe, toolAndHold} from './kit-words.js';

/* One lesson as a page to print: what to put out, then every step. print.html loads this and nothing else of the studio. */
const lesson = findLesson(new URLSearchParams(location.search).get('lesson')) ?? LESSONS[0],
  kits = lesson.steps.flatMap(s => s.kits);
const list = items => `<ul class="check">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
const tools = Object.keys(TOOLS).filter(id => kits.some(k => k.tool === id) || lesson.alsoTools?.includes(id)),
  paints = Object.keys(PAINTS).filter(id => kits.some(k => k.mix?.[id]));

const step = (s, i) => `<section><h2>${i + 1}. ${s.title}</h2>
  ${s.demo ? `<img src="${resultPicture(lesson, i)}" alt="">` : ''}
  ${s.kits.length ? `<ul>${s.kits.map(k => `<li><strong>${k.does}.</strong> ${toolAndHold(k)}. ${recipe(k)}.</li>`).join('')}</ul>` : ''}
  <p>${s.text}</p><p><strong>With real paint.</strong> ${s.real}</p>
  <dl>${fixList(s)}</dl>
  <p class="notes">Notes</p></section>`;

document.title = `${lesson.name} - Wet-on-wet studio`;
$('sheet').innerHTML = `<h1>${lesson.name}</h1>
  <p>Mixes are given in parts. Pressure is the setting in the studio: 100% is firm. The studio's colours are approximate, so mix by eye.</p>
  <div class="columns"><div><h2>Brushes and knives</h2>${list(tools.map(id => TOOLS[id].name))}</div>
  <div><h2>Paints</h2>${list([...paints, LIQUID].map(paintName))}</div>
  <div><h2>Also</h2>${list(SUPPLIES)}</div></div>
  ${lesson.steps.map(step).join('')}`;
$('print').onclick = () => print();
