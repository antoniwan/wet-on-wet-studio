/* Names under which everything is kept in the browser. Paintings are already saved under them: to change one, move the
   saved data too (see "Storage" in docs/ARCHITECTURE.md). site/privacy.html describes them to visitors. */
export const DATABASE = {
  name: 'wow-studio',
  version: 2,
  stores: {
    records: 'paintings', // one small record each, listed on every visit
    pixels: 'pixels', // the wet paint, by painting id
    pictures: 'pictures', // a full-size JPEG data URL, by painting id
  },
};

/** localStorage keys start with this. */
export const PREFIX = 'wow-';

/** Every setting, with the value it has until the visitor changes it. */
export const SETTINGS = {
  lesson: null, // lesson id
  step: 0,
  press: 50, // pressure, percent
  mix: false, // "Mix it yourself"
  current: null, // id of the open painting
  view: {}, // {sort, group} on the Paintings screen
};
