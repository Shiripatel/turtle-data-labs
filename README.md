# Turtle Data Labs

Dashboards, AI workflows, websites and custom apps for small and mid-size businesses.

This repository holds our website and live demos. All demo data is made up.

## Live pages

- Website: https://shiripatel.github.io/turtle-data-labs/
- Business dashboard demo: https://shiripatel.github.io/turtle-data-labs/dashboard/
- AI invoice reader demo: https://shiripatel.github.io/turtle-data-labs/invoice-reader/

## Demos

### Business dashboard

Sales, costs, profit margin and overdue invoices for a sample supply company, with filters by period and location. It flags possible duplicate payments and late invoices on its own.

![Business dashboard](assets/dashboard.png)

### AI invoice reader

Shows how AI reads an invoice, fills in the fields and checks it against purchase orders and past payments. The demo uses three sample invoices with pre-set results.

![AI invoice reader](assets/invoice-reader.png)

## How it is built

- `index.html` is the website: one plain HTML file with no build step.
- The two demos are built with [Astryx](https://astryx.atmeta.com), Meta's React design system. Their source is in `demos-src/` (one `page.tsx` per demo, plus a shared theme in `demos-src/shared/turtleTheme.ts`).
- `npm install` then `npm run build:demos` renders each demo to one self-contained HTML file in `dashboard/` and `invoice-reader/`. Edit the source and rebuild; never edit those HTML files by hand.

## Credits

The `.claude/skills/unslop` design skill is [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It is copied unchanged from upstream commit 896748a.

The `.claude/skills/hallmark` design skill is [Hallmark](https://github.com/nutlope/hallmark) by the Hallmark contributors, used under the MIT License (see `.claude/skills/hallmark/LICENSE`). It is copied unchanged from upstream commit 04977e1.
