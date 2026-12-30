// All visible content. Product copy is sourced from the Numfill repository
// (README, docs/ARCHITECTURE, docs/api, docs/security, docs/operations, docs/platform)
// as collected in the existing site. Numbers in interactive walkthroughs are synthetic
// Wavelength Labs sample data for illustration only.

export const site = {
  name: 'Numfill',
  role: 'Self-hosted bookkeeping and accounting',
  url: 'https://numfill.scaleitpro.com',
  description:
    'Self-hosted bookkeeping and accounting with an immutable ledger, append-only corrections, multi-company isolation, and optional AI review.',
  securityEmail: 'security@numfill.io',
  version: '0.2.0',
  license: 'AGPL-3.0-only',
  sdkLicense: 'Apache-2.0',
  copyright: 'Copyright 2026 Numfill, Inc.',
};

export const hero = {
  kicker: 'Numfill 0.2.0 · beta · self-hosted',
  title: 'Every number has a history.',
  subtitle:
    'Self-hosted bookkeeping and accounting with an immutable double-entry ledger. Invoices, bills, payments, bank reconciliation, reports, and audit history on PostgreSQL you run yourself.',
  ctas: [
    { label: 'Follow an entry', href: '#document', primary: true },
  ],
};

export const statement =
  'Financial documents are never overwritten in place. Edits create new canonical versions, and the general ledger corrects itself by reverse-and-repost with line-level provenance and period-close locks.';

export const speedClaims = [
  'Real-time Phoenix LiveView UI with dark and light themes',
  '⌘K command palette',
  'Inline line-item editors',
  'Saved views and instant ledger exploration',
  'Keyboard-friendly navigation',
];

export const documents = [
  { name: 'Invoices', detail: 'Customer sales with approval, payment status, credit application, PDF, and hosted payment pages.' },
  { name: 'Expenses', detail: 'Vendor expenses with submit, approve, reject, void, and posting policies.' },
  { name: 'Vendor bills', detail: 'Amounts owed with approval workflows, bill payments, vendor credits, and AP aging.' },
  { name: 'Payments', detail: 'Customer payments applied to invoices, including credit memo application.' },
  { name: 'Bill payments', detail: 'Payments against vendor bills, with vendor-credit application.' },
  { name: 'Credit memos', detail: 'Customer credit with apply-credit flows and reversal handling.' },
  { name: 'Vendor credits', detail: 'Vendor credit with apply-vendor-credit flows.' },
  { name: 'Sales receipts', detail: 'Cash sales recorded in one document; approval and void flows.' },
  { name: 'Refund receipts', detail: 'Customer refunds tied to original sales.' },
  { name: 'Bank transfers', detail: 'Transfers between bank accounts, with transfer matching.' },
  { name: 'Deposits', detail: 'Deposits into bank accounts, including payment grouping.' },
  { name: 'Journal entries', detail: 'Direct balanced ledger postings with line-level references.' },
  { name: 'Quotes', detail: 'Customer quotes that can feed sales orders and invoices.' },
  { name: 'Sales orders', detail: 'Customer orders ahead of invoicing.' },
  { name: 'Purchase orders', detail: 'Vendor orders ahead of bills; PO matching context.' },
  { name: 'Recurring templates', detail: 'Recurring invoice and vendor bill schedules; pause, resume, run.' },
  { name: 'Customers & vendors', detail: 'Directories with addresses, contact details, and history.' },
  { name: 'Items', detail: 'Products and services with pricing and inventory-related records.' },
  { name: 'Chart of accounts', detail: 'Accounts keyed by UUID; optional codes for display; registers per account.' },
  { name: 'Classes, locations & dimensions', detail: 'Reporting dimensions; P&L by class, location, or custom dimension.' },
];

export const featuredDocs = [
  { code: 'INV', name: 'Invoices', detail: 'Customer sales with approval, payment status, credit application, PDF, and hosted payment pages.' },
  { code: 'BILL', name: 'Vendor bills', detail: 'Amounts owed with approval workflows, bill payments, vendor credits, and AP aging.' },
  { code: 'EXP', name: 'Expenses', detail: 'Vendor expenses with submit, approve, reject, void, and posting policies.' },
  { code: 'PAY', name: 'Payments', detail: 'Customer payments applied to invoices, including credit memo application.' },
  { code: 'CM', name: 'Credit memos', detail: 'Customer credit with apply-credit flows and reversal handling.' },
  { code: 'JE', name: 'Journal entries', detail: 'Direct balanced ledger postings with line-level references.' },
];

