/* How the picker orders and groups paintings, and when each control is worth showing. Pure functions. */

/** The screen grows with the collection. */
export const PICKER_FROM = 2,
  SORT_FROM = 6,
  FOLDERS_FROM = 12;

export const SORTS = {painted: 'Last painted', started: 'Date started', name: 'Name'};
export const GROUPS = {none: 'No groups', month: 'By month', folder: 'By folder'};
export const NO_FOLDER = 'No folder';

const byName = new Intl.Collator(undefined, {numeric: true, sensitivity: 'base'}).compare;
const month = time => new Date(time).toLocaleDateString(undefined, {month: 'long', year: 'numeric'});

export const folders = records => [...new Set(records.map(r => r.folder).filter(Boolean))].sort(byName);

/** What to offer and what to use. Choices the painter made win, once their control is on show. */
export function plan(records, chosen = {}) {
  const canSort = records.length >= SORT_FROM,
    canGroup = records.length >= FOLDERS_FROM || folders(records).length > 0;
  return {
    canSort,
    canGroup,
    sort: canSort && SORTS[chosen.sort] ? chosen.sort : 'painted',
    group: canGroup && GROUPS[chosen.group] ? chosen.group : records.length >= FOLDERS_FROM ? 'month' : 'none',
  };
}

/** Sections of paintings: [{title, folder, records}]. Sections come in the order of their first painting. */
export function arrange(records, {sort, group}, nameOf) {
  const dated = r => (sort === 'started' ? r.created : r.updated);
  const sorted = [...records].sort(
    sort === 'name' ? (a, b) => byName(nameOf(a), nameOf(b)) || b.updated - a.updated : (a, b) => dated(b) - dated(a),
  );
  if (group === 'none') return [{title: '', folder: null, records: sorted}];
  const sections = new Map();
  for (const r of sorted) {
    const title = group === 'month' ? month(dated(r)) : r.folder || NO_FOLDER;
    if (!sections.has(title)) sections.set(title, {title, folder: group === 'folder' ? r.folder : null, records: []});
    sections.get(title).records.push(r);
  }
  const list = [...sections.values()];
  if (group === 'folder') list.sort((a, b) => !a.folder - !b.folder); // loose paintings last
  return list;
}
