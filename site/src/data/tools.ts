export interface Tool {
  name: string;
  width: number;
  depth: number;
  bristles: number;
  radius: number;
  deposit: number;
  pickup: number;
  smear: number;
  run: number;
  carry: number;
  spacing: number;
  follow: boolean;
  shape: 'flat' | 'oval' | 'fan' | 'knife';
  dabHits: number;
  icon: {width: number; length: number};
}

/* Brushes and knives, drawn to scale: a 24 by 18 inch canvas is 1200 by 900, so an inch is 50 px.
   Tune these before touching the maths in engine/brush.ts. Keys 1 to 8 select them in this order.
     width, depth   size of the bristle block, px        bristles   how many
     radius         size of one bristle's mark, px       spacing    px between contacts
     deposit        thickness laid per pass at full load
     pickup         share of wet paint lifted per pass
     smear          share of colour dragged per pass
     run            px a full load lasts                 carry      px colour is dragged
     shape          flat, oval, fan or knife: how the bristles are placed
     follow         turns with the hand                  dabHits    share of bristles that land in a tap
     icon           width and length of the bristles or blade in the small drawing on its button */
const ALL = {
  two: {
    name: '2-inch background',
    width: 100,
    depth: 20,
    bristles: 300,
    radius: 2.6,
    deposit: 0.34,
    pickup: 0.1,
    smear: 0.86,
    run: 950,
    carry: 62,
    spacing: 4,
    follow: true,
    shape: 'flat',
    dabHits: 0.5,
    icon: {width: 30, length: 15},
  },
  one: {
    name: '1-inch landscape',
    width: 50,
    depth: 15,
    bristles: 130,
    radius: 2.3,
    deposit: 0.42,
    pickup: 0.1,
    smear: 0.7,
    run: 700,
    carry: 50,
    spacing: 3,
    follow: true,
    shape: 'flat',
    dabHits: 0.5,
    icon: {width: 17, length: 15},
  },
  round: {
    name: '1-inch round',
    width: 54,
    depth: 46,
    bristles: 150,
    radius: 2.2,
    deposit: 0.45,
    pickup: 0.08,
    smear: 0.35,
    run: 520,
    carry: 22,
    spacing: 2,
    follow: false,
    shape: 'oval',
    dabHits: 0.34,
    icon: {width: 17, length: 17},
  },
  fan: {
    name: 'No. 6 fan',
    width: 84,
    depth: 8,
    bristles: 110,
    radius: 1.7,
    deposit: 0.5,
    pickup: 0.08,
    smear: 0.35,
    run: 520,
    carry: 24,
    spacing: 2,
    follow: false,
    shape: 'fan',
    dabHits: 0.7,
    icon: {width: 32, length: 15},
  },
  fil: {
    name: 'No. 6 filbert',
    width: 24,
    depth: 11,
    bristles: 60,
    radius: 1.8,
    deposit: 0.55,
    pickup: 0.08,
    smear: 0.35,
    run: 420,
    carry: 20,
    spacing: 2,
    follow: true,
    shape: 'oval',
    dabHits: 0.8,
    icon: {width: 9, length: 15},
  },
  liner: {
    name: 'No. 2 script liner',
    width: 4,
    depth: 4,
    bristles: 9,
    radius: 1.5,
    deposit: 0.7,
    pickup: 0.03,
    smear: 0.06,
    run: 700,
    carry: 8,
    spacing: 2,
    follow: false,
    shape: 'oval',
    dabHits: 1,
    icon: {width: 3, length: 19},
  },
  k10: {
    name: 'No. 10 knife',
    width: 100,
    depth: 2,
    bristles: 110,
    radius: 1.3,
    deposit: 0.75,
    pickup: 0.85,
    smear: 0.1,
    run: 420,
    carry: 14,
    spacing: 2,
    follow: true,
    shape: 'knife',
    dabHits: 1,
    icon: {width: 21, length: 20},
  },
  k5: {
    name: 'No. 5 knife',
    width: 46,
    depth: 2,
    bristles: 52,
    radius: 1.3,
    deposit: 0.75,
    pickup: 0.85,
    smear: 0.1,
    run: 320,
    carry: 14,
    spacing: 2,
    follow: true,
    shape: 'knife',
    dabHits: 1,
    icon: {width: 14, length: 20},
  },
} satisfies Record<string, Tool>;

export type ToolId = keyof typeof ALL;
export const TOOLS: Record<ToolId, Tool> = ALL;