export const ledger = [
  { title: 'Immutable bitemporal history', body: 'Financial documents are never overwritten in place. Edits create new canonical versions; corrections preserve what happened and when it was recorded.' },
  { title: 'Reverse-and-repost corrections', body: 'Posted entries are corrected by appending reversals and reposts with line-level provenance, never by rewriting canonical or journal history.' },
  { title: 'Reactor-gated GL posting', body: 'Every posting document flows through an atomic workflow/reactor pipeline. Invalid payloads go to quarantine instead of silently corrupting the books.' },
  { title: 'Canonical versioning + policy runs', body: 'A policy worker evaluates each canonical version and writes journal entries and lines. Trace an entry through its canonical version and policy run in the ledger explorer.' },
  { title: 'Period-close locks', body: 'Period-close settings, posting-period checks, planner closed-period invariants, and forward-date rules protect closed periods. Corrections are forward-only.' },
  { title: 'Double-entry with provenance', body: 'Journal entries reference accounts by UUID. LedgerMutationGroup and CanonicalMutation retain immutable request, actor, executor, connector, idempotency, and causal identities.' },
  { title: 'Multi-currency + FX', body: 'Per-company functional currency, exchange rates, currency reconciliation, FX revaluation, currency valuation in policies, and currency safety checks.' },
  { title: 'Ledger CI', body: 'Semantic previews evaluate hypothetical canonical and policy changes without persisting them; invariants fail closed; planner/engine equivalence; drift analysis; ledger incidents.' },
];

export const banking = [
  { title: 'Bank accounts & transactions', body: 'Bank accounts, transactions, pending and reconciled states, batch operations, per-account registers.' },
  { title: 'Matching', body: 'Invoice matcher, bill matcher, rule matcher, transfer detector, credit-card payment detector; suggested matches require confirmation.' },
  { title: 'Rules', body: 'Bank transaction rules; automatic rule evaluation after daily bank-feed sync; scheduled re-scans.' },
  { title: 'Reconciliation', body: 'Reconcile against statements for a period; reconciliation reports in web and PDF; reconciliation index; per-account scope.' },
  { title: 'Stripe Financial Connections', body: 'Optional automated bank feeds; Stripe webhooks; daily scheduled sync; account linking; provider eligibility checks.' },
  { title: 'Mercury connector', body: 'Native connector importing Mercury credit accounts and card transactions; schedules; checkpoints; replay-safe pages; filters.' },
  { title: 'Connector SDK', body: 'Apache-2.0 numfill_connector_sdk; Contract v1; host-owned credentials, checkpoints, IDs, persistence, and financial writes.' },
  { title: 'Imports', body: 'Durable import jobs with pinned connector identity, source evidence, progress, cursor advancement, retries with backoff, replay identity.' },
  { title: 'CSV & XLSX', body: 'CSV exports and XLSX reading; register exports; CSV export downloads; retention cleanup.' },
];

export const reports = [
  'Trial balance',
  'Profit and loss (income statement)',
  'P&L by class',
  'P&L by location',
  'P&L by dimension',
  'Balance sheet',
  'Cash flow',
  'AR aging',
  'AP aging',
  'Sales-tax liability',
  'Form 1099',
  'Revenue collection',
  'Revenue by customer',
  'Revenue by product',
  'Revenue statements',
  'Reconciliation',
  'Account balances + drill-down',
  'Account register',
  'CSV export',
  'PDF export',
];

export const security = [
  { title: 'Native authentication', body: 'Email/password; bcrypt; opaque session tokens with SHA-256 digests; 30-day sessions; password reset; disabled public registration; invited users.' },
  { title: 'TOTP MFA', body: 'Authenticator MFA with encrypted secrets; reused-code rejection; reset only explicitly.' },
  { title: 'Offline owner recovery', body: 'Bootstrap first owner or recover identity locally without email; preserve IDs, roles, audit links; revoke sessions; password via private file.' },
  { title: 'Multi-company isolation', body: 'Company switching; per-tenant data; forced PostgreSQL row-level security; tenant_isolation policy; restricted app role; per-operation tenant selection.' },
  { title: 'Roles & permissions', body: 'Admin, member, accountant, viewer; domain:action permissions; finance, ledger, reports, banking, connectors, files; actor attribution on every mutation.' },
  { title: 'Encryption', body: 'Authenticated AES-GCM vault; encrypted provider credentials; tenant secrets; CREDENTIALS_KEY; persistent keys required; vault key checks.' },
  { title: 'Audit history', body: 'Immutable audit log; sensitive attribute changes record redaction markers; company-admin audit; system-admin audit; canonical mutation provenance.' },
  { title: 'Application safety', body: 'CSP; secure headers; CSRF; rate limits; sanitized logging; sanitized Markdown; webhook signature verification on raw bodies; API idempotency.' },
  { title: 'Observability', body: '/health and /ready; JSON production logs; Oban + LiveDashboard admin; optional Sentry; optional OpenTelemetry; log redaction.' },
];

