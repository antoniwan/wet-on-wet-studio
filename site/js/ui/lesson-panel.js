import {cssColour, mix} from '../engine/index.js';
import {findLesson, LESSONS} from '../lessons/index.js';
import {FREE} from '../studio/course.js';
import {$, NO_PAINT, onButton} from './dom.js';
import {holdWords, recipe, toolName} from './kit-words.js';

const kitButton = (kit, i) =>
  `<button class="kit" data-k="${i}"><span class="sw" style="background:${kit.mix ? cssColour(mix(kit.mix)) : NO_PAINT}"></span><span>${kit.does}<small class="tool">${[toolName(kit), holdWords(kit)].filter(Boolean).join(', ')}</small><small>${recipe(kit)}</small></span></button>`;

const FREE_TEXT = `<div class="how"><p>There are no steps or guides. Select a brush, tap a colour on the palette to load it, and paint. New canvas lets you choose a white, black or dry canvas.</p>
  <p class="more"><b>Order of work.</b> Paint the sky from light to dark. Paint the land from far to near. Put thin paint over thick paint.</p></div>`;

export const resultPicture = (lesson, index) => `images/steps/${lesson.id}-${index + 1}.jpg`;

/** The parts of a step's text. One shows at a time, and all their names are always visible. */
const TEXTS = [
  [
    'Instructions',
    ({step, index}) =>
      `<p>${step.text}</p>${index > 1 ? '<p class="more"><button data-do="catchup">Paint previous steps</button></p>' : ''}`,
  ],
  [
    'With real paint',
    ({step, lesson}) =>
      `<p>${step.real}</p><p class="more"><a href="print.html?lesson=${lesson.id}" target="_blank">Print this lesson</a></p>`,
  ],
  ['Problems', ({step}) => `<dl>${step.fix.map(([sign, remedy]) => `<dt>${sign}</dt><dd>${remedy}</dd>`).join('')}</dl>`],
  ['Reason', ({step}) => `<p>${step.why}</p>`],
];

function stepText(course, {playing, paused, slow}, {part, showing}) {
  const {lesson, index, step, guides} = course;
  const dots = lesson.steps
    .map(
      (s, i) =>
        `<button data-s="${i}" class="${i === index ? 'now' : i < index ? 'did' : ''}" aria-label="Step ${i + 1}: ${s.title}" title="${s.title}"></button>`,
    )
    .join('');
  const toggle = (action, name, on) => `<button data-do="${action}" aria-pressed="${on}">${name}</button>`;
  const actions = playing
    ? ['<button data-do="stop" class="main">Stop</button>', toggle('pause', 'Pause', paused), toggle('slow', 'Slow', slow)]
    : [
        step.coat && '<button data-do="coat" class="main">Apply liquid white</button>',
        step.demo && '<button data-do="show" class="main">Play demo</button>',
        step.guide.length && toggle('guides', 'Guides', guides),
        step.demo && toggle('result', 'Finished step', showing),
      ].filter(Boolean);
  return `<div class="nav"><button id="prev" ${index ? '' : 'disabled'}>Back</button><div id="steps"><b>${step.title}</b><div id="dots">${dots}</div></div><button id="next" ${index < lesson.steps.length - 1 ? '' : 'disabled'}>Next</button></div>
  <p class="brief">${step.brief}</p>
  <div class="how"><div class="texts" role="group" aria-label="Text to show">${TEXTS.map(([name], i) => `<button data-part="${i}" aria-pressed="${i === part}">${name}</button>`).join('')}</div>
  <div class="scrolls" tabindex="0" role="region" aria-label="${TEXTS[part][0]}">${TEXTS[part][1](course)}</div></div>
  ${step.kits.length ? `<div class="kits scrolls">${step.kits.map(kitButton).join('')}</div>` : ''}
  <div class="row actions">${actions.join('')}<button class="toPalette">Palette</button></div>`;
}

