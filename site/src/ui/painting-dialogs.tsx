import {useState} from 'react';
import {NAME_LENGTH} from '../data/paintings.ts';
import type {PaintingRecord} from '../saves/library.ts';
import {Button} from './components/button.tsx';
import {Dialog} from './components/dialog.tsx';
import {Field} from './components/field.tsx';
import {Notice} from './components/notice.tsx';
import {PaintingPicture} from './painting-picture.tsx';

export type PaintingText = Pick<PaintingRecord, 'name' | 'folder'>;

interface EditProps {
  record: PaintingRecord;
  /** What the painting is called while its name is empty. */
  unnamed: string;
  /** The folders there are, or null if the collection does not need folders yet. */
  folders: string[] | null;
  onSave: (text: PaintingText) => Promise<void>;
  /** @param answer 'delete' or '' */
  onClose: (answer: string) => void;
}
export function EditPaintingDialog({record, unnamed, folders, onSave, onClose}: EditProps) {
  const [failed, setFailed] = useState(false);
  const save = async (form: FormData) => {
    const text = (key: keyof PaintingText) => String(form.get(key) ?? record[key]).trim();
    try {
      await onSave({name: text('name'), folder: text('folder')});
      return true;
    } catch {
      setFailed(true);
      return false;
    }
  };
  return (
    <Dialog
      id="dedit"
      title="Edit painting"
      onSubmit={save}
      onClose={onClose}
      actions={
        <>
          {/* not a submit button: Enter in a field would press it */}
          <Button type="button" kind="quiet" id="delete" onClick={e => e.currentTarget.closest('dialog')?.close('delete')}>
            Delete painting
          </Button>
          <Button kind="primary">Save</Button>
        </>
      }
    >
      {failed && <Notice>The change was not saved. Try again.</Notice>}
      <Field label="Name">
        <input name="name" defaultValue={record.name} placeholder={unnamed} maxLength={NAME_LENGTH} autoComplete="off" />
      </Field>
      {folders && (
        <Field label="Folder">
          <input name="folder" defaultValue={record.folder} placeholder="None" maxLength={NAME_LENGTH} autoComplete="off" list="folders" />
          <datalist id="folders">
            {folders.map(f => (
              <option key={f} value={f} />
            ))}
          </datalist>
        </Field>
      )}
    </Dialog>
  );
}

interface DeleteProps {
  record: PaintingRecord;
  name: string;
  /** @param answer 'delete' or '' */
  onClose: (answer: string) => void;
}
export function DeletePaintingDialog({record, name, onClose}: DeleteProps) {
  return (
    <Dialog
      id="ddelete"
      title="Delete painting?"
      onClose={onClose}
      actions={
        <>
          <Button value="">Cancel</Button>
          <Button value="delete" kind="danger">
            Delete
          </Button>
        </>
      }
    >
      <div className="about">
        <PaintingPicture record={record} />
        <p>“{name}” will be deleted from this browser. This cannot be undone.</p>
      </div>
    </Dialog>
  );
}
