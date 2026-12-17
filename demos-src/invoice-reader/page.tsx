// Turtle Data Labs demo: accounts payable agent for a made-up supply company.
// Built with Astryx components and rendered to ../../invoice-reader/index.html
// with `npm run build:demos`. The three invoices and their results are
// sample data with pre-set results; nothing is uploaded or sent anywhere.

import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/fonts.css';
import {useEffect, useRef, useState} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {AppShell} from '@astryxdesign/core/AppShell';
import {VStack, HStack, Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Icon} from '@astryxdesign/core/Icon';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {Divider} from '@astryxdesign/core/Divider';
import {List, ListItem} from '@astryxdesign/core/List';
import {Table, proportional, pixel} from '@astryxdesign/core/Table';
import type {TableColumn} from '@astryxdesign/core/Table';
import {CheckCircleIcon, XCircleIcon, ExclamationTriangleIcon, DocumentTextIcon} from '@heroicons/react/24/outline';
import {turtleTheme} from '../shared/turtleTheme';

// ============= DATA (sample) =============

type Tone = 'ok' | 'no' | 'wa';
interface Line extends Record<string, unknown> {id: string; desc: string; qty: number; price: number}
interface Invoice {
  vendor: string; addr: string; no: string; date: string; due: string; po: string;
  lines: Line[]; checks: Array<[Tone, string]>; result: [Tone, string, string];
}

const INVOICES: Invoice[] = [
  {
    vendor: 'Apex Freight LLC', addr: '410 Dock Road, Elizabeth, NJ', no: 'INV-20931', date: 'Nov 12, 2026', due: 'Dec 12, 2026', po: 'PO-1187',
    lines: [
      {id: '1', desc: 'Freight, Newark to Edison, 6 pallets', qty: 1, price: 3900},
      {id: '2', desc: 'Fuel surcharge', qty: 1, price: 640},
      {id: '3', desc: 'Liftgate service', qty: 1, price: 320},
    ],
    checks: [
      ['ok', 'Vendor is on your approved list'],
      ['ok', 'Total matches purchase order PO-1187 ($4,860.00)'],
      ['no', 'Already paid. Payment P-5521 on Nov 12 was for the same vendor, invoice number and amount'],
    ],
    result: ['no', 'Hold: possible duplicate payment', 'Paying this would send $4,860.00 to Apex Freight a second time'],
  },
  {
    vendor: 'Garden State Paper Co.', addr: '88 Mill Lane, Paterson, NJ', no: 'GSP-7742', date: 'Nov 18, 2026', due: 'Dec 18, 2026', po: 'PO-1203',
    lines: [
      {id: '1', desc: 'Corrugated boxes, 18x12x10', qty: 2000, price: 3.4},
      {id: '2', desc: 'Packing tape, 48 rolls', qty: 50, price: 62},
      {id: '3', desc: 'Kraft paper rolls', qty: 40, price: 60},
    ],
    checks: [
      ['ok', 'Vendor is on your approved list'],
      ['wa', 'Total is $500.00 above purchase order PO-1203 ($11,800.00). Kraft paper was ordered at 30 rolls and billed at 40'],
      ['ok', 'No earlier payment found for this invoice'],
    ],
    result: ['wa', 'Review: amount is higher than the purchase order', 'Ask the vendor about the 10 extra rolls of kraft paper before paying'],
  },
  {
    vendor: 'Coastal Utilities', addr: 'PO Box 5500, Trenton, NJ', no: 'CU-118-2026', date: 'Nov 20, 2026', due: 'Dec 05, 2026', po: 'None, utility bill',
    lines: [
      {id: '1', desc: 'Electricity, Edison warehouse, Oct 20 to Nov 19', qty: 1, price: 1710},
      {id: '2', desc: 'Delivery charges', qty: 1, price: 270},
    ],
    checks: [
      ['ok', 'Vendor is on your approved list'],
      ['ok', 'Utility bills do not need a purchase order. Amount is within 5% of last month ($1,912.00)'],
      ['ok', 'No earlier payment found for this invoice'],
    ],
    result: ['ok', 'Ready to approve', 'Every check passed'],
  },
];

