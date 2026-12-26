import type {ReactNode} from 'react';

export interface OptionItem<K extends string> {
  value: K;
  label: string;
  note: string;
  picture: ReactNode;
}
interface OptionsProps<K extends string> {
  /** Also the name of the form field. */
  id: string;
  title: string;
  items: OptionItem<K>[];
  value: K;
  onChange: (value: K) => void;
  disabled?: boolean;
  /** The picture beside the text and not above it. */
  rows?: boolean;
}

/** Pictures with a name, of which one is selected. Radio buttons, so the arrow keys work. */
export function Options<K extends string>({id, title, items, value, onChange, disabled, rows}: OptionsProps<K>) {
  return (
    <fieldset id={id} className={rows ? 'options rows' : 'options'} disabled={disabled}>
      <legend>{title}</legend>
      {items.map(item => (
        <label key={item.value}>
          <input type="radio" name={id} value={item.value} checked={item.value === value} onChange={() => onChange(item.value)} />
          {item.picture}
          <span>
            <b>{item.label}</b>
            <small>{item.note}</small>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
