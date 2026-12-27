/* How a tool can be held. */

/** The parts of a tool that can touch the canvas, with the names of their buttons. The handle scratches: see HANDLE in
    tools.ts. */
export const TOOL_PARTS = {full: 'Full', corner: 'Corner', edge: 'Edge', handle: 'Handle'};
/** The same for a stick of charcoal, which has no edge. */
export const STICK_PARTS = {corner: 'Tip', full: 'Side'};
export type ToolPart = keyof typeof TOOL_PARTS;

export interface Range {
  min: number;
  max: number;
}

/** Pressure, as a share of the most. */
export const PRESSURE = {min: 0.1, max: 1, step: 0.05};

/** Degrees. A brush looks the same after half a turn, so angles run from -90 to 90. */
export const ANGLE = {min: -90, max: 90, dragStep: 5, keyStep: 10};
