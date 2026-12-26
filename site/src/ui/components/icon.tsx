/* Line icons on a grid of 20 by 20, drawn in the colour of the text. */
const PATHS = {
  close: 'M5 5l10 10M15 5L5 15',
  right: 'M8 5l5 5-5 5',
  down: 'M5 8l5 5 5-5',
  up: 'M5 12l5-5 5 5',
  warning: 'M10 3L2 17h16zM10 8v4M10 14.5v.1',
  download: 'M10 3v9M6 8.5l4 4 4-4M4 16.5h12',
};
export type IconName = keyof typeof PATHS;

/** Hidden from screen readers: the button or text beside it says what it means. */
export function Icon({name}: {name: IconName}) {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
