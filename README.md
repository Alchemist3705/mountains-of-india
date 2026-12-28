# Mountains of India

An atlas of India's mountain ranges and peaks with real 3D terrain. It builds to plain files, so there is no server or database.

## Automatic: GitHub does the work

1. Put this folder in a GitHub repository, on a branch called `main`.
2. In the repository, open Settings > Pages and set Source to **GitHub Actions**.
3. Open Actions > **Build terrain and site** > Run workflow. Enter `nanda-devi`, then later `first-release` or `all`.

The job downloads the elevation files, builds the 3D tiles and puts the site online. It keeps finished peaks between runs, so each is normally built once. Every later change to `main` updates the site.

## On your own computer

Needs Node 22 and Python 3.10 or later.

    npm install
    pip install rasterio pillow numpy
    python3 scripts/build_terrain.py nanda-devi --download
    npm run dev

Then open http://localhost:3000/peak/nanda-devi/

| Command | What it does |
| --- | --- |
| `... build_terrain.py first-release --download` | All Himalaya and Karakoram peaks |
| `... build_terrain.py all --download` | Every peak in `data/peaks.json` |
| `... build_terrain.py kamet --list` | Only print the download addresses |
| `npm run build` | Make the finished site in `out/` |

The converter compares each model with the listed height and position, and prints a warning if they disagree.

## Where things are

- `data/peaks.json`, `data/ranges.json`: all facts. After checking a height, set `heightSource` and `checkedOn`.
- `components/IndiaMap.tsx`: the India map. `components/PeakView.tsx`: the 3D view.
- `app/page.tsx`: home page. `components/Quiz.tsx`: the quiz. `app/globals.css`: all colours, type and spacing.
- `public/art`: artwork for the home page and for peaks whose 3D view is not built yet. It does not show real peaks.
- `components/Ad.tsx`: ad space, off until `NEXT_PUBLIC_ADS=on`.
- `NEXT_PUBLIC_SITE_URL`: set this to your web address when you have one.

## Before launch

- Check the national boundary in `public/map/india.jpg` against Survey of India data.
- Check heights, first-climb years and descriptions. They are drafts.
- Keep the Copernicus notice on every page that shows 3D terrain.

## Climbing guides

`data/climbing.json` holds permits, routes, approach, history and trivia for each peak. `data/climbers.json` holds the climbers. `scripts/build_routes.py` draws the approximate lines on the 3D terrain from the side of the mountain named for each route.

## Raised ranges and the India map

`public/ranges` holds a small 3D block for each range, `data/range-shapes.json` its outline and `data/range-blocks.json` its measured facts. The scripts used to make them, and both India maps, are kept in `scripts/ranges` for reference. They use the Survey of India boundary files from github.com/datameet/maps, Copernicus GLO-90 heights and Natural Earth range outlines.

## Hills, villages and smaller ranges

`data/subranges.json` holds the smaller ranges and hill groups. `public/local` holds every named hill, pass, town and village in small files that the map loads when a visitor zooms in. The names come from OpenStreetMap contributors (Open Database Licence) and GeoNames (CC BY 4.0), and the files in `public/local` are shared under the same terms. The scripts that made them are in `scripts/places`.

## Listings and Cloudflare

`data/contact.json` holds the public address for trekking companies. The page `/list-your-company/` opens, and joins the footer, once an email or WhatsApp number is there. Approved companies go in `data/listings.json` (the fields are in `lib/listings.ts`).

The workflow also puts the site on Cloudflare Pages once the repository has the secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (permission: Cloudflare Pages, Edit).

The site lives at https://themountainsofindia.com (name registered at BigRock, DNS on Cloudflare). The pages.dev, www and GitHub Pages addresses forward there (`app/layout.tsx`).
