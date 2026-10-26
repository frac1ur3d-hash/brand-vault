import { NextRequest, NextResponse } from 'next/server';

export interface GeneratedToolSchema {
  id: string;
  title: string;
  tagline: string;
  category: string;
  description: string;
  inputs: Array<{
    id: string;
    label: string;
    type: 'number' | 'text' | 'textarea' | 'select' | 'checkbox';
    placeholder?: string;
    defaultValue?: string | number | boolean;
    options?: Array<{ label: string; value: string }>;
    unit?: string;
  }>;
  outputs: Array<{
    id: string;
    label: string;
    type: 'currency' | 'number' | 'percentage' | 'text' | 'markdown' | 'status';
    highlight?: boolean;
  }>;
  // Deterministic calculation logic string evaluated safely on inputs
  logicSnippet: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const painPoint = (body.painPoint || '').trim();

    if (!painPoint || painPoint.length < 5) {
      return NextResponse.json(
        { error: 'Please describe your pain point in at least a few words.' },
        { status: 400 }
      );
    }

    const tool = synthesizeToolFromPainPoint(painPoint);
    return NextResponse.json({ success: true, tool });
  } catch (error: any) {
    console.error('Tool generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate functional tool' },
      { status: 500 }
    );
  }
}

function synthesizeToolFromPainPoint(painPoint: string): GeneratedToolSchema {
  const p = painPoint.toLowerCase();

  // Pattern 1: Tax / 1099 / Self-Employment / Withholding
  if (p.includes('tax') || p.includes('1099') || p.includes('contractor') || p.includes('withhold')) {
    return {
      id: 'tax-contractor-withholding',
      title: 'Contractor & 1099 Self-Employment Tax Calculator',
      tagline: 'Instant quarterly withholding & net take-home calculation',
      category: 'Finance & Tax',
      description: 'Calculates self-employment tax (15.3% Social Security & Medicare) + estimated federal & state tax, showing exactly what to set aside.',
      inputs: [
        { id: 'grossRevenue', label: 'Gross 1099 Revenue ($)', type: 'number', defaultValue: 85000, unit: '$' },
        { id: 'expenses', label: 'Deductible Business Expenses ($)', type: 'number', defaultValue: 12000, unit: '$' },
        { id: 'stateRate', label: 'Estimated State Income Tax (%)', type: 'number', defaultValue: 5, unit: '%' },
        { id: 'filingStatus', label: 'Filing Status', type: 'select', defaultValue: 'single', options: [
          { label: 'Single', value: 'single' },
          { label: 'Married Filing Jointly', value: 'joint' },
        ]},
      ],
      outputs: [
        { id: 'netProfit', label: 'Net Schedule C Profit', type: 'currency' },
        { id: 'seTax', label: 'Self-Employment Tax (15.3%)', type: 'currency' },
        { id: 'estimatedIncomeTax', label: 'Estimated Income Tax', type: 'currency' },
        { id: 'quarterlyPayment', label: 'Estimated Quarterly Tax Voucher', type: 'currency', highlight: true },
        { id: 'safeTakeHome', label: 'True Annual Take-Home Pay', type: 'currency', highlight: true },
      ],
      logicSnippet: `
        const gross = Number(inputs.grossRevenue) || 0;
        const exp = Number(inputs.expenses) || 0;
        const statePct = (Number(inputs.stateRate) || 0) / 100;
        const netProfit = Math.max(0, gross - exp);
        const seTax = netProfit * 0.9235 * 0.153;
        const agi = netProfit - (seTax * 0.5);
        const stdDeduction = inputs.filingStatus === 'joint' ? 29200 : 14600;
        const taxable = Math.max(0, agi - stdDeduction);
        const fedTax = taxable * 0.14;
        const stateTax = taxable * statePct;
        const totalTax = seTax + fedTax + stateTax;
        return {
          netProfit,
          seTax,
          estimatedIncomeTax: fedTax + stateTax,
          quarterlyPayment: totalTax / 4,
          safeTakeHome: netProfit - totalTax
        };
      `,
    };
  }

  // Pattern 2: Hourly Rate / Freelance Salary Converter / Pricing
  if (p.includes('hourly') || p.includes('rate') || p.includes('salary') || p.includes('freelance') || p.includes('billable')) {
    return {
      id: 'hourly-to-salary-calculator',
      title: 'Target Billable Hourly Rate & Income Engine',
      tagline: 'Translates desired annual income into realistic billable hours',
      category: 'Freelance & Business',
      description: 'Factoring non-billable client admin, vacation days, insurance costs, and taxes into a sustainable hourly rate.',
      inputs: [
        { id: 'targetIncome', label: 'Target Annual Net Income ($)', type: 'number', defaultValue: 120000, unit: '$' },
        { id: 'overheadAnnual', label: 'Annual Overhead & Healthcare ($)', type: 'number', defaultValue: 18000, unit: '$' },
        { id: 'billableHoursPerWeek', label: 'Realistic Billable Hours / Week', type: 'number', defaultValue: 25 },
        { id: 'vacationWeeks', label: 'Vacation & Sick Weeks / Year', type: 'number', defaultValue: 4 },
      ],
      outputs: [
        { id: 'annualBillableHours', label: 'Total Annual Billable Hours', type: 'number' },
        { id: 'minimumHourlyRate', label: 'Minimum Required Hourly Rate', type: 'currency', highlight: true },
        { id: 'dayRate', label: 'Standard Day Rate (8 hrs)', type: 'currency' },
        { id: 'weeklyGross', label: 'Target Weekly Gross Revenue', type: 'currency' },
      ],
      logicSnippet: `
        const target = Number(inputs.targetIncome) || 0;
        const overhead = Number(inputs.overheadAnnual) || 0;
        const hrsPerWk = Number(inputs.billableHoursPerWeek) || 20;
        const vacation = Number(inputs.vacationWeeks) || 0;
        const activeWeeks = Math.max(1, 52 - vacation);
        const totalBillableHours = activeWeeks * hrsPerWk;
        const totalRequiredGross = (target / 0.75) + overhead;
        const hourly = totalRequiredGross / Math.max(1, totalBillableHours);
        return {
          annualBillableHours: totalBillableHours,
          minimumHourlyRate: Math.ceil(hourly),
          dayRate: Math.ceil(hourly * 8),
          weeklyGross: Math.round(totalRequiredGross / activeWeeks)
        };
      `,
    };
  }

  // Pattern 3: Loan / Amortization / Debt / APR / Cashflow
  if (p.includes('loan') || p.includes('debt') || p.includes('interest') || p.includes('mortgage') || p.includes('apr')) {
    return {
      id: 'debt-amortization-accelerator',
      title: 'Debt & Commercial Loan Payoff Optimizer',
      tagline: 'Calculate exact interest saved with accelerated principal payments',
      category: 'Finance',
      description: 'Models compound amortization and computes how extra principal payments slash total interest and loan duration.',
      inputs: [
        { id: 'loanPrincipal', label: 'Loan Principal Balance ($)', type: 'number', defaultValue: 50000, unit: '$' },
        { id: 'interestRate', label: 'Annual Interest Rate (%)', type: 'number', defaultValue: 8.5, unit: '%' },
        { id: 'loanTermYears', label: 'Term (Years)', type: 'number', defaultValue: 5 },
        { id: 'extraMonthly', label: 'Extra Principal / Month ($)', type: 'number', defaultValue: 250, unit: '$' },
      ],
      outputs: [
        { id: 'standardMonthly', label: 'Required Monthly Payment', type: 'currency' },
        { id: 'totalInterestStandard', label: 'Total Standard Interest', type: 'currency' },
        { id: 'interestSaved', label: 'Interest Saved via Accelerator', type: 'currency', highlight: true },
        { id: 'monthsSaved', label: 'Months Trimmed Off Loan', type: 'number', highlight: true },
      ],
      logicSnippet: `
        const P = Number(inputs.loanPrincipal) || 0;
        const annualRate = (Number(inputs.interestRate) || 0) / 100;
        const r = annualRate / 12;
        const n = (Number(inputs.loanTermYears) || 1) * 12;
        const extra = Number(inputs.extraMonthly) || 0;
        const standardPmt = P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const totalStandardCost = standardPmt * n;
        const totalInterestStandard = totalStandardCost - P;
        let bal = P;
        let months = 0;
        let totalPaidExtra = 0;
        while (bal > 0 && months < n * 2) {
          const interestMonth = bal * r;
          const principalMonth = (standardPmt - interestMonth) + extra;
          bal -= principalMonth;
          totalPaidExtra += (standardPmt + extra);
          months++;
        }
        const totalInterestWithExtra = Math.max(0, totalPaidExtra - P);
        return {
          standardMonthly: Math.round(standardPmt * 100) / 100,
          totalInterestStandard: Math.round(totalInterestStandard * 100) / 100,
          interestSaved: Math.round(Math.max(0, totalInterestStandard - totalInterestWithExtra)),
          monthsSaved: Math.max(0, n - months)
        };
      `,
    };
  }

  // Pattern 4: Text Cleanup / CSV Formatter / Data Cleaning
  if (p.includes('clean') || p.includes('csv') || p.includes('format') || p.includes('duplicate') || p.includes('json') || p.includes('data')) {
    return {
      id: 'text-data-sanitizer',
      title: 'Smart Data & Text Column Cleanser',
      tagline: 'Strips trailing spaces, removes duplicates, and standardizes casing',
      category: 'Data & Productivity',
      description: 'Quickly scrubs dirty customer records, email lists, or CSV text rows without spreadsheet crashes.',
      inputs: [
        { id: 'rawText', label: 'Paste Raw Data / Lines', type: 'textarea', defaultValue: 'john.doe@gmail.com\n  JANE.DOE@OUTLOOK.COM \njohn.doe@gmail.com\n   alice@aetherdynamics.net' },
        { id: 'casing', label: 'Standardize Casing', type: 'select', defaultValue: 'lowercase', options: [
          { label: 'Lowercase', value: 'lowercase' },
          { label: 'Uppercase', value: 'uppercase' },
          { label: 'Keep Original', value: 'original' },
        ]},
        { id: 'removeDuplicates', label: 'Deduplicate Unique Lines', type: 'checkbox', defaultValue: true },
      ],
      outputs: [
        { id: 'originalCount', label: 'Input Line Count', type: 'number' },
        { id: 'cleanedCount', label: 'Cleaned Line Count', type: 'number', highlight: true },
        { id: 'duplicatesRemoved', label: 'Duplicates Filtered', type: 'number' },
        { id: 'cleanedOutput', label: 'Sanitized Output Text', type: 'text' },
      ],
      logicSnippet: `
        const raw = String(inputs.rawText || '');
        let lines = raw.split(/\\r?\\n/).map(l => l.trim()).filter(l => l.length > 0);
        const origCount = lines.length;
        if (inputs.casing === 'lowercase') lines = lines.map(l => l.toLowerCase());
        else if (inputs.casing === 'uppercase') lines = lines.map(l => l.toUpperCase());
        let finalLines = lines;
        if (inputs.removeDuplicates) {
          finalLines = Array.from(new Set(lines));
        }
        return {
          originalCount: origCount,
          cleanedCount: finalLines.length,
          duplicatesRemoved: origCount - finalLines.length,
          cleanedOutput: finalLines.join('\\n')
        };
      `,
    };
  }

  // Pattern 5: Cold Outreach / Client Follow-Up / Legal Notice Generator
  if (p.includes('email') || p.includes('client') || p.includes('follow') || p.includes('invoice overdue') || p.includes('outreach')) {
    return {
      id: 'client-followup-generator',
      title: 'High-Impact Overdue Invoice & Client Notice Drafter',
      tagline: 'Professional escalation sequences that get paid without burning bridges',
      category: 'Sales & Ops',
      description: 'Generates progressive, legally sound communication templates tailored to the number of days past due.',
      inputs: [
        { id: 'clientName', label: 'Client / Company Name', type: 'text', defaultValue: 'Acme Corporation' },
        { id: 'invoiceNum', label: 'Invoice Number', type: 'text', defaultValue: 'INV-2026-084' },
        { id: 'amountOwed', label: 'Amount Outstanding ($)', type: 'number', defaultValue: 4850, unit: '$' },
        { id: 'daysOverdue', label: 'Days Overdue', type: 'select', defaultValue: '14', options: [
          { label: 'Friendly Reminder (1-7 Days)', value: '7' },
          { label: 'Firm Follow-Up (8-21 Days)', value: '14' },
          { label: 'Formal Escalation (22-45 Days)', value: '30' },
          { label: 'Final Notice Before Legal Action (45+ Days)', value: '60' },
        ]},
      ],
      outputs: [
        { id: 'subjectLine', label: 'Email Subject Line', type: 'text', highlight: true },
        { id: 'bodyText', label: 'Generated Communication Text', type: 'text' },
      ],
      logicSnippet: `
        const name = inputs.clientName || 'Client';
        const inv = inputs.invoiceNum || 'INV-001';
        const amt = '$' + (Number(inputs.amountOwed) || 0).toLocaleString();
        const days = inputs.daysOverdue;
        let subject = '';
        let body = '';
        if (days === '7') {
          subject = \`Friendly reminder: Invoice \${inv} for \${name}\`;
          body = \`Hi \${name} Team,\\n\\nHope your week is going smoothly. Reaching out with a quick friendly check-in regarding Invoice \${inv} (\${amt}), which was due a few days ago.\\n\\nCould you kindly confirm if this is queued in your upcoming accounts payable cycle? Let me know if you need another copy of the original statement.\\n\\nBest regards,\\nAccounts Team\`;
        } else if (days === '14') {
          subject = \`Past Due: Invoice \${inv} (\${amt}) - \${name}\`;
          body = \`Hi \${name} Team,\\n\\nWe have not yet received payment for invoice \${inv} (\${amt}), which is now 14 days past due. To keep your account current and avoid any disruption, please confirm the expected remittance date today.\\n\\nThank you for your prompt attention.\\n\\nBest regards,\\nFinance Department\`;
        } else {
          subject = \`FINAL DEMAND: Immediate settlement required for Invoice \${inv} (\${amt})\`;
          body = \`Dear \${name} Leadership,\\n\\nDespite previous communications, invoice \${inv} for \${amt} remains delinquent by over \${days} days. Please be advised that unless payment is remitted within 5 business days, we will be forced to escalate this matter to third-party recovery and report delinquency to commercial credit bureaus.\\n\\nPlease settle immediately.\\n\\nSincerely,\\nLegal & Financial Operations\`;
        }
        return { subjectLine: subject, bodyText: body };
      `,
    };
  }

  // Default Universal Custom Business Tool
  const cleanTitle = painPoint.length > 50 ? painPoint.substring(0, 50) + '...' : painPoint;
  return {
    id: 'universal-custom-tool',
    title: `Custom Solution: ${cleanTitle}`,
    tagline: 'Custom generated micro-tool based on your exact requirement',
    category: 'Custom On-Demand Tool',
    description: `Synthesized to address: "${painPoint}". Adjust parameters below to run the calculation.`,
    inputs: [
      { id: 'primaryMetric', label: 'Primary Volume / Revenue ($)', type: 'number', defaultValue: 10000, unit: '$' },
      { id: 'frictionPercentage', label: 'Operational Loss / Overhead Rate (%)', type: 'number', defaultValue: 12, unit: '%' },
      { id: 'unitsProcessed', label: 'Cycles / Transactions Processed', type: 'number', defaultValue: 150 },
    ],
    outputs: [
      { id: 'grossTotal', label: 'Gross Capacity Value', type: 'currency' },
      { id: 'frictionSaved', label: 'Efficiency Savings Recoverable', type: 'currency', highlight: true },
      { id: 'optimizedYield', label: 'Net Optimized Return', type: 'currency', highlight: true },
    ],
    logicSnippet: `
      const vol = Number(inputs.primaryMetric) || 0;
      const rate = (Number(inputs.frictionPercentage) || 0) / 100;
      const units = Number(inputs.unitsProcessed) || 1;
      const recoverable = vol * rate;
      return {
        grossTotal: vol,
        frictionSaved: Math.round(recoverable * 100) / 100,
        optimizedYield: Math.round((vol - recoverable) * 100) / 100
      };
    `,
  };
}