const usd = (n: number) => '$' + n.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const total = (inv: Invoice) => inv.lines.reduce((s, l) => s + l.qty * l.price, 0);

const TONE_ICON = {ok: CheckCircleIcon, no: XCircleIcon, wa: ExclamationTriangleIcon} as const;
const TONE_COLOR = {ok: 'success', no: 'error', wa: 'warning'} as const;
const TONE_STATUS = {ok: 'success', no: 'error', wa: 'warning'} as const;

// ============= PARTS =============

function Step({n, title, children}: {n: number; title: string; children: React.ReactNode}) {
  return (
    <Card padding={5}>
      <VStack gap={4}>
        <HStack gap={2} vAlign="center">
          <Text type="supporting" color="secondary" hasTabularNumbers>{n}</Text>
          <Heading level={4} accessibilityLevel={2}>{title}</Heading>
        </HStack>
        {children}
      </VStack>
    </Card>
  );
}

const lineColumns: TableColumn<Line>[] = [
  {key: 'desc', header: 'Description', width: proportional(3, {minWidth: 150})},
  {key: 'qty', header: 'Qty', width: pixel(64), align: 'end', renderCell: l => <Text type="body" hasTabularNumbers>{l.qty.toLocaleString('en-US')}</Text>},
  {key: 'amount', header: 'Amount', width: pixel(104), align: 'end', renderCell: l => <Text type="body" hasTabularNumbers>{usd(l.qty * l.price)}</Text>},
];

const FIELDS = ['Vendor', 'Invoice number', 'Invoice date', 'Due date', 'Purchase order', 'Total'];

// ============= PAGE =============

