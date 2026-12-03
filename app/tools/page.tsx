import Link from 'next/link';
import { Metadata } from 'next';
import { Wrench, ArrowRight, Calculator, BadgeCheck, FileText, BellRing, ShieldCheck, FlaskConical, FileSpreadsheet, Sparkles } from 'lucide-react';
import LLCCostCalculator from '@/components/tools/LLCCostCalculator';

export const metadata: Metadata = {
  title: 'Free Business Tools & PDF Converters — LLC Cost Calculator',
  description:
    'Free interactive tools for founders: PDF to Excel converter with 3 free conversions, LLC true-cost calculator, and EIN fee-scam checkers.',
  alternates: { canonical: '/tools' },
};

const TOOL_CARDS = [
  {
    href: '/tools/pdf-to-excel',
    icon: FileSpreadsheet,
    title: 'PDF to Excel & Bank Statement Converter',
    blurb: 'Extract bank statements & invoices into clean Excel (.xlsx) & QuickBooks CSV. 3 free conversions, then pay-per-use undercutting Adobe & DocuClipper.',
    live: true,
    highlight: true,
    badgeText: '3 FREE • PAY-PER-USE',
  },
  {
    href: '/tools/pain-point-builder',
    icon: Sparkles,
    title: 'On-Demand Pain-Point Tool Builder',
    blurb: 'Type your exact problem or operational headache. The engine spits out a custom, functional interactive tool. 1 free use, then paywall.',
    live: true,
    highlight: true,
    badgeText: '1 FREE • CUSTOM AI',
  },
  {
    href: '/tools/ein',
    icon: BadgeCheck,
    title: 'EIN Walkthrough + Fee-Scam Checker',
    blurb: 'Services charge $50–$99 for your EIN. The IRS gives it free. Step-by-step + a checker for anyone trying to charge you.',
    live: true,
  },
  {
    href: '/tools/operating-agreement',
    icon: FileText,
    title: 'Operating Agreement in Plain English',
    blurb: 'The $35–$149 document, clause by clause, translated. Know what you\'re signing before you sign it.',
    live: true,
  },
  {
    href: '/tools/registered-agent',
    icon: ShieldCheck,
    title: '"Can I Be My Own Agent?" Quiz',
    blurb: 'The $125–$299/yr question, answered in 60 seconds. Half the people paying it don\'t need to.',
    live: true,
  },
  {
    href: '/tools/compliance',
    icon: BellRing,
    title: 'Compliance Deadline Tracker',
    blurb: 'The $199/yr "Worry-Free Compliance" killer. Your state\'s deadlines, fees, and late penalties — free, no signup.',
    live: true,
  },
];

export default function ToolsPage() {
  return (
    <div className="min-h-screen py-12 px-4 max-w-4xl mx-auto space-y-10">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <Wrench className="w-3.5 h-3.5" />
          <span>Founder &amp; Business Tools</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Tools that do the work without bloated subscriptions
        </h1>
        <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
          The stuff software services charge $20–$280/yr for — free or pay-per-use with zero recurring traps.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TOOL_CARDS.map((t) => (
          <Link
            key={t.title}
            href={t.live ? t.href : '/tools'}
            className={`p-5 rounded-2xl border space-y-2 transition-all ${
              t.highlight
                ? 'bg-gradient-to-br from-indigo-950/60 via-slate-900 to-emerald-950/40 border-indigo-500/50 hover:border-indigo-400 shadow-xl md:col-span-2'
                : t.live
                ? 'bg-slate-900/60 border-slate-800 hover:border-indigo-500/50'
                : 'bg-slate-900/40 border-slate-800/60 opacity-70'
            }`}
          >
            <div className="flex items-center justify-between">
              <t.icon className={`w-5 h-5 ${t.highlight ? 'text-emerald-400' : t.live ? 'text-indigo-400' : 'text-slate-500'}`} />
              {t.badgeText && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {t.badgeText}
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              {t.title}
              {!t.live && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Building
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">{t.blurb}</p>
            {t.live && (
              <span className={`inline-flex items-center gap-1 text-xs font-semibold ${t.highlight ? 'text-emerald-300' : 'text-indigo-300'}`}>
                Open tool <ArrowRight className="w-3.5 h-3.5" />
              </span>
            )}
          </Link>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold text-white">LLC True Cost Calculator</h2>
        </div>
        <LLCCostCalculator />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: '"Where should I form?" quiz',
            blurb:
              'Home state vs. Wyoming vs. Delaware — answer 5 questions, avoid the out-of-state trap. Coming soon.',
          },
          {
            title: '"Can I be my own registered agent?" quiz',
            blurb:
              'The $125/yr question, answered in 60 seconds. Coming soon.',
          },
          {
            title: 'Post-formation checklist',
            blurb:
              'You filed. Now what? Every step after the paperwork, in order. Coming soon.',
          },
        ].map((t) => (
          <div
            key={t.title}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2 opacity-80"
          >
            <FlaskConical className="w-5 h-5 text-slate-500" />
            <h3 className="text-sm font-bold text-white">{t.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{t.blurb}</p>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition-colors"
        >
          <span>Check a business name</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
