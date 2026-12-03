import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Verified Software Download',
  description: 'Access your verified BrandVault software purchase.',
  robots: { index: false, follow: false },
};

export default function ShopSuccessLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
