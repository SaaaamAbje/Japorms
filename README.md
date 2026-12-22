# Porma — Phase 2

Personal wardrobe and shopping wishlist. Frontend only. Your data is saved in your browser (IndexedDB).

## Run

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3100
```

Production: `npm run build && npm start`. Checks: `npm run typecheck && npm run lint`.

## Structure

```
src/
  app/            routes: /, /wardrobe, /to-buy, /recommendations, /analytics, /settings
  components/
    ui/           shadcn-style primitives
    layout/       app shell, sidebar, top bar, mobile navigation
    shared/       product image, headers, empty states, bars
    dashboard/    overview and analytics views
    wardrobe/     toolbar, grid/list, item details
    wishlist/     list, card, add form
    settings/     settings view
    store-provider.tsx   app state, saved to IndexedDB
  data/           default settings
  types/          domain types
  lib/            database, photo resizing, formatting, filtering
```

## Limitations

- Data stays in one browser on one device, and is tied to the address (`localhost:3100`). Clearing site data erases it. There is no backup or sync.
- No database server, authentication, AI or camera access.
- Recommendations are not built yet.
- No sample data: every item shown was entered by you.
