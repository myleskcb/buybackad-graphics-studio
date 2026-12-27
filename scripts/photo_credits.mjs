// The public photo sources depend only on the declared catalog and attribution.
// The full library audit owns publication. SEO can verify the exact same HTML
// without rendering any drafts or replacing the reviewed catalog.
export function photoCredits(catalog, sources) {
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const credits = Object.entries(catalog).map(([id, v]) => {
    const src = v.reference || sources[id];
    return `<article><h2>${esc(v.label)}</h2><a href="${esc(src.page)}">${esc(src.title)}</a> · ${esc(src.artist)} · ${src.terms ? '<a href="' + esc(src.terms) + '">' + esc(src.license) + '</a>' : esc(src.license)}<p>${esc(src.note)}</p></article>`;
  });
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Product photo credits | WeBuy.AD</title>
<meta name="description" content="Find the original photographers, source images, licenses and adaptations for product photos in WeBuy.AD ads.">
<link rel="canonical" href="https://webuy.ad/credits.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="WeBuy.AD">
<meta property="og:title" content="Product photo credits">
<meta property="og:description" content="Photographers, sources and licenses for product photos used in WeBuy.AD.">
<meta property="og:url" content="https://webuy.ad/credits.html">
<meta property="og:image" content="https://webuy.ad/assets/brand/share-card.jpg">
<meta property="og:image:alt" content="WeBuy.AD buyback ad examples for MacBooks, jewelry, coins and trading cards">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/image-picks.css"></head>
<body><main class="credits"><a href="/">WeBuy.ad</a><h1>Product photo credits</h1>
<p>Source images, photographers and licenses for the latest photo collection. Cropped versions of ShareAlike photos are available under the same license as the original. Photographers do not endorse these ads.</p>
${credits.join('\n')}
</main></body></html>\n`;
}
