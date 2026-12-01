# API usage

`roundTrip` and `findRoundTrips` are pure. They do not call AtomicMarket.

If a later adapter maps sales into `Trade` rows, prefer a **bounded** sample:

```http
GET https://wax.api.atomicassets.io/atomicmarket/v1/sales?state=3&limit=20&order=desc&sort=updated
```

Sold sales (`state=3`) are not paired by the API. Pairing is local. Custom origin: `https` only, no path. Do not ban accounts from this predicate. Do not claim a full-market wash scan.

Unsent request builders: `src/api.ts` / `src/usecases.ts` (`executed: false`).
