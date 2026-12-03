'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Download,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  MousePointerClick,
  Lock,
  AlertCircle,
  Loader2,
  Mail,
} from 'lucide-react';

type VerifiedProduct = 'recon-vault' | 'statement-vault' | 'concierge';

export default function ShopSuccessPage() {
  const [status, setStatus] = useState<'verifying' | 'verified' | 'unverified'>('verifying');
  const [sessionId, setSessionId] = useState<string>('');
  const [productType, setProductType] = useState<VerifiedProduct>('recon-vault');
  const [customerEmail, setCustomerEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sid = (params.get('session_id') || '').trim();

    if (!sid || !sid.startsWith('cs_')) {
      setStatus('unverified');
      setErrorMsg('No valid Stripe checkout session was found in this URL.');
      return;
    }

    setSessionId(sid);

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/checkout/shop-verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: sid }),
        });
        const data = await res.json();
        if (cancelled) return;

        if (!res.ok || !data.paid) {
          setStatus('unverified');
          setErrorMsg(data.message || data.error || 'Payment could not be verified yet.');
          return;
        }

        const resolved: VerifiedProduct =
          data.product === 'statement-vault' || data.product === 'concierge'
            ? data.product
            : 'recon-vault';

        setProductType(resolved);
        setCustomerEmail(data.customerEmail || null);
        setStatus('verified');

        if (resolved !== 'concierge') {
          const downloadUrl = `/api/download?session_id=${encodeURIComponent(sid)}&product=${resolved}`;
          setTimeout(() => {
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download =
              resolved === 'statement-vault' ? 'statement-vault-v1.0.zip' : 'recon-vault-v1.0.zip';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }, 700);
        }
      } catch (err: any) {
        if (!cancelled) {
          setStatus('unverified');
          setErrorMsg(err.message || 'Network error while verifying checkout.');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'verifying') {
    return (
      <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 py-24 px-4 items-center justify-center">
        <div className="max-w-md w-full rounded-3xl bg-slate-900/80 border border-slate-800 p-8 text-center space-y-4">
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto" />
          <h1 className="text-2xl font-bold text-white">Verifying Your Purchase…</h1>
          <p className="text-sm text-slate-400">
            Confirming your Stripe payment before unlocking your software download.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'unverified') {
    return (
      <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 py-24 px-4 items-center justify-center">
        <div className="max-w-lg w-full rounded-3xl bg-slate-900/80 border border-amber-500/30 p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-white">Payment Verification Required</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {errorMsg || 'Please complete checkout to unlock your verified software download.'}
          </p>
          <p className="text-xs text-slate-400">
            Already paid? Email{' '}
            <a href="mailto:kyle@aetherdynamics.net" className="text-indigo-400 underline">
              kyle@aetherdynamics.net
            </a>{' '}
            with your Stripe receipt and we will send your package immediately.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-colors"
          >
            <span>Return to Software Store</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (productType === 'concierge') {
    return (
      <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 py-16 px-4">
        <div className="max-w-2xl mx-auto w-full rounded-3xl bg-slate-900/80 border border-cyan-500/40 p-8 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Air-Gap Concierge Retainer Active</span>
            </div>
            <h1 className="text-3xl font-black text-white">Welcome to Air-Gap Concierge</h1>
            <p className="text-sm text-slate-300">
              Your subscription is confirmed{customerEmail ? ` for ${customerEmail}` : ''}.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800 text-left space-y-3 text-sm text-slate-300">
            <p className="font-semibold text-white">Next Step — Send Your First Task:</p>
            <p>
              Email{' '}
              <a href="mailto:kyle@aetherdynamics.net" className="text-cyan-400 underline font-mono">
                kyle@aetherdynamics.net
              </a>{' '}
              with your OS (Windows/macOS/Linux), sample file or error log, and target workflow. We respond within 24–48 hours.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Back to Software Store</span>
          </Link>
        </div>
      </div>
    );
  }

  const isStatement = productType === 'statement-vault';
  const downloadUrl = `/api/download?session_id=${encodeURIComponent(sessionId)}&product=${productType}`;
  const downloadName = isStatement ? 'statement-vault-v1.0.zip' : 'recon-vault-v1.0.zip';
  const appTitle = isStatement
    ? 'StatementVault Desktop v1.0 (Offline Bank Statement Converter)'
    : 'ReconVault Desktop v1.0 (1-Click Offline Invoice Reconciler)';
  const packageDesc = isStatement
    ? 'Includes 1-Click Desktop Installer, Drag & Drop Bank Statement GUI, and QuickBooks CSV Exporter.'
    : 'Includes 1-Click Desktop Installer, Drag & Drop Graphical UI, and QuickBooks Exporter.';

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 py-16 px-4">
      <div className="max-w-3xl mx-auto w-full space-y-8">
        {/* Success Header Card */}
        <div className="rounded-3xl bg-slate-900/80 border border-emerald-500/30 p-8 sm:p-10 text-center space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-3xl pointer-events-none" />

          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto shadow-lg shadow-emerald-500/10">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Lock className="w-3.5 h-3.5" />
              <span>Stripe Payment Verified{customerEmail ? ` • ${customerEmail}` : ''}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Your Download Is Ready!
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-lg mx-auto">
              Your verified copy of <strong>{appTitle}</strong> is downloading now.
            </p>
          </div>

          {/* Download Action Box */}
          <div className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-left space-y-1">
                <div className="font-bold text-white text-base">
                  {isStatement ? 'StatementVault v1.0 Package' : 'ReconVault v1.0 Package'}
                </div>
                <div className="text-xs text-slate-400">{packageDesc}</div>
              </div>

              <a
                href={downloadUrl}
                download={downloadName}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 shrink-0 group cursor-pointer"
              >
                <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                <span>Download {downloadName}</span>
              </a>
            </div>
          </div>
        </div>

        {/* 1-Click Zero-Reading Guide */}
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-8 space-y-6">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center justify-center sm:justify-start gap-2">
              <MousePointerClick className="w-6 h-6 text-emerald-400" />
              <span>Zero-Setup QuickStart: 3 Simple Steps</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              No technical commands or prerequisites. Everything runs visually right on your desktop.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-300">
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-sm">
                1
              </div>
              <strong className="text-white block">Unzip the File</strong>
              <p className="text-xs text-slate-400 leading-relaxed">
                Right-click <code className="bg-slate-900 px-1 py-0.5 rounded text-indigo-300">{downloadName}</code> and extract it anywhere on your computer.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-sm">
                2
              </div>
              <strong className="text-white block">1-Click Launch</strong>
              <p className="text-xs text-slate-400 leading-relaxed">
                Double-click <code className="bg-slate-900 px-1 py-0.5 rounded text-emerald-300">{isStatement ? 'INSTALL-STATEMENTVAULT.bat' : 'INSTALL-RECONVAULT.bat'}</code> to put an icon on your Desktop, or open <code className="bg-slate-900 px-1 py-0.5 rounded text-emerald-300">{isStatement ? 'StatementVault-Desktop.html' : 'ReconVault-Desktop.html'}</code> directly.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 font-bold flex items-center justify-center text-sm">
                3
              </div>
              <strong className="text-white block">Drag &amp; Drop</strong>
              <p className="text-xs text-slate-400 leading-relaxed">
                {isStatement
                  ? 'Drag your bank statement PDF onto the screen. In 0.2s, see verified opening/ending balances and export to QuickBooks CSV!'
                  : 'Drag your invoice folder right onto the big box on screen. In 0.2s, see all verified invoices and penny errors instantly!'}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>100% Offline — private financial records never touch the internet or any cloud server.</span>
            </div>

            <Link
              href="/shop"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>Back to Software Store</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
