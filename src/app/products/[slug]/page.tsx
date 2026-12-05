import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { products } from '@/data/products';
import { SITE_URL, getProductJsonLd } from '@/lib/seo';
import { getMinOrderLabel } from '@/lib/utils';
import { ProductDetailClient } from '@/components/products/ProductDetailClient';

export function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const product = products.find((p) => p.slug === params.slug);
  if (!product) {
    return {
      title: 'Product Not Found',
      robots: { index: false, follow: false },
    };
  }

  const minLabel = getMinOrderLabel(product.category);
  const priceText = product.isCustomQuote
    ? 'Custom Choice Quote'
    : `$${product.price.toFixed(2)} USD ${product.priceUnit || ''}`.trim();
  const title = `${product.name} (${product.category})`;
  const description = `${product.description} Ex-Works Kanpur price: ${priceText}. MOQ: ${minLabel}. Manufactured by Lari Industries, Kanpur, India.`;
  const canonicalUrl = `${SITE_URL}/products/${product.slug}`;
  const ogImage = product.image.startsWith('http')
    ? product.image
    : `${SITE_URL}${encodeURI(product.image)}`;

  return {
    title,
    description,
    keywords: [
      product.name,
      product.category,
      product.specs.material,
      product.specs.certification || 'ISO 9001:2015',
      'Lari Industries',
      'Kanpur manufacturer',
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      title: `${product.name} | Lari Industries`,
      description,
      images: [
        {
          url: ogImage,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} | Lari Industries`,
      description,
      images: [ogImage],
    },
  };
}

export default function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = products.find((p) => p.slug === params.slug);

  if (!product) {
    notFound();
  }

  const productJsonLd = getProductJsonLd(product);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient product={product} />
    </>
  );
}
