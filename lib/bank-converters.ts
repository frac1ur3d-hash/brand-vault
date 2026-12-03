export interface BankConverterPageData {
  slug: string;
  bankName: string;
  shortName: string;
  title: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  statementQuirks: string[];
  exportFormats: string[];
  faqs: { q: string; a: string }[];
}

export const BANK_CONVERTERS: BankConverterPageData[] = [
  {
    slug: 'chase-bank-statement-to-excel',
    bankName: 'JPMorgan Chase Bank',
    shortName: 'Chase',
    title: 'Convert Chase Bank Statement PDF to Excel & QuickBooks CSV',
    metaDescription:
      'Turn Chase checking, savings, and Ink Business credit card PDF statements into clean Excel (.xlsx) and QuickBooks CSV files. 3 free conversions, zero monthly fees.',
    h1: 'Convert Chase Bank Statement PDF to Excel & QuickBooks',
    subtitle:
      'Extract Chase Checking, Chase Business Complete, and Sapphire/Ink PDF statements into clean Date, Description, Debit, Credit, and Running Balance columns.',
    statementQuirks: [
      'Separates Checking Summary totals from Transaction Detail lines automatically.',
      'Strips repeating "Page X of Y" headers and multi-line ACH trace numbers.',
      'Maps Chase ATM/Debit withdrawals and Direct Deposits into QuickBooks 3-column CSV.',
    ],
    exportFormats: ['Excel (.xlsx)', 'QuickBooks 3-Column CSV', 'Standard Accounting CSV'],
    faqs: [
      {
        q: 'Does this work with older Chase PDF statements?',
        a: 'Yes. Chase only lets you export recent CSV history from online banking, but older monthly PDF statements can be converted directly into .xlsx and CSV here.',
      },
      {
        q: 'Can I process sensitive Chase business statements completely offline?',
        a: 'Yes. Try 3 conversions free in the browser converter, or grab StatementVault ($67 one-time) to process unlimited Chase statements 100% locally with zero network uploads.',
      },
    ],
  },
  {
    slug: 'bank-of-america-pdf-to-csv',
    bankName: 'Bank of America',
    shortName: 'Bank of America',
    title: 'Bank of America PDF Statement to Excel & CSV Converter',
    metaDescription:
      'Convert Bank of America personal and business Advantage PDF statements into clean Excel (.xlsx) and QuickBooks CSV rows in seconds. 3 free conversions.',
    h1: 'Convert Bank of America Statement PDF to Excel & CSV',
    subtitle:
      'Cleanly extract Deposits, Withdrawals, Checks, and Service Fees from Bank of America monthly PDF statements without manual re-typing.',
    statementQuirks: [
      'Normalizes Bank of America separated "Deposits and other additions" vs "Withdrawals and other subtractions" sections.',
      'Preserves check numbers and wire/Zelle memo descriptions on single spreadsheet rows.',
      'Outputs signed Amount plus split Debit/Credit columns for Excel pivot tables and QuickBooks.',
    ],
    exportFormats: ['Excel (.xlsx)', 'QuickBooks CSV', 'Raw Audit Table'],
    faqs: [
      {
        q: 'How does it handle Bank of America negative amounts?',
        a: 'Withdrawals, fees, and debits are automatically parsed as negative values in the Amount column and positive values in the Debit column.',
      },
      {
        q: 'Do I need a monthly subscription like DocuClipper?',
        a: 'No. You get 3 free conversions, optional $2.99–$6.99 pay-per-use packs, or StatementVault Desktop for a single $67 lifetime payment.',
      },
    ],
  },
  {
    slug: 'wells-fargo-statement-to-excel',
    bankName: 'Wells Fargo',
    shortName: 'Wells Fargo',
    title: 'Convert Wells Fargo Statement PDF to Excel & QuickBooks CSV',
    metaDescription:
      'Extract Wells Fargo business and personal checking PDF statements into formatted Excel (.xlsx) and QuickBooks CSV. Try 3 conversions free.',
    h1: 'Convert Wells Fargo Statement PDF to Excel',
    subtitle:
      'Convert multi-page Wells Fargo Transaction History PDFs into ready-to-reconcile spreadsheets with debit/credit totals verified.',
    statementQuirks: [
      'Ignores Wells Fargo summary boxes, daily balance tables, and fee disclosure footers.',
      'Parses MM/DD transaction dates and multi-column Deposits/Additions vs Withdrawals/Subtractions.',
      'Exports QuickBooks-ready CSV without extra column cleanup.',
    ],
    exportFormats: ['Excel (.xlsx)', 'QuickBooks 3-Column CSV', 'Reconciliation Summary'],
    faqs: [
      {
        q: 'Can I verify that extracted Wells Fargo rows match my ending balance?',
        a: 'Yes. The converter calculates total credits, total debits, and net change, and StatementVault Desktop enforces Opening + Deposits - Withdrawals == Ending Balance down to the cent.',
      },
    ],
  },
  {
    slug: 'citibank-statement-to-quickbooks',
    bankName: 'Citibank',
    shortName: 'Citibank',
    title: 'Citibank Statement PDF to QuickBooks CSV & Excel Converter',
    metaDescription:
      'Convert Citibank checking and Citi credit card PDF statements to QuickBooks CSV and Excel (.xlsx). 3 free conversions, no subscription required.',
    h1: 'Convert Citibank PDF Statements to QuickBooks & Excel',
    subtitle:
      'Turn Citibank and Citi Business card PDF statements into clean expense ledgers ready for QuickBooks, Xero, or CPA tax prep.',
    statementQuirks: [
      'Detects Citibank date-prefixed line items and strips cardholder subtotals.',
      'Handles DR/CR suffixes and parenthesized negative numbers cleanly.',
      'Exports clean Excel workbooks with transaction summary sheets.',
    ],
    exportFormats: ['Excel (.xlsx)', 'QuickBooks CSV', 'Xero-Compatible CSV'],
    faqs: [
      {
        q: 'Does it work on Citi credit card statements?',
        a: 'Yes. Both Citibank checking and Citi credit card PDF formats are supported, with automatic debit/credit sign normalization.',
      },
    ],
  },
  {
    slug: 'capital-one-statement-to-csv',
    bankName: 'Capital One',
    shortName: 'Capital One',
    title: 'Convert Capital One PDF Statement to CSV & Excel (.xlsx)',
    metaDescription:
      'Convert Capital One Spark Business, Venture, and 360 Checking PDF statements to Excel and QuickBooks CSV. Start with 3 free conversions.',
    h1: 'Convert Capital One Statement PDF to CSV & Excel',
    subtitle:
      'Extract Capital One 360 and Spark Business card statements into structured spreadsheet rows for bookkeeping and tax deductions.',
    statementQuirks: [
      'Recognizes Capital One month-day text dates (e.g. "Oct 14") as well as numeric MM/DD dates.',
      'Splits credits/payments from card charges accurately.',
      'Cleanly handles multi-page merchant descriptions.',
    ],
    exportFormats: ['Excel (.xlsx)', 'QuickBooks CSV', 'Tax Prep CSV'],
    faqs: [
      {
        q: 'Why convert Capital One PDFs instead of downloading CSV?',
        a: 'Accountants and bookkeepers frequently only receive monthly PDFs from clients, or need historical statements beyond online CSV retention windows.',
      },
    ],
  },
  {
    slug: 'mercury-statement-to-excel',
    bankName: 'Mercury Bank',
    shortName: 'Mercury',
    title: 'Convert Mercury Bank Statement PDF to Excel & QuickBooks',
    metaDescription:
      'Turn Mercury startup checking, treasury, and credit card PDF statements into clean Excel (.xlsx) and QuickBooks CSV files. 3 free conversions.',
    h1: 'Convert Mercury Bank Statement PDF to Excel',
    subtitle:
      'Built for startup founders and fractional CFOs reconciling Mercury checking, Stripe payouts, and SaaS spend.',
    statementQuirks: [
      'Parses Mercury ACH, domestic wire, and debit card lines cleanly.',
      'Pairs directly with ReconVault for matching Mercury deposits against Stripe payouts and vendor invoices.',
      'Zero cloud lock-in — pay per pack or own offline desktop licenses.',
    ],
    exportFormats: ['Excel (.xlsx)', 'QuickBooks CSV', 'ReconVault Input'],
    faqs: [
      {
        q: 'Can I reconcile Mercury payouts against Stripe or supplier invoices?',
        a: 'Yes. Export your Mercury transactions to CSV here, then use ReconVault ($47 one-time) to match payouts and invoices down to 1 cent.',
      },
    ],
  },
  {
    slug: 'amex-statement-to-csv',
    bankName: 'American Express',
    shortName: 'Amex',
    title: 'American Express (Amex) PDF Statement to Excel & CSV Converter',
    metaDescription:
      'Convert Amex Business Platinum, Gold, and Blue Business Plus PDF statements into Excel (.xlsx) and QuickBooks CSV. 3 free conversions.',
    h1: 'Convert Amex Statement PDF to Excel & CSV',
    subtitle:
      'Extract itemized American Express business card charges and credits into clean, categorized bookkeeping spreadsheets.',
    statementQuirks: [
      'Handles multi-cardholder Amex statement sections and payment credits.',
      'Normalizes negative credit/refund entries alongside regular card charges.',
      'Outputs clean spreadsheets ready for QuickBooks Online or Excel VLOOKUP.',
    ],
    exportFormats: ['Excel (.xlsx)', 'QuickBooks CSV', 'Expense Report CSV'],
    faqs: [
      {
        q: 'Does it keep merchant descriptions readable?',
        a: 'Yes. Dates, amounts, and running balances are stripped from the raw line so only the clean merchant/transaction description remains.',
      },
    ],
  },
];

export function getBankConverter(slug: string): BankConverterPageData | undefined {
  return BANK_CONVERTERS.find((b) => b.slug === slug);
}
