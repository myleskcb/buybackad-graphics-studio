import { boxes } from "./box-catalog.js";

// Shared by the photo maker, handoff and motion editor. A finish is never
// guessed for a stock-specific listing. Auto leaves room for bare devices.
export const sets = {
  "box-ipad-range": ["ipad", "Pro, mini and Air", "pro13", "mini", "air11"],
  "box-ipad-color": ["ipad", "Air, iPad, mini and Pro", "air13", "pink", "mini", "pro11"],
  "box-mac-range": ["mac", "Pro and Midnight Air", "mbp16", "mba15"],
  "box-mac-light": ["mac", "Sky Blue Air and Silver Pro", "mba13", "mbp14Silver"],
  "box-neo-pair": ["mac", "Indigo and Blush", "indigo", "blush"],
  "box-contrast": ["iphone", "16 Plus in Black and White", "plusBlack", "plusWhite"],
  "box-teal-black": ["iphone", "Teal 16 and Black 17", "baseTeal", "nextBlack"],
  "box-teal-air": ["both", "Air and Teal 16 Plus", "air11", "plusTeal"],
  "box-white-pro": ["both", "Pro and White 17", "pro13", "nextWhite"],
  "box-mini-black": ["both", "Mini and Black 17", "mini", "nextBlack"],
};
for (const [id,b] of Object.entries(boxes)) {
  sets["box-"+id]=[b.family, b.model+(b.finish==="Group"?"":" · "+b.finish), id];
}

const rotation = {
  both:["white-pro","teal-air","mini-black"],
  iphone:["contrast","plusTeal","teal-black","nextWhite","baseBlack","plusWhite","nextBlack"],
  ipad:["ipad-range","ipadmix","ipad-color","tabletduo","tabletlot","air13","regular","mini","pro11"],
  mac:["mac-range","macset","mac-light","mbp14","booklot","mba15"],
  macdesk:["macmini","minilot"]
};
export const isCarton = id => Object.hasOwn(sets,id);
export const hasBoxChoices = line => Object.hasOwn(rotation,line);
export function boxOptions(line) {
  if(!hasBoxChoices(line))return [];
  const options=[["","Automatic"],["device","Devices only"],["boxes","Retail boxes"]];
  for(const [id,[family,label]] of Object.entries(sets)){
    if(family===line || family==="apple" && line==="macdesk")options.push([id,label]);
  }
  return options;
}
// Both editors ask the renderer which family the actual copy describes.
// Never leave a single-model control selected for an iPhone + iPad ad.
export function syncBoxOptions(select, line, selected) {
  if (!select) return;
  if (select.dataset.line !== line) {
    select.dataset.line = line;
    select.replaceChildren(...boxOptions(line).map(([value,label]) => new Option(label,value)));
  }
  select.value = selected || "";
  if (select.selectedIndex < 0 && select.options.length) select.selectedIndex = 0;
}

export function chooseBox(st,line,seed,picked) {
  if(!hasBoxChoices(line)||st.season_stage||st.box_view==="device")return "";
  const text=[st.headline,st.feed_line??st.tag].join(" ");
  const key=st.box_view, explicit=key==="boxes"||isCarton(key);
  if (!explicit && (picked||st.art_lock_product||st.art==="portrait"&&line!=="both"))return "";
  if ((st.pin_phones?.length || !explicit && st.phones?.some(id=>String(id).startsWith("upload-"))) && line!=="both")return "";
  if(isCarton(key)){
    const family=sets[key][0];
    if(family===line||family==="apple"&&line==="macdesk")return key;
  }
  if(!explicit && (seed%5!==3 || line==="macdesk"))return "";
  let pool=rotation[line];
  if(line==="iphone"||line==="both"){
    const two=/\b(?:two|2|dos)\s+iphones\b/i.test(text);
    if(two&&line==="iphone")pool=["contrast","teal-black"];
    // A model list is a range. A lone model, size or finish is a constraint.
    const model=[...text.matchAll(/\biphone\s*(1[0-9])\b/gi)];
    if(model.length===1&&!/\b(?:newer|through|to|and up)\b|\b1[0-9]\s*[·,•\/]|[·,•\/]\s*1[0-9]\b/i.test(text)){
      if(/\b(?:pro|max|mini|air|plus)\b/i.test(model[0].input.slice(model[0].index+model[0][0].length).split(/&|and|\+/i)[0]))return "";
      if(line==="both")pool=model[0][1]==="17"?["white-pro","mini-black"]:[];
      else pool=model[0][1]==="17"?["nextBlack","nextWhite"]:model[0][1]==="16"?["baseTeal","baseBlack","baseWhite"]:[];
    }
  }
  const headline=st.headline||"";
  if(line==="mac"){
    if(/\bneo\b/i.test(text)){
      if(!explicit)return "";
      pool=["citrus","indigo","blush","neosilver","neo-pair","neolot"];
    } else if(/macbook\s+pro/i.test(headline)&&!/\bair\b/i.test(headline))pool=["mbp14","mbp16"];
    else if(/macbook\s+air/i.test(headline)&&!/\bpro\b/i.test(headline))pool=["mba13","mba15"];
  }
  if(line==="ipad"){
    const kinds=headline.match(/\b(pro|air|mini)\b/ig)||[];
    if(kinds.length===1)pool=({air:["air11","air13"],mini:["mini"],pro:["pro11","pro13"]})[kinds[0].toLowerCase()];
  }
  if(line==="macdesk"&&/imac|mac studio/i.test(headline)&&!/mac mini/i.test(headline))return "";
  if(!pool.length)return "";
  return "box-"+pool[(explicit?seed:Math.floor(seed/5))%pool.length];
}
