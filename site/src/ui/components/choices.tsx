import {Icon} from './icon.tsx';

export interface ChoiceItem {
  value: string;
  label: string;
  note: string;
  /** Colour of the surface that the choice starts with. */
  surface?: string;
}

/** Rows to choose from, for a dialog. Pressing a row closes the dialog with its value as the answer. */
export function Choices({items}: {items: ChoiceItem[]}) {
  return (
    <div className="choices">
      {items.map(({value, label, note, surface}) => (
        <button key={value} value={value}>
          {surface && <i className="surface" style={{background: surface}} />}
          <span>
            <b>{label}</b>
            <small>{note}</small>
          </span>
          <Icon name="right" />
        </button>
      ))}
    </div>
  );
}
