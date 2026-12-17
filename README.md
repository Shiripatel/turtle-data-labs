# Turtle Data Labs

AI agents and data for finance and operations teams. We build agents that investigate your numbers, explain what changed and act with your approval, on a data foundation you can trust.

**Website:** https://shiripatel.github.io/turtle-data-labs/

## What we offer

- **AI agents and workflows:** a finance assistant, an accounts payable agent and an audit and controls agent, plus agents built to order
- **Ask-your-data assistants:** plain-English questions answered from your own systems and documents
- **Data foundation:** clean, connected data on Microsoft Fabric or Databricks
- **Process automation, dashboards and reporting, AI governance and data quality**
- **Managed services:** monthly monitoring of answers, costs, access and integrations

This repository holds the website and its live demos. All demo data is made up.

## Live pages

- Website, with an interactive finance assistant in the hero: https://shiripatel.github.io/turtle-data-labs/
- Business dashboard demo: https://shiripatel.github.io/turtle-data-labs/dashboard/
- Accounts payable agent demo: https://shiripatel.github.io/turtle-data-labs/invoice-reader/

## Demos

### Business dashboard

Sales, costs, profit margin and overdue invoices for a sample supply company, with filters by period and location. It flags possible duplicate payments and late invoices on its own.

![Business dashboard](assets/dashboard.png)

### Accounts payable agent

Shows how AI reads an invoice, fills in the fields and checks it against purchase orders and past payments. The demo uses three sample invoices with pre-set results.

![Accounts payable agent](assets/invoice-reader.png)

## How it is built

- `index.html` is the website: one plain HTML file with no build step. The finance assistant in its hero is a scripted demo that uses the same sample data as the dashboard.
- The two demos are built with [Astryx](https://astryx.atmeta.com), Meta's React design system. Their source is in `demos-src/` (one `page.tsx` per demo, plus a shared theme in `demos-src/shared/turtleTheme.ts`).
- `npm install` then `npm run build:demos` renders each demo to one self-contained HTML file in `dashboard/` and `invoice-reader/`. Edit the source and rebuild; never edit those HTML files by hand.

## Credits

The `.claude/skills/unslop` design skill is [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It is copied unchanged from upstream commit 896748a.

The `.claude/skills/hallmark` design skill is [Hallmark](https://github.com/nutlope/hallmark) by the Hallmark contributors, used under the MIT License (see `.claude/skills/hallmark/LICENSE`). It is copied unchanged from upstream commit 04977e1.
