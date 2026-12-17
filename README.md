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

Each page is a single HTML file with no build step and no outside libraries. Open any `index.html` in a browser to run it.

## Credits

The `.claude/skills/unslop` design skill is [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It is copied unchanged from upstream commit 896748a.
