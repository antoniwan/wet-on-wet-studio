import {useLayoutEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode, type SubmitEvent} from 'react';
import {IconButton} from './button.tsx';

interface DialogProps {
  id: string;
  title: ReactNode;
  children: ReactNode;
  /** Buttons at the bottom, the main one last. Leave it out if there is nothing to do but close. */
  actions?: ReactNode;
  /** Wider, for a picture or long text. `full` covers the page. */
  size?: 'wide' | 'full';
  /** For fields: called when a button without a value, or Enter, sends them. Gives false to keep the dialog open. */
  onSubmit?: (form: FormData) => Promise<boolean>;
  /** @param answer the value of the button that closed it, or '' */
  onClose: (answer: string) => void;
}

/** A dialog that is open for as long as it is drawn. A button in it closes it and gives its value as the answer. The X,
    the Escape key and a click outside close it with the answer ''. Only the content scrolls. */
export function Dialog({id, title, children, actions, size, onSubmit, onClose}: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null),
    heading = useRef<HTMLHeadingElement>(null),
    pressedOutside = useRef(false);
  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    heading.current?.focus(); // a screen reader starts at the title, and Enter presses nothing by accident
  }, []);
  // the content covers the whole dialog, so an event on the dialog itself was outside it
  const isOutside = (e: MouseEvent | PointerEvent) => e.target === e.currentTarget;
  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    if (!onSubmit) return;
    e.preventDefault();
    if (await onSubmit(new FormData(e.currentTarget))) dialog.current?.close('');
  };
  return (
    <dialog
      id={id}
      ref={dialog}
      className={size ? `dialog ${size}` : 'dialog'}
      aria-labelledby={`${id}-title`}
      onClose={e => onClose(e.currentTarget.returnValue)}
      onPointerDown={e => {
        pressedOutside.current = isOutside(e);
      }}
      onClick={e => {
        // selecting text and letting go outside does not close it
        if (pressedOutside.current && isOutside(e)) e.currentTarget.close('');
      }}
    >
      <form method="dialog" onSubmit={submit}>
        <header>
          <h2 id={`${id}-title`} ref={heading} tabIndex={-1}>
            {title}
          </h2>
          {/* not a submit button: Enter in a field would press it */}
          <IconButton type="button" icon="close" label="Close" value="" onClick={() => dialog.current?.close('')} />
        </header>
        <div className="body">{children}</div>
        {actions && <footer>{actions}</footer>}
      </form>
    </dialog>
  );
}
