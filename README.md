[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/vedreal/black-friday-deals-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/vedreal/black-friday-deals-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# Black Friday Deal Finder 2026

A static site of real Black Friday and Cyber Monday deals, found and checked by hand on Black Friday itself (27 November 2026) — each with its product, store, store link, sale price, usual price and check time, searchable and filterable by category, store and discount, with a verdict saying whether a deal is really a deal.

Built for the [black-friday-deal-finder-01](https://make.fun/c/black-friday-deal-finder-01) bounty on make.fun.

## The board

- **24 deals** from 5 stores: Amazon, Walmart, Best Buy, Target and Sam's Club
- **9 categories**: Audio, Tech, TVs, Laptops, Home, Kitchen, Toys, Gaming (and more via search)
- **Average discount 42%**, biggest cut 67% (Beats Studio Pro, $99 from $299 at Walmart)
- **14 of the 24 are REAL DEALs** — 40% or more off the store's advertised usual price

Every price was read from a store or a deals source on 27 November 2026 and is listed with the source that showed it and the time it was checked (14:20 UTC). Nothing here is a guess: a deal is listed only if a source showed both its sale price and its usual price.

## The verdict

- **REAL DEAL** — 40% or more off the advertised usual price
- **Good deal** — 25–39% off
- **Mild deal** — under 25% off

The verdict compares the sale price with the advertised usual price only. A big cut off a list price is not proof the product never sold cheaper — the site says so on the page, and every deal shows when it was checked and where the price was read, so the claim can be re-checked. Prices move all day on Black Friday; the price at checkout is the price that counts.

## How it works

- `app/index.html` opens in desktop Chrome and on a phone; everything it loads sits under `app/`, and the site makes **no network requests** at runtime — the deals live in `app/data.js`
- Search across title, store, category and notes; filter by category, store and minimum discount; sort by biggest discount, biggest dollar saving, lowest price or name; a "Real deals only" toggle shows just the 40%+ deals
- Every deal has its own page (`#/deal/<id>`) with the full check detail and related deals from the same category
- `main.ts` (Node 22, standard library only) validates the entry against the kit's gate — at most 4 screenshots of at most 256 KiB each, `app/` at most 993 files / 16 MiB, and every deal complete with a sale price below its usual price, an https store link and a valid check time — then copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand in to out/
```

## Screenshots

Under `screenshots/`: the board on desktop, a deal page on desktop, the board on a phone (390×844), and the board filtered to real deals only.

## License

MIT — see [LICENSE](LICENSE).
