import {useLayoutEffect, useReducer, useRef, useState, type FocusEvent, type KeyboardEvent} from 'react';
import {GROUPS, NAME_LENGTH, SORTS} from '../data/paintings.ts';
import type {Settings} from '../data/storage.ts';
import {lessonName} from '../lessons/index.ts';
import {arrange, folders, plan, type Section} from '../saves/arrange.ts';
import {sizeOf, type PaintingRecord} from '../saves/library.ts';
import {keysOf} from '../typed.ts';
import {Button, IconButton} from './components/button.tsx';
import {Field} from './components/field.tsx';
import {useStudio} from './context.ts';
import {ratioOf} from './numbers.ts';
import {DeletePaintingDialog, EditPaintingDialog} from './painting-dialogs.tsx';
import {PaintingPicture} from './painting-picture.tsx';
import {useRefocus} from './use-refocus.ts';
import {useWatch} from './use-watch.ts';

const date = (time: number) => new Date(time).toLocaleDateString(undefined, {day: 'numeric', month: 'long', year: 'numeric'});
const nameOf = (record: PaintingRecord) => record.name || lessonName(record.lesson);

const LONGEST_PRESS = 1000; // ms to wait for a button to be let go

/** The name of a folder, as a heading that can be edited. It is kept when the field loses the focus.
    @param onRename gives false if the name was not kept */
function FolderName({folder, onRename}: {folder: string; onRename: (name: string) => Promise<boolean>}) {
  const commit = async ({currentTarget: field}: FocusEvent<HTMLInputElement>) => {
    const name = field.value.trim();
    field.value = name;
    if (name !== folder && !(name && (await onRename(name)))) field.value = folder;
  };
  return (
    <input className="folder" aria-label="Folder name" data-folder={folder} defaultValue={folder} maxLength={NAME_LENGTH} onBlur={commit} />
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
    [asked, setAsked] = useState<{id: string; about: 'edit' | 'delete'} | null>(null),
    released = useRef(Promise.resolve()),
    [, redraw] = useReducer((n: number) => n + 1, 0);
  useWatch(keeper);
  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  const focus = useRefocus(list, ['data-act', 'data-id', 'data-folder'], () => ['[data-act=edit]']);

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
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.target.blur(); // leaving the field saves it
  };
  const remove = async (id: string) => {
    await studio.deletePainting(id);
    if (!library.all.length) dialog.current?.close();
    redraw();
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
          <PaintingPicture record={record} />
        </button>
        <div className="caption">
          <span>
            <b>{name}</b>
            <small>
              {date(view.sort === 'started' ? record.created : record.updated)}
              {open ? ' · open' : ''}
            </small>
          </span>
          <Button kind="quiet" data-act="edit" data-id={id} aria-label={`Edit ${name}`} onClick={() => setAsked({id, about: 'edit'})}>
            Edit
          </Button>
        </div>
      </article>
    );
  };
  const section = ({title, folder, records}: Section) => (
    <section key={title}>
      {title && (
        <h3>
          {folder ? <FolderName folder={folder} onRename={name => change(library.renameFolder(folder, name))} /> : title}{' '}
          <span className="note">{records.length}</span>
        </h3>
      )}
      <div className="wall">{records.map(card)}</div>
    </section>
  );

  const record = records.find(r => r.id === asked?.id);
  const answered = (answer: string) => {
    setAsked(null);
    if (answer && asked) {
      if (asked.about === 'edit') setAsked({...asked, about: 'delete'});
      else remove(asked.id);
    }
  };

  return (
    <>
      <dialog id="gallery" ref={dialog} aria-labelledby="galleryt" onClose={onClose}>
        <div id="gbar">
          <h2 id="galleryt">Paintings</h2>
          <span className="note" id="gcount">
            {records.length === 1 ? '1 painting' : `${records.length} paintings`}
          </span>
          {view.canSort && (
            <Field label="Sort" inline>
              <Choice id="gsort" all={SORTS} value={view.sort} onChange={sort => choose({sort})} />
            </Field>
          )}
          {view.canGroup && (
            <Field label="Group" inline>
              <Choice id="ggroup" all={GROUPS} value={view.group} onChange={group => choose({group})} />
            </Field>
          )}
          <Button
            id="gnew"
            icon="new"
            onClick={() => {
              dialog.current?.close();
              onNew();
            }}
          >
            New<span className="w"> canvas</span>
          </Button>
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
          {!records.length && (
            <p className="note">
              {keeper.ready
                ? 'No paintings yet. A painting is saved here when you start one.'
                : keeper.unsaved || 'The paintings are still loading.'}
            </p>
          )}
          {arrange(records, view, nameOf).map(section)}
        </div>
      </dialog>
      {record && asked?.about === 'edit' && (
        <EditPaintingDialog
          record={record}
          unnamed={lessonName(record.lesson)}
          folders={view.canGroup ? folders(records) : null}
          onSave={text => library.edit(record.id, text)}
          onClose={answered}
        />
      )}
      {record && asked?.about === 'delete' && <DeletePaintingDialog record={record} name={nameOf(record)} onClose={answered} />}
    </>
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