/* The lesson: which painting, which step, what to load, and the demo buttons. */
export function lessonPanel(studio) {
  const {course, player, painting} = studio;
  let choosing = course.isNew,
    part = 0, // which of TEXTS shows
    showing = false, // the picture of the finished step
    wanted = null; // lesson that the dialog asks about

  $('chg').onclick = () => {
    choosing = !choosing;
    draw();
  };
  onButton($('pick'), b => choose(b.dataset.l));
  onButton($('lesson'), b => {
    if (b.dataset.s) go(+b.dataset.s);
    else if (b.dataset.k) studio.takeKit(b.dataset.k);
    else if (b.dataset.part) {
      part = +b.dataset.part;
      draw();
    } else if (b.id === 'prev') go(course.index - 1);
    else if (b.id === 'next') go(course.index + 1);
    else
      ({
        coat: () => studio.newCanvas('white'),
        show: () => studio.showStep(),
        catchup: () => studio.catchUp(),
        stop: () => player.stop(),
        pause: () => player.togglePause(),
        slow: () => player.toggleSlow(),
        guides: () => course.toggleGuides(),
        result: () => showResult(!showing),
      })[b.dataset.do]?.();
  });
  $('dlesson').onclose = () => {
    const answer = $('dlesson').returnValue;
    if (!answer) return;
    choosing = false;
    if (answer === 'new') studio.startLesson(wanted);
    else studio.chooseLesson(wanted);
  };
  $('result').onclick = () => showResult(false);
  let place = '';
  course.subscribe(() => {
    if (place !== (place = `${course.id} ${course.index}`)) {
      part = 0;
      showing = false;
    }
    draw();
  });
  player.subscribe(() => {
    if (player.playing) showing = false;
    draw();
  });
  draw();

  /** Another lesson on a canvas with paint would change which lesson the painting belongs to, so that is asked. */
  function choose(id) {
    if (id !== course.id) player.stop();
    if (id !== course.id && painting.touched) {
      wanted = id;
      $('lessonask').textContent = findLesson(id)?.name ?? 'Free painting';
      $('dlesson').returnValue = '';
      $('dlesson').showModal();
      return;
    }
    choosing = false;
    studio.chooseLesson(id);
  }

  function go(index) {
    studio.goTo(index);
    $('pLesson').scrollTop = 0;
  }

  function showResult(on) {
    showing = on;
    draw();
    studio.say(on ? 'The finished step, painted by the demo. Tap the picture to close it.' : '');
  }

  /** The panel is rebuilt on every change, so the button that had the focus gets it back, or the one in its place. */
  function draw() {
    const was = $('pLesson').contains(document.activeElement) ? document.activeElement : null,
      name = was && ['id', 'data-s', 'data-k', 'data-part', 'data-do', 'data-l'].find(a => was.getAttribute(a)),
      same = name && `[${name}="${was.getAttribute(name)}"]`;
    const card = (id, title, picture) => `<button data-l="${id}" aria-pressed="${id === course.id}">${picture}${title}</button>`;
    $('pick').innerHTML =
      LESSONS.map(l => card(l.id, l.name, `<img src="${l.image}" alt="">`)).join('') + card(FREE, 'Free painting', '<i></i>');
    $('pick').hidden = !choosing;
    $('pLesson').classList.toggle('choosing', choosing);
    $('chg').setAttribute('aria-expanded', choosing);
    $('chg').textContent = course.name + (choosing ? ' ▴' : ' ▾');
    $('lessonname').textContent = course.step ? `Step ${course.index + 1}` : 'Lesson';
    $('where').innerHTML = course.step ? `<small>${course.index + 1} of ${course.lesson.steps.length}</small> ${course.step.title}` : '';
    $('lesson').innerHTML = course.step ? stepText(course, player, {part, showing}) : FREE_TEXT;
    $('result').hidden = !showing;
    if (showing) {
      $('result').src = resultPicture(course.lesson, course.index);
      $('result').alt = `Finished step: ${course.step.title}`;
    }
    if (!was) return;
    const demo = player.playing ? '[data-do="stop"]' : '[data-do="show"]';
    const next = [same, was.dataset.do && demo, '#chg'].filter(Boolean).map(s => $('pLesson').querySelector(s));
    next.find(b => b && !b.disabled && b.offsetParent)?.focus({preventScroll: true});
  }
}
