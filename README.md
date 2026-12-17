# Turtle Data Labs

Custom AI agents for any business problem. Bring the problem; we build, connect and run the agent, on a data foundation you can trust, with a person approving anything that sends, pays or changes a record.

**Website:** https://shiripatel.github.io/turtle-data-labs/

## What we offer

- **AI agents for every team:** finance, sales, support, operations, HR, and data, risk and documents (18 agents in the catalogue on the website, and more built to order)
- **Ask-your-data assistants:** plain-English questions answered from your own systems and documents
- **Data foundation:** clean, connected data on Microsoft Fabric or Databricks
- **Process automation, dashboards and reporting, AI governance and data quality**
- **Managed services:** monthly monitoring of answers, costs, access and integrations

This repository holds the website and its live demos. All demo data is made up.

## Live pages

- Website, with an interactive agent demo for finance, sales, support and operations in the hero: https://shiripatel.github.io/turtle-data-labs/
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

- `index.html` is the website: one plain HTML file with no build step. The agent demo in its hero is scripted and uses the same sample company as the dashboard. The Agents menu in the top bar is built from the catalogue section, so edit the catalogue once.
- The two demos are built with [Astryx](https://astryx.atmeta.com), Meta's React design system. Their source is in `demos-src/` (one `page.tsx` per demo, plus a shared theme in `demos-src/shared/turtleTheme.ts`).
- `npm install` then `npm run build:demos` renders each demo to one self-contained HTML file in `dashboard/` and `invoice-reader/`. Edit the source and rebuild; never edit those HTML files by hand.

## Credits

The `.claude/skills/unslop` design skill is [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It is copied unchanged from upstream commit 896748a.

The `.claude/skills/hallmark` design skill is [Hallmark](https://github.com/nutlope/hallmark) by the Hallmark contributors, used under the MIT License (see `.claude/skills/hallmark/LICENSE`). It is copied unchanged from upstream commit 04977e1.

The `.claude/skills/accessibility-engineering`, `.claude/skills/performance-optimization` and `.claude/skills/shipping-and-launch` skills come from [agent-skills](https://github.com/addyosmani/agent-skills) by Addy Osmani, used under the MIT License (see the `LICENSE` file in each folder). They are copied unchanged from upstream commit 57d90c8. We use them to check accessibility, page speed and launch readiness before the site goes out to clients.
