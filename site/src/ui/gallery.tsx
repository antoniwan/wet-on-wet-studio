import {useEffect, useLayoutEffect, useReducer, useRef, useState, type FocusEvent, type KeyboardEvent} from 'react';
import {GROUPS, NAME_LENGTH, PICKER_FROM, SORTS} from '../data/paintings.ts';
import type {Settings} from '../data/storage.ts';
import {lessonName} from '../lessons/index.ts';
import {arrange, folders, plan, type Section} from '../saves/arrange.ts';
import {sizeOf, type PaintingRecord} from '../saves/library.ts';
import {keysOf} from '../typed.ts';
import {IconButton} from './components/button.tsx';
import {useStudio} from './context.ts';
import {ratioOf} from './numbers.ts';
import {useRefocus} from './use-refocus.ts';
import {useWatch} from './use-watch.ts';

const date = (time: number) => new Date(time).toLocaleDateString(undefined, {day: 'numeric', month: 'long', year: 'numeric'});
const nameOf = (record: PaintingRecord) => record.name || lessonName(record.lesson);

const LONGEST_PRESS = 1000; // ms to wait for a button to be let go

/** The picture of a painting. It is read only when it comes near the screen. */
function Picture({record}: {record: PaintingRecord}) {
  const {id, updated} = record,
    {library} = useStudio().studio.keeper,
    image = useRef<HTMLImageElement>(null),
    [url, setUrl] = useState<string>();
  useEffect(() => {
    let wanted = true;
    const near = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        near.disconnect();
        library.picture(id).then(
          found => {
            if (wanted && found) setUrl(found);
          },
          () => {},
        );
      },
      {root: image.current!.closest('#paintings'), rootMargin: '400px'},
    );
    near.observe(image.current!);
    return () => {
      wanted = false;
      near.disconnect();
    };
  }, [library, id, updated]);
  return <img ref={image} data-picture={id} src={url} alt="" {...sizeOf(record)} />;
}

interface TextFieldProps {
  value: string;
  /** Called when the visitor has finished typing. Gives false if the text was not kept. */
  onCommit: (value: string) => Promise<boolean>;
  data: Record<`data-${string}`, string>;
  className?: string;
  label?: string;
  placeholder?: string;
  list?: string;
  autoFocus?: boolean;
}
/** A text that is kept when the field loses the focus. Enter leaves the field. */
function TextField({value, onCommit, data, label, ...rest}: TextFieldProps) {
  const commit = async ({currentTarget: field}: FocusEvent<HTMLInputElement>) => {
    const text = field.value.trim();
    field.value = text;
    if (text !== value && !(await onCommit(text))) field.value = value;
  };
  return <input {...data} {...rest} aria-label={label} defaultValue={value} maxLength={NAME_LENGTH} onBlur={commit} />;
}

