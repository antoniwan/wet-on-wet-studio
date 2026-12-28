import type {CSSProperties} from 'react';
import type {Mix} from '../data/paints.ts';
import {cssColour, describeMix, laidColour, mix, type Brush, type MixPart, type PartKey} from '../engine/index.ts';
import {differenceInWords, OTHER, partName, share} from './mix-words.ts';

const WIDE = 50, // width of one mound in the drawing
  TALL = 58,
  LOWEST = 6, // so that the colour of a very small amount shows
  MOST = 4; // mounds shown; with more paints than this, the smallest are added together

type Shown = MixPart<PartKey | typeof OTHER>;

function together(list: MixPart[]): Shown {
  const amount = list.reduce((s, p) => s + p.amount, 0),
    effect = list.reduce((s, p) => s + p.effect, 0),
    colour = [0, 1, 2].map(k => list.reduce((s, p) => s + p.colour[k] * p.amount, 0) / amount);
  return {key: OTHER, amount, effect, colour};
}

/** The colour to mix, touching the colour on the brush. */
export function CompareView({brush, target}: {brush: Brush; target: Mix}) {
  const wanted = mix(target),
    held = brush.averageColour(),
    colour = held && laidColour(held, brush.averageParts().parts);
  return (
    <div className="compare">
      <span style={{background: cssColour(wanted)}} />
      <span style={colour ? {background: cssColour(colour)} : {}} />
      <small>Target</small>
      <small>Brush</small>
      <p>{colour ? differenceInWords(colour, wanted) : 'No paint yet'}</p>
    </div>
  );
}

function Mound({part, position, level}: {part: Shown; position: number; level: number}) {
  const high = Math.max(LOWEST, part.amount * level * TALL),
    x = position * WIDE;
  return (
    <path
      d={`M${x} ${TALL}C${x + 13} ${TALL} ${x + 13} ${TALL - high} ${x + 25} ${TALL - high}S${x + 37} ${TALL} ${x + 50} ${TALL}Z`}
      fill={cssColour(part.colour)}
    />
  );
}

/** What is on the brush, as mounds of paint. The height of a mound is the amount of that paint on the brush. The band
    below shows how much each paint affects the colour, which is large for a strong paint even when its mound is low. */
export function MixView({brush}: {brush: Brush}) {
  const level = Math.min(1, brush.level()),
    colour = brush.averageColour();
  if (!colour) return null;
  const all = describeMix(brush.averageParts(), colour),
    list: Shown[] = all.length > MOST ? [...all.slice(0, MOST - 1), together(all.slice(MOST - 1))] : all;
  return (
    <>
      <div className="mounds" style={{'--n': MOST} as CSSProperties}>
        <svg viewBox={`0 0 ${WIDE * MOST} ${TALL}`} preserveAspectRatio="none" aria-hidden="true">
          {list.map((p, i) => (
            <Mound key={p.key} part={p} position={i} level={level} />
          ))}
        </svg>
        {list.map(p => (
          <span key={p.key}>
            <b>{share(p.amount)}</b>
            <small>{partName(p.key)}</small>
          </span>
        ))}
      </div>
      <div className="effect">
        <small>Effect on colour</small>
        <div role="img" aria-label={`Effect on colour: ${list.map(p => `${partName(p.key)} ${share(p.effect)}`).join(', ')}`}>
          {list.map(p => (
            <i key={p.key} style={{flex: p.effect.toFixed(3), background: cssColour(p.colour)}} />
          ))}
        </div>
      </div>
    </>
  );
}
