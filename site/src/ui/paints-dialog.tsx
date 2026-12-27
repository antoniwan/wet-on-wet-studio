import {useRef, useState} from 'react';
import {NAME_LENGTH} from '../data/paintings.ts';
import {COVER, LIQUID_WHITE, PAINTS, SHELVES, type PaintKey} from '../data/paints.ts';
import {MOST_PAINTS, PAINT_SETS, PALETTE, type PaintSet} from '../data/palette.ts';
import {ABSORPTION, cssColour, mix, paintName} from '../engine/index.ts';
import {Button, IconButton} from './components/button.tsx';
import {Dialog} from './components/dialog.tsx';
import {useStudio} from './context.ts';

const TINT = 4; // parts of white to one of paint, in the lighter half of a swatch
const ORDER = PALETTE.rows.flat();
const inOrder = (paints: readonly PaintKey[]) => ORDER.filter(key => paints.includes(key));
const same = (a: readonly PaintKey[], b: readonly PaintKey[]) => inOrder(a).join() === inOrder(b).join();

const colourOf = (paint: PaintKey) => cssColour(ABSORPTION[paint]);
/** The paint alone, and with white, because the dark ones look alike alone. */
const Swatch = ({paint}: {paint: PaintKey}) => (
  <i className="swatch">
    <i style={{background: colourOf(paint)}} />
    <i style={{background: paint === 'white' ? colourOf(paint) : cssColour(mix({[paint]: 1, white: TINT}))}} />
  </i>
);
const Strip = ({paints}: {paints: readonly PaintKey[]}) => (
  <span className="dabs" aria-hidden="true">
    {inOrder(paints).map(key => (
      <i key={key} style={{background: colourOf(key)}} />
    ))}
  </span>
);

interface CardProps {
  set: PaintSet & {note?: string};
  chosen: readonly PaintKey[];
  onChoose: (paints: readonly PaintKey[]) => void;
  onDelete?: () => void;
}
/** One palette. A press chooses its paints. */
const Card = ({set, chosen, onChoose, onDelete}: CardProps) => (
  <li>
    <button type="button" aria-pressed={same(set.paints, chosen)} onClick={() => onChoose(set.paints)}>
      <b>{set.name}</b>
      {set.note && <small>{set.note}</small>}
      <Strip paints={set.paints} />
      <small>{set.paints.length === 1 ? '1 paint' : `${set.paints.length} paints`}</small>
    </button>
    {onDelete && <IconButton type="button" icon="delete" label={`Delete ${set.name}`} onClick={onDelete} />}
  </li>
);

const VIEWS = {palettes: 'Palettes', paints: 'All paints'};
type View = keyof typeof VIEWS;

/** Which paints are set out on the palette: a ready-made or saved palette, or paints from the whole library. Nothing
    changes on the palette until "Set out". */
