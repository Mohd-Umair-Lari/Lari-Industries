import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Contact & B2B Bulk RFQ — Lari Industries Kanpur',
  description:
    'Request wholesale USD export quotes, Proforma Invoices, custom leather specifications, or parchment samples directly from Lari Industries in Kanpur, India (+91 99566 75648, lariindustries@gmail.com).',
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: 'Contact & Request B2B Quote | Lari Industries',
    description:
      'Get direct factory export quotations in USD, freight estimates, and custom PPE sizing from our Kanpur sales engineering team.',
    url: `${SITE_URL}/contact`,
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
