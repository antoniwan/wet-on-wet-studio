import {useEffect, useRef, useState} from 'react';
import {ADDRESS_LENGTH, FEEDBACK_KINDS} from '../data/feedback.ts';
import {keysOf} from '../typed.ts';
import {Button} from './components/button.tsx';
import {Dialog} from './components/dialog.tsx';
import {Field} from './components/field.tsx';
import {Notice} from './components/notice.tsx';
import {Options} from './components/options.tsx';
import {useStudio} from './context.ts';
import {issueAddress, technicalDetails, type Feedback} from './feedback-issue.ts';

type Result = 'empty' | 'long' | 'blocked' | 'opened';

interface FeedbackProps {
  /** Kept by App, so that closing the dialog does not lose the text. */
  feedback: Feedback;
  onChange: (feedback: Feedback) => void;
  onClose: () => void;
}
/** Feedback is written here and posted by the visitor on GitHub. The studio itself sends and stores nothing. */
export function FeedbackDialog({feedback, onChange, onClose}: FeedbackProps) {
  const {studio} = useStudio(),
    {kind, text, details} = feedback,
    [lines] = useState(() => technicalDetails(studio)),
    [result, setResult] = useState<Result | null>(null),
    message = useRef<HTMLDivElement>(null),
    address = issueAddress(kind, text, details ? lines : []);
  useEffect(() => {
    if (result) message.current?.scrollIntoView({block: 'nearest'}); // on a small screen it is below what is visible
  }, [result]);
  const change = (part: Partial<Feedback>) => {
    onChange({...feedback, ...part});
    setResult(null);
  };
  const send = (): Result => {
    if (!text.trim()) return 'empty';
    if (address.length > ADDRESS_LENGTH) return 'long';
    const tab = window.open(address, '_blank');
    if (!tab) return 'blocked';
    tab.opener = null; // the other site gets no hold on this page
    return 'opened';
  };
  return (
    <Dialog
      id="dfeedback"
      title="Send feedback"
      onClose={onClose}
      onSubmit={async () => {
        setResult(send());
        return false; // stays open: the text is still here if posting does not work out
      }}
      actions={<Button kind="primary">Continue on GitHub</Button>}
    >
      <p className="note">
        Feedback is posted on GitHub. You need a GitHub account, and everyone can read the post. The button below opens GitHub in a new tab
        with your text filled in, and you confirm it there.
      </p>
      <Options
        id="kind"
        title="Type"
        value={kind}
        onChange={kind => change({kind})}
        items={keysOf(FEEDBACK_KINDS).map(value => ({value, ...FEEDBACK_KINDS[value], picture: null}))}
      />
      <Field label="Your feedback">
        <textarea name="text" rows={5} value={text} onChange={e => change({text: e.target.value})} />
      </Field>
      <div>
        <label className="check">
          <input type="checkbox" name="details" checked={details} onChange={e => change({details: e.target.checked})} />
          Include these technical details
        </label>
        <ul className="details" data-off={!details || undefined}>
          {lines.map(line => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <div role="status" ref={message}>
        {result === 'empty' && <Notice>Write your feedback first.</Notice>}
        {result === 'long' && <Notice>The text is too long to pass on to GitHub. Shorten it.</Notice>}
        {result === 'blocked' && (
          <Notice>
            The browser did not open a new tab.{' '}
            <a href={address} target="_blank" rel="noreferrer">
              Open GitHub
            </a>
          </Notice>
        )}
        {result === 'opened' && (
          <p>GitHub is open in a new tab. Post the feedback there. Your text stays here until you reload this page.</p>
        )}
      </div>
    </Dialog>
  );
}
