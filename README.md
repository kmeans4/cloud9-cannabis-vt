# Cloud 9 Cannabis - Vermont

Static HTML with a small Node build. No framework, package install or external asset service is needed.

## Preview and check

1. Run `node scripts/build.mjs` from this folder. It validates data and links, regenerates the four root HTML pages, and assembles the static Netlify site in `dist/`. Edit `scripts/`, `data/`, `css/` and `js/`, not the generated pages. Rebuild after edits.
2. Run `node scripts/preview.mjs` and open [the preview](http://127.0.0.1:4180/). Set `PORT` to change the port. The preview simulates unavailable email delivery and **never sends mail**.
3. Run `node --test tests/inquiry.test.mjs`. The tests mock the mail provider. For a local function build use `netlify functions:build --src netlify/functions --functions .netlify/qa-functions`.

## Add a harvest

1. Put original PDFs in [documents](documents/). Keep names, case and existing URLs intact. One shared pesticide report only needs one file.
2. In [labResults.json](data/labResults.json), duplicate the first object **at the top** for each new lot. Use a unique `SCLT0203-NNN-NNN` ID and the exact cultivar name. Keep lots newest first. The first harvest number populates Current Harvest, the [wholesale letter](scripts/closing.mjs) and the inquiry drawer. Each cultivar links to its first matching lot.
3. Set `matrix`, `lab` and `tested` (potency test date, YYYY-MM-DD). In `reports` use filenames only. `potency` is the primary Test Results PDF. Include `pathogens`, `pesticides` and `terpenes` only where applicable. Reuse the same filename for a documented composite. Remove stale optional fields from the copied entry.
4. Copy `thc`, `cannabinoids` and `moisture` as percentages, and `waterActivity` as a decimal from 0 to 1. Omit unavailable numbers or set them to null. Never use zero as a placeholder. List **only** explicitly passing panels under `passed`. “Complete” alone is not a pass. Omit `availability` unless confirmed by Carl.
5. Rebuild. Open `/labresults?lot=SCLT0203-020-003` with the new ID and compare each report with the label and summary.

Archive decisions: duplicate Strawnana rows are merged. Three old 010 listings with 011 paperwork retain their old numbers as search aliases. The 015 Garlic Crusher row uses the composite naming that cultivar. The 009 Gorilla Nut record retains the separately labeled 07 pathogen PDF as `archive`, not evidence for 009. Use `note` to record any further discrepancies. Do not change a lab's document.

## Cultivars and stores

- The letter shows each current lot's COA. Its checkboxes use exact names from [cultivars.json](data/cultivars.json) and mirror the buyer form. A lot without a matching cultivar still has a COA link but cannot be selected. Check the seal, choices, and lot links after adding a harvest. The footer uses Vermont time (morning scene from 06:00 to 17:59 Eastern, dusk otherwise); the sun and moon buttons override it for the page visit.
- [cultivars.json](data/cultivars.json) controls the tasting deck and wholesale interests. Duplicate a record and supply a unique slug. In `images/cultivars/` add the original photo as `slug.webp` and the transparent flower as `slug-cutout.webp`. The first five cutouts also appear above the homepage collection. Set `lean` to Indica, Hybrid or Sativa and `time` to Daytime or Evening. The `meter` is a descriptive 0 (day) to 100 (night) position, not a lab measurement. Use null for unknown parentage. Flavor tags filter by exact text.
- [retailers.json](data/retailers.json) holds store addresses, official menu and source links, phone numbers and regions (Northern, Central, Southern). Add a new town's approximate [latitude, longitude] under `townCenters`. Pins identify towns only. Directions use street addresses. Set `hoursOnly` if the store limits phone inquiries. No live inventory is implied.
- [The finder](js/finder.js) loads one local relief map as the visitor approaches the directory. Its gold line joins Walden to a town, not a driving route. “Near me” requests a single position on demand and sorts by straight-line distance to town centers in the browser. The site does not store or upload that position. Check new labels at phone and desktop sizes.
- [Artwork and source notes](ARTWORK.md) identify the original and illustrative assets. Fonts, Lucide, Lenis, GSAP and [Leaflet 1.9.4](vendor/leaflet/LICENSE) are served locally.

## Before release

- Netlify uses [netlify.toml](netlify.toml), publishing only the assembled public files. Legacy detail and checkout routes are copied unchanged. Keep the four generated root pages in sync with the source. Building locally does not publish anything.
- Set `RESEND_API_KEY` and `CLOUD9_FROM` in Netlify's function environment using a verified Resend sender. Never put secrets in HTML or Git. [The handler](netlify/functions/inquiry.mjs) sends only to carl@cloud9cannavt.com, with the contact as Reply-To. Without confirmed acceptance, the visitor gets an email draft to send manually. Verify delivery with an authorized test before enabling real traffic.
- Review copy, inventory, license, store details and lab summaries with Carl. Follow the [CCB advertising guidance](https://ccb.vermont.gov/sites/ccb/files/documents/Advertising.Guidance_2.2.2026_A.pdf) and [Vermont prepublication submission rules](https://legislature.vermont.gov/statutes/section/07/033/00864). The gate pairs a visit-scoped confirmation with a 30-day maximum timestamp. A previously stored timestamp alone cannot skip it. Keep [the warning](data/vermont-warning.txt) verbatim and check for updates before release.
