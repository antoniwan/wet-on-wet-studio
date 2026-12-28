import {useRef, useState, type ReactNode} from 'react';
import {NAME_LENGTH} from '../data/paintings.ts';
import {Button, IconButton} from './components/button.tsx';
import {Dialog} from './components/dialog.tsx';

/** A choice of things with a name. */
export interface NamedSet<T> {
  name: string;
  note?: string;
  items: readonly T[];
}
/** Where the visitor's own sets are kept. */
interface Store<T> {
  readonly list: NamedSet<T>[];
  save(set: NamedSet<T>): boolean;
  delete(name: string): void;
}
interface Words {
  title: string;
  /** what a set is called: "palette" */
  set: string;
  /** what is in it, for one and for more */
  item: readonly [one: string, more: string];
  sets: string; // the first view
  all: string; // the second view
  own: string; // the heading over the visitor's own sets
  ready: string; // the heading over the ready-made ones
}
interface SetsProps<T> {
  id: string;
  words: Words;
  /** how many can be set out at once */
  most: number;
  /** set out now */
  now: readonly T[];
  ready: readonly NamedSet<T>[];
  store: Store<T>;
  /** Draws some of them small, in one line. */
  strip: (items: readonly T[]) => ReactNode;
  /** The whole library, with a checkbox for each. */
  library: (box: (item: T) => {checked: boolean; disabled: boolean; onChange: () => void}) => ReactNode;
  /** Above and below the sets. */
  intro: ReactNode;
  note: ReactNode;
  onSetOut: (items: readonly T[]) => void;
  onClose: () => void;
}

interface CardProps<T> {
  set: NamedSet<T>;
  chosen: boolean;
  count: string;
  strip: ReactNode;
  onChoose: () => void;
  onDelete?: () => void;
}
/** One set. A press chooses all that is in it. */
const Card = <T,>({set, chosen, count, strip, onChoose, onDelete}: CardProps<T>) => (
  <li>
    <button type="button" aria-pressed={chosen} onClick={onChoose}>
      <b>{set.name}</b>
      {set.note && <small>{set.note}</small>}
      {strip}
      <small>{count}</small>
    </button>
    {onDelete && <IconButton type="button" icon="delete" label={`Delete ${set.name}`} onClick={onDelete} />}
  </li>
);

type View = 'sets' | 'all';

/** Chooses what is set out: a ready-made or saved set, or single things from the whole library. Nothing changes until
    "Set out". The Paints and the Tools dialog are both one of these. */
export function SetsDialog<T extends string>({
  id,
  words,
  most,
  now,
  ready,
  store,
  strip,
  library,
  intro,
  note,
  onSetOut,
  onClose,
}: SetsProps<T>) {
  const [chosen, setChosen] = useState(now),
    [view, setView] = useState<View>('sets'),
    [own, setOwn] = useState(store.list),
    [name, setName] = useState<string | null>(null), // while a set is being named
    [deleted, setDeleted] = useState<NamedSet<T> | null>(null),
    [notKept, setNotKept] = useState(false),
    views = useRef<HTMLDivElement>(null),
    full = chosen.length >= most,
    wanted = name?.trim() ?? '';
  const show = (next: View) => {
    setView(next);
    views.current?.closest('.body')?.scrollTo(0, 0);
  };
  const save = ({name, items}: NamedSet<T>) => {
    setNotKept(!store.save({name, items}));
    setOwn(store.list);
    setDeleted(null);
    setName(null);
    show('sets');
  };
  const remove = (set: NamedSet<T>) => {
    store.delete(set.name);
    setOwn(store.list);
    setDeleted(set);
  };
  const same = (items: readonly T[]) => items.length === chosen.length && items.every(item => chosen.includes(item));
  const card = (set: NamedSet<T>, onDelete?: () => void) => (
    <Card
      key={set.name}
      set={set}
      chosen={same(set.items)}
      count={`${set.items.length} ${words.item[set.items.length === 1 ? 0 : 1]}`}
      strip={strip(set.items)}
      onChoose={() => setChosen(set.items)}
      onDelete={onDelete}
    />
  );
  const box = (item: T) => {
    const checked = chosen.includes(item);
    return {
      checked,
      disabled: full && !checked,
      onChange: () => setChosen(checked ? chosen.filter(other => other !== item) : [...chosen, item]),
    };
  };
  const nameLabel = `Name of the ${words.set}`;

  return (
    <Dialog
      id={id}
      title={words.title}
      size="wide"
      onClose={answer => {
        onClose();
        if (answer === 'set') onSetOut(chosen);
      }}
      actions={
        name === null ? (
          <>
            <div className="chosen">
              {strip(chosen)}
              <span id="chosen" aria-live="polite">
                {chosen.length} of {most} chosen{full && view === 'all' && '. Clear one to choose another.'}
              </span>
            </div>
            <Button type="button" disabled={!chosen.length} onClick={() => setName('')}>
              Save {words.set}
            </Button>
            <Button value="set" kind="primary" disabled={!chosen.length}>
              Set out
            </Button>
          </>
        ) : (
          <>
            <input
              name="name"
              aria-label={nameLabel}
              placeholder={nameLabel}
              value={name}
              maxLength={NAME_LENGTH}
              autoComplete="off"
              autoFocus
              onChange={e => setName(e.target.value)}
              onKeyDown={e => {
                if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                e.preventDefault(); // Enter would press the first button of the form
                if (wanted) save({name: wanted, items: chosen});
              }}
            />
            <Button type="button" onClick={() => setName(null)}>
              Cancel
            </Button>
            <Button type="button" kind="primary" disabled={!wanted} onClick={() => save({name: wanted, items: chosen})}>
              {own.some(set => set.name === wanted) ? 'Replace' : 'Save'}
            </Button>
          </>
        )
      }
    >
      <div className="segments views" role="group" aria-label="Choose from" ref={views}>
        {(['sets', 'all'] as const).map(id => (
          <button key={id} type="button" data-view={id} aria-pressed={id === view} onClick={() => show(id)}>
            {words[id]}
          </button>
        ))}
      </div>
      {view === 'sets' ? (
        <>
          <p>{intro}</p>
          {notKept && <p role="alert">The {words.set} was not saved, because this browser does not keep data for this site.</p>}
          {(own.length > 0 || deleted) && (
            <section>
              <h3>{words.own}</h3>
              <ul className="sets" id="own-sets">
                {own.map(set => card(set, () => remove(set)))}
              </ul>
              {deleted && (
                <p className="deleted" role="status">
                  {deleted.name} is deleted.
                  <Button type="button" onClick={() => save(deleted)}>
                    Undo
                  </Button>
                </p>
              )}
            </section>
          )}
          <section>
            <h3>{words.ready}</h3>
            <ul className="sets" id="ready-sets">
              {ready.map(set => card(set))}
            </ul>
          </section>
          <p className="note">{note}</p>
        </>
      ) : (
        library(box)
      )}
    </Dialog>
  );
}
