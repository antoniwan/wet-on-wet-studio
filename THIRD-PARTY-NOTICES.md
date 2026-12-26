# Third-party notices

The MIT License in `LICENSE` covers this project's own code, text and pictures. It does not cover the items below.

| Item | Files | Copyright | License |
|---|---|---|---|
| Jost font | `site/public/fonts/jost-latin.woff2` | 2020 The Jost Project Authors (https://github.com/indestructible-type/Jost) | SIL Open Font License 1.1, in `site/public/fonts/OFL.txt` |
| React (`react`, `react-dom`, `scheduler`) | Included in the built site by `npm run build` | Meta Platforms, Inc. and affiliates | MIT, in `site/public/REACT-LICENSE.txt` |

The app loads no other third-party code, fonts or pictures. The other packages in `package.json` build and format the code, and Playwright runs `tests/check.py`. They are not part of the site.
