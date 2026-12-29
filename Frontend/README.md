# Frontend

React 19 + Vite, Tailwind CSS 4 and shadcn/ui (Base UI).

## Getting started

```bash
npm install
npm run dev
```

In development, `/api` requests are proxied to `https://api.singhroadlinks.com`. To use a local backend, copy `.env.example` to `.env.local` and set `API_PROXY_TARGET`.

In production the browser calls the API directly, so the backend must list the site's origin in `CORS_ORIGINS`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run lint` | Run ESLint |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |

## Structure

```text
src/
  app/          App shell: providers and routes
  components/
    common/     Shared form building blocks
    layout/     Navbar and page layout
    ui/         shadcn/ui primitives
  config/       Environment configuration
  features/     One folder per business area (auth, lr, bill, challan, home)
  lib/          API client, token storage, utilities
```

- Keep code used by one feature inside that feature's folder.
- Call the backend through `lib/api-client.js`, never `fetch` directly.
- Base UI has no `asChild`: use the `render` prop, or `buttonVariants()` on a `Link`.
