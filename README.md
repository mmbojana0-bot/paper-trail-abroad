# Paper Trail Abroad

**Live site:** https://papertrail.bojanamitrovic.com

**Status:** prototype. Local experts and a lawyer have not checked it yet. Always confirm in the official record before you publish.

Paper Trail Abroad helps reporters at small local U.S. newsrooms follow a money or company trail into another country's public records. It is written for someone who works alone, with no translator, lawyer or research team at hand.

The site walks you step by step: from the lead you have (a company name, a person, an address) to a real record in a foreign register. For each record it explains, in plain English, what the record means and what it does **not** prove, and it suggests accurate wording. It is not legal advice.

## What is in this repository

The whole site is plain HTML files. There is no build step and nothing to install.

| File | What it is |
|---|---|
| `index.html` | Home page: what the guide is, how to use it, choose a country |
| `montenegro.html`, `italy.html`, `mexico.html`, `netherlands.html` | Country guides |
| `montenegro-read.html`, `italy-read.html`, `mexico-read.html`, `netherlands-read.html` | A company record from that country, line by line, and "Paste a record" |
| `start.html` | Other countries: where to start |
| `records-requests.html` | How to request records from another country |
| `before-you-quote.html` | What to check before you quote a record |
| `about.html` | About the project and contact |
| `assets/site.css`, `assets/site.js` | Styles and a small script shared by every page |
| `assets/country.css`, `assets/country.js` | Layout and drawing code shared by the country pages. Each page keeps only its own data. |
| `404.html` | Shown when an address does not exist |
| `assets/letter.js` | The sample request letter on `records-requests.html` |
| `assets/parser.js` | The "Paste a record" tool. It runs in the reader's browser; nothing is sent anywhere. |
| `tests/` | Tests for "Paste a record", with invented sample pastes in `tests/fixtures/` |
| `scripts/check-links.mjs` | Opens every outside link and lists the ones that do not work. GitHub runs it every Monday (`.github/workflows/link-check.yml`) and opens an issue if something needs a look. |

To view it on your own computer, download the files and open `index.html` in a web browser.

To run the tests, install [Node.js](https://nodejs.org) (version 18 or newer) and run `node --test` in this folder.

After you change a file in `assets/`, update its `?v=` number in the pages, or returning visitors may get the old file. `node --test` tells you the right number.

Facts that change often (portal logins, new laws, fees) are marked `RECHECK` in the page source. Search for that word before each review by a local expert.

## Corrections and requests

Found an error, a broken link, or want a new country? Use the form at the bottom of the [About and contact page](https://papertrail.bojanamitrovic.com/about.html#form). No account is needed. If you use GitHub, you can also open an issue in this repository.

## License

- **Written content** (guides, explanations, text): [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). You may reuse and adapt it, also commercially, if you credit "Paper Trail Abroad, Bojana Mitrović" and link to the site. Full text: [`LICENSE-CONTENT`](LICENSE-CONTENT).
- **Code** (HTML structure, styles, scripts): [MIT License](LICENSE).
- **Not included:** the author's portrait (`assets/bojana.jpg`). Please do not reuse it without her permission.

## Author

Bojana Mitrović — https://www.bojanamitrovic.com
