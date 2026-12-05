import { Product } from '@/types/product';
import { getMinOrderLabel, getMinOrderQuantity } from '@/lib/utils';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://lariindustries.live'
).replace(/\/+$/, '');

export const ORGANIZATION_INFO = {
  name: 'Lari Industries',
  legalName: 'Lari Industries Kanpur',
  foundingDate: '2005',
  slogan: 'Think Safety Before You Start',
  url: SITE_URL,
  logo: `${SITE_URL}/static/images/logo.jpg`,
  email: 'lariindustries@gmail.com',
  telephone: '+91-99566-75648',
  address: {
    streetAddress: 'C-33 Chandra Nagar, Lal Bangla',
    addressLocality: 'Kanpur',
    addressRegion: 'Uttar Pradesh',
    postalCode: '208007',
    addressCountry: 'IN',
  },
} as const;

export const HOME_FAQS = [
  {
    question: 'What does Lari Industries manufacture and export from Kanpur, India?',
    answer:
      'Established in 2005 in Kanpur, Uttar Pradesh, Lari Industries manufactures and exports ISO 9001:2015 and CE-certified leather personal protective equipment (PPE) and tannery products—including bleached goat and buff calf parchment (0.70–1.00 mm, 6+ sq. ft.), leather welding gloves, Kevlar® para-aramid gloves, export driver gloves, welding aprons, leg guards, asbestos thermal gloves, harness leather, leather washers, and HDPE tarpaulins.',
  },
  {
    question: 'What are the Minimum Order Quantities (MOQ) by product category?',
    answer:
      'Minimum order quantities apply per category: Raw Hides & Parchment (10 pcs), Aprons (5 pcs), Asbestos Gloves (10 pcs), Export Gloves (50 pcs), Welder Gloves (20 pcs), Leg Guards & Spats (50 pcs), Harness Leather (50 kg), Hosiery Gloves (100 pcs), Kevlar Gloves (10 pcs), Leather Sheets (50 kg), Leather Washers (100 pcs), Leather Straps (40 pcs), and Waterproof Tarpaulins (5 pcs).',
  },
  {
    question: 'How are shipping charges and taxes calculated at checkout?',
    answer:
      'All catalog prices are quoted Ex-Works Kanpur in US Dollars (USD). Because shipping costs depend on carton weight, volumetric dimensions, freight mode (air courier, sea LCL/FCL, or surface), and delivery destination—and taxes depend on buyer jurisdiction and applicable GST or export/import taxation slabs—no flat shipping fee or fixed tax is billed online. Customers can submit an Order Copy at checkout to receive a finalized Proforma Invoice quoting exact freight and taxes.',
  },
  {
    question: 'Does Lari Industries export bleached goat and calf parchment to Europe?',
    answer:
      'Yes. Lari Industries operates its own in-house bleaching and tanning facility in Kanpur and has supplied Germany and continental Europe for over 10 years with whole bleached goat and buffalo calf parchment skins (0.70–1.00 mm calibrated gauge, averaging 6+ sq. ft. per hide) for bookbinding, archival vellum, musical drum heads, luxury stationery, and craft lacing.',
  },
  {
    question: 'Which international PPE safety certifications do your gloves and aprons meet?',
    answer:
      'Our industrial safety gear complies with ISO 9001:2015 quality management and relevant PPE standards including EN 388:2016 (mechanical cut, abrasion, tear, and puncture resistance), EN 407 (thermal & flame protection), EN 12477 Type A (welding gauntlets), and EN ISO 11611:2015 (welding aprons and leg guards).',
  },
];

