import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'PDF to Excel & Bank Statement Converter (3 Free)',
  description:
    'Convert Chase, Bank of America, Wells Fargo, Citi, and Mercury bank statement PDFs into clean Excel (.xlsx) and QuickBooks CSV files. 3 free conversions, then pay-per-use.',
  alternates: {
    canonical: '/tools/pdf-to-excel',
  },
  openGraph: {
    title: 'PDF to Excel & Bank Statement Converter | Brand Vault',
    description:
      'Extract bank statements and invoice tables into formatted .xlsx and QuickBooks CSV in seconds. Zero monthly subscription.',
    url: 'https://www.aetherdynamics.net/tools/pdf-to-excel',
    type: 'website',
  },
};

export default function PdfToExcelLayout({ children }: { children: React.ReactNode }) {
  const appJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Brand Vault PDF to Excel & Bank Statement Converter',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: '3 free conversions, pay-per-use packs from $2.99',
    },
    url: 'https://www.aetherdynamics.net/tools/pdf-to-excel',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />
      {children}
    </>
  );
}
