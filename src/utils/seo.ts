import { defaultLocale, locales, localizedPath, t } from '../i18n';
import type { Locale } from '../i18n';
import { WHATSAPP_PHONE_E164, WHATSAPP_URL } from '../data/contact';

const SITE_URL = 'https://yidaotech.xyz';

const labelMap: Record<string, keyof ReturnType<typeof t>['nav']> = {
  products: 'products',
  about: 'about',
  contact: 'contact',
  news: 'news',
  'case-studies': 'caseStudies',
};

export function absoluteUrl(path: string) {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function organizationGraphSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Shining Road Technology',
        legalName: 'Shenyang Shining Road Technology Co., Ltd.',
        alternateName: ['Shining Road', '沈阳熠道科技有限公司'],
        url: `${SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/apple-touch-icon.png`,
          width: 180,
          height: 180,
        },
        description:
          'Manufacturer of cold mix asphalt, pavement sealcoat, and asphalt additives for road maintenance, pothole repair, and asphalt production.',
        email: 'lilei838025@gmail.com',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Shenyang',
          addressRegion: 'Liaoning',
          addressCountry: 'CN',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'sales',
          name: 'Mark Shang',
          email: 'lilei838025@gmail.com',
          telephone: WHATSAPP_PHONE_E164,
          url: WHATSAPP_URL,
        },
        knowsAbout: [
          'Cold mix asphalt',
          'Pavement sealcoat',
          'Asphalt additives',
          'Pavement maintenance materials',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: 'Shining Road Technology',
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: [...locales],
      },
    ],
  };
}

export function collectionPageSchema(collection: {
  name: string;
  description: string;
  url: string;
  inLanguage: Locale;
  items: { name: string; url: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: collection.name,
    description: collection.description,
    url: collection.url,
    inLanguage: collection.inLanguage,
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
    },
    about: {
      '@id': `${SITE_URL}/#organization`,
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: collection.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: item.url,
      })),
    },
  };
}

export function faqPageSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function alternateLinks(pathname: string) {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const parts = normalized.split('/').filter(Boolean);
  if (parts.length && locales.includes(parts[0] as Locale)) parts.shift();
  const unprefixed = `/${parts.join('/')}${parts.length ? '/' : ''}`;

  return [
    ...locales.map((locale) => ({
      hreflang: locale,
      href: absoluteUrl(localizedPath(locale, unprefixed)),
    })),
    {
      hreflang: 'x-default',
      href: absoluteUrl(localizedPath(defaultLocale, unprefixed)),
    },
  ];
}

export function breadcrumbSchema(lang: Locale, pathname: string, currentName?: string) {
  const copy = t(lang);
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const routeParts = normalized.split('/').filter(Boolean).filter((part) => !locales.includes(part as Locale));
  const isCategoryRoute = routeParts[0] === 'products' && routeParts[1] === 'category' && routeParts.length === 3;
  const parts = isCategoryRoute ? [routeParts[0], routeParts[2]] : routeParts;
  const categorySlugs = ['cold-mix-asphalt', 'pavement-sealcoat', 'asphalt-additives'];

  const elements = [
    {
      '@type': 'ListItem',
      position: 1,
      name: copy.nav.home,
      item: absoluteUrl(localizedPath(lang, '/')),
    },
  ];

  let currentPath = '';
  parts.forEach((part, index) => {
    currentPath += `/${part}`;
    const isLast = index === parts.length - 1;
    const translated = labelMap[part] ? copy.nav[labelMap[part]] : undefined;
    const categoryIndex = categorySlugs.indexOf(part);
    const categoryName = categoryIndex >= 0 ? copy.home.solutionCards[categoryIndex][0] : undefined;
    const fallback = decodeURIComponent(part)
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    const itemPath = isCategoryRoute && isLast ? `/products/category/${part}/` : `${currentPath}/`;

    elements.push({
      '@type': 'ListItem',
      position: index + 2,
      name: isLast && currentName ? currentName : translated ?? categoryName ?? fallback,
      item: absoluteUrl(localizedPath(lang, itemPath)),
    });
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: elements,
  };
}

export function productTitle(title: string, category: string) {
  return `${title} | ${category} | Shining Road Technology`;
}

function truncateDescription(value: string, maxLength = 158) {
  const trimmed = value.replace(/\s+/g, ' ').trim();
  if (trimmed.length <= maxLength) return trimmed;

  const sliced = trimmed.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 120 ? sliced.slice(0, lastSpace) : sliced).trim()}.`;
}

export function metaDescription(description: string, cta = 'Contact us for product details and export pricing.') {
  const trimmed = description.replace(/\s+/g, ' ').trim();
  const withCta = `${trimmed} ${cta}`;
  return truncateDescription(withCta.length <= 160 ? withCta : trimmed);
}

export function productMetaDescription(lang: Locale, description: string) {
  const ctaByLang: Record<Locale, string> = {
    en: 'Contact us for export pricing.',
    ru: 'Запросите образцы и экспортную цену.',
    ar: 'تواصل معنا للعينات وأسعار التصدير.',
    id: 'Hubungi kami untuk sampel dan harga ekspor.',
    zh: '欢迎咨询样品和出口报价。',
  };

  return metaDescription(description, ctaByLang[lang]);
}

export function productImageAlt(title: string, category: string) {
  return `${title} - ${category} product by Shining Road Technology`;
}