export const api = [
  { title: 'OpenAPI 3.1', body: 'Compile-time spec; /openapi.json; interactive docs at /docs/api; /v1 routes; request/response schemas; required scopes.' },
  { title: 'Authentication', body: 'Bearer bf_live_ tokens; SHA-256-stored; scopes; expiry; revocation; last-used; tenant-bound; Settings API-key UI.' },
  { title: 'Scopes', body: 'finance:read, finance:write, reports:read, extensions:deploy; policy-derived permissions; route-level 403; invoice lifecycle requires finance:write.' },
  { title: 'Conventions', body: 'Idempotency-Key; pagination with total_count + has_more; sorting; filters; standard error envelope; request IDs; retry guidance; versioning + sunset.' },
  { title: 'Coverage', body: 'Accounts, journal entries, invoices, payments, vendor bills, expenses, credit memos, vendor credits, refund receipts, sales receipts, sales orders, purchase orders, quotes, customers, vendors, items, bank, transfers, deposits, bill payments, recurring, attachments, datasets, reports.' },
  { title: 'Reports API', body: 'Trial balance, income statement, balance sheet, cash flow; CSV + PDF exports; rate-limited report routes.' },
  { title: 'Outbound webhooks', body: 'Webhook endpoints; event types; signed delivery; retry-safe processing; processed-webhook dedup.' },
  { title: 'TypeScript client', body: '@numfill-io/api-client; generated from OpenAPI; ESM; generated types; checked-in regeneration; AGPL-3.0-only.' },
];

export const invoiceLifecycle = [
  { from: 'draft', action: 'submit', to: 'pending_approval' },
  { from: 'pending_approval', action: 'approve', to: 'approved' },
  { from: 'pending_approval', action: 'reject', to: 'rejected' },
  { from: 'any state except void', action: 'void', to: 'void' },
  { from: 'draft', action: 'mark_paid', to: 'paid (payment status)' },
  { from: 'non-void', action: 'DELETE', to: 'void + tombstone; reversals appended' },
];

export const quickstartCheckoutSafe = `# Source checkout demo
mise install
docker compose up -d --wait postgres   # or an existing PostgreSQL 16 instance

(umask 077; set -C; printf 'export CREDENTIALS_KEY="%s"\\n' "$(openssl rand -base64 32)" > .env.dev)
. ./.env.dev

DB_USER=postgres DB_PASSWORD=postgres mix setup
export DB_USER=numfill_app DB_PASSWORD=postgres
mix phx.server

# Or one isolated command from a clean checkout:
./scripts/demo

# First owner (development); password file holds 12+ characters:
export NUMFILL_OPERATOR_EMAIL=owner@numfill.local
export NUMFILL_OPERATOR_COMPANY='My company'
export NUMFILL_OPERATOR_PASSWORD_FILE=/private/owner-password
mix numfill.owner bootstrap
mix numfill.seed_demo --email owner@numfill.local   # synthetic Wavelength Labs`;

export const quickstartRelease = `# Managed release installation
cd /path/to/private/numfill-ops
./numfill configure
./numfill initialize
./numfill start
./numfill status

# First admin + recovery (no email needed):
./numfill owner bootstrap --email owner@numfill.local --password-file /private/owner-password
./numfill owner recover  --email owner@numfill.local --password-file /private/owner-password

# Optional synthetic demo in that operations directory:
./numfill demo`;

export const connectorScope = {
  supported: ['bank_account', 'bank_transaction'],
  outOfScope: ['GL-document imports', 'Connector OAuth', 'Reverse sync', 'Uploaded code', 'Custom records/fields', 'Accounting hooks', 'UI contributions', 'Arbitrary executable routes/jobs', 'Extension marketplace', 'Embedded JS runtime'],
};

