# LeadX — Frontend (v3)

AI Lead Intelligence frontend for **fabricXai**, featuring the **HUNTER** copilot.
This is the `leadx_v3.html` prototype developed into a real, buildable Vite project —
same look, same behaviour, same demo data, now as maintainable code you can run,
extend, and ship.

> **Nothing in the UI or logic was changed.** The single HTML file was split into
> `index.html` + `main.css` + `app.js` verbatim. The only addition is one small
> function (`showFilterModal`) that the original file called but never defined —
> see *Known fixes* below.

---

## Run it

```bash
npm install
npm run dev        # dev server at http://localhost:5173 (opens automatically)
```

Production build:

```bash
npm run build      # outputs to dist/  (static, deploy anywhere)
npm run preview    # preview the production build locally
```

The build is fully static — `dist/` can be dropped on any static host
(Netlify, Vercel static, S3, Caddy, nginx) with no server code.

---

## Project structure

```
leadx-app/
├── index.html            # HTML shell: <head>, inline SVG icon sprite, all view markup
├── public/
│   └── app.js            # ALL interactivity (classic script — see note below)
├── src/
│   └── styles/
│       └── main.css      # ALL styles (design tokens, layout, components)
├── vite.config.js
├── package.json
└── README.md
```

### Why `app.js` lives in `public/` and is a *classic* script

The UI uses inline `onclick="fn()"` handlers throughout, which require the
functions to be on the **global scope**. A `type="module"` script would scope
them locally and break every button. Keeping `app.js` as a plain script in
`public/` preserves global scope in both dev and build.

**Do not** convert `app.js` to an ES module without first refactoring every
inline `onclick` to `addEventListener`.

---

## Where the demo data lives

All demo content is intentionally kept where the prototype had it, so behaviour
is identical:

| Data | Location |
|---|---|
| KPIs / pipeline / win rate | `STATE` object at top of `public/app.js` |
| HUNTER copilot replies (dossiers, drafts, rankings) | `HUNTER_RESPONSES`, `GENERIC_RESPONSES` in `public/app.js` |
| Live signal ticker items | `addLiveSignal()` in `public/app.js` |
| Leads / kanban cards / signal rows / contacts | inline in `index.html` (each view's markup) |
| Countdown timers (Primark / ASOS / H&M) | `STATE.countdownBase` in `public/app.js` |

This is the natural seam for a later real backend: replace these with API calls,
render the view markup from data, and the UI stays the same.

---

## What works (all demo, all client-side)

- 8 views: Dashboard, Leads (kanban), Signal Feed, Analytics, Outreach, Contacts, Compliance, Settings
- HUNTER copilot panel — dossiers, WhatsApp/email drafts, lead ranking, "AI proposes, you approve" send gates
- Drag-and-drop kanban with stage updates
- Modals (new lead, proposal, outreach, schedule, upgrade), toasts, notifications dropdown
- Global search, notes drawer, keyboard shortcuts (`?` to view them)
- Live signal ticker + countdown timers

## Known fixes applied

- **`showFilterModal()`** — the original `leadx_v3.html` wired the *"Filter
  Signals"* button to this function but never defined it (a silent dead button).
  Added a small stub that reuses the existing `showModal` + `filterSignalView`
  logic, so the control now filters signals as expected. See `public/app.js`.

---

## Next step when LeadX enters its build wave

This project is the **locked visual source of truth** for LeadX. When the product
reaches its build wave, port this design into the platform stack
(Next.js 15 App Router · TypeScript · Tailwind v4 · Prisma/Postgres RLS) via the
normal Claude Code wave process — the demo-data seams above map directly to the
real data layer. Same design, done once, at the right time.

---

*fabricXai · LeadX · HUNTER accent `#F97316`*