export default function InvoiceReader() {
  const [cur, setCur] = useState(0);
  const [shown, setShown] = useState(0); // fields read so far
  const [checks, setChecks] = useState(0); // checks shown so far
  const [stage, setStage] = useState<'idle' | 'reading' | 'done'>('idle');
  const [decision, setDecision] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  const inv = INVOICES[cur];
  const values = [inv.vendor, inv.no, inv.date, inv.due, inv.po, usd(total(inv))];

  const clear = () => { timers.current.forEach(t => window.clearTimeout(t)); timers.current = []; };
  useEffect(() => clear, []);

  const pick = (i: number) => { clear(); setCur(i); setShown(0); setChecks(0); setStage('idle'); setDecision(null); };

  const read = () => {
    clear(); setStage('reading'); setShown(0); setChecks(0); setDecision(null);
    FIELDS.forEach((_, k) => timers.current.push(window.setTimeout(() => setShown(k + 1), 300 * (k + 1))));
    inv.checks.forEach((_, k) => timers.current.push(window.setTimeout(() => setChecks(k + 1), 2100 + 450 * k)));
    timers.current.push(window.setTimeout(() => setStage('done'), 2100 + 450 * inv.checks.length));
  };

  return (
    <Theme theme={turtleTheme} mode="light">
      <AppShell>
        <Layout
          height="auto"
          contentWidth={1200}
          content={
            <LayoutContent role="main" padding={6}>
              <VStack gap={6}>
                <VStack gap={0.5}>
                  <Heading level={2} accessibilityLevel={1}>Accounts payable agent</Heading>
                  <Text type="supporting" color="secondary">Northfield Supply Co. · accounts payable · sample invoices with pre-set results</Text>
                </VStack>

                <Grid columns={{minWidth: 340, max: 2}} gap={4} align="start">
                  <VStack gap={4}>
                    <Step n={1} title="Pick an invoice">
                      <List hasDividers edge="flush">
                        {INVOICES.map((x, i) => (
                          <ListItem
                            key={x.no}
                            isSelected={i === cur}
                            onClick={() => pick(i)}
                            startContent={<Icon icon={DocumentTextIcon} size="sm" color={i === cur ? 'accent' : 'secondary'} />}
                            label={<Text type="body" weight={i === cur ? 'medium' : 'normal'}>{x.vendor}</Text>}
                            endContent={<Text type="supporting" color="secondary" hasTabularNumbers>{usd(total(x))}</Text>}
                          />
                        ))}
                      </List>
                      <Text type="supporting" color="secondary">In real use, invoices arrive by email, upload or a phone photo</Text>
                    </Step>

                    <Step n={2} title="The invoice as received">
                      <Card variant="muted" padding={5}>
                        <VStack gap={4}>
                          <HStack gap={4} vAlign="start" wrap="wrap">
                            <StackItem size="fill">
                              <VStack gap={0.5}>
                                <Text type="large" weight="medium">{inv.vendor}</Text>
                                <Text type="supporting" color="secondary">{inv.addr}</Text>
                              </VStack>
                            </StackItem>
                            <StackItem size="static">
                              <VStack gap={0.5}>
                                <Text type="label">Invoice {inv.no}</Text>
                                <Text type="supporting" color="secondary">{inv.date}</Text>
                              </VStack>
                            </StackItem>
                          </HStack>
                          <VStack gap={0.5}>
                            <Text type="supporting">Bill to: Northfield Supply Co., 25 Commerce Way, Newark, NJ</Text>
                            <Text type="supporting">Purchase order: {inv.po}</Text>
                            <Text type="supporting">Payment due: {inv.due}</Text>
                          </VStack>
                          <Table<Line> data={inv.lines} columns={lineColumns} idKey="id" density="compact" />
                          <HStack gap={2} hAlign="end">
                            <Text type="body" weight="medium">Total due</Text>
                            <Text type="body" weight="medium" hasTabularNumbers>{usd(total(inv))}</Text>
                          </HStack>
                        </VStack>
                      </Card>
                    </Step>
                  </VStack>

                  <Step n={3} title="What the AI reads and checks">
                    <StackItem crossAlignSelf="start">
                      <Button
                        label={stage === 'reading' ? 'Reading…' : stage === 'done' ? 'Read it again' : 'Read this invoice'}
                        variant={stage === 'idle' ? 'primary' : 'secondary'}
                        isLoading={stage === 'reading'}
                        onClick={read}
                      />
                    </StackItem>

                    <VStack gap={0}>
                      {FIELDS.map((f, k) => (
                        <HStack key={f} gap={4} vAlign="center" paddingBlock={2}>
                          <StackItem size="fill"><Text type="body" color="secondary">{f}</Text></StackItem>
                          <StackItem size="static">
                            {k < shown
                              ? <Text type="body" weight="medium" hasTabularNumbers>{values[k]}</Text>
                              : <Text type="body" color="placeholder">Not read yet</Text>}
                          </StackItem>
                        </HStack>
                      ))}
                    </VStack>

                    {checks > 0 ? (
                      <>
                        <Divider />
                        <List edge="flush">
                          {inv.checks.slice(0, checks).map(([tone, text]) => (
                            <ListItem
                              key={text}
                              align="first-line"
                              startContent={<Icon icon={TONE_ICON[tone]} size="sm" color={TONE_COLOR[tone]} />}
                              label={<Text type="body">{text}</Text>}
                            />
                          ))}
                        </List>
                      </>
                    ) : null}

                    {stage === 'done' ? (
                      <VStack gap={4}>
                        <Banner status={TONE_STATUS[inv.result[0]]} title={inv.result[1]} description={inv.result[2]} collapsible={false} />
                        <HStack gap={2} wrap="wrap">
                          <Button label="Approve for payment" variant={inv.result[0] === 'ok' ? 'primary' : 'secondary'} onClick={() => setDecision('Approved. In real use this goes to your accounting system.')} />
                          <Button label="Hold and ask vendor" variant={inv.result[0] === 'ok' ? 'secondary' : 'primary'} onClick={() => setDecision('On hold. In real use the AI drafts an email to the vendor for you to send.')} />
                        </HStack>
                        {decision ? <Text type="supporting" color="secondary">{decision}</Text> : null}
                      </VStack>
                    ) : null}
                  </Step>
                </Grid>

                <Text type="supporting" color="secondary">
                  In a real project the AI reads your own invoices, checks them against your purchase orders and payment history, and a person approves each one. Built by Turtle Data Labs.
                </Text>
              </VStack>
            </LayoutContent>
          }
        />
      </AppShell>
    </Theme>
  );
}
