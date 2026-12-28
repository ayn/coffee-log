# Coffee Log

A year-by-year log of coffees I’ve picked up, mostly through Lightmist. Search lots, filter by origin, variety, process, roaster, roasting country and month, or share the current view with a link. Switch between list and gallery. Each landscape is drawn in the browser with seeded curves, using the coffee as the seed. The motion control follows reduced-motion preferences.

The root shows the latest year. Share view pins a year, e.g. `/2026?origin=Panama`.
Older `?year=2026` links still work. A year in the path takes priority.
The web build uses Cloudflare Pages' default SPA fallback and root-relative font URLs.
Other hosts should serve index.html for four-digit year paths, with or without a trailing slash.

## Run locally

With Node 22 or later, run `npm run dev` and visit http://localhost:4321. No install, API keys, database or external fonts are needed. Set PORT to change the port. Save changes and refresh your browser. Run `npm run build` to produce the deployable `site/` folder and a single-file offline `preview.html`. Run `npm test` to verify the build.

## Make it yours

Edit the title, author and links in `src/index.html`, and the clock in `src/app.js`. Replace `coffees.json` with your own nonempty list of records. All fields in this file are public and searchable. Keep orders, contacts and private notes outside the repo.

```json
[
  {
    "roaster": "Flower Child",
    "coffee": "Danche",
    "year": 2026,
    "recordMonth": 10,
    "month": 12,
    "country": "United States",
    "origin": "Ethiopia",
    "variety": "Landrace",
    "process": "Honey",
    "detail": "Yellow honey"
  }
]
```

- **All coffees** includes acquisitions, shared sets, advent samples and drops. The month is the record month (purchase, roast, drop or first available note). The log counts entries; different processes, lots and roasters can share a farm. Some dates are approximate. Open a row for provenance.
- **Brew months** includes only coffees with a known brewing month. Use a number from 1 to 12 for `month` and `null` when unknown. A `brewMonths` array can record multiple months for the same coffee. Keep each year's data in that year. The year picker uses the years present in the file.
- **origin** is the producing country; **country** is where it was roasted. Use an empty string for missing metadata. Use broad processes such as Washed, Honey or Natural, with specifics in `detail`. Optional keys include `region`, `city`, `series`, `producer`, `quantity`, `source` and `aliases`.

## Deploy

Publish only `site/`. For automatic deployment, pick one option:

1. Cloudflare Pages Git integration: connect your GitHub fork, select main, build command `npm run build`, output directory `site`, Node 22. Leave CF_PAGES_PROJECT unset. Pages handles branch previews and updates on merge.
2. GitHub Actions: create a Direct Upload Pages project. Set the repository variable CF_PAGES_PROJECT to its name and add secrets CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (Pages Edit). The included workflow builds and tests pull requests. Only main deploys, after you configure the project. Run the workflow manually for the first deployment.

Add the hostname through Pages → Custom domains after inspecting the preview. A DNS record alone does not bind the hostname to Pages.

Code and landscape artwork are MIT licensed. DM Sans, Instrument Serif and IBM Plex Mono are bundled as Latin WOFF2 subsets via Fontsource. Their SIL Open Font Licenses are in public/fonts.

For the 2026 Aviary season, the month follows the [roaster’s regular release calendar](https://aviary.coffee/collections/2026-season-coffees). A season release can also appear in a tasting set. Keep one entry per lot and retain both references. Arrival and brewing are recorded separately.
