// Turtle Data Labs demo: business dashboard for a made-up supply company.
// Built with Astryx components and rendered to ../../dashboard/index.html
// with `npm run build:demos`. All data below is sample data.

import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/fonts.css';
import {useMemo, useState} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {AppShell} from '@astryxdesign/core/AppShell';
import {VStack, HStack, Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Icon} from '@astryxdesign/core/Icon';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Selector} from '@astryxdesign/core/Selector';
import {List, ListItem} from '@astryxdesign/core/List';
import {Table, proportional, pixel} from '@astryxdesign/core/Table';
import type {TableColumn} from '@astryxdesign/core/Table';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {
  LineChart, Line, BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {ArrowUpIcon, ArrowDownIcon, ExclamationTriangleIcon, InformationCircleIcon} from '@heroicons/react/24/outline';
import {StopIcon} from '@heroicons/react/24/solid';
import {turtleTheme} from '../shared/turtleTheme';

// ============= DATA (sample) =============

const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
type Loc = 'Newark' | 'Edison' | 'Trenton';
const LOCATIONS: Loc[] = ['Newark', 'Edison', 'Trenton'];
const DATA: Record<Loc, {rev: number[]; cost: number[]; mix: number[]}> = {
  Newark: {rev: [182, 176, 191, 204, 198, 215, 223, 219, 236, 241, 252, 268], cost: [131, 128, 137, 145, 142, 152, 157, 155, 166, 169, 176, 186], mix: [0.36, 0.24, 0.17, 0.13, 0.1]},
  Edison: {rev: [121, 118, 125, 131, 128, 137, 134, 142, 139, 151, 148, 156], cost: [84, 83, 88, 93, 92, 100, 99, 107, 106, 117, 116, 124], mix: [0.3, 0.27, 0.2, 0.14, 0.09]},
  Trenton: {rev: [74, 79, 77, 83, 88, 86, 91, 95, 93, 99, 104, 108], cost: [55, 58, 56, 60, 63, 62, 65, 68, 66, 70, 73, 75], mix: [0.33, 0.21, 0.19, 0.16, 0.11]},
};
const LINES = ['Packaging', 'Cleaning supplies', 'Safety gear', 'Office supplies', 'Other'];

interface Invoice extends Record<string, unknown> {id: string; loc: Loc; customer: string; amount: number; days: number}
const INVOICES: Invoice[] = [
  {id: 'INV-4418', loc: 'Newark', customer: 'Harlow Bakery Group', amount: 18400, days: 74},
  {id: 'INV-4502', loc: 'Newark', customer: 'Pine Street Dental', amount: 6250, days: 22},
  {id: 'INV-4391', loc: 'Newark', customer: 'Castellan Hotels', amount: 23900, days: 96},
  {id: 'INV-4533', loc: 'Newark', customer: 'Riverbend Auto Care', amount: 3120, days: 9},
  {id: 'INV-4467', loc: 'Edison', customer: 'Marlow & Finch Cafe', amount: 9870, days: 41},
  {id: 'INV-4489', loc: 'Edison', customer: 'Oakridge Fitness', amount: 12640, days: 33},
  {id: 'INV-4410', loc: 'Edison', customer: 'Tri-County Movers', amount: 15300, days: 68},
  {id: 'INV-4541', loc: 'Edison', customer: 'Lumen Print Shop', amount: 2480, days: 12},
  {id: 'INV-4455', loc: 'Trenton', customer: 'Delmar Catering', amount: 7760, days: 52},
  {id: 'INV-4520', loc: 'Trenton', customer: 'Bright Steps Daycare', amount: 4190, days: 17},
  {id: 'INV-4402', loc: 'Trenton', customer: 'Kessler Hardware', amount: 11250, days: 88},
];
// Payments made, used to look for duplicates.
const PAYMENTS: Array<{loc: Loc; vendor: string; date: string; amount: number}> = [
  {loc: 'Newark', vendor: 'Apex Freight', date: 'Nov 12', amount: 4860},
  {loc: 'Newark', vendor: 'Apex Freight', date: 'Nov 12', amount: 4860},
  {loc: 'Newark', vendor: 'Garden State Paper', date: 'Nov 18', amount: 12300},
  {loc: 'Edison', vendor: 'Unity Packaging', date: 'Nov 05', amount: 7420},
  {loc: 'Edison', vendor: 'Coastal Utilities', date: 'Nov 20', amount: 1980},
  {loc: 'Trenton', vendor: 'Metro Pallet Co.', date: 'Nov 09', amount: 3150},
  {loc: 'Trenton', vendor: 'Metro Pallet Co.', date: 'Nov 09', amount: 3150},
];

// ============= HELPERS =============

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const usd = (n: number) => '$' + n.toLocaleString('en-US');
const money = (k: number) => (k >= 1000 ? '$' + (k / 1000).toFixed(2) + 'M' : '$' + Math.round(k) + 'K');

type Change = {pct: number; unit: '%' | 'pts'; goodWhenUp: boolean} | null;

// ============= PARTS =============

function Stat({label, value, change, note}: {label: string; value: string; change: Change; note: string}) {
  const up = change ? change.pct >= 0 : true;
  const good = change ? up === change.goodWhenUp : true;
  return (
    <Card>
      <VStack gap={1}>
        <Text type="supporting" color="secondary">{label}</Text>
        <Text type="display-3" hasTabularNumbers>{value}</Text>
        <HStack gap={1} vAlign="center">
          {change ? (
            <>
              <Icon icon={up ? ArrowUpIcon : ArrowDownIcon} size="xsm" color={good ? 'success' : 'error'} />
              <Text type="supporting" weight="medium" hasTabularNumbers>
                {Math.abs(change.pct).toFixed(1)}{change.unit === 'pts' ? ' pts' : '%'}
              </Text>
            </>
          ) : null}
          <Text type="supporting" color="secondary">{note}</Text>
        </HStack>
      </VStack>
    </Card>
  );
}

function SectionTitle({title, note}: {title: string; note: string}) {
  return (
    <VStack gap={0.5}>
      <Heading level={4} accessibilityLevel={2}>{title}</Heading>
      <Text type="supporting" color="secondary">{note}</Text>
    </VStack>
  );
}

function Legend({tone, label}: {tone: 'accent' | 'secondary' | 'error'; label: string}) {
  return (
    <HStack gap={2} vAlign="center">
      <Icon icon={StopIcon} size="xsm" color={tone} />
      <Text type="supporting" color="secondary">{label}</Text>
    </HStack>
  );
}

function ChartTip({active, payload, label}: {active?: boolean; payload?: Array<{name: string; value: number}>; label?: string}) {
  if (!active || !payload?.length) return null;
  const sales = payload.find(p => p.name === 'Sales')?.value ?? 0;
  const costs = payload.find(p => p.name === 'Costs')?.value ?? 0;
  return (
    <Card padding={3} elevation="med">
      <VStack gap={1}>
        <Text type="supporting" weight="medium">{label}</Text>
        <Text type="supporting" hasTabularNumbers>Sales ${sales}K</Text>
        <Text type="supporting" hasTabularNumbers>Costs ${costs}K</Text>
        <Text type="supporting" color="secondary" hasTabularNumbers>Profit ${sales - costs}K</Text>
      </VStack>
    </Card>
  );
}

const SALES = 'var(--color-icon-accent)';
const COSTS = 'var(--color-icon-secondary)';
const LATE = 'var(--color-icon-error, var(--color-error))';
const AXIS = {fontSize: 12, fill: 'var(--color-text-secondary)'};

// ============= PAGE =============

export default function Dashboard() {
  const [period, setPeriod] = useState('6');
  const [loc, setLoc] = useState<string | null>('all');

  const view = useMemo(() => {
    const n = Number(period);
    const from = 12 - n;
    const locs = loc === 'all' || !loc ? LOCATIONS : [loc as Loc];
    const series = (key: 'rev' | 'cost') => MONTHS.map((_, i) => sum(locs.map(l => DATA[l][key][i])));
    const rev = series('rev');
    const cost = series('cost');
    const r = sum(rev.slice(from));
    const c = sum(cost.slice(from));
    const margin = ((r - c) / r) * 100;
    const hasPrev = n <= 6;
    const pr = hasPrev ? sum(rev.slice(from - n, from)) : 0;
    const pc = hasPrev ? sum(cost.slice(from - n, from)) : 0;
    const pm = hasPrev ? ((pr - pc) / pr) * 100 : 0;
    const invoices = INVOICES.filter(x => locs.includes(x.loc)).sort((a, b) => b.amount - a.amount);
    const chart = MONTHS.slice(from).map((m, i) => ({month: m, Sales: rev[from + i], Costs: cost[from + i]}));
    const lines = LINES.map((name, j) => ({id: name, name, value: sum(locs.map(l => sum(DATA[l].rev.slice(from)) * DATA[l].mix[j]))}))
      .sort((a, b) => b.value - a.value);
    const buckets = [
      {name: '1-30', lo: 1, hi: 30}, {name: '31-60', lo: 31, hi: 60},
      {name: '61-90', lo: 61, hi: 90}, {name: 'Over 90', lo: 91, hi: 9999},
    ].map(b => {
      const inB = invoices.filter(x => x.days >= b.lo && x.days <= b.hi);
      return {name: b.name, value: sum(inB.map(x => x.amount)), count: inB.length, late: b.lo > 60};
    });
    // Look-fors, worked out from the data.
    const alerts: Array<{tone: 'error' | 'neutral'; title: string; body: string}> = [];
    const seen: Record<string, number> = {};
    PAYMENTS.filter(p => locs.includes(p.loc)).forEach(p => {
      const k = p.vendor + p.date + p.amount;
      seen[k] = (seen[k] ?? 0) + 1;
      if (seen[k] === 2) {
        alerts.push({tone: 'error', title: 'Possible duplicate payment', body: `${p.vendor} was paid ${usd(p.amount)} twice on ${p.date} (${p.loc})`});
      }
    });
    if (hasPrev) {
      const rg = ((r - pr) / pr) * 100;
      const cg = ((c - pc) / pc) * 100;
      alerts.push(cg > rg
        ? {tone: 'neutral', title: 'Costs are growing faster than sales', body: `Costs up ${cg.toFixed(1)}%, sales up ${rg.toFixed(1)}% vs the previous ${n} months`}
        : {tone: 'neutral', title: 'Sales are growing faster than costs', body: `Sales up ${rg.toFixed(1)}%, costs up ${cg.toFixed(1)}% vs the previous ${n} months`});
    }
    if (invoices.length) {
      alerts.push({tone: 'neutral', title: 'Largest overdue customer', body: `${invoices[0].customer} owes ${usd(invoices[0].amount)}, ${invoices[0].days} days late`});
    }
    return {n, r, c, margin, hasPrev, pr, pc, pm, invoices, chart, lines, buckets, alerts};
  }, [period, loc]);

  const due = sum(view.invoices.map(x => x.amount));
  const prevNote = view.hasPrev ? `vs previous ${view.n} months` : 'full year shown';
  const maxLine = view.lines[0]?.value ?? 1;

  const lineColumns: TableColumn<{id: string; name: string; value: number}>[] = [
    {key: 'name', header: 'Product line', width: proportional(1, {minWidth: 116})},
    {
      key: 'bar', header: 'Share', width: proportional(1, {minWidth: 56}),
      renderCell: item => <ProgressBar value={item.value} max={maxLine} label={`${item.name} sales`} isLabelHidden />,
    },
    {
      key: 'value', header: 'Sales', width: pixel(72), align: 'end',
      renderCell: item => <Text type="body" hasTabularNumbers>{money(item.value)}</Text>,
    },
  ];

  const status = (days: number) =>
    days > 60 ? <HStack gap={2} vAlign="center"><StatusDot variant="error" label="Urgent" /><Text type="body">Urgent</Text></HStack>
      : days > 30 ? <HStack gap={2} vAlign="center"><StatusDot variant="warning" label="Chase" /><Text type="body">Chase</Text></HStack>
        : <HStack gap={2} vAlign="center"><StatusDot variant="neutral" label="Watch" /><Text type="body">Watch</Text></HStack>;

  const invoiceColumns: TableColumn<Invoice>[] = [
    {
      key: 'customer', header: 'Customer', width: proportional(2, {minWidth: 160}),
      renderCell: item => (
        <VStack gap={0}>
          <Text type="body">{item.customer}</Text>
          <Text type="supporting" color="secondary">{item.id} · {item.loc}</Text>
        </VStack>
      ),
    },
    {key: 'amount', header: 'Amount', width: pixel(96), align: 'end', renderCell: item => <Text type="body" hasTabularNumbers>{usd(item.amount)}</Text>},
    {key: 'days', header: 'Days late', width: pixel(96), align: 'end', renderCell: item => <Text type="body" hasTabularNumbers>{item.days}</Text>},
    {key: 'status', header: 'Status', width: pixel(112), renderCell: item => status(item.days)},
  ];

  return (
    <Theme theme={turtleTheme} mode="light">
      <AppShell>
        <Layout
          height="auto"
          contentWidth={1200}
          content={
            <LayoutContent role="main" padding={6}>
              <VStack gap={6}>
                {/* Header */}
                <VStack gap={0.5}>
                  <Heading level={2} accessibilityLevel={1}>Northfield Supply Co.</Heading>
                  <Text type="supporting" color="secondary">Business dashboard · data to Nov 30, 2026 · sample data, not a real company</Text>
                </VStack>
                <HStack gap={3} vAlign="center" wrap="wrap">
                  <SegmentedControl value={period} onChange={setPeriod} label="Period">
                    <SegmentedControlItem value="3" label="3 months" />
                    <SegmentedControlItem value="6" label="6 months" />
                    <SegmentedControlItem value="12" label="12 months" />
                  </SegmentedControl>
                  <Selector
                    label="Location"
                    isLabelHidden
                    value={loc}
                    onChange={setLoc}
                    width={176}
                    options={[{value: 'all', label: 'All locations'}, ...LOCATIONS.map(l => ({value: l, label: l}))]}
                  />
                </HStack>

                {/* Stats */}
                <Grid columns={{minWidth: 200, max: 4}} gap={4}>
                  <Stat label="Sales" value={money(view.r)} change={view.hasPrev ? {pct: ((view.r - view.pr) / view.pr) * 100, unit: '%', goodWhenUp: true} : null} note={prevNote} />
                  <Stat label="Costs" value={money(view.c)} change={view.hasPrev ? {pct: ((view.c - view.pc) / view.pc) * 100, unit: '%', goodWhenUp: false} : null} note={prevNote} />
                  <Stat label="Profit margin" value={view.margin.toFixed(1) + '%'} change={view.hasPrev ? {pct: view.margin - view.pm, unit: 'pts', goodWhenUp: true} : null} note={prevNote} />
                  <Stat label="Overdue invoices" value={usd(due)} change={null} note={`${view.invoices.length} invoices past due`} />
                </Grid>

                {/* Main chart */}
                <Card padding={5}>
                  <VStack gap={4}>
                    <HStack gap={4} vAlign="end" wrap="wrap">
                      <StackItem size="fill"><SectionTitle title="Sales and costs by month" note="US dollars, thousands" /></StackItem>
                      <StackItem size="static">
                        <HStack gap={4} vAlign="center"><Legend tone="accent" label="Sales" /><Legend tone="secondary" label="Costs" /></HStack>
                      </StackItem>
                    </HStack>
                    <ResponsiveContainer width="100%" height={280}>
                      <LineChart data={view.chart} margin={{top: 8, right: 8, left: 0, bottom: 0}}>
                        <CartesianGrid horizontal vertical={false} stroke="var(--color-border)" />
                        <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} />
                        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={40} />
                        <Tooltip content={<ChartTip />} cursor={{stroke: 'var(--color-border)'}} />
                        <Line type="monotone" dataKey="Costs" name="Costs" stroke={COSTS} strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="Sales" name="Sales" stroke={SALES} strokeWidth={2.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </VStack>
                </Card>

                <Grid columns={{minWidth: 300, max: 3}} gap={4}>
                  {/* Things to look at */}
                  <Card padding={5}>
                    <VStack gap={3}>
                      <SectionTitle title="Things to look at" note="Found automatically in your data" />
                      <List hasDividers edge="flush">
                        {view.alerts.map(a => (
                          <ListItem
                            key={a.title + a.body}
                            align="first-line"
                            startContent={<Icon icon={a.tone === 'error' ? ExclamationTriangleIcon : InformationCircleIcon} size="sm" color={a.tone === 'error' ? 'error' : 'secondary'} />}
                            label={<Text type="body" weight="medium">{a.title}</Text>}
                            description={<Text type="supporting" color="secondary">{a.body}</Text>}
                          />
                        ))}
                      </List>
                    </VStack>
                  </Card>

                  {/* Invoice ages */}
                  <Card padding={5}>
                    <VStack gap={4}>
                      <SectionTitle title="Unpaid invoices by age" note="Days past due date, as of Nov 30" />
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={view.buckets} margin={{top: 8, right: 0, left: 0, bottom: 0}}>
                          <CartesianGrid horizontal vertical={false} stroke="var(--color-border)" />
                          <XAxis dataKey="name" tick={AXIS} axisLine={false} tickLine={false} />
                          <YAxis tick={AXIS} axisLine={false} tickLine={false} width={48} tickFormatter={(v: number) => '$' + Math.round(v / 1000) + 'K'} />
                          <Tooltip
                            cursor={{fill: 'var(--color-border)'}}
                            content={({active, payload}) => active && payload?.length ? (
                              <Card padding={3} elevation="med">
                                <VStack gap={1}>
                                  <Text type="supporting" weight="medium">{String(payload[0].payload.name)} days</Text>
                                  <Text type="supporting" hasTabularNumbers>{usd(Number(payload[0].payload.value))} · {String(payload[0].payload.count)} invoices</Text>
                                </VStack>
                              </Card>
                            ) : null}
                          />
                          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={56}>
                            {view.buckets.map(b => <Cell key={b.name} fill={b.late ? LATE : COSTS} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                      <HStack gap={4} vAlign="center"><Legend tone="secondary" label="Up to 60 days" /><Legend tone="error" label="Over 60 days" /></HStack>
                    </VStack>
                  </Card>

                  {/* Product lines */}
                  <Card padding={5}>
                    <VStack gap={3}>
                      <SectionTitle title="Sales by product line" note="Selected period" />
                      <Table data={view.lines} columns={lineColumns} idKey="id" density="compact" />
                    </VStack>
                  </Card>
                </Grid>

                {/* Overdue customers */}
                <Card padding={5}>
                <VStack gap={3}>
                  <SectionTitle title="Overdue customers" note="Largest first" />
                  <Table<Invoice> data={view.invoices} columns={invoiceColumns} idKey="id" density="compact" hasHover />
                </VStack>
                </Card>

                <Text type="supporting" color="secondary">Demo dashboard with made-up data. Built by Turtle Data Labs.</Text>
              </VStack>
            </LayoutContent>
          }
        />
      </AppShell>
    </Theme>
  );
}
