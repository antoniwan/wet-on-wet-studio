# Third-party notices

The MIT License in `LICENSE` covers this project's own code, text and pictures. It does not cover the items below.

| Item | Files | Copyright | License |
|---|---|---|---|
| Instrument Sans font | `site/public/fonts/instrument-sans-latin.woff2` | 2022 The Instrument Sans Project Authors (https://github.com/Instrument/instrument-sans) | SIL Open Font License 1.1, in `site/public/fonts/OFL.txt` |
| Newsreader font, reduced to one weight (500) and one optical size (28) | `site/public/fonts/newsreader-latin.woff2` | 2020 The Newsreader Project Authors (http://github.com/productiontype/Newsreader) | SIL Open Font License 1.1, in `site/public/fonts/OFL.txt` |
| Newsreader Italic font, reduced to the letters of "Oil Painting" in one weight (400) | `site/public/fonts/newsreader-italic-name.woff2` | 2020 The Newsreader Project Authors (http://github.com/productiontype/Newsreader) | SIL Open Font License 1.1, in `site/public/fonts/OFL.txt` |
| Phosphor icons (`@phosphor-icons/react`) | Included in the built site by `npm run build` | 2020 Phosphor Icons | MIT, in `site/public/PHOSPHOR-LICENSE.txt` |
| React (`react`, `react-dom`, `scheduler`) | Included in the built site by `npm run build` | Meta Platforms, Inc. and affiliates | MIT, in `site/public/REACT-LICENSE.txt` |

The app loads no other third-party code, fonts or pictures. The other packages in `package.json` build and format the code, and Playwright runs `tests/check.py`. They are not part of the site.
