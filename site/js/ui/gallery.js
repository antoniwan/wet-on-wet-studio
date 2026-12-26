import {CANVAS} from '../data/canvas.js';
import {GROUPS, NAME_LENGTH, PICKER_FROM, SORTS} from '../data/paintings.js';
import {arrange, folders, plan} from '../saves/arrange.js';
import {lessonName} from '../lessons/index.js';
import {$, escape, onButton, rebuild} from './dom.js';

const date = time => new Date(time).toLocaleDateString(undefined, {day: 'numeric', month: 'long', year: 'numeric'});
const options = (all, chosen) =>
  Object.entries(all)
    .map(([key, label]) => `<option value="${key}" ${key === chosen ? 'selected' : ''}>${label}</option>`)
    .join('');
const nameOf = record => record.name || lessonName(record.lesson);

const LONGEST_PRESS = 1000; // ms to wait for a button to be let go

/* The Paintings screen: every painting, shown whole and as large as the screen allows. Controls appear as the collection grows
   (see saves/arrange.js for when). */
export function gallery(studio, settings, {askNewCanvas}) {
  const {keeper} = studio,
    {library} = keeper,
    dialog = $('gallery'),
    list = $('paintings');
  let editing = null,
    deleting = false;

  // pictures are read only when they come near the screen
  const near = new IntersectionObserver(
    entries => {
      for (const {isIntersecting, target} of entries)
        if (isIntersecting) {
          near.unobserve(target);
          library.picture(target.dataset.picture).then(
            url => {
              if (url) target.src = url;
            },
            () => {},
          );
        }
    },
    {root: list, rootMargin: '400px'},
  );

  $('open').onclick = async () => {
    await keeper.save();
    await library.refresh().catch(() => {}); // the list as it was is still usable
    editing = null;
    draw();
    dialog.showModal();
    list.scrollTop = 0;
  };
  $('gclose').onclick = () => dialog.close();
  $('gnew').onclick = () => {
    dialog.close();
    askNewCanvas();
  };
  for (const [id, key] of [
    ['gsort', 'sort'],
    ['ggroup', 'group'],
  ])
    $(id).onchange = () => {
      settings.set('view', {...settings.get('view'), [key]: $(id).value});
      draw();
    };

  onButton(list, async b => {
    const {id, act} = b.dataset;
    if (act === 'open') {
      dialog.close();
      await studio.openPainting(id);
    } else if (act === 'edit') {
      editing = editing === id ? null : id;
      deleting = false;
      draw();
      list.querySelector(`[data-id="${id}"][data-field="name"]`)?.focus();
    } else if (act === 'delete') {
      deleting = true;
      draw();
      list.querySelector('[data-act=cancel]').focus();
    } else if (act === 'cancel') {
      deleting = false;
      draw();
      list.querySelector('[data-act=delete]').focus();
    } else if (act === 'really') {
      editing = null;
      deleting = false;
      await studio.deletePainting(id);
      if (library.all.length < PICKER_FROM) dialog.close();
      else {
        draw();
        list.querySelector('[data-act=edit]').focus();
      }
    }
  });
  // typing and then pressing a button changes the field first: the list may only be rebuilt once that press has done its work
  let released = Promise.resolve();
  list.addEventListener('pointerdown', e => {
    if (e.button) return;
    released = new Promise(ok => {
      setTimeout(ok, LONGEST_PRESS);
      for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => setTimeout(ok), {once: true});
    });
  });
  list.addEventListener('change', async e => {
    const {id, field, folder} = e.target.dataset,
      value = e.target.value.trim();
    try {
      if (folder) await library.renameFolder(folder, value || folder);
      else if (field) await library.edit(id, {[field]: value});
      studio.say('');
    } catch {
      studio.say('That change was not saved', true);
    }
    await released;
    draw();
  });
  list.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.matches('input')) return;
    e.preventDefault(); // or the button that gets the focus is pressed too
    const {id} = e.target.dataset;
    // leaving the field saves it
    if (id) list.querySelector(`[data-act="edit"][data-id="${id}"]`).focus();
    else e.target.blur();
  });
  keeper.subscribe(button);
  button();

  /** With a single painting there is nothing to pick from, so there is no button either. */
  function button() {
    $('open').hidden = library.all.length < PICKER_FROM;
  }

  function draw() {
    rebuild(list, ['data-act', 'data-id', 'data-field', 'data-folder'], build);
  }

  function build() {
    const records = library.all,
      view = plan(records, settings.get('view')),
      sections = arrange(records, view, nameOf);
    near.disconnect();
    $('gcount').textContent = `${records.length} paintings`;
    $('gsort').innerHTML = options(SORTS, view.sort);
    $('gsortl').hidden = !view.canSort;
    $('ggroup').innerHTML = options(GROUPS, view.group);
    $('ggroupl').hidden = !view.canGroup;
    list.dataset.size = records.length <= 2 ? 'few' : records.length <= 6 ? 'some' : 'many';
    list.innerHTML =
      `<datalist id="folders">${folders(records)
        .map(f => `<option value="${escape(f)}">`)
        .join('')}</datalist>` + sections.map(s => section(s, view)).join('');
    for (const img of list.querySelectorAll('img')) near.observe(img);
  }

  function section({title, folder, records}, view) {
    const heading = folder
      ? `<input class="folder" data-folder="${escape(folder)}" value="${escape(folder)}" aria-label="Folder name" maxlength="${NAME_LENGTH}">`
      : escape(title);
    return `<section>${title ? `<h3>${heading} <span class="note">${records.length}</span></h3>` : ''}<div class="wall">${records.map(r => card(r, view)).join('')}</div></section>`;
  }

  function card(record, view) {
    const {id} = record,
      name = escape(nameOf(record)),
      open = id === keeper.current?.id;
    return `<article ${open ? 'aria-current="true"' : ''}><button class="art" data-act="open" data-id="${id}" aria-label="Open ${name}"><img data-picture="${id}" alt="" width="${CANVAS.width}" height="${CANVAS.height}"></button>
      <div class="caption"><span><b>${name}</b><small>${date(view.sort === 'started' ? record.created : record.updated)}${open ? ' · open' : ''}</small></span><button data-act="edit" data-id="${id}" aria-expanded="${editing === id}" aria-label="Edit ${name}">Edit</button></div>
      ${editing === id ? editor(record, view) : ''}</article>`;
  }

  function editor({id, name, folder}, view) {
    const field = (key, label, value, extra) =>
      `<label>${label}<input data-id="${id}" data-field="${key}" value="${escape(value)}" maxlength="${NAME_LENGTH}" ${extra}></label>`;
    return `<div class="editor">${field('name', 'Name', name, `placeholder="${escape(nameOf(library.get(id)))}"`)}${view.canGroup ? field('folder', 'Folder', folder, 'list="folders" placeholder="None"') : ''}
      ${deleting ? `<div class="row"><span>Delete this painting? This cannot be undone.</span><button data-act="really" data-id="${id}" class="danger">Delete</button><button data-act="cancel">Cancel</button></div>` : `<div><button data-act="delete" data-id="${id}">Delete painting</button></div>`}</div>`;
  }
}
