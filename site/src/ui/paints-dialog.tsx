import {useState} from 'react';
import {LIQUID_WHITE, type PaintKey} from '../data/paints.ts';
import {MOST_PAINTS, PALETTE} from '../data/palette.ts';
import {ABSORPTION, cssColour, mix, paintName} from '../engine/index.ts';
import {Button} from './components/button.tsx';
import {Dialog} from './components/dialog.tsx';
import {useStudio} from './context.ts';

const TINT = 4; // parts of white to one of paint, in the lighter half of a swatch

/** The paint alone, and with white, because the dark ones look alike alone. */
const Swatch = ({paint}: {paint: PaintKey}) => (
  <i className="swatch">
    <i style={{background: cssColour(ABSORPTION[paint])}} />
    <i style={{background: cssColour(paint === 'white' ? ABSORPTION.white : mix({[paint]: 1, white: TINT}))}} />
  </i>
);

/** Which paints are set out on the palette. */
export function PaintsDialog({onClose}: {onClose: () => void}) {
  const {studio, stage} = useStudio(),
    {palette, lessonPaints} = studio,
    [chosen, setChosen] = useState<readonly PaintKey[]>(palette.paints),
    full = chosen.length >= MOST_PAINTS;
  const toggle = (key: PaintKey) => setChosen(chosen.includes(key) ? chosen.filter(k => k !== key) : [...chosen, key]);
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
        <Button value="set" kind="primary" disabled={!chosen.length}>
          Set out
        </Button>
      }
    >
      <p>
        Choose the paints for the palette, up to {MOST_PAINTS}. Fewer paints stand further apart. {LIQUID_WHITE.name} and mediums are always
        set out.
      </p>
      <div className="presets">
        <Button type="button" onClick={() => setChosen(PALETTE.standard)}>
          Standard paints
        </Button>
        {lessonPaints && (
          <Button type="button" onClick={() => setChosen(lessonPaints)}>
            Paints of this lesson
          </Button>
        )}
      </div>
      <fieldset className="options rows paints">
        <legend aria-live="polite">
          {chosen.length} of {MOST_PAINTS} chosen{full && '. Clear one to choose another.'}
        </legend>
        {PALETTE.rows.flat().map(key => (
          <label key={key}>
            <input
              type="checkbox"
              name={key}
              checked={chosen.includes(key)}
              disabled={full && !chosen.includes(key)}
              onChange={() => toggle(key)}
            />
            <Swatch paint={key} />
            <b>{paintName(key)}</b>
          </label>
        ))}
      </fieldset>
      <p className="note">
        Each swatch shows the paint alone and mixed with white. New piles take the place of the old ones. Mixes in the front part of the
        palette stay.
      </p>
    </Dialog>
  );
}
