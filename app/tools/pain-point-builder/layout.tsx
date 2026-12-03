import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'On-Demand Pain-Point Micro-Tool Builder',
  description:
    'Describe any business calculation or workflow bottleneck and generate a custom interactive micro-tool instantly. 1 free build, zero subscriptions.',
  alternates: {
    canonical: '/tools/pain-point-builder',
  },
};

export default function PainPointBuilderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
