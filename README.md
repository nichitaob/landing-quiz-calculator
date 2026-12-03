# Ruleta: landing page with a kitchen price calculator

**Live demo:** https://nichitaob.github.io/landing-quiz-calculator/

One-page site for a made-to-measure kitchen workshop in Chișinău. The visitor answers six short
questions (apartment block series, layout, wall lengths, fronts, worktop, extras) and the page redraws
a to-scale plan of their kitchen with a price range next to it, then books a free home measurement.

## Why it's built this way

- **The block series trick.** Most Chișinău flats come from a handful of Soviet-era series (143, 135, 102,
  "Khrushchyovka"), and kitchens in the same series have nearly the same walls. Picking the series fills in
  the wall lengths, so most people get a price without measuring anything. The sliders correct it.
- **A plan instead of a progress bar.** The right half of the screen is the measurer's sketch: walls,
  cabinets split into real 60/45/40 cm modules, sink, hob, tall columns, dimensions in centimetres. It is
  drawn in SVG from the same numbers the price comes from.
- **An honest range.** The price is shown as a band (−7%/+8%) because old walls are never straight; the
  page says so instead of promising an exact number.
- **The lead.** The form posts to `api/lead.js`, a serverless function that sends the request, with the
  whole kitchen configuration, to the workshop's Telegram. Served as static files without it, the form
  says it is a demo rather than pretending to send.

## Files

```
index.html        the page
css/site.css      all styles (no framework)
js/calc.js        price model: every price lives here, tested
js/plan.js        SVG plan drawing
js/main.js        quiz state, rendering, form, entrances
api/lead.js       serverless function → Telegram (TG_TOKEN, TG_CHAT)
tests/            node --test
```

## Run

ES modules don't load from `file://`, so serve the folder:

```
python -m http.server 8080      # or: npx serve .
```

Tests: `npm test`. No build step and no dependencies.

Photographs: Wikimedia Commons (CC BY / CC BY-SA, credited in the footer) and Unsplash via picsum.photos.
