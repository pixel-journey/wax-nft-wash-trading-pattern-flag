# A reversed pair inside a window

**Trust label:** `educational-reference`  
**Catalog:** `wax-ecosystem-blueprint-catalog` (private index; not this public course)

Same asset, parties swapped, 40 seconds apart. Flagged at 60 seconds, not at 30. `minWindowForPair` is **40**. Not a market scan.

The course is [EDUCATION.md](EDUCATION.md).

## What is true (executed)

| Rule | Result |
| --- | --- |
| alice→bob at 100, bob→alice at 140, window 60 | flagged |
| same pair, window 30 | not flagged (`|Δt|` is 40) |
| `minWindowForPair` on that pair | windowSec **40**; flags at 40, not at 39 |
| same direction | not flagged |
| fixture list at window 60 | one pair (asset 1); far reverse on asset 3 stays out |
| fixture list at window 120 | two pairs |
| seller equals buyer, bad names, non-decimal asset, time above 86400 | `flagged: false` with a reason, no throw |

Equal timestamps never flag (`left.at !== right.at`). A false flag means "not this pattern", not "the market is clean".

## What is actually in the repo

| Piece | Role |
| --- | --- |
| `src/wash.ts` | `roundTrip`, `findRoundTrips`, **`minWindowForPair`**, fixtures |
| `src/wash.test.ts` | Window, same-direction, min window, list scan |
| `src/usecases.ts` | HTTP requests, built and not sent |
| `src/Demo.tsx` | Adjustable window + fixture scan |
| [docs/API-USAGE.md](docs/API-USAGE.md) | Optional sales sample is not pairing |

```bash
npm test
npm run dev
```

**Do not** ban an account from this predicate. **Do not** describe it as an AtomicMarket scan.

Sibling volume math: [wax-wash-trading-volume-deduplicator](https://github.com/pixel-journey/wax-wash-trading-volume-deduplicator).

MIT — Pixel Journey