export const faq = [
  {
    q: 'Is my financial history rewritten when I correct something?',
    a: 'No. Corrections append reversals and reposts or new canonical versions. Original records stay; provenance is retained; closed periods are protected.',
  },
  {
    q: 'Do I need a bank, AI, or email provider?',
    a: 'No. Local login, recovery, manual bookkeeping, and reporting need no provider keys. Stripe, Mercury, Anthropic, Postmark/SMTP, S3, and Sentry are optional.',
  },
  {
    q: 'Can several companies share one instance?',
    a: 'Yes. Multi-company tenancy with company switching, per-company settings, role-based membership, encrypted per-tenant credentials, and forced PostgreSQL row-level security.',
  },
  {
    q: 'Which AI features exist, and can AI post silently?',
    a: 'Optional Anthropic document extraction and an in-app assistant. Nothing AI-generated posts to the ledger without human review; no silent posting.',
  },
  {
    q: 'What is included in 0.2.0, and what is not?',
    a: 'Beta fresh installs, self-hosted bookkeeping, optional providers, REST API, native connector SDK. Not supported: upgrades for 0.2.0, hosted service, extension marketplace, connector OAuth, custom records, or silent AI posting.',
  },
];

export const honestScope = [
  'Numfill is in beta; 0.2.0 supports fresh installations only.',
  'Release image runs on linux/amd64; release CI tests Linux x86-64; Docker Desktop instructions are for trying fresh installs.',
  'Connector contract v1 supports bank accounts and bank transactions only.',
  'Readiness checks database + Oban; they do not prove provider availability or correct financial results.',
  'Retention periods are operator decisions; append-only history remains while a company exists; backups are operator-managed.',
  'Ordinary tests use synthetic fixtures; live bank/AI acceptance is separate.',
];

export const stack = [
  'Elixir 1.19.7 + Erlang/OTP 28.5.0.8',
  'Phoenix 1.8 + Phoenix LiveView',
  'Ash 3 + AshPostgres',
  'PostgreSQL',
  'Oban + Reactor',
  'Bandit + Swoosh + Gettext',
  'Tailwind + daisyUI + Alpine.js',
  'React + Recharts for charts',
  'esbuild + Vite + pnpm',
  'Playwright + Vitest + axe',
  'Cloak AES-GCM vault',
  'Typst PDF + XLSX + CSV',
  'OpenTelemetry + Sentry (optional)',
  'Sentry-free default operation',
];

export const obanQueues = [
  'policy_dispatch', 'default', 'imports', 'exports', 'scheduler',
  'bank_sync', 'ledger', 'ocr', 'email', 'audit', 'webhooks',
];

export const obanCron = [
  'Connector import scheduler, every minute',
  'Recurring invoice/vendor-bill templates, every minute',
  'Stripe Financial Connections daily sync 06:00 UTC',
  'Bank transaction rule re-evaluation 06:15 UTC',
  'CSV export cleanup daily 03:15',
  'Tenant deletion cleanup daily 03:30',
  'API idempotency cleanup hourly',
  'Scheduled-import reconciliation hourly',
  'Notification digests hourly windows',
  'Completed, cancelled, discarded jobs pruned after 7 days',
];

export const repoLayout = [
  { path: 'apps/numfill_app', body: 'Phoenix endpoint, LiveViews, REST API, auth plugs, command palette, components, browser assets.' },
  { path: 'apps/numfill_core', body: 'Accounting domain; canonical documents; ledger; policies; banking; connectors; inbox; extraction; audit; workers; storage; release.' },
  { path: 'packages/api-client', body: 'Generated TypeScript REST client (@numfill-io/api-client).' },
  { path: 'packages/connector-sdk', body: 'Apache-2.0 native connector contract: Context, Descriptor, Stream, PreparedStream, Page, Item, Error.' },
  { path: 'connectors/mercury', body: 'Mercury bank connector registered explicitly with package digest and source revision.' },
  { path: 'connectors/example', body: 'Standalone connector package + consuming instance assembly; synthetic fixtures.' },
  { path: 'docs', body: 'Architecture, API, security, operations, platform, playbooks, releases; canonical conventions.' },
  { path: 'ops', body: 'Self-hosted launcher, production Compose, Caddy, backup/restore, upgrade, recovery, qualification, release contracts.' },
];

