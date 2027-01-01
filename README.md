# SolaceandCo. Charters

A yacht charter website for three yachts in Constanța, Romania. It is a static site with no build step.

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. The JavaScript modules need a local server, so opening `index.html` directly from disk will leave the page incomplete.

## Tests

```sh
node --test   # Node 22.7 or newer
```

## Where things live

- `index.html`: the page markup.
- `styles.css`: fonts, layout and styling.
- `js/data.js`: yachts, prices, routes, extras, season and FAQ. All of these are sample values.
- `js/booking.js`: pricing, availability, validation and booking storage.
- `js/art.js`: the illustrated SVG scenes.
- `js/app.js`: page rendering and the booking flow.

Bookings are stored in the visitor's browser (`localStorage`) and no payment is taken. To accept real bookings, replace `createStore` in `js/booking.js` with calls to a booking backend.
