---
title: "Product schema for Iranian stores: tomans, rials and IRR"
slug: "product-schema-iran"
category: "Technical SEO"
description: "Generate accurate Product and Offer JSON-LD, convert tomans to IRR, keep variant availability in sync and validate product markup in Google."
excerpt: "A coffee bag is listed at 390,000 tomans. Reusing the same number with IRR in structured data makes it ten times cheaper."
cover: "product"
alt: "A violet glass product box with a hanging price tag"
tags: ["SEO","JSON-LD","Schema.org"]
date: "2026-12-13T22:27:00Z"
featured: false
faq: [{"q":"Does valid markup guarantee a rich result?","a":"No. Eligibility depends on the page, region and search feature. Google decides which enhancements appear."}]
---

A 250 g bag costs 390,000 tomans. The storefront appends the local unit to an integer, while a template sends the same number with the ISO currency code IRR. That code represents Iranian rials. The machine-readable offer is now off by a factor of ten.

## Render both prices from one value

Assume the database stores whole tomans. Use locale formatting for the shopper and a numeric rial amount in the offer. If your source already uses rials, skip the multiplication.

~~~js
const toman = 390_000;
const label = new Intl.NumberFormat("fa-IR").format(toman) + " تومان";
const offer = {
  "@type": "Offer",
  price: toman * 10,
  priceCurrency: "IRR",
  availability: "https://schema.org/InStock"
};
~~~

Generate both from the active checkout price. A static page needs a rebuild or another refresh when a sale expires. Schedule that refresh before launching the promotion.

## Mark up a single bag

Replace the example addresses with the canonical page and a crawlable photo for the selected weight.

~~~html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Ethiopian coffee 250 g",
  "image": ["https://example.com/images/ethiopia-250.jpg"],
  "sku": "ETH-250",
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/coffee/ethiopia-250/",
    "price": 3900000,
    "priceCurrency": "IRR",
    "availability": "https://schema.org/InStock"
  }
}
</script>
~~~

For merchant-supplied names, serialize the object and escape less-than characters as recommended in the [Next.js JSON-LD guide](https://nextjs.org/docs/app/guides/json-ld). String concatenation can break on a quote in a title.

## Keep availability with its variant

The kilo bag sells out while the small one remains available. Pair each SKU with its own price and stock status. Combining the cheapest price with availability from another weight can describe a purchase nobody can make. Check [Google’s variant guidance](https://developers.google.com/search/docs/appearance/structured-data/product-variants) for grouped products.

Use `OutOfStock` for a temporary outage. Leave ratings out until the page displays genuine reviews.

## Validate a price change end to end

Run the [Rich Results Test](https://search.google.com/test/rich-results). Divide the parsed IRR amount by ten and compare it with the visible tomans. Repeat with a discounted item. Change stock, refresh the cache and inspect the deployed HTML again. Finally compare the indexed version in Search Console.

[Google’s Product documentation](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) covers eligibility. If the markup checks out but the product stays invisible for seconds, [inspect the hero image timing](/en/blog/optimize-lcp-images/).
