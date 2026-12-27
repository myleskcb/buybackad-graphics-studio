// The sitemap and text guides share one public URL list. Generate with
// node scripts/build_seo_pages.mjs, or verify the checked-in files with --check.
import { PLANS, KITS, PACKS, KIT_ADDON_OFF } from '../netlify/lib/plans.mjs';

export const usd = (n) => '$' + (n / 100).toLocaleString('en-US', { minimumFractionDigits: n % 100 ? 2 : 0 });

function summary(p) {
  const price = p.price.month ? usd(p.price.month) + ' a month or ' + usd(p.price.year) + ' a year' : 'no payment card needed';
  const photos = p.weekly ? p.weekly + ' photos a week' : p.monthly ? p.monthly + ' photos a month' : 'unlimited photos';
  const videos = !p.video ? 'video previews only' : p.videos === null ? 'unlimited videos for your own business' : p.videos + ' videos a month';
  const mark = p.watermark ? 'with a WeBuy.AD watermark' : 'without a watermark';
  return `${p.label} (${price}) includes ${photos}, ${videos} and ${p.credits} AI credits a month. Photos are up to ${p.maxPx} pixels on the short side ${mark}.`;
}

export function discovery(site, categories, read) {
  const urls = new Set();
  const robots = read('robots.txt');
  if (!robots.includes('Sitemap: ' + site + '/sitemap.xml')) throw new Error('robots.txt is missing the sitemap');
  const blocked = [...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map(m => m[1]);
  const checkPublic = path => {
    if (blocked.some(prefix => path.startsWith(prefix))) throw new Error('Blocked by robots.txt: ' + path);
  };
  for (const path of ['/llm.txt', '/llms.txt', '/sitemap.xml']) checkPublic(path);
  const entries = [];
  const section = (heading) => entries.push('\n## ' + heading + '\n');
  const link = (label, path, text) => {
    const [url, anchor] = path.split('#');
    const html = read(url.slice(1) + (url.endsWith('/') ? 'index.html' : ''));
    const canonical = site + url;
    checkPublic(url);
    if (!html.includes(`rel="canonical" href="${canonical}"`) ||
        !html.includes(`property="og:url" content="${canonical}"`) ||
        /<meta[^>]+noindex/i.test(html) || (anchor && !html.includes(`id="${anchor}"`))) {
      throw new Error('Invalid public page or anchor ' + path);
    }
    urls.add(canonical);
    entries.push(`- [${label}](${site}${path}) — ${text}`);
  };

  entries.push('# WeBuy.AD\n',
    '> WeBuy.AD is a browser-based buyback ad maker for resellers, repair shops and local businesses. It helps a shop tell sellers what it buys, where it operates and how to ask for a quote.\n',
    'The shop sets its own offer and handles the transaction. WeBuy.AD provides the design tools. A seller looking for a quote should contact the business named in the ad.\n',
    'You can design and preview without an account. Sign in to download. Start with a photo for a business page, a vertical story or a printable flyer. Check that the channel allows buyback ads before sharing.');

  section('Make an ad');
  link('Buyback ad maker', '/', 'Start a design in your browser. Add a headline, a phone number and a ZIP code or city. Review the contact details at phone size.');
  link('Template gallery', '/#lp-templates', 'Filter by what you buy, then choose a design. The advanced editor gives you control over layers, colours, fonts and your own photos.');
  link('Look Book', '/looks.html', 'Browse backgrounds, layouts and video styles that open in the editor.');
  link('Video ad maker', '/motion/', 'Choose English, Spanish or both. Preview free. A video download includes a matching photo at no extra download cost.');
  link('Business cards', '/cards/', 'Design a two-sided card. Pro and Business include print-ready downloads.');
  link('Logo maker', '/logo/', 'Preview your business name on a logo, profile pictures and other brand assets. Choose a one-time kit or a plan that includes it.');
  link('Video tutorials', '/learn.html', 'See how the editor works. For current screens, prices and limits, use the studio and plan comparison.');

  section('Plans and downloads');
  link('Compare plans in USD', '/#pricing', 'Photo and video downloads have separate limits. Annual billing leaves the monthly allowances unchanged.');
  for (const p of Object.values(PLANS)) entries.push('- ' + summary(p));
  link('What each plan includes', '/about.html', 'Free includes every Phones design and the top three in other categories. All paid plans include every design. Business supports your logo on downloaded ads and videos.');
  link('AI credits', '/terms.html#credits', 'Monthly credits reset. Extra packs stay available while the account remains open. ' +
    Object.values(PACKS).map(p => p.credits + ' credits for ' + usd(p.price)).join(' or ') + '.');
  link('Brand kits', '/terms.html#kits', `A one-time purchase for one business name. Essentials has ${KITS.essentials.files} files for ${usd(KITS.essentials.price)}. Complete has ${KITS.complete.files} for ${usd(KITS.complete.price)}. Save ${usd(KIT_ADDON_OFF)} with Starter at checkout. Pro and Business include Complete.`);
  link('Billing and cancellation', '/terms.html#billing', 'Subscriptions renew automatically. Open Plan & billing and select Manage billing to stop the next renewal.');
  link('Common questions', '/#faq', 'Download counts, file sizes, editable details, languages, service areas and saved designs.');

  section('Buyback ad templates by product');
  const guide = c => link(c.title, '/ads/' + c.slug + '.html', c.desc);
  categories.filter(c => !c.soon).forEach(guide);
  section('Guides that use your own photo');
  categories.filter(c => c.soon).forEach(guide);

  // Publish the same official profiles for readers and crawlers. Only local
  // canonical pages belong in the sitemap, so leave these out of link().
  const home = read('index.html');
  const graph = [...home.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap(match => JSON.parse(match[1])['@graph'] || []);
  const profiles = graph.find(node => node['@id'] === site + '/#organization')?.sameAs;
  section('Official WeBuy.AD profiles');
  for (const platform of ['Instagram', 'Facebook']) {
    const url = profiles?.find(href => new URL(href).origin === 'https://www.' + platform.toLowerCase() + '.com');
    if (!url || !home.includes('href="' + url + '"')) throw new Error('Missing or mismatched profile for ' + platform);
    entries.push(`- [WeBuy.AD on ${platform}](${url})`);
  }

  section('Support and policies');
  link('Contact support', '/terms.html#contact', 'Email support@webuy.ad for account, billing or data requests.');
  link('Privacy policy', '/privacy.html', 'Drafts stay in the browser. Saved library ads are stored on the account. Anyone with a shared library link can view those ads.');
  link('Terms of service', '/terms.html', 'Subscription terms, refunds, usage rights and acceptable use.');
  link('Product photo credits', '/credits.html', 'Photographers, original files, licenses and changes to product photos.');

  // Omit lastmod until accurate per-page content dates are available.
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Array.from(urls, url => '  <url><loc>' + url + '</loc></url>'), '</urlset>', ''].join('\n');
  const guideText = entries.join('\n') + '\n';
  return [['sitemap.xml', xml], ['llms.txt', guideText], ['llm.txt', guideText]];
}