export function getGlobalJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'Manufacturer', 'LocalBusiness'],
        '@id': `${SITE_URL}/#organization`,
        name: ORGANIZATION_INFO.name,
        legalName: ORGANIZATION_INFO.legalName,
        url: ORGANIZATION_INFO.url,
        logo: {
          '@type': 'ImageObject',
          url: ORGANIZATION_INFO.logo,
        },
        image: ORGANIZATION_INFO.logo,
        foundingDate: ORGANIZATION_INFO.foundingDate,
        slogan: ORGANIZATION_INFO.slogan,
        email: ORGANIZATION_INFO.email,
        telephone: ORGANIZATION_INFO.telephone,
        priceRange: '$$',
        address: {
          '@type': 'PostalAddress',
          ...ORGANIZATION_INFO.address,
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 26.4499,
          longitude: 80.3319,
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: ORGANIZATION_INFO.telephone,
            email: ORGANIZATION_INFO.email,
            contactType: 'sales',
            areaServed: ['Worldwide', 'DE', 'EU', 'US', 'GB', 'IN'],
            availableLanguage: ['English', 'Hindi'],
          },
        ],
        knowsAbout: [
          'Industrial Leather Safety Gloves',
          'Leather Welding Aprons',
          'Bleached Goat & Buff Calf Parchment',
          'Kevlar Para-Aramid Heat & Cut Resistant Gloves',
          'EN 388:2016 PPE Manufacturing',
          'EN 12477 Welding Gauntlets',
          'Harness Leather & Hydraulic Leather Washers',
          'Kanpur Leather Tannery Export',
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
            opens: '09:00',
            closes: '18:00',
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Lari Industries',
        description:
          'Direct Kanpur manufacturer and exporter of ISO 9001:2015 & CE-certified leather PPE, welding gloves, aprons, and bleached parchment raw hides in USD.',
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/products?search={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function getFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function getProductJsonLd(product: Product) {
  const productUrl = `${SITE_URL}/products/${product.slug}`;
  const images = [product.image, ...(product.additionalImages || [])].map((img) =>
    img.startsWith('http') ? img : `${SITE_URL}${img}`
  );
  const minQty = getMinOrderQuantity(product.category);
  const minLabel = getMinOrderLabel(product.category);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Products',
            item: `${SITE_URL}/products`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.category,
            item: `${SITE_URL}/products?category=${encodeURIComponent(product.category)}`,
          },
          {
            '@type': 'ListItem',
            position: 4,
            name: product.name,
            item: productUrl,
          },
        ],
      },
      {
        '@type': 'Product',
        '@id': `${productUrl}#product`,
        name: product.name,
        sku: product.id,
        mpn: product.id.toUpperCase(),
        url: productUrl,
        image: images,
        description: `${product.description} Minimum order quantity: ${minLabel}. Ex-Works Kanpur, India.`,
        category: product.category,
        material: product.specs.material,
        countryOfOrigin: 'IN',
        brand: {
          '@type': 'Brand',
          name: 'Lari Industries',
        },
        manufacturer: {
          '@id': `${SITE_URL}/#organization`,
        },
        additionalProperty: [
          ...(product.specs.thickness
            ? [{ '@type': 'PropertyValue', name: 'Thickness / Gauge', value: product.specs.thickness }]
            : []),
          ...(product.specs.certification
            ? [{ '@type': 'PropertyValue', name: 'Certification', value: product.specs.certification }]
            : []),
          { '@type': 'PropertyValue', name: 'Minimum Order Quantity', value: minLabel },
          { '@type': 'PropertyValue', name: 'Origin', value: product.specs.origin },
        ],
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating.toFixed(1),
          reviewCount: product.reviewCount,
          bestRating: '5',
          worstRating: '1',
        },
        offers: product.isCustomQuote
          ? {
              '@type': 'Offer',
              url: productUrl,
              priceCurrency: 'USD',
              availability: product.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
              seller: {
                '@id': `${SITE_URL}/#organization`,
              },
            }
          : {
              '@type': 'Offer',
              url: productUrl,
              priceCurrency: 'USD',
              price: product.price.toFixed(2),
              availability: product.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
              eligibleQuantity: {
                '@type': 'QuantitativeValue',
                minValue: minQty,
              },
              seller: {
                '@id': `${SITE_URL}/#organization`,
              },
            },
      },
    ],
  };
}
