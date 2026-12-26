import {useLayoutEffect, useRef, type ReactNode} from 'react';

interface DialogProps {
  id: string;
  title: string;
  children: ReactNode;
  /** @param answer the value of the button that closed it, or '' */
  onClose: (answer: string) => void;
  /** Gives the title the focus, for a dialog to read from the top. */
  readFromTop?: boolean;
}

/** A dialog that is open for as long as it is drawn. A button in it closes it and gives its value as the answer. */
export function Dialog({id, title, children, onClose, readFromTop = false}: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    if (readFromTop) heading.current?.focus();
  }, [readFromTop]);
  return (
    <dialog id={id} ref={dialog} aria-labelledby={`${id}-title`} onClose={e => onClose(e.currentTarget.returnValue)}>
      <form method="dialog">
        <h2 id={`${id}-title`} ref={heading} tabIndex={readFromTop ? -1 : undefined}>
          {title}
        </h2>
        {children}
      </form>
    </dialog>
  );
}
