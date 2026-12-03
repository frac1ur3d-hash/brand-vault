import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Offline Bank Statement PDF Converter & Invoice Reconciliation Software',
  description:
    'Buy StatementVault ($67) to convert bank statement PDFs to QuickBooks CSV offline, or ReconVault ($47) for penny-accurate B2B invoice reconciliation. Zero subscriptions.',
  alternates: {
    canonical: '/shop',
  },
  openGraph: {
    title: 'BrandVault Software Store — StatementVault & ReconVault',
    description:
      'Air-gapped desktop financial tools with one-time lifetime pricing and zero cloud uploads.',
    url: 'https://www.aetherdynamics.net/shop',
    type: 'website',
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: [
      {
        '@type': 'SoftwareApplication',
        name: 'StatementVault v1.0',
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Windows, macOS, Linux',
        description:
          'Offline bank and credit card statement PDF-to-CSV and QuickBooks converter with deterministic balance verification.',
        offers: {
          '@type': 'Offer',
          price: '67.00',
          priceCurrency: 'USD',
          url: 'https://www.aetherdynamics.net/shop',
        },
      },
      {
        '@type': 'SoftwareApplication',
        name: 'ReconVault v1.0',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Windows, macOS, Linux',
        description:
          'Offline B2B invoice and bulk CSV reconciliation engine with SHA-256 audit logs.',
        offers: {
          '@type': 'Offer',
          price: '47.00',
          priceCurrency: 'USD',
          url: 'https://www.aetherdynamics.net/shop',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      {children}
    </>
  );
}