// ---------------------------------------------------------------------------
// Story navigation
// ---------------------------------------------------------------------------

export const chapters = [
  { id: 'top', num: '00', name: 'Overview', short: 'Overview' },
  { id: 'document', num: '01', name: 'The document', short: 'Document' },
  { id: 'approval', num: '02', name: 'The approval', short: 'Approval' },
  { id: 'posting', num: '03', name: 'The posting', short: 'Posting' },
  { id: 'ledger', num: '04', name: 'The ledger', short: 'Ledger' },
  { id: 'correction', num: '05', name: 'The correction', short: 'Correction' },
  { id: 'lock', num: '06', name: 'The lock', short: 'Lock' },
  { id: 'reports', num: '07', name: 'Reconciliation & reports', short: 'Reports' },
  { id: 'security', num: '08', name: 'Security & isolation', short: 'Security' },
  { id: 'extension', num: '09', name: 'The extension', short: 'API' },
];

// ---------------------------------------------------------------------------
// Synthetic Wavelength Labs sample data for interactive walkthroughs
// ---------------------------------------------------------------------------

export const sample = {
  company: 'Wavelength Labs',
  invoice: { number: 'INV-1042', customer: 'Alder Creek Co.', issued: '2026-12-02', due: '2027-01-01', version: 2 },
  invoiceLines: [
    { desc: 'Brand identity sprint', qty: 1, rate: 3200 },
    { desc: 'Site build, phase 1', qty: 4, rate: 1850 },
  ],
};

export type LedgerLine = { account: string; code: string; debit: number | null; credit: number | null };
export type LedgerEntry = {
  id: string;
  date: string;
  memo: string;
  ref: string;
  category: 'revenue' | 'expenses' | 'bank';
  status: 'posted' | 'reconciled' | 'reversal' | 'repost';
  rev?: boolean;
  canonical: string;
  policy: string;
  actor: string;
  executor: string;
  idempotency: string;
  causal: string;
  lines: LedgerLine[];
};

export const ledgerEntries: LedgerEntry[] = [
  {
    id: 'JE-2041', date: '2026-12-02', memo: 'Invoice INV-1042 · Alder Creek Co.', ref: 'INV-1042', category: 'revenue', status: 'posted',
    canonical: 'canon_inv_1042 v2', policy: 'invoice.sale.v3 · run PR-8841', actor: 'owner@numfill.local', executor: 'policy_worker', idempotency: 'idem_7f3a91c2', causal: 'canon_inv_1042:v2',
    lines: [
      { account: 'Accounts receivable', code: '1100', debit: 10600, credit: null },
      { account: 'Service revenue', code: '4000', debit: null, credit: 10600 },
    ],
  },
  {
    id: 'JE-2042', date: '2026-12-04', memo: 'Payment on INV-1042', ref: 'PAY-0198', category: 'bank', status: 'reconciled',
    canonical: 'canon_pay_0198 v1', policy: 'payment.apply.v2 · run PR-8850', actor: 'owner@numfill.local', executor: 'policy_worker', idempotency: 'idem_2c81de40', causal: 'canon_pay_0198:v1',
    lines: [
      { account: 'Operating bank', code: '1000', debit: 4800, credit: null },
      { account: 'Accounts receivable', code: '1100', debit: null, credit: 4800 },
    ],
  },
  {
    id: 'JE-2043', date: '2026-12-06', memo: 'Vendor bill BILL-0318 · Pacific Paper Co.', ref: 'BILL-0318', category: 'expenses', status: 'posted',
    canonical: 'canon_bill_0318 v1', policy: 'bill.expense.v3 · run PR-8857', actor: 'owner@numfill.local', executor: 'policy_worker', idempotency: 'idem_b0e41a77', causal: 'canon_bill_0318:v1',
    lines: [
      { account: 'Office supplies', code: '6100', debit: 892.4, credit: null },
      { account: 'Accounts payable', code: '2000', debit: null, credit: 892.4 },
    ],
  },
  {
    id: 'JE-2044', date: '2026-12-09', memo: 'Expense EXP-0097 · Cafe Meridian', ref: 'EXP-0097', category: 'expenses', status: 'posted',
    canonical: 'canon_exp_0097 v1', policy: 'expense.post.v3 · run PR-8864', actor: 'accountant@numfill.local', executor: 'policy_worker', idempotency: 'idem_5ad7c103', causal: 'canon_exp_0097:v1',
    lines: [
      { account: 'Meals', code: '6200', debit: 148.5, credit: null },
      { account: 'Operating bank', code: '1000', debit: null, credit: 148.5 },
    ],
  },
  {
    id: 'JE-2045', date: '2026-12-12', memo: 'Invoice INV-1038 · Marlow Design', ref: 'INV-1038', category: 'revenue', status: 'posted',
    canonical: 'canon_inv_1038 v1', policy: 'invoice.sale.v3 · run PR-8871', actor: 'owner@numfill.local', executor: 'policy_worker', idempotency: 'idem_9e12f6b8', causal: 'canon_inv_1038:v1',
    lines: [
      { account: 'Accounts receivable', code: '1100', debit: 2400, credit: null },
      { account: 'Service revenue', code: '4000', debit: null, credit: 2400 },
    ],
  },
  {
    id: 'JE-2046', date: '2026-12-18', memo: 'Reversal of JE-2043', ref: 'REV-2046', category: 'expenses', status: 'reversal', rev: true,
    canonical: 'canon_rev_2046 v1', policy: 'correction.reverse.v1 · run PR-8890', actor: 'owner@numfill.local', executor: 'policy_worker', idempotency: 'idem_4c0b7a21', causal: 'JE-2043',
    lines: [
      { account: 'Accounts payable', code: '2000', debit: 892.4, credit: null },
      { account: 'Office supplies', code: '6100', debit: null, credit: 892.4 },
    ],
  },
  {
    id: 'JE-2047', date: '2026-12-18', memo: 'Repost of JE-2043 at corrected amount', ref: 'RPT-2047', category: 'expenses', status: 'repost', rev: true,
    canonical: 'canon_rpt_2047 v1', policy: 'correction.repost.v1 · run PR-8890', actor: 'owner@numfill.local', executor: 'policy_worker', idempotency: 'idem_4c0b7a21', causal: 'JE-2043',
    lines: [
      { account: 'Office supplies', code: '6100', debit: 945, credit: null },
      { account: 'Accounts payable', code: '2000', debit: null, credit: 945 },
    ],
  },
];

