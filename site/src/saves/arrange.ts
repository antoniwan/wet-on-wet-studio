import {FOLDERS_FROM, GROUPS, NO_FOLDER, SORT_FROM, SORTS, type Group, type Sort} from '../data/paintings.ts';
import type {PaintingRecord} from './library.ts';

/* How the Paintings screen orders and groups paintings, and which controls it shows. Pure functions. */

const byName = new Intl.Collator(undefined, {numeric: true, sensitivity: 'base'}).compare;
const month = (time: number) => new Date(time).toLocaleDateString(undefined, {month: 'long', year: 'numeric'});

export const folders = (records: PaintingRecord[]) => [...new Set(records.map(r => r.folder).filter(Boolean))].sort(byName);

export interface Plan {
  canSort: boolean;
  canGroup: boolean;
  sort: Sort;
  group: Group;
}
export interface Section {
  title: string;
  folder: string | null;
  records: PaintingRecord[];
}

/** What to offer and what to use. Choices the painter made win, once their control is on show. */
export function plan(records: PaintingRecord[], chosen: {sort?: Sort; group?: Group} = {}): Plan {
  const canSort = records.length >= SORT_FROM,
    canGroup = records.length >= FOLDERS_FROM || folders(records).length > 0;
  return {
    canSort,
    canGroup,
    sort: canSort && chosen.sort && SORTS[chosen.sort] ? chosen.sort : 'painted',
    group: canGroup && chosen.group && GROUPS[chosen.group] ? chosen.group : records.length >= FOLDERS_FROM ? 'month' : 'none',
  };
}

/** Sections of paintings. They come in the order of their first painting. */
export function arrange(
  records: PaintingRecord[],
  {sort, group}: Pick<Plan, 'sort' | 'group'>,
  nameOf: (record: PaintingRecord) => string,
): Section[] {
  const dated = (r: PaintingRecord) => (sort === 'started' ? r.created : r.updated);
  const sorted = [...records].sort(
    sort === 'name' ? (a, b) => byName(nameOf(a), nameOf(b)) || b.updated - a.updated : (a, b) => dated(b) - dated(a),
  );
  if (group === 'none') return [{title: '', folder: null, records: sorted}];
  const sections = new Map<string, Section>();
  for (const r of sorted) {
    const title = group === 'month' ? month(dated(r)) : r.folder || NO_FOLDER;
    const section = sections.get(title) ?? {title, folder: group === 'folder' ? r.folder : null, records: []};
    section.records.push(r);
    sections.set(title, section);
  }
  const list = [...sections.values()];
  if (group === 'folder') list.sort((a, b) => Number(!a.folder) - Number(!b.folder)); // loose paintings last
  return list;
}
