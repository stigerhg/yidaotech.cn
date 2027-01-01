import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const errors = [];
const warnings = [];
const expectedLastmod = '2026-12-30T00:00:00.000Z';
const requiredUpdatedRoutes = [
  '/',
  '/products/category/cold-mix-asphalt/',
  '/products/category/pavement-sealcoat/',
  '/products/category/asphalt-additives/',
];
const expectedEnglishPages = {
  'index.html': {
    title: 'Cold Mix Asphalt Manufacturer & Supplier | Shining Road',
    description:
      'Bulk cold mix asphalt, pavement sealcoat & asphalt additives from a Chinese manufacturer. Bagged & bulk export for contractors and distributors. Get a quote.',
    h1: 'Cold Mix Asphalt, Sealcoat & Additives — Direct from the Manufacturer',
  },
  'products/category/cold-mix-asphalt/index.html': {
    title: 'Cold Mix Asphalt Supplier — Bulk & Bagged Cold Patch',
    description:
      'Buy cold mix asphalt (cold patch) in bulk: bagged, all-weather pothole repair material, no heating needed. Manufacturer pricing, request a quote.',
    h1: 'Cold Mix Asphalt (Cold Patch) for Pothole & Utility Cut Repair',
  },
  'products/category/pavement-sealcoat/index.html': {
    title: 'Pavement Sealcoat Supplier — Asphalt & Color Sealcoat',
    description:
      'Bulk pavement sealcoat manufacturer: asphalt-emulsion and color anti-skid sealcoat for parking lots and roads. Export packaging and quotes.',
    h1: 'Pavement Sealcoat for Parking Lots & Pavement Preservation',
  },
  'products/category/asphalt-additives/index.html': {
    title: 'Asphalt Additives Manufacturer — Cold Mix & Warm Mix',
    description:
      'Cold mix asphalt additive concentrate, warm mix additive and recycling agent from the manufacturer. Produce cold patch locally with your own aggregate.',
    h1: 'Asphalt Additives: Cold Mix, Warm Mix & Recycling Agent',
  },
};
const expectedCollectionItems = {
  'products/category/cold-mix-asphalt/index.html': [
    {
      name: 'Standard Cold Mix Asphalt',
      url: 'https://yidaotech.xyz/products/standard-cold-patch/',
    },
    {
      name: 'YD-03 Capsule Pressure-Sensitive Cold Patch',
      url: 'https://yidaotech.xyz/products/capsule-pressure-cold-patch/',
    },
  ],
  'products/category/pavement-sealcoat/index.html': [
    {
      name: 'Black Pavement Sealcoat',
      url: 'https://yidaotech.xyz/products/black-pavement-sealcoat/',
    },
    {
      name: 'Color Pavement Sealcoat',
      url: 'https://yidaotech.xyz/products/color-pavement-sealcoat/',
    },
  ],
  'products/category/asphalt-additives/index.html': [
    {
      name: 'Cold Mix Additive',
      url: 'https://yidaotech.xyz/products/cold-mix-additive/',
    },
    {
      name: 'Recycling Agent',
      url: 'https://yidaotech.xyz/products/asphalt-recycling-agent/',
    },
    {
      name: 'Warm Mix Additive',
      url: 'https://yidaotech.xyz/products/warm-mix-additive/',
    },
  ],
};
const forbiddenSchemaKeys = new Set([
  'offers',
  'aggregateRating',
  'review',
  'reviews',
  'price',
  'priceCurrency',
  'availability',
]);
const bannedClaims = [
  ['ASTM claim', /\bASTM\b/i],
  ['AASHTO claim', /\bAASHTO\b/i],
  ['EN standards claim', /\bEN\b/],
  ['30+ countries claim', /30\+/],
  ['-30°C claim', /(?:-|−|–)\s*30\s*(?:°|℃|\s*C\b)/i],
  ['30–50°C reduction claim', /\b30\s*[–—−-]\s*50\b/i],
  ['6–12 month storage claim', /\b6\s*[–—−-]\s*12\s*months?\b/i],
  ['shelf life claim', /\bshelf[-\s]?life\b/i],
  ['storage life claim', /\bstorage[-\s]?life\b/i],
  ['MOQ claim', /\bMOQ\b|minimum\s+order/i],
  ['COA claim', /\bCOA\b|certificate\s+of\s+analysis/i],
  ['coverage claim', /\bcoverage\b/i],
  ['sample policy/claim', /\bsamples?\b/i],
  ['numeric packaging specification', /\b(?:25|50|55|200|275)\s*(?:kg|gal)\b|\bIBC\b/i],
  ['numeric additive dosage', /\b(?:2\s*[–-]\s*3|2\s*[–-]\s*8|0\.3\s*[–-]\s*0\.8)\s*%/i],
];