export const reconRows = [
  { bank: 'Dec 04 · Deposit · Alder Creek Co.', amount: 4800, direction: 'in', hint: 'Invoice INV-1042 payment', entry: 'JE-2042', entryLabel: 'Dr Bank 4,800.00 · Cr AR 4,800.00' },
  { bank: 'Dec 06 · Card purchase · Pacific Paper Co.', amount: -892.4, direction: 'out', hint: 'Vendor bill BILL-0318', entry: 'JE-2043', entryLabel: 'Dr Office supplies 892.40 · Cr AP 892.40' },
  { bank: 'Dec 09 · Card purchase · Cafe Meridian', amount: -148.5, direction: 'out', hint: 'Expense EXP-0097', entry: 'JE-2044', entryLabel: 'Dr Meals 148.50 · Cr Bank 148.50' },
];

export type ReportRow = { label: string; value: number; bold?: boolean; kind?: 'total' | 'sub' };
export type ReportSet = { rows: ReportRow[]; chart: { label: string; value: number }[]; note: string };

export const reportTabs = ['Trial balance', 'Profit and loss', 'Balance sheet', 'Cash flow', 'AR & AP aging'] as const;

export const reportData: Record<'dec' | 'nov', Record<string, ReportSet>> = {
  dec: {
    'Trial balance': {
      rows: [
        { label: 'Cash · 1000', value: 28400 },
        { label: 'Accounts receivable · 1100', value: 7200 },
        { label: 'Accounts payable · 2000', value: 3145 },
        { label: 'Equity · 3000', value: 32455 },
      ],
      chart: [{ label: 'Debits', value: 35600 }, { label: 'Credits', value: 35600 }],
      note: 'Debits equal credits at the shared cutoff.',
    },
    'Profit and loss': {
      rows: [
        { label: 'Revenue', value: 41800, kind: 'sub' },
        { label: 'Cost of goods sold', value: 9600 },
        { label: 'Gross profit', value: 32200, kind: 'total' },
        { label: 'Operating expenses', value: 17525 },
        { label: 'Net income', value: 14675, kind: 'total' },
      ],
      chart: [
        { label: 'Revenue', value: 41800 },
        { label: 'COGS', value: 9600 },
        { label: 'Gross profit', value: 32200 },
        { label: 'Opex', value: 17525 },
        { label: 'Net income', value: 14675 },
      ],
      note: 'Read from the immutable ledger at one cutoff.',
    },
    'Balance sheet': {
      rows: [
        { label: 'Cash', value: 28400 },
        { label: 'Accounts receivable', value: 7200 },
        { label: 'Total assets', value: 35600, kind: 'total' },
        { label: 'Accounts payable', value: 3145 },
        { label: 'Equity', value: 32455 },
        { label: 'Total liabilities + equity', value: 35600, kind: 'total' },
      ],
      chart: [{ label: 'Assets', value: 35600 }, { label: 'Liabilities', value: 3145 }, { label: 'Equity', value: 32455 }],
      note: 'Assets equal liabilities plus equity.',
    },
    'Cash flow': {
      rows: [
        { label: 'Operating activities', value: 18200 },
        { label: 'Investing activities', value: -2100 },
        { label: 'Financing activities', value: 4500 },
        { label: 'Net change in cash', value: 20600, kind: 'total' },
        { label: 'Closing cash', value: 28400, kind: 'total' },
      ],
      chart: [{ label: 'Operating', value: 18200 }, { label: 'Investing', value: 2100 }, { label: 'Financing', value: 4500 }],
      note: 'Negative investing movement shown as an outflow.',
    },
    'AR & AP aging': {
      rows: [
        { label: 'AR · Current', value: 5400 },
        { label: 'AR · 1 to 30 days', value: 1800 },
        { label: 'AP · Current', value: 2200 },
        { label: 'AP · 1 to 30 days', value: 945 },
      ],
      chart: [{ label: 'AR current', value: 5400 }, { label: 'AR 1-30', value: 1800 }, { label: 'AP current', value: 2200 }, { label: 'AP 1-30', value: 945 }],
      note: 'Aging buckets are driven by due dates.',
    },
  },
  nov: {
    'Trial balance': {
      rows: [
        { label: 'Cash · 1000', value: 21000 },
        { label: 'Accounts receivable · 1100', value: 5600 },
        { label: 'Accounts payable · 2000', value: 1720 },
        { label: 'Equity · 3000', value: 24880 },
      ],
      chart: [{ label: 'Debits', value: 26600 }, { label: 'Credits', value: 26600 }],
      note: 'Debits equal credits at the shared cutoff.',
    },
    'Profit and loss': {
      rows: [
        { label: 'Revenue', value: 34900, kind: 'sub' },
        { label: 'Cost of goods sold', value: 8100 },
        { label: 'Gross profit', value: 26800, kind: 'total' },
        { label: 'Operating expenses', value: 15780 },
        { label: 'Net income', value: 11020, kind: 'total' },
      ],
      chart: [
        { label: 'Revenue', value: 34900 },
        { label: 'COGS', value: 8100 },
        { label: 'Gross profit', value: 26800 },
        { label: 'Opex', value: 15780 },
        { label: 'Net income', value: 11020 },
      ],
      note: 'Read from the immutable ledger at one cutoff.',
    },
    'Balance sheet': {
      rows: [
        { label: 'Cash', value: 21000 },
        { label: 'Accounts receivable', value: 5600 },
        { label: 'Total assets', value: 26600, kind: 'total' },
        { label: 'Accounts payable', value: 1720 },
        { label: 'Equity', value: 24880 },
        { label: 'Total liabilities + equity', value: 26600, kind: 'total' },
      ],
      chart: [{ label: 'Assets', value: 26600 }, { label: 'Liabilities', value: 1720 }, { label: 'Equity', value: 24880 }],
      note: 'Assets equal liabilities plus equity.',
    },
    'Cash flow': {
      rows: [
        { label: 'Operating activities', value: 12400 },
        { label: 'Investing activities', value: -1000 },
        { label: 'Financing activities', value: 3600 },
        { label: 'Net change in cash', value: 15000, kind: 'total' },
        { label: 'Closing cash', value: 21000, kind: 'total' },
      ],
      chart: [{ label: 'Operating', value: 12400 }, { label: 'Investing', value: 1000 }, { label: 'Financing', value: 3600 }],
      note: 'Negative investing movement shown as an outflow.',
    },
    'AR & AP aging': {
      rows: [
        { label: 'AR · Current', value: 3800 },
        { label: 'AR · 1 to 30 days', value: 1800 },
        { label: 'AP · Current', value: 1720 },
        { label: 'AP · 1 to 30 days', value: 0 },
      ],
      chart: [{ label: 'AR current', value: 3800 }, { label: 'AR 1-30', value: 1800 }, { label: 'AP current', value: 1720 }, { label: 'AP 1-30', value: 0 }],
      note: 'Aging buckets are driven by due dates.',
    },
  },
};