export function PaintsDialog({onClose}: {onClose: () => void}) {
  const {studio, stage} = useStudio(),
    {palette, lessonPaints, savedPalettes} = studio,
    [chosen, setChosen] = useState<readonly PaintKey[]>(palette.paints),
    [view, setView] = useState<View>('palettes'),
    [own, setOwn] = useState(savedPalettes.list),
    [name, setName] = useState<string | null>(null), // while a palette is being named
    [deleted, setDeleted] = useState<PaintSet | null>(null),
    [notKept, setNotKept] = useState(false),
    body = useRef<HTMLDivElement>(null),
    full = chosen.length >= MOST_PAINTS;
  const show = (next: View) => {
    setView(next);
    body.current?.closest('.body')?.scrollTo(0, 0);
  };
  const toggle = (key: PaintKey) => setChosen(chosen.includes(key) ? chosen.filter(k => k !== key) : [...chosen, key]);
  const save = (set: PaintSet) => {
    setNotKept(!savedPalettes.save(set));
    setOwn(savedPalettes.list);
    setDeleted(null);
    setName(null);
    show('palettes');
  };
  const remove = (set: PaintSet) => {
    savedPalettes.delete(set.name);
    setOwn(savedPalettes.list);
    setDeleted(set);
  };
  const wanted = name?.trim() ?? '';
  const card = (set: PaintSet & {note?: string}, onDelete?: () => void) => (
    <Card key={set.name} set={set} chosen={chosen} onChoose={setChosen} onDelete={onDelete} />
  );

  return (
    <Dialog
      id="dpaints"
      title="Paints"
      size="wide"
      onClose={answer => {
        onClose();
        if (answer !== 'set') return;
        studio.setOutPaints(chosen);
        stage.refresh();
      }}
      actions={
        name === null ? (
          <>
            <div className="chosen">
              <Strip paints={chosen} />
              <span id="chosen" aria-live="polite">
                {chosen.length} of {MOST_PAINTS} chosen
              </span>
            </div>
            <Button type="button" disabled={!chosen.length} onClick={() => setName('')}>
              Save palette
            </Button>
            <Button value="set" kind="primary" disabled={!chosen.length}>
              Set out
            </Button>
          </>
        ) : (
          <>
            <input
              name="name"
              aria-label="Name of the palette"
              placeholder="Name of the palette"
              value={name}
              maxLength={NAME_LENGTH}
              autoComplete="off"
              autoFocus
              onChange={e => setName(e.target.value)}
              onKeyDown={e => {
                if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                e.preventDefault(); // Enter would press the first button of the form
                if (wanted) save({name: wanted, paints: chosen});
              }}
            />
            <Button type="button" onClick={() => setName(null)}>
              Cancel
            </Button>
            <Button type="button" kind="primary" disabled={!wanted} onClick={() => save({name: wanted, paints: chosen})}>
              {own.some(set => set.name === wanted) ? 'Replace' : 'Save'}
            </Button>
          </>
        )
      }
    >
      <div className="segments views" role="group" aria-label="Choose from" ref={body}>
        {(Object.keys(VIEWS) as View[]).map(id => (
          <button key={id} type="button" data-view={id} aria-pressed={id === view} onClick={() => show(id)}>
            {VIEWS[id]}
          </button>
        ))}
      </div>
      {view === 'palettes' ? (
        <>
          <p>
            Choose a palette, then change it in All paints if you want to. Up to {MOST_PAINTS} paints can be set out. {LIQUID_WHITE.name}{' '}
            and mediums are always there.
          </p>
          {notKept && <p role="alert">The palette was not saved, because this browser does not keep data for this site.</p>}
          {(own.length > 0 || deleted) && (
            <section>
              <h3>Your palettes</h3>
              <ul className="sets" id="own-palettes">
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
            <h3>Ready-made palettes</h3>
            <ul className="sets" id="ready-palettes">
              {lessonPaints && card({name: 'Paints of this lesson', note: 'The paints that the open lesson uses.', paints: lessonPaints})}
              {PAINT_SETS.map(set => card(set))}
            </ul>
          </section>
          <p className="note">
            New piles take the place of the old ones. Mixes in the front part of the palette stay. Saved palettes are kept in this browser.
          </p>
        </>
      ) : (
        <>
          <p>
            Each swatch shows the paint alone and mixed with white.
            {full && ` ${MOST_PAINTS} paints are chosen. Clear one to choose another.`}
          </p>
          {SHELVES.map(shelf => (
            <fieldset key={shelf.name} className="options rows paints">
              <legend>{shelf.name}</legend>
              {shelf.paints.map(key => (
                <label key={key}>
                  <input
                    type="checkbox"
                    name={key}
                    checked={chosen.includes(key)}
                    disabled={full && !chosen.includes(key)}
                    onChange={() => toggle(key)}
                  />
                  <Swatch paint={key} />
                  <span>
                    <b>{paintName(key)}</b>
                    <small>{[PAINTS[key].pigment, COVER[PAINTS[key].cover]].filter(Boolean).join(' · ')}</small>
                  </span>
                </label>
              ))}
            </fieldset>
          ))}
          <p className="note">
            The codes are the Colour Index names of the usual pigments. Opaque and transparent describe the real paint. In the studio, clear
            medium makes any paint transparent. The colours are estimates, not measurements of one brand.
          </p>
        </>
      )}
    </Dialog>
  );
}