if (!fs.existsSync(dist)) {
  console.error('dist/ is missing. Run "npm run build" first.');
  process.exit(1);
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(target) : [target];
  });
}

function decodeXml(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'");
}

function decodeHtml(value) {
  return decodeXml(value)
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)));
}

function plainText(value) {
  return decodeHtml(value.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
}

function collectSchemaTypes(node, types) {
  if (Array.isArray(node)) {
    node.forEach((item) => collectSchemaTypes(item, types));
    return;
  }
  if (!node || typeof node !== 'object') return;
  if (typeof node['@type'] === 'string') types.push(node['@type']);
  if (Array.isArray(node['@type'])) types.push(...node['@type']);
  if (node['@graph']) collectSchemaTypes(node['@graph'], types);
}

function schemaNodes(node, type, found = []) {
  if (Array.isArray(node)) {
    node.forEach((item) => schemaNodes(item, type, found));
    return found;
  }
  if (!node || typeof node !== 'object') return found;
  if (node['@type'] === type || (Array.isArray(node['@type']) && node['@type'].includes(type))) {
    found.push(node);
  }
  if (node['@graph']) schemaNodes(node['@graph'], type, found);
  return found;
}

function collectSchemaKeys(node, keys = []) {
  if (Array.isArray(node)) {
    node.forEach((item) => collectSchemaKeys(item, keys));
    return keys;
  }
  if (!node || typeof node !== 'object') return keys;
  keys.push(...Object.keys(node));
  Object.values(node).forEach((value) => collectSchemaKeys(value, keys));
  return keys;
}

const htmlFiles = walk(dist).filter((file) => file.endsWith('.html'));
const contentPages = htmlFiles.filter((file) => {
  const html = fs.readFileSync(file, 'utf8');
  return !html.includes('http-equiv="refresh"') && !path.basename(file).startsWith('google');
});

const sitemapUrls = new Set();
const sitemapLastmods = new Map();
for (const file of fs.readdirSync(dist).filter((name) => /^sitemap-\d+\.xml$/.test(name))) {
  const xml = fs.readFileSync(path.join(dist, file), 'utf8');
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(decodeXml(match[1]));
  for (const match of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const block = match[1];
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (loc) sitemapLastmods.set(decodeXml(loc), lastmod ? decodeXml(lastmod) : undefined);
  }
}

for (const route of requiredUpdatedRoutes) {
  const url = `https://yidaotech.xyz${route}`;
  if (!sitemapUrls.has(url)) errors.push(`sitemap is missing required English page: ${url}`);
  if (sitemapLastmods.get(url) !== expectedLastmod) {
    errors.push(`sitemap lastmod for ${url} is ${sitemapLastmods.get(url) ?? 'missing'}, expected ${expectedLastmod}`);
  }
}

let productPageCount = 0;
let collectionPageCount = 0;

for (const file of contentPages) {
  const relative = path.relative(dist, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  const error = (message) => errors.push(`${relative}: ${message}`);
  const warn = (message) => warnings.push(`${relative}: ${message}`);
  const isNoIndex = /<meta name="robots" content="noindex"/.test(html);
  const isHome = /^(?:(?:zh|ru|ar|id)\/)?index\.html$/.test(relative);
  const isProduct = /^(?:(?:zh|ru|ar|id)\/)?products\/[^/]+\/index\.html$/.test(relative)
    && !relative.includes('/products/category/');
  const isArticle = /^(?:(?:zh|ru|ar|id)\/)?news\/[^/]+\/index\.html$/.test(relative);
  const expectedLocale = relative.match(/^(zh|ru|ar|id)\//)?.[1] ?? 'en';
  const expectedDir = expectedLocale === 'ar' ? 'rtl' : 'ltr';
  const isEnglish = expectedLocale === 'en';

  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim();
  if (!title) error('missing <title>');
  else if (title.length > 65) warn(`title is ${title.length} characters (>65)`);

  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim();
  if (!description) error('missing meta description');
  else if (description.length > 160) warn(`description is ${description.length} characters (>160)`);

  const h1Count = (html.match(/<h1(?:\s|>)/g) ?? []).length;
  if (h1Count !== 1) error(`expected one <h1>, found ${h1Count}`);
  const h1 = plainText(html.match(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/)?.[1] ?? '');

  const htmlTag = html.match(/<html lang="([^"]+)" dir="([^"]+)"/);
  if (!htmlTag) {
    error('missing html lang/dir');
  } else {
    if (htmlTag[1] !== expectedLocale) error(`html lang is ${htmlTag[1]}, expected ${expectedLocale}`);
    if (htmlTag[2] !== expectedDir) error(`html dir is ${htmlTag[2]}, expected ${expectedDir}`);
  }

  const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((match) => match[1]);
  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  if (isNoIndex) {
    if (canonicals.length) error('noindex page should not declare a canonical');
    if (alternates.length) error('noindex page should not declare hreflang alternates');
  } else {
    if (canonicals.length !== 1) error(`expected one canonical, found ${canonicals.length}`);
    if (alternates.length !== 6) error(`expected 6 hreflang links, found ${alternates.length}`);
    const canonicalPath = canonicals[0] ? new URL(canonicals[0]).pathname : '';
    const expectedPath = relative === 'index.html'
      ? '/'
      : `/${relative.replace(/(?:^|\/)index\.html$/, '/')}`;
    if (canonicalPath !== expectedPath) error(`canonical path is ${canonicalPath}, expected ${expectedPath}`);
    if (canonicals[0] && !sitemapUrls.has(canonicals[0])) error('canonical URL is missing from sitemap');
  }

  const types = [];
  const parsedSchemas = [];
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const parsed = JSON.parse(match[1]);
      parsedSchemas.push(parsed);
      collectSchemaTypes(parsed, types);
      const forbidden = [...new Set(collectSchemaKeys(parsed))].filter((key) => forbiddenSchemaKeys.has(key));
      for (const key of forbidden) error(`forbidden commercial schema field present: ${key}`);
    } catch {
      error('invalid JSON-LD block');
    }
  }
  if (/"@type"\s*:\s*"Product"/.test(html)) error('legacy Product JSON-LD remains');
  const count = (type) => types.filter((value) => value === type).length;
  if (count('BreadcrumbList') > 1) error(`duplicate BreadcrumbList (${count('BreadcrumbList')})`);
  if (!isNoIndex && !isHome && count('BreadcrumbList') !== 1) error('indexable inner page needs one BreadcrumbList');
  if (isHome && (count('Organization') !== 1 || count('WebSite') !== 1)) {
    error('homepage needs one Organization and one WebSite schema');
  }
  if (isProduct) {
    productPageCount += 1;
    if (count('Product') !== 0) error(`product page must not emit Product schema, found ${count('Product')}`);
    if (count('WebPage') !== 1) error(`product page needs one WebPage schema, found ${count('WebPage')}`);
    const webpage = parsedSchemas.flatMap((schema) => schemaNodes(schema, 'WebPage'))[0];
    if (!webpage?.name || !webpage?.description || !webpage?.url || !webpage?.inLanguage) {
      error('product WebPage schema is missing name/description/url/inLanguage');
    }
    if (webpage?.inLanguage !== expectedLocale) {
      error(`product WebPage inLanguage is ${webpage?.inLanguage}, expected ${expectedLocale}`);
    }
    if (webpage?.url !== canonicals[0]) error('product WebPage url does not match the canonical URL');
    if (webpage?.primaryImageOfPage?.['@type'] !== 'ImageObject' || !webpage?.primaryImageOfPage?.url) {
      error('product WebPage schema is missing primaryImageOfPage');
    }
    if (webpage?.isPartOf?.['@type'] !== 'WebSite' || webpage?.isPartOf?.['@id'] !== 'https://yidaotech.xyz/#website') {
      error('product WebPage schema has an invalid isPartOf reference');
    }
    if (webpage?.about?.['@id'] !== 'https://yidaotech.xyz/#organization') {
      error('product WebPage schema is missing the Organization about reference');
    }
    if (!Array.isArray(webpage?.additionalProperty) || webpage.additionalProperty.length === 0
      || webpage.additionalProperty.some((property) => property?.['@type'] !== 'PropertyValue' || !property.name || !property.value)) {
      error('product WebPage schema did not preserve valid additionalProperty values');
    }
    if (webpage?.brand || webpage?.manufacturer || webpage?.offers || webpage?.review || webpage?.aggregateRating) {
      error('product WebPage schema retains Product-only commercial fields');
    }
  }
  if (isArticle && count('Article') !== 1) error(`article page needs one Article schema, found ${count('Article')}`);

  const expectedPage = expectedEnglishPages[relative];
  if (expectedPage) {
    if (decodeHtml(title ?? '') !== expectedPage.title) {
      error(`title mismatch: expected "${expectedPage.title}", found "${decodeHtml(title ?? '')}"`);
    }
    if (decodeHtml(description ?? '') !== expectedPage.description) {
      error(`meta description mismatch: expected "${expectedPage.description}", found "${decodeHtml(description ?? '')}"`);
    }
    if (h1 !== expectedPage.h1) error(`H1 mismatch: expected "${expectedPage.h1}", found "${h1}"`);
  }

  if (isEnglish && isHome) {
    const organizations = schemaNodes(parsedSchemas, 'Organization');
    const organization = organizations[0];
    if (!organization?.name || !organization?.url || !organization?.logo?.url) {
      error('homepage Organization schema must include name, url and logo');
    } else {
      const logoPath = new URL(organization.logo.url).pathname;
      if (!fs.existsSync(path.join(dist, logoPath))) error(`Organization logo is missing from dist: ${logoPath}`);
    }
    if (organization?.sameAs) {
      const sameAs = Array.isArray(organization.sameAs) ? organization.sameAs : [organization.sameAs];
      for (const profile of sameAs) {
        const linkedHere = profile.startsWith('https://yidaotech.xyz/')
          || html.includes(`href="${profile.replaceAll('&', '&amp;')}"`);
        if (!linkedHere) error(`Organization sameAs profile is not linked from the site: ${profile}`);
      }
    }
  }

  const isEnglishCategory = isEnglish
    && /^products\/category\/(?:cold-mix-asphalt|pavement-sealcoat|asphalt-additives)\/index\.html$/.test(relative);
  if (isEnglishCategory) {
    collectionPageCount += 1;
    if (count('Product') !== 0) error(`English category page must not emit Product schema, found ${count('Product')}`);
    if (count('CollectionPage') !== 1) {
      error(`English category page needs one CollectionPage schema, found ${count('CollectionPage')}`);
    }
    if (count('FAQPage') !== 1) error(`English category page needs one FAQPage schema, found ${count('FAQPage')}`);

    const collection = parsedSchemas.flatMap((schema) => schemaNodes(schema, 'CollectionPage'))[0];
    const expectedPageData = expectedEnglishPages[relative];
    if (!collection?.name || !collection?.description || !collection?.url || !collection?.inLanguage) {
      error('English category CollectionPage schema is missing required page fields');
    }
    if (collection?.name !== expectedPageData.title) error('CollectionPage name does not match the page title');
    if (collection?.description !== expectedPageData.description) {
      error('CollectionPage description does not match the meta description');
    }
    if (collection?.url !== canonicals[0]) error('CollectionPage url does not match the canonical URL');
    if (collection?.inLanguage !== 'en') error(`CollectionPage inLanguage is ${collection?.inLanguage}, expected en`);
    if (collection?.isPartOf?.['@type'] !== 'WebSite'
      || collection?.isPartOf?.['@id'] !== 'https://yidaotech.xyz/#website') {
      error('CollectionPage schema has an invalid isPartOf reference');
    }
    if (collection?.about?.['@id'] !== 'https://yidaotech.xyz/#organization') {
      error('CollectionPage schema is missing the Organization about reference');
    }
    if (collection?.mainEntity?.['@type'] !== 'ItemList' || !Array.isArray(collection?.mainEntity?.itemListElement)) {
      error('CollectionPage schema is missing mainEntity ItemList');
    } else {
      const items = collection.mainEntity.itemListElement;
      if (items.some((item) => item?.['@type'] !== 'ListItem')) {
        error('CollectionPage ItemList entries must be ListItem objects only');
      }
      if (JSON.stringify(items.map((item) => item.position)) !== JSON.stringify(items.map((_, index) => index + 1))) {
        error('CollectionPage ListItem positions are not sequential');
      }
      const actualItems = items.map((item) => ({ name: item.name, url: item.url }));
      if (JSON.stringify(actualItems) !== JSON.stringify(expectedCollectionItems[relative])) {
        error('CollectionPage ItemList names/urls do not match the visible product cards');
      }
    }
    const faq = parsedSchemas.flatMap((schema) => schemaNodes(schema, 'FAQPage'))[0];
    const visibleQuestions = [...html.matchAll(/<h3[^>]*data-faq-question[^>]*>([\s\S]*?)<\/h3>/g)]
      .map((match) => plainText(match[1]));
    const visibleAnswers = [...html.matchAll(/<p[^>]*data-faq-answer[^>]*>([\s\S]*?)<\/p>/g)]
      .map((match) => plainText(match[1]));
    const schemaQuestions = (faq?.mainEntity ?? []).map((question) => plainText(question.name ?? ''));
    const schemaAnswers = (faq?.mainEntity ?? []).map((question) => plainText(question.acceptedAnswer?.text ?? ''));
    if (!visibleQuestions.length) error('English category page has no visible FAQ questions');
    if (JSON.stringify(visibleQuestions) !== JSON.stringify(schemaQuestions)) {
      error('FAQPage questions do not match the visible FAQ');
    }
    if (JSON.stringify(visibleAnswers) !== JSON.stringify(schemaAnswers)) {
      error('FAQPage answers do not match the visible FAQ');
    }
  }

  if (isEnglish) {
    const visibleText = plainText(
      html
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' '),
    );
    for (const [label, pattern] of bannedClaims) {
      if (pattern.test(html)) error(`removed or unverified claim remains: ${label}`);
    }
    const dosageSearchable = html.replaceAll('How do I get dosage and pricing?', '');
    if (/\bdosage\b/i.test(dosageSearchable)) error('removed or unverified claim remains: dosage outside the required FAQ question');
    if (/\b(?:best|leading|No\.?\s*1)\b/i.test(visibleText)) {
      error('unsupported superlative found in visible English copy');
    }

    for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const href = decodeHtml(match[1]);
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const pathnameOnly = href.split(/[?#]/)[0];
      const target = path.basename(pathnameOnly).includes('.')
        ? path.join(dist, pathnameOnly)
        : path.join(dist, pathnameOnly, 'index.html');
      if (!fs.existsSync(target)) error(`internal link has no generated target: ${href}`);
    }
  }
}

if (productPageCount !== 35) errors.push(`expected 35 localized product WebPage schemas, found ${productPageCount}`);
if (collectionPageCount !== 3) errors.push(`expected 3 English CollectionPage schemas, found ${collectionPageCount}`);

const redirectFile = path.join(dist, '_redirects');
if (!fs.existsSync(redirectFile)) {
  errors.push('dist/_redirects is missing');
} else {
  const rules = fs.readFileSync(redirectFile, 'utf8').split(/\r?\n/).filter((line) => line.trim() && !line.trim().startsWith('#'));
  if (rules.length !== 65) errors.push(`expected 65 redirect rules, found ${rules.length}`);
  for (const rule of rules) {
    const [source, destination, status] = rule.trim().split(/\s+/);
    if (!source?.startsWith('/') || !destination?.startsWith('/') || status !== '301') {
      errors.push(`invalid redirect rule: ${rule}`);
      continue;
    }
    const target = destination.endsWith('/')
      ? path.join(dist, destination, 'index.html')
      : path.join(dist, destination);
    if (!fs.existsSync(target)) errors.push(`redirect target is missing: ${destination}`);
    if (sitemapUrls.has(`https://yidaotech.xyz${source}`)) errors.push(`redirect source is still in sitemap: ${source}`);
  }
}

const robots = fs.existsSync(path.join(dist, 'robots.txt')) ? fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8') : '';
if (!robots.includes('Sitemap: https://yidaotech.xyz/sitemap-index.xml')) errors.push('robots.txt is missing sitemap declaration');
if (/Disallow:\s*\/products\//.test(robots)) errors.push('robots.txt still blocks retired product URLs that need crawlable 301 redirects');

const warningCounts = new Map();
for (const warning of warnings) {
  const key = warning.includes('title is') ? 'titles >65 characters' : warning.includes('description is') ? 'descriptions >160 characters' : 'other';
  warningCounts.set(key, (warningCounts.get(key) ?? 0) + 1);
}

console.log(`SEO/GEO audit: ${contentPages.length} content pages, ${sitemapUrls.size} sitemap URLs`);
console.log(`Structured data: ${productPageCount} localized product pages use WebPage; ${collectionPageCount} English categories use CollectionPage + ItemList; Product/offers/review/aggregateRating = 0`);
console.log(`JSON-LD, FAQ parity, claim removal, internal links, canonical, hreflang, sitemap and redirect checks: ${errors.length ? 'FAILED' : 'passed'}`);
if (warningCounts.size) console.log(`Content-length warnings: ${[...warningCounts].map(([key, value]) => `${key}=${value}`).join(', ')}`);
if (errors.length) {
  console.error(`\nErrors (${errors.length}):`);
  errors.forEach((message) => console.error(`- ${message}`));
}
process.exit(errors.length ? 1 : 0);
