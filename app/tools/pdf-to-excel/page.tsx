'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';
import {
  FileSpreadsheet,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Download,
  Lock,
  Sparkles,
  Zap,
  ShieldCheck,
  Coins,
  RefreshCw,
  FileText,
  CreditCard,
  Building2,
  HelpCircle,
  ArrowRight,
  Search,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

interface ParsedRow {
  [key: string]: string | number;
}

interface SummaryData {
  totalRows: number;
  totalCredits: number;
  totalDebits: number;
  netAmount: number;
  detectedBank?: string;
  statementPeriod?: string;
}

const SAMPLE_BANK_STATEMENT = `JPMorgan Chase Bank, N.A.
Statement Period: October 01, 2026 through October 31, 2026
Account Number ending in: ...8842

CHECKING SUMMARY
Beginning Balance: $14,250.00
Deposits and Additions: $9,400.00
Checks Paid: $1,200.00
ATM & Debit Card Withdrawals: $2,845.50
Electronic Withdrawals: $4,510.00
Ending Balance: $15,094.50

TRANSACTION DETAIL
10/02 CLIENT WIRE RETAINER PAYMENT +$6,500.00 $20,750.00
10/05 STRIPE PAYOUT TRANSFER +$2,900.00 $23,650.00
10/07 GUSTO PAYROLL TAX DEBIT -$3,250.00 $20,400.00
10/09 AWS CLOUD SERVICES -$480.00 $19,920.00
10/12 VERIZON BUSINESS WIRELESS -$215.50 $19,704.50
10/16 CHASE CREDIT CARD PAYMENT -$1,200.00 $18,504.50
10/20 OFFICE DEPOT SUPPLIES -$145.00 $18,359.50
10/23 GOOGLE WORKSPACE SUBSCRIPTION -$72.00 $18,287.50
10/27 SLACK TECHNOLOGIES -$165.00 $18,122.50
10/30 WEWORK COWORKING PASS -$850.00 $17,272.50
10/31 END OF MONTH BOOKKEEPING AUDIT FEE -$2,178.00 $15,094.50
`;

export default function PdfToExcelPage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [mode, setMode] = useState<'bank_statement' | 'general_table'>('bank_statement');
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [filterQuery, setFilterQuery] = useState<string>('');

  // Usage & Credit State
  const [freeConversionsLeft, setFreeConversionsLeft] = useState<number>(3);
  const [purchasedCredits, setPurchasedCredits] = useState<number>(0);
  const [isLifetime, setIsLifetime] = useState<boolean>(false);
  const [showPaywall, setShowPaywall] = useState<boolean>(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string>('');
  const [showPasteModal, setShowPasteModal] = useState<boolean>(false);
  const [pastedText, setPastedText] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize credits from localStorage
  useEffect(() => {
    try {
      const storedFree = localStorage.getItem('bv_pdf_free_conversions');
      if (storedFree !== null) {
        setFreeConversionsLeft(parseInt(storedFree, 10));
      } else {
        localStorage.setItem('bv_pdf_free_conversions', '3');
      }

      const storedCredits = localStorage.getItem('bv_pdf_purchased_credits');
      if (storedCredits !== null) {
        setPurchasedCredits(parseInt(storedCredits, 10));
      }

      const storedLifetime = localStorage.getItem('bv_pdf_is_lifetime');
      if (storedLifetime === 'true') {
        setIsLifetime(true);
      }

      // Check for Stripe Checkout return session_id
      const urlParams = new URLSearchParams(window.location.search);
      const sessionId = urlParams.get('session_id');
      if (sessionId) {
        verifyStripeSession(sessionId);
      }
    } catch (e) {
      console.error('Error loading usage state', e);
    }
  }, []);

  const verifyStripeSession = async (sessionId: string) => {
    try {
      const processedSessions = JSON.parse(localStorage.getItem('bv_processed_sessions') || '[]');
      if (processedSessions.includes(sessionId)) {
        return;
      }

      const res = await fetch('/api/checkout/pdf-to-excel/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();

      if (data.paid) {
        processedSessions.push(sessionId);
        localStorage.setItem('bv_processed_sessions', JSON.stringify(processedSessions));

        if (data.credits === -1 || data.tier === 'lifetime') {
          setIsLifetime(true);
          localStorage.setItem('bv_pdf_is_lifetime', 'true');
          setSuccessToast('🎉 Lifetime Unlimited Pass activated! Convert as many files as you want forever.');
        } else {
          const current = parseInt(localStorage.getItem('bv_pdf_purchased_credits') || '0', 10);
          const updated = current + data.credits;
          setPurchasedCredits(updated);
          localStorage.setItem('bv_pdf_purchased_credits', String(updated));
          setSuccessToast(`🎉 Success! Added ${data.credits} conversion credits to your balance.`);
        }

        // Clean query params from URL without reload
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (err) {
      console.error('Failed to verify payment', err);
    }
  };

  const hasRemainingConversions = isLifetime || purchasedCredits > 0 || freeConversionsLeft > 0;

  const decrementConversionUsage = (): boolean => {
    if (isLifetime) return true;

    if (purchasedCredits > 0) {
      const nextCredits = purchasedCredits - 1;
      setPurchasedCredits(nextCredits);
      localStorage.setItem('bv_pdf_purchased_credits', String(nextCredits));
      return true;
    }

    if (freeConversionsLeft > 0) {
      const nextFree = freeConversionsLeft - 1;
      setFreeConversionsLeft(nextFree);
      localStorage.setItem('bv_pdf_free_conversions', String(nextFree));
      return true;
    }

    setShowPaywall(true);
    return false;
  };

  const handleFileUpload = async (uploadedFile: File) => {
    if (!hasRemainingConversions) {
      setShowPaywall(true);
      return;
    }

    setErrorMessage('');
    setIsConverting(true);
    setFile(uploadedFile);
    setFileName(uploadedFile.name);

    try {
      const formData = new FormData();
      formData.append('file', uploadedFile);
      formData.append('mode', mode);

      const res = await fetch('/api/pdf-to-excel/convert', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to convert PDF');
      }

      setHeaders(data.headers);
      setRows(data.rows);
      setSummary(data.summary);
      decrementConversionUsage();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error parsing PDF document');
    } finally {
      setIsConverting(false);
    }
  };

  const handlePasteSubmit = async () => {
    if (!pastedText.trim()) return;
    if (!hasRemainingConversions) {
      setShowPasteModal(false);
      setShowPaywall(true);
      return;
    }

    setErrorMessage('');
    setIsConverting(true);
    setFileName('pasted-statement.txt');
    setShowPasteModal(false);

    try {
      const res = await fetch('/api/pdf-to-excel/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: pastedText,
          mode,
          fileName: 'pasted-statement.txt',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to parse pasted text');
      }

      setHeaders(data.headers);
      setRows(data.rows);
      setSummary(data.summary);
      decrementConversionUsage();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error processing pasted text');
    } finally {
      setIsConverting(false);
    }
  };

  const loadSampleStatement = async () => {
    if (!hasRemainingConversions) {
      setShowPaywall(true);
      return;
    }

    setErrorMessage('');
    setIsConverting(true);
    setFileName('Chase_Sample_Statement_Oct2026.pdf');

    try {
      const res = await fetch('/api/pdf-to-excel/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: SAMPLE_BANK_STATEMENT,
          mode: 'bank_statement',
          fileName: 'Chase_Sample_Statement_Oct2026.pdf',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to parse sample statement');
      }

      setHeaders(data.headers);
      setRows(data.rows);
      setSummary(data.summary);
      decrementConversionUsage();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error loading sample');
    } finally {
      setIsConverting(false);
    }
  };

  const downloadExcel = () => {
    if (rows.length === 0) return;

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Statement_Data');

    const outName = `${fileName.replace(/\.[^/.]+$/, '')}_converted.xlsx`;
    XLSX.writeFile(workbook, outName);
  };

  const downloadQuickBooksCsv = () => {
    if (rows.length === 0) return;

    // QuickBooks Standard: Date, Description, Amount
    const qbHeaders = ['Date', 'Description', 'Amount'];
    const qbRows = rows.map((r) => {
      const date = r.Date || '';
      const desc = r.Description || '';
      const amount = r.Amount !== undefined ? r.Amount : (Number(r.Credit || 0) - Number(r.Debit || 0));
      return `"${date}","${String(desc).replace(/"/g, '""')}",${amount}`;
    });

    const csvContent = [qbHeaders.join(','), ...qbRows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName.replace(/\.[^/.]+$/, '')}_QuickBooks.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadStandardCsv = () => {
    if (rows.length === 0) return;

    const csvHeaderLine = headers.map((h) => `"${h}"`).join(',');
    const csvDataLines = rows.map((r) =>
      headers
        .map((h) => {
          const val = r[h] !== undefined ? String(r[h]) : '';
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(',')
    );

    const csvContent = [csvHeaderLine, ...csvDataLines].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName.replace(/\.[^/.]+$/, '')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCheckout = async (tier: 'micro_10' | 'pro_30' | 'lifetime') => {
    setCheckoutLoading(tier);
    try {
      const res = await fetch('/api/checkout/pdf-to-excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      });

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Failed to open Stripe Checkout');
        setCheckoutLoading(null);
      }
    } catch (err: any) {
      alert('Checkout error: ' + (err.message || 'Please check connection'));
      setCheckoutLoading(null);
    }
  };

  const filteredRows = rows.filter((r) => {
    if (!filterQuery) return true;
    return Object.values(r).some((v) =>
      String(v).toLowerCase().includes(filterQuery.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      {/* Background ambient lighting */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-tr from-emerald-600/15 via-indigo-600/15 to-purple-600/10 blur-[140px] -z-10 pointer-events-none rounded-full" />

      {/* Success Notification Banner */}
      {successToast && (
        <div className="max-w-4xl mx-auto mb-6 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-between text-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{successToast}</span>
          </div>
          <button
            onClick={() => setSuccessToast('')}
            className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header & Status */}
      <div className="max-w-5xl mx-auto text-center space-y-4 mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>No Monthly Subscriptions • Pay Only What You Use • 100% Private</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          PDF to Excel &amp; Bank Statement Converter
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300">
          Drop any bank statement, invoice, or tabular PDF. Extract clean rows into formatted{' '}
          <strong className="text-white">Excel (.xlsx)</strong>, <strong className="text-white">QuickBooks CSV</strong>, or standard CSV in seconds.
        </p>

        {/* Dynamic Credits Badge Bar */}
        <div className="inline-flex items-center gap-3 p-1.5 sm:p-2 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-800/80 text-xs font-medium">
            <Coins className="w-4 h-4 text-amber-400" />
            <span>Status:</span>
            {isLifetime ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Lifetime Unlimited Active
              </span>
            ) : purchasedCredits > 0 ? (
              <span className="text-indigo-300 font-bold">
                {purchasedCredits} Purchased Credit{purchasedCredits > 1 ? 's' : ''} Remaining
              </span>
            ) : (
              <span className="text-emerald-300 font-bold">
                {freeConversionsLeft} of 3 Free Conversions Remaining
              </span>
            )}
          </div>

          <button
            onClick={() => setShowPaywall(true)}
            className="px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-md shadow-indigo-600/20"
          >
            <span>Add Credits / Pricing</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Converter Card */}
      <div className="max-w-5xl mx-auto bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
        {/* Mode Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Conversion Engine:</span>
            <div className="inline-flex p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs">
              <button
                onClick={() => setMode('bank_statement')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  mode === 'bank_statement'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🏦 Bank &amp; Card Statements
              </button>
              <button
                onClick={() => setMode('general_table')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  mode === 'general_table'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                📊 Invoices &amp; Tables
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPasteModal(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Paste Statement Text</span>
            </button>
            <button
              onClick={loadSampleStatement}
              disabled={isConverting}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30 transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>Try Demo Statement</span>
            </button>
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              handleFileUpload(e.dataTransfer.files[0]);
            }
          }}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-700 hover:border-emerald-500/60 bg-slate-950/60 hover:bg-emerald-950/10 rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all group"
        >
          <input
            type="file"
            ref={fileInputRef}
            accept=".pdf,.txt,.csv"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
          />
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">
            {isConverting ? 'Processing PDF with Deterministic Precision...' : 'Drop your PDF statement here or click to browse'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Supports Chase, Bank of America, Wells Fargo, Citi, Capital One, regional banks, and standard invoice PDFs.
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-slate-500">
            <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Never stored on server</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-amber-400" /> Instant 0.2s extraction</span>
          </div>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <strong>Extraction Error:</strong> {errorMessage}
            </div>
          </div>
        )}

        {/* Summary Card & Download Buttons (When rows are present) */}
        {rows.length > 0 && (
          <div className="space-y-6 pt-4 border-t border-slate-800">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Total Transactions</span>
                <span className="text-xl font-bold text-white">{rows.length}</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                <span className="text-[11px] text-emerald-400 block">Total Deposits / Credits</span>
                <span className="text-xl font-bold text-emerald-400">
                  ${(summary?.totalCredits || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                <span className="text-[11px] text-rose-400 block">Total Withdrawals / Debits</span>
                <span className="text-xl font-bold text-rose-400">
                  ${(summary?.totalDebits || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Detected Entity</span>
                <span className="text-sm font-bold text-indigo-300 truncate block">
                  {summary?.detectedBank || 'Verified Statement'}
                </span>
              </div>
            </div>

            {/* Export Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search extracted rows..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={downloadExcel}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Download Excel (.xlsx)</span>
                </button>
                <button
                  onClick={downloadQuickBooksCsv}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>QuickBooks CSV</span>
                </button>
                <button
                  onClick={downloadStandardCsv}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
                >
                  Standard CSV
                </button>
              </div>
            </div>

            {/* Extracted Interactive Table */}
            <div className="overflow-x-auto border border-slate-800 rounded-2xl max-h-96">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider sticky top-0 border-b border-slate-800">
                  <tr>
                    {headers.map((h, i) => (
                      <th key={i} className="px-4 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                  {filteredRows.slice(0, 100).map((row, rowIdx) => (
                    <tr key={rowIdx} className="hover:bg-slate-800/40 transition-colors">
                      {headers.map((h, colIdx) => {
                        const val = row[h];
                        const isAmt = h === 'Amount' || h === 'Debit' || h === 'Credit' || h === 'Balance';
                        const numVal = typeof val === 'number' ? val : parseFloat(String(val).replace(/[$,]/g, ''));
                        const isPositive = !isNaN(numVal) && numVal > 0 && h !== 'Debit';
                        const isNegative = !isNaN(numVal) && (numVal < 0 || h === 'Debit');

                        return (
                          <td
                            key={colIdx}
                            className={`px-4 py-2.5 whitespace-nowrap ${
                              isAmt
                                ? isPositive
                                  ? 'text-emerald-400 font-semibold'
                                  : isNegative
                                  ? 'text-rose-400 font-semibold'
                                  : 'text-slate-200'
                                : 'text-slate-300'
                            }`}
                          >
                            {typeof val === 'number'
                              ? val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                              : String(val || '')}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredRows.length > 100 && (
              <p className="text-[11px] text-center text-slate-500">
                Showing first 100 rows in preview. All {rows.length} rows will be exported in your downloaded Excel/CSV file.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Undercutting Competitors Pricing Comparison Section */}
      <section className="max-w-5xl mx-auto mt-16 space-y-8">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Why Pay $30/Month for a 10-Second Task?
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto">
            Traditional software companies lock your bank statement and invoice conversions behind greedy monthly recurring charges. We undercut everyone with zero lock-in pay-per-use credits.
          </p>
        </div>

        {/* Competitor Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Competitor 1 */}
          <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/80 space-y-4 opacity-75">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Big Tech Legacy</div>
            <h3 className="text-lg font-bold text-slate-300">Adobe Acrobat Pro</h3>
            <div className="text-2xl font-black text-slate-400">
              $19.99 <span className="text-xs text-slate-500 font-normal">/ month ($239.88/yr)</span>
            </div>
            <ul className="text-xs text-slate-400 space-y-2">
              <li className="flex items-center gap-1.5 text-rose-400/80">❌ Auto-renewing subscription trap</li>
              <li className="flex items-center gap-1.5 text-rose-400/80">❌ Cancellation fee penalties</li>
              <li className="flex items-center gap-1.5 text-rose-400/80">❌ Heavy 2GB desktop app download</li>
            </ul>
          </div>

          {/* Competitor 2 */}
          <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/80 space-y-4 opacity-75">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">SaaS Bank Converters</div>
            <h3 className="text-lg font-bold text-slate-300">DocuClipper &amp; Competitors</h3>
            <div className="text-2xl font-black text-slate-400">
              $29.00 <span className="text-xs text-slate-500 font-normal">/ month ($348.00/yr)</span>
            </div>
            <ul className="text-xs text-slate-400 space-y-2">
              <li className="flex items-center gap-1.5 text-rose-400/80">❌ $29 minimum monthly commitment</li>
              <li className="flex items-center gap-1.5 text-rose-400/80">❌ Monthly page limits that expire</li>
              <li className="flex items-center gap-1.5 text-rose-400/80">❌ Uploads your finances to 3rd-party cloud</li>
            </ul>
          </div>

          {/* OUR PRODUCT */}
          <div className="p-6 rounded-3xl bg-gradient-to-b from-slate-900 to-indigo-950/40 border-2 border-indigo-500/50 space-y-4 relative shadow-2xl shadow-indigo-500/10">
            <div className="absolute -top-3 right-6 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-500 text-white">
              80% Cheaper • Zero Trap
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-400">BrandVault Pay-Per-Use</div>
            <h3 className="text-lg font-bold text-white">Aether Dynamics Engine</h3>
            <div className="text-2xl font-black text-white">
              $2.99 <span className="text-xs text-indigo-300 font-normal">for 10 uses (Just $0.30/ea)</span>
            </div>
            <ul className="text-xs text-slate-200 space-y-2">
              <li className="flex items-center gap-1.5 text-emerald-400">✓ 3 Free Conversions included right now</li>
              <li className="flex items-center gap-1.5 text-emerald-400">✓ Credits never expire, zero subscription</li>
              <li className="flex items-center gap-1.5 text-emerald-400">✓ 100% confidential &amp; deterministic</li>
            </ul>
            <button
              onClick={() => setShowPaywall(true)}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md shadow-indigo-600/30"
            >
              View Pay-Per-Use Packs
            </button>
          </div>
        </div>
      </section>

      {/* Paywall & Credit Purchase Modal */}
      {showPaywall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setShowPaywall(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white text-xs px-2.5 py-1 rounded-lg bg-slate-800"
            >
              ✕ Close
            </button>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Coins className="w-3.5 h-3.5" />
                <span>Undercutting Everyone • Zero Recurring Traps</span>
              </div>
              <h3 className="text-2xl font-black text-white">
                Choose Your Pay-Per-Use Pack
              </h3>
              <p className="text-xs text-slate-300">
                You get 3 free conversions out of the box. Once used, top up only what you need. Credits never expire and your card is never rebilled.
              </p>
            </div>

            {/* Tier Cards */}
            <div className="space-y-3">
              {/* Option 1: 10 Pack */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 flex items-center justify-between transition-all">
                <div>
                  <div className="text-sm font-bold text-white">10 Conversions Pack</div>
                  <div className="text-xs text-slate-400">$0.30 per file • Ideal for monthly bookkeepers</div>
                </div>
                <button
                  onClick={() => handleCheckout('micro_10')}
                  disabled={checkoutLoading !== null}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all disabled:opacity-50"
                >
                  {checkoutLoading === 'micro_10' ? 'Opening Stripe...' : 'Buy $2.99'}
                </button>
              </div>

              {/* Option 2: 30 Pack (Best Value) */}
              <div className="p-4 rounded-2xl bg-indigo-950/30 border-2 border-indigo-500/60 flex items-center justify-between relative shadow-lg shadow-indigo-500/10">
                <div className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-indigo-500 text-white">
                  Most Popular
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>30 Conversions Pack</span>
                  </div>
                  <div className="text-xs text-indigo-300">$0.23 per file • Never expires • Zero subscriptions</div>
                </div>
                <button
                  onClick={() => handleCheckout('pro_30')}
                  disabled={checkoutLoading !== null}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all disabled:opacity-50"
                >
                  {checkoutLoading === 'pro_30' ? 'Opening Stripe...' : 'Buy $6.99'}
                </button>
              </div>

              {/* Option 3: Lifetime Unlimited */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 hover:border-emerald-400 flex items-center justify-between transition-all">
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>Lifetime Unlimited Pass</span>
                    <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">Unlimited</span>
                  </div>
                  <div className="text-xs text-slate-400">One-time payment • Undercuts 1 single month of Adobe/DocuClipper</div>
                </div>
                <button
                  onClick={() => handleCheckout('lifetime')}
                  disabled={checkoutLoading !== null}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all disabled:opacity-50"
                >
                  {checkoutLoading === 'lifetime' ? 'Opening Stripe...' : 'Buy $19.99'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Processed securely with Stripe Checkout • 256-bit encryption • Direct support: <a href="mailto:kyle@aetherdynamics.net" className="underline hover:text-white">kyle@aetherdynamics.net</a></span>
            </div>
          </div>
        </div>
      )}

      {/* Paste Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowPasteModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white text-xs px-2.5 py-1 rounded-lg bg-slate-800"
            >
              ✕
            </button>
            <h3 className="text-lg font-bold text-white">Paste Statement or Table Text</h3>
            <p className="text-xs text-slate-400">
              Copy the transaction lines directly from your bank or PDF viewer and paste below:
            </p>
            <textarea
              rows={8}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="e.g.&#10;10/02 CLIENT WIRE +$6,500.00 $20,750.00&#10;10/05 GUSTO PAYROLL -$3,250.00 $17,500.00"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowPasteModal(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handlePasteSubmit}
                disabled={!pastedText.trim()}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs disabled:opacity-50"
              >
                Extract to Excel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bank-Specific Converter Guides (Internal SEO Linking) */}
      <section className="max-w-6xl mx-auto px-4 pb-12 w-full">
        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Supported Bank &amp; Credit Card Statement Guides
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { href: '/convert/chase-bank-statement-to-excel', label: 'Chase PDF to Excel' },
              { href: '/convert/bank-of-america-pdf-to-csv', label: 'Bank of America PDF to CSV' },
              { href: '/convert/wells-fargo-statement-to-excel', label: 'Wells Fargo PDF to Excel' },
              { href: '/convert/citibank-statement-to-quickbooks', label: 'Citibank to QuickBooks' },
              { href: '/convert/capital-one-statement-to-csv', label: 'Capital One PDF to CSV' },
              { href: '/convert/mercury-statement-to-excel', label: 'Mercury Bank PDF to Excel' },
              { href: '/convert/amex-statement-to-csv', label: 'Amex Statement to CSV' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3 py-1.5 rounded-lg bg-slate-800/70 hover:bg-indigo-900/40 border border-slate-700/60 text-xs text-slate-200 hover:text-indigo-300 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
