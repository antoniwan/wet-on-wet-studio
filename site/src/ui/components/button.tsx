import type {AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode} from 'react';
import {Icon, type IconName} from './icon.tsx';

interface Look {
  /** `primary` is the main action, at most one in a dialog or panel. `quiet` has no background until the pointer is over it. `danger` is for an action that cannot be undone. */
  kind?: 'primary' | 'quiet' | 'danger';
  icon?: IconName;
  children: ReactNode;
}
interface Switch {
  /** Only for a button that switches something on and off. */
  on?: boolean;
}
const classes = (kind: Look['kind']) => (kind ? `button ${kind}` : 'button');

/** An action, named by a verb. In a dialog, its value is the answer that the dialog closes with. Where there is little room,
    the style sheet can hide the words and leave the icon: screen readers still read them. */
export function Button({kind, icon, on, children, ...rest}: Look & Switch & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className={classes(kind)} aria-pressed={on}>
      {icon && <Icon name={icon} filled={on || kind === 'primary'} />}
      <span>{children}</span>
    </button>
  );
}

/** A link that looks like a button, for a download. */
export function ButtonLink({kind, icon, children, ...rest}: Look & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...rest} className={classes(kind)}>
      {icon && <Icon name={icon} />}
      <span>{children}</span>
    </a>
  );
}

interface IconButtonProps extends Switch, ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  /** What the button does, for screen readers and as the label beside the button (ui/hover-label.ts). `aria-description` and `aria-keyshortcuts` add to it. */
  label: string;
}
export function IconButton({icon, label, on, ...rest}: IconButtonProps) {
  return (
    <button aria-pressed={on} {...rest} className="icon-button" aria-label={label}>
      <Icon name={icon} filled={on} />
    </button>
  );
}
