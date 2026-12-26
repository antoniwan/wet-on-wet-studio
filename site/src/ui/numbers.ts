import type {Range} from '../data/hold.ts';

export const clamp = (v: number, {min, max}: Range) => Math.max(min, Math.min(max, v));
export const percent = (v: number) => Math.round(v * 100) + '%';
/** One degree in radians. */
export const DEGREE = Math.PI / 180;
