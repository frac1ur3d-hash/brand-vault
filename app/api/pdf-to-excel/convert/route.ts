import { NextRequest, NextResponse } from 'next/server';
import { PDFParse } from 'pdf-parse';

interface ParsedRow {
  [key: string]: string | number;
}

interface ParsedResult {
  headers: string[];
  rows: ParsedRow[];
  summary: {
    totalRows: number;
    totalCredits: number;
    totalDebits: number;
    netAmount: number;
    detectedBank?: string;
    statementPeriod?: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let rawText = '';
    let fileName = 'statement.pdf';
    let mode: 'bank_statement' | 'general_table' = 'bank_statement';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      const modeParam = formData.get('mode') as string | null;
      if (modeParam === 'general_table') {
        mode = 'general_table';
      }

      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      }

      fileName = file.name;
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (file.name.toLowerCase().endsWith('.txt') || file.name.toLowerCase().endsWith('.csv')) {
        rawText = buffer.toString('utf-8');
      } else {
        try {
          const parser = new PDFParse({ data: buffer });
          const textRes = await parser.getText();
          rawText = typeof textRes === 'string' ? textRes : (textRes?.text || '');
          await parser.destroy();
        } catch (pdfErr) {
          console.warn('PDFParse primary method had issue, attempting stream fallback:', pdfErr);
          rawText = extractTextFromPdfStream(buffer);
        }
      }
    } else {
      const body = await req.json();
      rawText = body.text || '';
      fileName = body.fileName || 'pasted-statement.txt';
      if (body.mode === 'general_table') {
        mode = 'general_table';
      }
    }

    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json(
        { error: 'Could not extract text from document. If this is a scanned image PDF, please use text-based PDFs or paste text directly.' },
        { status: 422 }
      );
    }

    const result = mode === 'bank_statement'
      ? parseBankStatement(rawText)
      : parseGeneralTable(rawText);

    return NextResponse.json({
      success: true,
      fileName,
      mode,
      headers: result.headers,
      rows: result.rows,
      summary: result.summary,
      rawTextLength: rawText.length,
    });
  } catch (error: any) {
    console.error('PDF conversion error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to parse PDF document' },
      { status: 500 }
    );
  }
}

function extractTextFromPdfStream(buffer: Buffer): string {
  const str = buffer.toString('latin1');
  const textChunks: string[] = [];
  const streamRegex = /stream[\r\n]+([\s\S]*?)[\r\n]+endstream/g;
  let match: RegExpExecArray | null;

  while ((match = streamRegex.exec(str)) !== null) {
    const raw = match[1];
    // Match literal strings enclosed in ()
    const tjMatches = raw.match(/\(([^()]*)\)\s*Tj/g);
    if (tjMatches) {
      for (const tj of tjMatches) {
        const inner = tj.replace(/^\(/, '').replace(/\)\s*Tj$/, '');
        textChunks.push(inner);
      }
    }
  }

  if (textChunks.length === 0) {
    // Regex for words
    const words = str.match(/[A-Za-z0-9$,./\-#]{2,}/g) || [];
    return words.join(' ');
  }

  return textChunks.join(' ');
}

function parseBankStatement(rawText: string): ParsedResult {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);

  let detectedBank = 'Unknown / Standard Bank';
  const lowerAll = rawText.toLowerCase();
  if (lowerAll.includes('chase')) detectedBank = 'JPMorgan Chase';
  else if (lowerAll.includes('bank of america') || lowerAll.includes('bofa')) detectedBank = 'Bank of America';
  else if (lowerAll.includes('wells fargo')) detectedBank = 'Wells Fargo';
  else if (lowerAll.includes('citibank') || lowerAll.includes('citi')) detectedBank = 'Citibank';
  else if (lowerAll.includes('capital one')) detectedBank = 'Capital One';
  else if (lowerAll.includes('us bank') || lowerAll.includes('u.s. bank')) detectedBank = 'U.S. Bank';
  else if (lowerAll.includes('pnc')) detectedBank = 'PNC Bank';
  else if (lowerAll.includes('stripe')) detectedBank = 'Stripe Payouts';

  const dateRegex = /^(?:\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{4}-\d{2}-\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:,?\s+\d{4})?)/i;
  const amountRegex = /[-+$]?\s*(?:\$)?\s*(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}(?:\s*(?:CR|DR))?/gi;

  const rows: ParsedRow[] = [];
  let totalCredits = 0;
  let totalDebits = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (
      line.match(/page\s+\d+\s+of\s+\d+/i) ||
      line.match(/account\s+number/i) ||
      line.match(/beginning\s+balance|ending\s+balance/i) ||
      line.match(/statement\s+period/i) ||
      line.match(/please\s+examine/i)
    ) {
      continue;
    }

    const dateMatch = line.match(dateRegex);
    if (!dateMatch) continue;

    const dateStr = dateMatch[0];
    const rest = line.substring(dateMatch[0].length).trim();

    const amounts = rest.match(amountRegex);
    if (!amounts || amounts.length === 0) continue;

    let amountStr = amounts[0];
    let balanceStr = amounts.length > 1 ? amounts[amounts.length - 1] : '';

    if (amounts.length >= 2) {
      amountStr = amounts[amounts.length - 2];
    }

    let desc = rest;
    for (const amt of amounts) {
      desc = desc.replace(amt, '');
    }
    desc = desc.trim().replace(/^[-–—:]\s*/, '').replace(/\s{2,}/g, ' ');

    if (!desc || desc.length < 2) {
      desc = 'Bank Transaction';
    }

    const cleanAmount = cleanMoney(amountStr);
    const cleanBalance = balanceStr ? cleanMoney(balanceStr) : undefined;

    let isDebit = cleanAmount < 0;
    if (line.includes('DR') || line.includes('WITHDRAWAL') || line.includes('DEBIT') || line.includes('PAYMENT')) {
      isDebit = true;
    } else if (line.includes('CR') || line.includes('DEPOSIT') || line.includes('CREDIT') || line.includes('INTEREST PAID')) {
      isDebit = false;
    }

    const absAmount = Math.abs(cleanAmount);
    if (isDebit) {
      totalDebits += absAmount;
    } else {
      totalCredits += absAmount;
    }

    rows.push({
      Date: dateStr,
      Description: desc,
      Type: isDebit ? 'Debit / Expense' : 'Credit / Deposit',
      Debit: isDebit ? absAmount : 0,
      Credit: !isDebit ? absAmount : 0,
      Amount: isDebit ? -absAmount : absAmount,
      ...(cleanBalance !== undefined ? { Balance: cleanBalance } : {}),
    });
  }

  if (rows.length === 0) {
    const general = parseGeneralTable(rawText);
    return {
      headers: general.headers,
      rows: general.rows,
      summary: {
        totalRows: general.rows.length,
        totalCredits: 0,
        totalDebits: 0,
        netAmount: 0,
        detectedBank,
      },
    };
  }

  return {
    headers: ['Date', 'Description', 'Type', 'Debit', 'Credit', 'Amount', ...(rows.some((r) => 'Balance' in r) ? ['Balance'] : [])],
    rows,
    summary: {
      totalRows: rows.length,
      totalCredits: Math.round(totalCredits * 100) / 100,
      totalDebits: Math.round(totalDebits * 100) / 100,
      netAmount: Math.round((totalCredits - totalDebits) * 100) / 100,
      detectedBank,
    },
  };
}

