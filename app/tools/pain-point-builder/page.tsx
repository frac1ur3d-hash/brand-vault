'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Wrench,
  Sparkles,
  Zap,
  Lock,
  Coins,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Copy,
  Sliders,
  DollarSign,
  TrendingUp,
  FileText,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { GeneratedToolSchema } from '@/app/api/tools/generate/route';

const SUGGESTED_PAIN_POINTS = [
  'Calculate 1099 contractor quarterly tax and take-home pay',
  'Convert hourly rate to annual salary with healthcare overhead',
  'Clean up duplicate emails and strip whitespace from list',
  'Draft progressive overdue invoice demand letters (14 & 60 days)',
  'Loan amortization accelerator with extra monthly payments',
];

export default function PainPointBuilderPage() {
  const [painPoint, setPainPoint] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [currentTool, setCurrentTool] = useState<GeneratedToolSchema | null>(null);
  const [inputValues, setInputValues] = useState<Record<string, any>>({});
  const [computedResults, setComputedResults] = useState<Record<string, any>>({});
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Free Use & Paywall Tracking (1 Free Use)
  const [freeUsesLeft, setFreeUsesLeft] = useState<number>(1);
  const [purchasedCredits, setPurchasedCredits] = useState<number>(0);
  const [isLifetime, setIsLifetime] = useState<boolean>(false);
  const [showPaywall, setShowPaywall] = useState<boolean>(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedFree = localStorage.getItem('bv_toolgen_free_uses');
      if (storedFree !== null) {
        setFreeUsesLeft(parseInt(storedFree, 10));
      } else {
        localStorage.setItem('bv_toolgen_free_uses', '1');
      }

      const storedCredits = localStorage.getItem('bv_toolgen_purchased_credits');
      if (storedCredits !== null) {
        setPurchasedCredits(parseInt(storedCredits, 10));
      }

      const storedLifetime = localStorage.getItem('bv_pdf_is_lifetime');
      if (storedLifetime === 'true') {
        setIsLifetime(true);
      }
    } catch (e) {
      console.error('Error reading storage', e);
    }
  }, []);

  // Recompute logic when inputs change
  useEffect(() => {
    if (!currentTool) return;
    try {
      const logicFn = new Function('inputs', currentTool.logicSnippet);
      const output = logicFn(inputValues);
      setComputedResults(output || {});
    } catch (err) {
      console.error('Error running tool logic:', err);
    }
  }, [inputValues, currentTool]);

  const hasAccess = isLifetime || purchasedCredits > 0 || freeUsesLeft > 0;

  const handleGenerate = async (customPrompt?: string) => {
    const promptToUse = (customPrompt || painPoint).trim();
    if (!promptToUse) return;

    if (!hasAccess) {
      setShowPaywall(true);
      return;
    }

    setErrorMessage('');
    setIsGenerating(true);

    try {
      const res = await fetch('/api/tools/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ painPoint: promptToUse }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to synthesize tool');
      }

      const tool: GeneratedToolSchema = data.tool;
      setCurrentTool(tool);

      // Initialize default values
      const initialInputs: Record<string, any> = {};
      tool.inputs.forEach((inp) => {
        initialInputs[inp.id] = inp.defaultValue !== undefined ? inp.defaultValue : '';
      });
      setInputValues(initialInputs);

      // Decrement free/paid usage
      if (!isLifetime) {
        if (purchasedCredits > 0) {
          const next = purchasedCredits - 1;
          setPurchasedCredits(next);
          localStorage.setItem('bv_toolgen_purchased_credits', String(next));
        } else if (freeUsesLeft > 0) {
          const next = freeUsesLeft - 1;
          setFreeUsesLeft(next);
          localStorage.setItem('bv_toolgen_free_uses', String(next));
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error generating tool');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleInputChange = (id: string, value: any) => {
    setInputValues((prev) => ({ ...prev, [id]: value }));
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCheckout = async (tier: 'single' | 'pack_10' | 'lifetime') => {
    setCheckoutLoading(tier);
    try {
      const res = await fetch('/api/checkout/tool-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Failed to launch checkout');
        setCheckoutLoading(null);
      }
    } catch (err: any) {
      alert('Checkout error: ' + (err.message || 'Please check connection'));
      setCheckoutLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      {/* Background ambient lighting */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-tr from-purple-600/15 via-indigo-600/15 to-emerald-600/10 blur-[140px] -z-10 pointer-events-none rounded-full" />

      {/* Header */}
      <div className="max-w-4xl mx-auto text-center space-y-4 mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>On-Demand Tool Engine • Describe Any Pain Point • Instant Working Code</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          Describe Your Pain Point. <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
            Get an Instant Working Tool.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300">
          Tell us the exact operational, financial, or data headache you are facing. Our engine synthesizes a fully functional, reactive micro-tool you can use right in your browser.
        </p>

        {/* Free Use Badge Status */}
        <div className="inline-flex items-center gap-3 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-800/80 text-xs font-medium">
            <Coins className="w-4 h-4 text-amber-400" />
            <span>Usage Allowance:</span>
            {isLifetime ? (
              <span className="text-emerald-400 font-bold">Lifetime Unlimited Active</span>
            ) : purchasedCredits > 0 ? (
              <span className="text-indigo-300 font-bold">{purchasedCredits} Generation Credits Left</span>
            ) : (
              <span className="text-purple-300 font-bold">{freeUsesLeft} of 1 Free Use Remaining</span>
            )}
          </div>

          <button
            onClick={() => setShowPaywall(true)}
            className="px-3 py-1 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md shadow-purple-600/20"
          >
            Unlock All Access
          </button>
        </div>
      </div>

      {/* Tool Synthesis Input Box */}
      <div className="max-w-4xl mx-auto bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-5">
        <label className="block text-sm font-bold text-white">
          What is your exact pain point or calculation need?
        </label>
        <div className="relative">
          <textarea
            rows={3}
            value={painPoint}
            onChange={(e) => setPainPoint(e.target.value)}
            placeholder="e.g. I need to calculate my contractor withholding tax for California, or I need an overdue invoice escalation email for a client 30 days past due..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
          />
        </div>

        {/* Suggestions chips */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Try popular pain points:</span>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_PAIN_POINTS.map((sug, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setPainPoint(sug);
                  handleGenerate(sug);
                }}
                className="text-[11px] px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-all text-left"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            {freeUsesLeft > 0 ? '✓ 1 Free Generation Available' : '⚠️ Paywall triggers after 1 free use'}
          </span>
          <button
            onClick={() => handleGenerate()}
            disabled={isGenerating || !painPoint.trim()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-600 hover:from-purple-500 hover:to-emerald-500 text-white font-bold text-sm shadow-lg shadow-purple-600/25 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Zap className="w-4 h-4" />
            <span>{isGenerating ? 'Synthesizing Tool...' : 'Generate Working Tool'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Render Generated Interactive Tool */}
      {currentTool && (
        <div className="max-w-4xl mx-auto mt-10 bg-slate-900 border border-purple-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8 animate-fade-in">
          {/* Tool Title Header */}
          <div className="space-y-2 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {currentTool.category}
              </span>
              <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Functional &amp; Reactive
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">{currentTool.title}</h2>
            <p className="text-sm text-slate-300">{currentTool.description}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Inputs Column */}
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-purple-400" />
                <span>Adjust Parameters:</span>
              </h3>

              <div className="space-y-3">
                {currentTool.inputs.map((inp) => (
                  <div key={inp.id} className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                      <span>{inp.label}</span>
                      {inp.unit && <span className="text-[10px] text-slate-500">{inp.unit}</span>}
                    </label>

                    {inp.type === 'select' ? (
                      <select
                        value={inputValues[inp.id] ?? ''}
                        onChange={(e) => handleInputChange(inp.id, e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                      >
                        {inp.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : inp.type === 'textarea' ? (
                      <textarea
                        rows={4}
                        value={inputValues[inp.id] ?? ''}
                        onChange={(e) => handleInputChange(inp.id, e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-white focus:outline-none focus:border-purple-500"
                      />
                    ) : inp.type === 'checkbox' ? (
                      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={Boolean(inputValues[inp.id])}
                          onChange={(e) => handleInputChange(inp.id, e.target.checked)}
                          className="rounded bg-slate-950 border-slate-800 text-purple-600 focus:ring-0"
                        />
                        <span>Enable</span>
                      </label>
                    ) : (
                      <input
                        type={inp.type}
                        value={inputValues[inp.id] ?? ''}
                        onChange={(e) =>
                          handleInputChange(inp.id, inp.type === 'number' ? Number(e.target.value) : e.target.value)
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Live Outputs Column */}
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Live Computed Results:</span>
              </h3>

              <div className="space-y-3">
                {currentTool.outputs.map((out) => {
                  const val = computedResults[out.id];
                  let displayVal = String(val ?? '—');
                  if (out.type === 'currency' && typeof val === 'number') {
                    displayVal = '$' + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                  } else if (out.type === 'number' && typeof val === 'number') {
                    displayVal = val.toLocaleString();
                  }

                  const isMultiline = String(displayVal).includes('\n') || displayVal.length > 60;

                  return (
                    <div
                      key={out.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        out.highlight
                          ? 'bg-purple-950/20 border-purple-500/40'
                          : 'bg-slate-950/70 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-semibold text-slate-400">{out.label}</span>
                        <button
                          onClick={() => copyToClipboard(displayVal, out.id)}
                          className="text-[10px] text-slate-500 hover:text-white flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedKey === out.id ? 'Copied!' : 'Copy'}</span>
                        </button>
                      </div>

                      {isMultiline ? (
                        <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap bg-slate-900/90 p-3 rounded-xl border border-slate-800/80 mt-1">
                          {displayVal}
                        </pre>
                      ) : (
                        <div
                          className={`text-xl font-black ${
                            out.highlight ? 'text-purple-300' : 'text-white'
                          }`}
                        >
                          {displayVal}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Paywall Modal (Triggered after 1 free use) */}
      {showPaywall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setShowPaywall(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white text-xs px-2.5 py-1 rounded-lg bg-slate-800"
            >
              ✕ Close
            </button>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Lock className="w-3.5 h-3.5" />
                <span>1 Free Use Completed</span>
              </div>
              <h3 className="text-2xl font-black text-white">
                Unlock More Custom Tools
              </h3>
              <p className="text-xs text-slate-300">
                You used your 1 free custom tool generation! Unlock single tools or get the 10-pack to generate any custom calculator or automation on demand.
              </p>
            </div>

            <div className="space-y-3">
              {/* Option 1: Single */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">Single Tool Unlock</div>
                  <div className="text-xs text-slate-400">1 custom tool generation • Instant</div>
                </div>
                <button
                  onClick={() => handleCheckout('single')}
                  disabled={checkoutLoading !== null}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
                >
                  {checkoutLoading === 'single' ? 'Opening...' : '$1.99'}
                </button>
              </div>

              {/* Option 2: 10 Pack */}
              <div className="p-4 rounded-2xl bg-purple-950/30 border-2 border-purple-500/60 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">10 Custom Tools Pack</div>
                  <div className="text-xs text-purple-300">Just $0.50 per custom tool • Best value</div>
                </div>
                <button
                  onClick={() => handleCheckout('pack_10')}
                  disabled={checkoutLoading !== null}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-600/30"
                >
                  {checkoutLoading === 'pack_10' ? 'Opening...' : '$4.99'}
                </button>
              </div>

              {/* Option 3: Lifetime */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">Lifetime All-Access Pass</div>
                  <div className="text-xs text-slate-400">Unlimited custom tools &amp; PDF conversions forever</div>
                </div>
                <button
                  onClick={() => handleCheckout('lifetime')}
                  disabled={checkoutLoading !== null}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  {checkoutLoading === 'lifetime' ? 'Opening...' : '$19.99'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Processed securely with Stripe • No recurring monthly charges</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