export const apiEndpoints = [
  {
    id: 'list-invoices', method: 'GET', path: '/v1/invoices?status=approved', scope: 'finance:read', status: '200 OK',
    body: `{
  "data": [
    {
      "id": "inv_1042",
      "number": "INV-1042",
      "customer": "Alder Creek Co.",
      "status": "approved",
      "total": "10600.00",
      "currency": "USD",
      "canonical_version": 2
    }
  ],
  "total_count": 1,
  "has_more": false
}`,
  },
  {
    id: 'approve-invoice', method: 'POST', path: '/v1/invoices/inv_1042/approve', scope: 'finance:write', status: '201 Created',
    body: `{
  "id": "inv_1042",
  "status": "approved",
  "canonical_version": 2,
  "journal_entry": "je_2041",
  "policy_run": "pr_8841"
}`,
  },
  {
    id: 'profit-loss', method: 'GET', path: '/v1/reports/profit-and-loss?from=2026-12-01&to=2026-12-31', scope: 'reports:read', status: '200 OK',
    body: `{
  "report": "profit_and_loss",
  "from": "2026-12-01",
  "to": "2026-12-31",
  "currency": "USD",
  "revenue": "41800.00",
  "cost_of_goods_sold": "9600.00",
  "gross_profit": "32200.00",
  "operating_expenses": "17525.00",
  "net_income": "14675.00"
}`,
  },
  {
    id: 'create-entry', method: 'POST', path: '/v1/journal-entries', scope: 'finance:write', status: '201 Created',
    body: `{
  "id": "je_2049",
  "date": "2026-12-21",
  "memo": "Bank fees",
  "status": "posted",
  "lines": [
    { "account_code": "6300", "debit": "25.00", "credit": null },
    { "account_code": "1000", "debit": null, "credit": "25.00" }
  ],
  "balanced": true
}`,
  },
];

