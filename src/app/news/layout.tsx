import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Factory News, Export Milestones & Tannery Updates',
  description:
    'Latest manufacturing updates, European parchment export milestones, and ISO/CE safety compliance news from Lari Industries, Kanpur, India.',
  alternates: {
    canonical: `${SITE_URL}/news`,
  },
  openGraph: {
    title: 'News & Factory Updates | Lari Industries',
    description:
      'Read export updates, product announcements, and Kanpur factory milestones from Lari Industries.',
    url: `${SITE_URL}/news`,
  },
};

export default function NewsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
