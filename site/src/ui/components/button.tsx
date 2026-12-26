import type {AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode} from 'react';
import {Icon, type IconName} from './icon.tsx';

interface Look {
  /** `primary` is the main action, at most one in a dialog. `quiet` has no background until the pointer is over it. `danger` is for an action that cannot be undone. */
  kind?: 'primary' | 'quiet' | 'danger';
  icon?: IconName;
  children: ReactNode;
}
const classes = (kind: Look['kind']) => (kind ? `button ${kind}` : 'button');

/** An action, named by a verb. In a dialog, its value is the answer that the dialog closes with. */
export function Button({kind, icon, children, ...rest}: Look & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className={classes(kind)}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

/** A link that looks like a button, for a download. */
export function ButtonLink({kind, icon, children, ...rest}: Look & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...rest} className={classes(kind)}>
      {icon && <Icon name={icon} />}
      {children}
    </a>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  /** What the button does, for screen readers and as a tooltip. */
  label: string;
}
export function IconButton({icon, label, ...rest}: IconButtonProps) {
  return (
    <button {...rest} className="icon-button" aria-label={label} title={label}>
      <Icon name={icon} />
    </button>
  );
}