export const codeTabs = {
  curl: `curl -X POST \\
  -H "Authorization: Bearer bf_live_••••••••" \\
  -H "Idempotency-Key: idem_7f3a91c2" \\
  -H "Accept: application/json" \\
  http://api.localhost:4000/v1/invoices/inv_1042/approve`,
  ts: `import { Numfill } from "@numfill-io/api-client";

const client = new Numfill({
  baseUrl: "http://api.localhost:4000",
  token: process.env.NUMFILL_API_KEY,
});

const invoice = await client.invoices.approve("inv_1042", {
  idempotencyKey: "idem_7f3a91c2",
});`,
  webhook: `POST /webhooks/numfill HTTP/1.1
Content-Type: application/json
Numfill-Signature: t=1797542400,v1=7c1f…

{
  "type": "invoice.approved",
  "data": { "id": "inv_1042", "canonical_version": 2 }
}`,
};

export const scopeCapabilities = [
  { name: 'bank_account', supported: true },
  { name: 'bank_transaction', supported: true },
  ...connectorScope.outOfScope.map((name) => ({ name, supported: false })),
];

export const instanceCompanies = {
  wavelength: {
    name: 'Wavelength Labs',
    tag: 'Synthetic sample books',
    entries: [
      { id: 'JE-2041', memo: 'Invoice INV-1042', amount: 10600, status: 'posted' },
      { id: 'JE-2043', memo: 'Bill BILL-0318', amount: 892.4, status: 'posted' },
      { id: 'JE-2047', memo: 'Repost of JE-2043', amount: 945, status: 'repost' },
    ],
    policy: 'tenant_isolation · company_id = 8f1c…a2',
  },
  cedar: {
    name: 'Cedar Works',
    tag: 'Second company, same instance',
    entries: [
      { id: 'JE-3102', memo: 'Invoice INV-0071', amount: 3250, status: 'posted' },
      { id: 'JE-3103', memo: 'Expense EXP-0022', amount: 64.9, status: 'posted' },
    ],
    policy: 'tenant_isolation · company_id = 3b7d…c9',
  },
} as const;
