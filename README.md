# Tripplanner

Personal travel planner UI for comparing flights, family-friendly stays, and full-trip savings in one place.

This project is designed for personal trip planning first. The value is in the comparison layer:

- flexible flight date comparisons
- takeoff-time filtering
- family-stay filtering for kitchen, laundry, and whole-unit needs
- cross-combination savings visualization
- itinerary planning on top of the chosen trip

Phase 1 does not depend on paid APIs. It supports mock and manual input modes so you can use it immediately and add live integrations later.

## What it does

- Define a trip once with shared criteria
- Load mock flight and stay options
- Add manual flight and stay options from other sources
- Compare combined trip cost instead of isolated component prices
- See where savings survive or disappear across flight + stay pairings
- Generate a day-by-day itinerary from the selected combination

## Current input modes

### Mock mode

Useful for development and testing. Loads realistic seeded options for Amsterdam so the savings and itinerary flows are usable immediately.

### Manual import mode

Useful for real planning before live API access exists. You can:

- paste provider links
- enter prices and timings manually
- bring in shortlisted options from different sites

The app then normalizes those entries and applies the same comparison logic to all of them.

### Live API mode

Planned next. The app is structured so official providers can be added behind connector interfaces without rebuilding the UI.

Likely first integrations:

- flights: Amadeus or another official provider
- stays: first legitimate accessible provider

## Project structure

```text
src/
  app/
  connectors/
    flights/
    stays/
  data/mock/
  features/
    combinations/
    itinerary/
  state/
  utils/
```

## Local development

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Why this architecture

This app is intentionally built around normalized internal models and connector boundaries so the source of data can change without rewriting the product logic.

That keeps the important part stable:

- your custom filters
- savings logic
- trip tradeoff explanations
- itinerary generation

## Next steps

- add README screenshots once the UI stabilizes
- wire one real flight connector behind the current interface
- add import helpers for CSV/JSON
- add shortlist persistence/export