type EditField = 'name' | 'folder';
interface EditorProps {
  record: PaintingRecord;
  canGroup: boolean;
  deleting: boolean;
  onEdit: (field: EditField, value: string) => Promise<boolean>;
  onDeleting: (on: boolean) => void;
  onDelete: () => void;
}
function Editor({record, canGroup, deleting, onEdit, onDeleting, onDelete}: EditorProps) {
  const {id, name, folder} = record;
  const field = (key: EditField, label: string, value: string, extra: Partial<TextFieldProps>) => (
    <label>
      {label}
      <TextField key={value} value={value} onCommit={text => onEdit(key, text)} data={{'data-id': id, 'data-field': key}} {...extra} />
    </label>
  );
  return (
    <div className="editor">
      {field('name', 'Name', name, {placeholder: nameOf(record)})}
      {canGroup && field('folder', 'Folder', folder, {placeholder: 'None', list: 'folders'})}
      {deleting ? (
        <div className="row">
          <span>Delete this painting? This cannot be undone.</span>
          <button data-act="really" data-id={id} className="danger" onClick={onDelete}>
            Delete
          </button>
          <button data-act="cancel" autoFocus onClick={() => onDeleting(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <div>
          <button data-act="delete" data-id={id} onClick={() => onDeleting(true)}>
            Delete painting
          </button>
        </div>
      )}
    </div>
  );
}

/** The Paintings screen: every painting, shown whole and as large as the screen allows. Controls appear as the collection
    grows (see saves/arrange.ts for when). */
export function Gallery({onNew, onClose}: {onNew: () => void; onClose: () => void}) {
  const {studio, settings} = useStudio(),
    {keeper} = studio,
    {library} = keeper,
    dialog = useRef<HTMLDialogElement>(null),
    list = useRef<HTMLDivElement>(null),
    [chosen, setChosen] = useState(() => settings.get('view')),
    [editing, setEditing] = useState<string | null>(null),
    [deleting, setDeleting] = useState(false),
    released = useRef(Promise.resolve()),
    [, redraw] = useReducer((n: number) => n + 1, 0);
  useWatch(keeper);
  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  const focus = useRefocus(list, ['data-act', 'data-id', 'data-field', 'data-folder'], was =>
    was.dataset.act === 'cancel' ? ['[data-act=delete]'] : was.dataset.act === 'really' ? ['[data-act=edit]'] : [],
  );

  // typing and then pressing a button changes the field first: the list may only move once that press has done its work
  const onPress = () => {
    released.current = new Promise(ok => {
      setTimeout(ok, LONGEST_PRESS);
      for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => setTimeout(ok), {once: true});
    });
  };
  const change = async (work: Promise<void>) => {
    let kept = true;
    try {
      await work;
      studio.say('');
    } catch {
      studio.say('That change was not saved', true);
      kept = false;
    }
    await released.current;
    redraw();
    return kept;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
    e.preventDefault(); // or the button that gets the focus is pressed too
    const {id} = e.target.dataset;
    // leaving the field saves it
    if (id) list.current?.querySelector<HTMLElement>(`[data-act="edit"][data-id="${id}"]`)?.focus();
    else e.target.blur();
  };
  const remove = async (id: string) => {
    await studio.deletePainting(id);
    if (library.all.length < PICKER_FROM) dialog.current?.close();
    setEditing(null);
    setDeleting(false);
  };
  const choose = (choice: Settings['view']) => {
    const view = {...settings.get('view'), ...choice};
    settings.set('view', view);
    setChosen(view);
  };

  const records = library.all,
    view = plan(records, chosen);

  const card = (record: PaintingRecord) => {
    const {id} = record,
      name = nameOf(record),
      open = id === keeper.current?.id;
    return (
      <article key={id} style={ratioOf(sizeOf(record))} aria-current={open || undefined}>
        <button
          className="art"
          data-act="open"
          data-id={id}
          aria-label={`Open ${name}`}
          onClick={() => {
            dialog.current?.close();
            studio.openPainting(id);
          }}
        >
          <Picture record={record} />
        </button>
        <div className="caption">
          <span>
            <b>{name}</b>
            <small>
              {date(view.sort === 'started' ? record.created : record.updated)}
              {open ? ' · open' : ''}
            </small>
          </span>
          <button
            data-act="edit"
            data-id={id}
            aria-expanded={editing === id}
            aria-label={`Edit ${name}`}
            onClick={() => {
              setEditing(editing === id ? null : id);
              setDeleting(false);
            }}
          >
            Edit
          </button>
        </div>
        {editing === id && (
          <Editor
            record={record}
            canGroup={view.canGroup}
            deleting={deleting}
            onEdit={(field, value) => change(library.edit(id, {[field]: value}))}
            onDeleting={setDeleting}
            onDelete={() => remove(id)}
          />
        )}
      </article>
    );
  };
  const section = ({title, folder, records}: Section) => (
    <section key={title}>
      {title && (
        <h3>
          {folder ? (
            <TextField
              className="folder"
              label="Folder name"
              value={folder}
              data={{'data-folder': folder}}
              onCommit={async name => (await change(library.renameFolder(folder, name || folder))) && name !== ''}
            />
          ) : (
            title
          )}{' '}
          <span className="note">{records.length}</span>
        </h3>
      )}
      <div className="wall">{records.map(card)}</div>
    </section>
  );

  return (
    <dialog id="gallery" ref={dialog} aria-labelledby="galleryt" onClose={onClose}>
      <div id="gbar">
        <h2 id="galleryt">Paintings</h2>
        <span className="note" id="gcount">
          {records.length} paintings
        </span>
        <label id="gsortl" hidden={!view.canSort}>
          Sort <Choice id="gsort" all={SORTS} value={view.sort} onChange={sort => choose({sort})} />
        </label>
        <label id="ggroupl" hidden={!view.canGroup}>
          Group <Choice id="ggroup" all={GROUPS} value={view.group} onChange={group => choose({group})} />
        </label>
        <button
          id="gnew"
          onClick={() => {
            dialog.current?.close();
            onNew();
          }}
        >
          New<span className="w"> canvas</span>
        </button>
        <IconButton id="gclose" icon="close" label="Close" onClick={() => dialog.current?.close()} />
      </div>
      <div
        id="paintings"
        ref={list}
        data-size={records.length <= 2 ? 'few' : records.length <= 6 ? 'some' : 'many'}
        onPointerDown={e => {
          if (!e.button) onPress();
        }}
        onKeyDown={onKeyDown}
        {...focus}
      >
        <datalist id="folders">
          {folders(records).map(f => (
            <option key={f} value={f} />
          ))}
        </datalist>
        {arrange(records, view, nameOf).map(section)}
      </div>
    </dialog>
  );
}

interface ChoiceProps<K extends string> {
  id: string;
  all: Record<K, string>;
  value: K;
  onChange: (value: K) => void;
}
function Choice<K extends string>({id, all, value, onChange}: ChoiceProps<K>) {
  return (
    <select id={id} value={value} onChange={e => onChange(e.target.value as K)}>
      {keysOf(all).map(key => (
        <option key={key} value={key}>
          {all[key]}
        </option>
      ))}
    </select>
  );
}
