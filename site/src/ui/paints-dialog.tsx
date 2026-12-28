import {COVER, LIQUID_WHITE, PAINTS, SHELVES, type PaintKey} from '../data/paints.ts';
import {MOST_PAINTS, PAINT_SETS, PALETTE} from '../data/palette.ts';
import {ABSORPTION, cssColour, mix, paintName} from '../engine/index.ts';
import {useStudio} from './context.ts';
import {SetsDialog, type NamedSet} from './sets-dialog.tsx';

const TINT = 4; // parts of white to one of paint, in the lighter half of a swatch
const ORDER = PALETTE.rows.flat();
const WORDS = {
  title: 'Paints',
  set: 'palette',
  item: ['paint', 'paints'],
  sets: 'Palettes',
  all: 'All paints',
  own: 'Your palettes',
  ready: 'Ready-made palettes',
} as const;

const colourOf = (paint: PaintKey) => cssColour(ABSORPTION[paint]);
/** The paint alone, and with white, because the dark ones look alike alone. */
const Swatch = ({paint}: {paint: PaintKey}) => (
  <i className="swatch">
    <i style={{background: colourOf(paint)}} />
    <i style={{background: paint === 'white' ? colourOf(paint) : cssColour(mix({[paint]: 1, white: TINT}))}} />
  </i>
);
const strip = (paints: readonly PaintKey[]) => (
  <span className="dabs" aria-hidden="true">
    {ORDER.filter(key => paints.includes(key)).map(key => (
      <i key={key} style={{background: colourOf(key)}} />
    ))}
  </span>
);

/** Which paints are set out on the palette. */
export function PaintsDialog({onClose}: {onClose: () => void}) {
  const {studio, stage} = useStudio(),
    {palette, lessonPaints, savedPalettes} = studio,
    ready: NamedSet<PaintKey>[] = PAINT_SETS.map(({paints, ...set}) => ({...set, items: paints}));
  if (lessonPaints) ready.unshift({name: 'Paints of this lesson', note: 'The paints that the open lesson uses.', items: lessonPaints});

  return (
    <SetsDialog
      id="dpaints"
      words={WORDS}
      most={MOST_PAINTS}
      now={palette.paints}
      ready={ready}
      store={{
        get list() {
          return savedPalettes.list.map(({name, paints}) => ({name, items: paints}));
        },
        save: ({name, items}) => savedPalettes.save({name, paints: items}),
        delete: name => savedPalettes.delete(name),
      }}
      strip={strip}
      intro={
        <>
          Choose a palette, then change it in All paints if you want to. Up to {MOST_PAINTS} paints can be set out. {LIQUID_WHITE.name} and
          mediums are always there.
        </>
      }
      note="New piles take the place of the old ones. Mixes in the front part of the palette stay. Saved palettes are kept in this browser."
      library={box => (
        <>
          <p>Each swatch shows the paint alone and mixed with white.</p>
          {SHELVES.map(shelf => (
            <fieldset key={shelf.name} className="options rows stock">
              <legend>{shelf.name}</legend>
              {shelf.paints.map(key => (
                <label key={key}>
                  <input type="checkbox" name={key} {...box(key)} />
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
      onSetOut={paints => {
        studio.setOutPaints(paints);
        stage.refresh();
      }}
      onClose={onClose}
    />
  );
}
