import {cssColour, LIQUID, mix, PAINTS, TOOLS} from '../engine/index.js';
import {LESSONS} from '../lessons/index.js';
import {FREE} from '../studio/course.js';
import {$, NO_PAINT, onButton} from './dom.js';

const TRACE = 0.2; // less than this many parts reads as "a touch"

function recipe({mix: parts, thin}) {
  if (!parts) return 'No paint';
  const names = Object.entries(parts).map(
    ([key, n], _, all) =>
      (key === LIQUID ? 'Liquid white' : PAINTS[key].name) + (all.length < 2 ? '' : n < TRACE ? ' (a touch)' : ' ×' + n),
  );
  return names.join(', ') + (thin && !parts[LIQUID] ? ', thinned' : '');
}
const kitButton = (kit, i) =>
  `<button class="kit" data-k="${i}"><span class="sw" style="background:${kit.mix ? cssColour(mix(kit.mix)) : NO_PAINT}"></span><span>${kit.does}<small>${TOOLS[kit.tool].name}. ${recipe(kit)}</small></span></button>`;

const FREE_TEXT = `<div class="how"><h2>Free painting</h2><p>There are no steps or guides. Select a brush, tap a colour on the palette to load it, and paint. New canvas lets you choose a white, black or dry canvas.</p>
  <p class="why"><b>Order of work.</b> Paint the sky from light to dark. Paint the land from far to near. Put thin paint over thick paint.</p></div>`;

function stepText({lesson, index, step, guides}, playing) {
  const dots = lesson.steps
    .map(
      (s, i) =>
        `<button data-s="${i}" class="${i === index ? 'now' : i < index ? 'did' : ''}" aria-label="Step ${i + 1}: ${s.title}" title="${s.title}"></button>`,
    )
    .join('');
  const actions = playing
    ? '<button data-do="stop" class="main">Stop</button>'
    : [
        step.coat && '<button data-do="coat" class="main">Apply liquid white</button>',
        step.demo && '<button data-do="show" class="main">Play demo</button>',
        index > 1 && '<button data-do="catchup">Paint previous steps</button>',
      ]
        .filter(Boolean)
        .join('');
  return `<div class="nav"><button id="prev" ${index ? '' : 'disabled'}>Back</button><div id="steps"><b>${step.title}</b><div id="dots">${dots}</div></div><button id="next" ${index < lesson.steps.length - 1 ? '' : 'disabled'}>Next</button></div>
  <div class="how"><h2>${step.title}</h2><p>${step.text}</p>
  <p class="why"><b>Reason.</b> ${step.why}</p><p class="why"><b>With real paint.</b> ${step.real}</p></div>
  ${step.kits.length ? `<div class="kits"><h3>Load brush</h3>${step.kits.map(kitButton).join('')}</div>` : ''}
  <div class="row actions">${actions}${step.guide.length ? `<button data-do="guides" aria-pressed="${guides}">Guides</button>` : ''}</div>`;
}

/* The lesson: which painting, which step, what to load, and the demo buttons. */
export function lessonPanel(studio) {
  const {course, player} = studio;
  let choosing = course.isNew;

  $('chg').onclick = () => {
    choosing = !choosing;
    draw();
  };
  onButton($('pick'), b => {
    choosing = false;
    studio.chooseLesson(b.dataset.l);
  });
  onButton($('lesson'), b => {
    if (b.dataset.s) go(+b.dataset.s);
    else if (b.dataset.k) studio.takeKit(b.dataset.k);
    else if (b.id === 'prev') go(course.index - 1);
    else if (b.id === 'next') go(course.index + 1);
    else
      ({
        coat: () => studio.newCanvas('white'),
        show: () => studio.showStep(),
        catchup: () => studio.catchUp(),
        stop: () => player.stop(),
        guides: () => course.toggleGuides(),
      })[b.dataset.do]();
  });
  course.subscribe(draw);
  player.subscribe(draw);
  draw();

  function go(index) {
    studio.goTo(index);
    $('pLesson').scrollTop = 0;
  }

  function draw() {
    const card = (id, name, picture) => `<button data-l="${id}" aria-pressed="${id === course.id}">${picture}${name}</button>`;
    $('pick').innerHTML =
      LESSONS.map(l => card(l.id, l.name, `<img src="${l.image}" alt="">`)).join('') + card(FREE, 'Free painting', '<i></i>');
    $('pick').hidden = !choosing;
    $('pLesson').classList.toggle('choosing', choosing);
    $('chg').setAttribute('aria-expanded', choosing);
    $('chg').textContent = course.name + (choosing ? ' ▴' : ' ▾');
    $('lessonname').textContent = course.step ? `Step ${course.index + 1}` : 'Lesson';
    $('where').textContent = course.step ? `Step ${course.index + 1} of ${course.lesson.steps.length}` : '';
    $('lesson').innerHTML = course.step ? stepText(course, player.playing) : FREE_TEXT;
  }
}