function parseGeneralTable(rawText: string): ParsedResult {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  if (lines.length === 0) {
    return { headers: ['Column 1'], rows: [], summary: { totalRows: 0, totalCredits: 0, totalDebits: 0, netAmount: 0 } };
  }

  const parsedLines = lines.map((line) => {
    if (line.includes('\t')) {
      return line.split('\t').map((c) => c.trim()).filter((c) => c.length > 0);
    }
    if (line.includes('|')) {
      return line.split('|').map((c) => c.trim()).filter((c) => c.length > 0);
    }
    return line.split(/\s{2,}/).map((c) => c.trim()).filter((c) => c.length > 0);
  }).filter((cols) => cols.length >= 2);

  if (parsedLines.length === 0) {
    const singleRows = lines.slice(0, 100).map((l, i) => ({ '#': i + 1, Content: l }));
    return {
      headers: ['#', 'Content'],
      rows: singleRows,
      summary: { totalRows: singleRows.length, totalCredits: 0, totalDebits: 0, netAmount: 0 },
    };
  }

  const firstLine = parsedLines[0];
  const maxCols = Math.max(...parsedLines.map((p) => p.length));
  const headers = firstLine.map((h, i) => h || `Column ${i + 1}`);
  while (headers.length < maxCols) {
    headers.push(`Column ${headers.length + 1}`);
  }

  const rows: ParsedRow[] = [];
  const startIdx = parsedLines.length > 1 ? 1 : 0;

  for (let i = startIdx; i < parsedLines.length; i++) {
    const cols = parsedLines[i];
    const rowObj: ParsedRow = {};
    headers.forEach((h, colIdx) => {
      const val = cols[colIdx] || '';
      const numClean = val.replace(/[$,]/g, '');
      const parsedNum = parseFloat(numClean);
      if (!isNaN(parsedNum) && numClean === parsedNum.toString()) {
        rowObj[h] = parsedNum;
      } else {
        rowObj[h] = val;
      }
    });
    rows.push(rowObj);
  }

  return {
    headers,
    rows,
    summary: {
      totalRows: rows.length,
      totalCredits: 0,
      totalDebits: 0,
      netAmount: 0,
    },
  };
}

function cleanMoney(str: string): number {
  if (!str) return 0;
  let clean = str.replace(/[$,\s]/g, '');
  let isNegative = false;
  if (clean.startsWith('(') && clean.endsWith(')')) {
    isNegative = true;
    clean = clean.slice(1, -1);
  } else if (clean.startsWith('-')) {
    isNegative = true;
    clean = clean.slice(1);
  } else if (clean.endsWith('DR')) {
    isNegative = true;
    clean = clean.replace(/DR/i, '');
  } else if (clean.endsWith('CR')) {
    isNegative = false;
    clean = clean.replace(/CR/i, '');
  }
  const parsed = parseFloat(clean);
  if (isNaN(parsed)) return 0;
  return isNegative ? -parsed : parsed;
}
