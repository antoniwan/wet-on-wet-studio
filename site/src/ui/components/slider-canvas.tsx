import {useRef, type KeyboardEvent, type PointerEvent, type Ref} from 'react';

interface SliderCanvasProps {
  id: string;
  label: string;
  ref: Ref<HTMLCanvasElement>;
  value: number;
  min: number;
  max: number;
  /** moved by one key press */
  step: number;
  /** the value as text, for screen readers */
  text: string;
  /** a value as the whole number that a screen reader gets */
  shown?: (value: number) => number;
  /** the value that a place of the pointer stands for: only the change counts */
  read: (e: PointerEvent<HTMLCanvasElement>) => number;
  /** keeps a value in range */
  fit: (value: number) => number;
  onChange: (value: number) => void;
}

/** A drawing that works as a slider: drag it, or use the arrow keys when it has focus. The owner draws on it. */
export function SliderCanvas({id, label, ref, value, min, max, step, text, shown = Math.round, read, fit, onChange}: SliderCanvasProps) {
  const from = useRef<{id: number; at: number; value: number} | null>(null);
  const release = () => {
    from.current = null;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const by = {ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step}[e.key];
    if (!by) return;
    e.preventDefault();
    onChange(fit(value + by));
  };
  return (
    <canvas
      id={id}
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={shown(min)}
      aria-valuemax={shown(max)}
      aria-valuenow={shown(value)}
      aria-valuetext={text}
      onPointerDown={e => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        from.current = {id: e.pointerId, at: read(e), value};
      }}
      onPointerMove={e => {
        const start = from.current;
        if (start?.id !== e.pointerId) return;
        const change = read(e) - start.at;
        if (change) onChange(fit(start.value + change));
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
    />
  );
}
