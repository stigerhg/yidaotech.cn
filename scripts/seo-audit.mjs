import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const errors = [];
const warnings = [];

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

const htmlFiles = walk(dist).filter((file) => file.endsWith('.html'));
const contentPages = htmlFiles.filter((file) => {
  const html = fs.readFileSync(file, 'utf8');
  return !html.includes('http-equiv="refresh"') && !path.basename(file).startsWith('google');
});

const sitemapUrls = new Set();
for (const file of fs.readdirSync(dist).filter((name) => /^sitemap-\d+\.xml$/.test(name))) {
  const xml = fs.readFileSync(path.join(dist, file), 'utf8');
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(decodeXml(match[1]));
}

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

  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim();
  if (!title) error('missing <title>');
  else if (title.length > 65) warn(`title is ${title.length} characters (>65)`);

  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim();
  if (!description) error('missing meta description');
  else if (description.length > 160) warn(`description is ${description.length} characters (>160)`);

  const h1Count = (html.match(/<h1(?:\s|>)/g) ?? []).length;
  if (h1Count !== 1) error(`expected one <h1>, found ${h1Count}`);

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
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      collectSchemaTypes(JSON.parse(match[1]), types);
    } catch {
      error('invalid JSON-LD block');
    }
  }
  const count = (type) => types.filter((value) => value === type).length;
  if (count('BreadcrumbList') > 1) error(`duplicate BreadcrumbList (${count('BreadcrumbList')})`);
  if (!isNoIndex && !isHome && count('BreadcrumbList') !== 1) error('indexable inner page needs one BreadcrumbList');
  if (isHome && (count('Organization') !== 1 || count('WebSite') !== 1)) {
    error('homepage needs one Organization and one WebSite schema');
  }
  if (isProduct && count('Product') !== 1) error(`product page needs one Product schema, found ${count('Product')}`);
  if (isArticle && count('Article') !== 1) error(`article page needs one Article schema, found ${count('Article')}`);
}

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
console.log(`JSON-LD, canonical, hreflang, language, heading, sitemap and redirect checks: ${errors.length ? 'FAILED' : 'passed'}`);
if (warningCounts.size) console.log(`Content-length warnings: ${[...warningCounts].map(([key, value]) => `${key}=${value}`).join(', ')}`);
if (errors.length) {
  console.error(`\nErrors (${errors.length}):`);
  errors.forEach((message) => console.error(`- ${message}`));
}
process.exit(errors.length ? 1 : 0);
