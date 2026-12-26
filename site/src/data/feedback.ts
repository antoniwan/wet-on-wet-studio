/* The Send feedback dialog. Visitors post it themselves, as an issue on GitHub. */
export const ISSUES = 'https://github.com/antoniwan/wet-on-wet-studio/issues';

/** `label` also begins the title of the issue. */
export const FEEDBACK_KINDS = {
  problem: {label: 'Problem', note: 'Something does not work'},
  idea: {label: 'Idea', note: 'Something to add or change'},
  question: {label: 'Question', note: 'Something is not clear'},
};
export type FeedbackKind = keyof typeof FEEDBACK_KINDS;

export const TITLE_LENGTH = 70; // characters of the text that the title repeats
/** Characters in the address that carries the text to GitHub. GitHub refuses about 8000, and signing in there first makes
    the address longer. */
export const ADDRESS_LENGTH = 4000;
