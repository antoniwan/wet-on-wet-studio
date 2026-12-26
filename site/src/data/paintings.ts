/* The Paintings screen: what it offers, and how many paintings it takes before it does. */
export const PICKER_FROM = 2,
  SORT_FROM = 6,
  FOLDERS_FROM = 12;

export const SORTS = {painted: 'Last painted', started: 'Date started', name: 'Name'};
export const GROUPS = {none: 'No groups', month: 'By month', folder: 'By folder'};
export type Sort = keyof typeof SORTS;
export type Group = keyof typeof GROUPS;
export const NO_FOLDER = 'No folder';
export const NAME_LENGTH = 60; // characters in the name of a painting or folder
