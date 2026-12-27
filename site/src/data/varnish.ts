/* The varnishes for a finished, dry painting. engine/surface.ts draws them:
     shine    highlight on the ridges, as a share of the highlight on wet paint
     deepen   how much stronger the paint absorbs light, so that dark colours get darker and richer
     haze     light that a dull surface scatters over everything, as a share of white. Dark colours get lighter */
export interface Varnish {
  name: string;
  note: string;
  shine: number;
  deepen: number;
  haze: number;
}

const ALL = {
  matte: {name: 'Matte', note: 'No highlights. Dark colours look a little lighter.', shine: 0, deepen: 1, haze: 0.06},
  satin: {name: 'Satin', note: 'Soft highlights. Dark colours look a little deeper.', shine: 0.9, deepen: 1.1, haze: 0.015},
  gloss: {name: 'Gloss', note: 'Bright highlights. Dark colours look deepest.', shine: 2.6, deepen: 1.25, haze: 0},
} satisfies Record<string, Varnish>;

export type VarnishId = keyof typeof ALL;
export const VARNISHES: Record<VarnishId, Varnish> = ALL;

/** What the choice without varnish is called, and what it says. */
export const NO_VARNISH = {name: 'None', note: 'The paint as it is.'};
