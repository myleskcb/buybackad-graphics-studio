// Opt in only from the iPhones LA renderer. The studio's other customers
// supply their own contacts and keep their own logo and layout controls.
export const SHOP_OFFER = Object.freeze({
  offer_profile: "ipla-house-v1",
  marketplace: "offerup",
  number_label: "TEXT US",
  number: "(562) 999-4994",
  number_format: "parens",
  biz: "iPhones LA",
  feed_claim: "IPHONES LA",
  area: "Long Beach, CA",
  feed_where: "LONG BEACH",
  site: "",
  feed_site: "",
});
export const fixedOffer = (st) => st.offer_profile === SHOP_OFFER.offer_profile;
const digits = (v) =>
  String(v)
    .replace(/\D/g, "")
    .replace(/^1(?=\d{10}$)/, "");
const generic = (s) => /\bmessage\s+us\b/i.test(s);
export function contactError(st) {
  const signed = fixedOffer(st);
  if (signed && (st.feed_claim !== SHOP_OFFER.feed_claim || st.feed_where !== SHOP_OFFER.feed_where))
    return "The shop name and location must match the iPhones LA offer.";
  if (!signed && st.marketplace !== "offerup") return "";
  if ([st.number_label, st.number].some(generic) || [st.site, st.feed_site].some((v) => String(v || "").trim()))
    return "Use a phone number in the OfferUp call to action and leave the website blank.";
  const shop = signed || [st.biz, st.feed_claim].some((v) => /^iphones[ .]*la$/i.test(String(v || "").trim()));
  if (
    shop &&
    (st.marketplace !== "offerup" ||
      st.number_label !== SHOP_OFFER.number_label ||
      !/^[0-9(). +\-]+$/.test(st.number) ||
      digits(st.number) !== digits(SHOP_OFFER.number) ||
      [st.headline, st.feed_line, st.points, st.feed_burst].some(generic))
  )
    return "The iPhones LA OfferUp artwork needs " + SHOP_OFFER.number_label + " " + SHOP_OFFER.number + ".";
  return "";
}
// Release order is shared by the poster, video and shop reader.
export function shopCopy(texts) {
  return (
    Array.isArray(texts) &&
    texts.length === 8 &&
    Array.from(texts).every((v) => typeof v === "string" && !generic(v)) &&
    texts.slice(0, 3).every((v) => v.trim()) &&
    texts[3] === SHOP_OFFER.number_label &&
    texts[4] === SHOP_OFFER.number &&
    texts[5] === SHOP_OFFER.feed_claim &&
    texts[6] === SHOP_OFFER.feed_where &&
    !texts[7]
  );
}
