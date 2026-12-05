import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Industrial Leather PPE, Welding Gloves, Aprons & Raw Hides Catalog',
  description:
    'Browse all Ex-Works USD wholesale products from Lari Industries Kanpur: bleached goat & calf parchment, EN 388 export driver gloves, welding gauntlets, Kevlar® cut-resistant gloves, leather aprons, harness leather, washers, and tarpaulins.',
  alternates: {
    canonical: `${SITE_URL}/products`,
  },
  openGraph: {
    title: 'Product Catalog | Lari Industries Kanpur',
    description:
      'Shop factory-direct industrial leather gloves, welding aprons, Kevlar® PPE, and bleached parchment raw hides quoted in USD.',
    url: `${SITE_URL}/products`,
  },
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
