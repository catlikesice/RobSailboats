# RobSailboats

A yacht charter website for three yachts in Constanța, Romania. It is a static site with no build step.

## Run locally

```sh
cd public && python3 -m http.server 8000
```

Then open http://localhost:8000.

## Tests

```sh
node --test   # Node 22.7 or newer
```

## Where things live

- `public/js/data.js`: yachts, prices, routes, extras, season and FAQ. All of these are sample values.
- `public/js/booking.js`: pricing, availability, validation and booking storage.
- `public/js/art.js`: the illustrated SVG scenes.
- `public/js/app.js`: page rendering and the booking flow.

Bookings are stored in the visitor's browser (`localStorage`) and no payment is taken. To accept real bookings, replace `createStore` in `public/js/booking.js` with calls to a booking backend.
