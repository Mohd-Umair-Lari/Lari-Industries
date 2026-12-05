import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'About Lari Industries — Kanpur Leather PPE & Tannery Exporter Since 2005',
  description:
    'Learn about Lari Industries (Estd. 2005 in Kanpur, India): 20+ years of ISO 9001:2015 & CE-certified industrial leather PPE manufacturing, in-house parchment tanning, and global B2B export.',
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: 'About Lari Industries | Est. 2005 Kanpur, India',
    description:
      'Inside our Kanpur tannery and PPE manufacturing facility serving heavy industries and European leather craftsmen since 2005.',
    url: `${SITE_URL}/about`,
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
