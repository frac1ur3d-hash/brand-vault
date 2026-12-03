import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  FileSpreadsheet,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Building2,
  Lock,
} from 'lucide-react';
import { BANK_CONVERTERS, getBankConverter } from '@/lib/bank-converters';

interface Props {
  params: Promise<{ bank: string }>;
}

export function generateStaticParams() {
  return BANK_CONVERTERS.map((b) => ({ bank: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { bank } = await params;
  const data = getBankConverter(bank);
  if (!data) return { title: 'Bank Statement Converter' };

  return {
    title: data.title,
    description: data.metaDescription,
    alternates: {
      canonical: `/convert/${data.slug}`,
    },
    openGraph: {
      title: data.title,
      description: data.metaDescription,
      url: `https://www.aetherdynamics.net/convert/${data.slug}`,
      type: 'article',
    },
  };
}

export default async function BankConverterPage({ params }: Props) {
  const { bank } = await params;
  const data = getBankConverter(bank);
  if (!data) notFound();

  const otherBanks = BANK_CONVERTERS.filter((b) => b.slug !== data.slug);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: data.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };

  const appJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${data.bankName} PDF to Excel Converter — Brand Vault`,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web, Windows, macOS, Linux',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: '3 free browser conversions; offline desktop license $67 one-time',
    },
    url: `https://www.aetherdynamics.net/convert/${data.slug}`,
  };

  return (
    <div className="min-h-screen py-12 px-4 max-w-4xl mx-auto space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />

      {/* Hero */}
      <section className="space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
          <Building2 className="w-3.5 h-3.5" />
          <span>{data.bankName} • PDF to Excel &amp; QuickBooks</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          {data.h1}
        </h1>

        <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
          {data.subtitle}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/tools/pdf-to-excel"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Convert {data.shortName} PDF Free (3 Uses)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/shop"
            className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 font-bold text-sm flex items-center justify-center gap-2 transition-all"
          >
            <Lock className="w-4 h-4" />
            <span>Need 100% Offline Desktop? StatementVault ($67)</span>
          </Link>
        </div>
      </section>

      {/* Bank-Specific Handling */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span>Built for {data.shortName} Statement Layouts</span>
          </h2>
          <ul className="space-y-3 text-sm text-slate-300">
            {data.statementQuirks.map((q) => (
              <li key={q} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Supported Export Formats</span>
          </h2>
          <div className="space-y-2.5 text-sm text-slate-300">
            {data.exportFormats.map((fmt) => (
              <div
                key={fmt}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 font-medium text-slate-200"
              >
                {fmt}
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400">
            Zero recurring monthly fees: try 3 files free online, unlock pay-per-use packs from $2.99, or own StatementVault Desktop forever for $67.
          </p>
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-white">
          {data.shortName} Conversion FAQ
        </h2>
        <div className="space-y-3">
          {data.faqs.map((faq) => (
            <div
              key={faq.q}
              className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1.5"
            >
              <h3 className="font-bold text-white text-sm sm:text-base">{faq.q}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Other Supported Banks */}
      <section className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          Other Supported Bank &amp; Card Converters
        </h2>
        <div className="flex flex-wrap gap-2">
          {otherBanks.map((b) => (
            <Link
              key={b.slug}
              href={`/convert/${b.slug}`}
              className="px-3 py-1.5 rounded-lg bg-slate-800/70 hover:bg-indigo-900/40 border border-slate-700/60 text-xs text-slate-200 hover:text-indigo-300 transition-colors"
            >
              {b.shortName} to Excel
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
