import {android,androidModel} from "./android.js";
import {captures,studioColors} from "./captures.js";
// Keys also identify the 120 turn frames and the two film resolutions.
export const isTwelve=model=>model==="12"||model==="12-mini";
const twelve=["blue","green","purple","white","black","red"];
export const isThirteen=model=>model==="13"||model==="13-mini";
const thirteen=["blue","green","pink","starlight","midnight","red"];
export const isFourteen=model=>model==="14"||model==="14-plus";
const fourteen=["blue","yellow","midnight","starlight","purple","red"];
export const isFifteen=model=>model==="15"||model==="15-plus";
const fifteen=["pink","yellow","green","blue","black"];
const sixteen=["ultramarine","teal","pink","white","black"];
export const models = {
  "14-pro-max":["gold"],
  "11":["purple","green","yellow","white","black","red"],
  "12":twelve,
  "12-mini":twelve,
  "13":thirteen,
  "13-mini":thirteen,
  "14":fourteen,
  "14-plus":fourteen,
  "15":fifteen,
  "15-plus":fifteen,
  "15-pro":["black","white","natural","blue"],
  "15-pro-max":["black","white","natural","blue"],
  "iphone-16":sixteen,
  "iphone-16-plus":sixteen,
  "16-pro":["black","white","natural","desert"],
  "16-pro-max":["black","white","natural","desert"],
  "17-pro":["cosmic-orange","deep-blue","silver"],
  "17-pro-max":["cosmic-orange","deep-blue","silver"],
  "iphone-17":["lavender","sage","mist-blue","white","black"],
  "iphone-air":["sky-blue","light-gold","cloud-white","space-black"]
};
// Private production sources stay outside the maker. Only the title and
// finish swatches are needed to identify each baked film and orbit.
export const portable = {
  "tab-pro-13":["iPad Pro 13″", ["space-black","silver"]],
  "tab-pro-11":["iPad Pro 11″", ["space-black","silver"]],
  "tab-air-11":["iPad Air 11″", ["blue","purple","starlight","space-gray"]],
  "tab-air-13":["iPad Air 13″", ["blue","purple","starlight","space-gray"]],
  "tab-mini":["iPad mini", ["purple","blue","starlight","space-gray"]],
  "tab-a16":["iPad (A16)", ["blue","pink","yellow","silver"]],
  "book-pro-16":["MacBook Pro 16″", ["space-black","silver"]],
  "book-pro-14":["MacBook Pro 14″", ["space-black","silver"]],
  "book-air-13":["MacBook Air 13″", ["sky-blue","midnight","starlight","silver"]],
  "book-air-15":["MacBook Air 15″", ["sky-blue","midnight","starlight","silver"]],
  "book-neo":["MacBook Neo 13″", ["blush","indigo","silver","citrus"]],
};
export const products={iphone:"iPhones",pixel:"Pixel phones",galaxy:"Galaxy phones",ipad:"iPads",mac:"MacBooks"};
export const family=key=>key.startsWith("book-")?"mac":key.startsWith("tab-")?"ipad":android[androidModel(key)]?.family??"iphone";
export const captured=id=>!!captures[byId[id]?.model] && id!=="14-pro-max-gold";
export const swatch=(model,color)=>android[model]?.colors[color] ?? captures[model]?.finishes[color]?.[1] ?? studioColors[model+"-"+color];
const recorded=Object.fromEntries(Object.entries(captures).map(([model,{finishes}])=>[model,Object.keys(finishes)]));
export const inventory={...models,...recorded,...Object.fromEntries(Object.entries(android).map(([k,m])=>[k,Object.keys(m.colors)])),...Object.fromEntries(Object.entries(portable).map(([id,[,colors]])=>[id,colors]))};
const entries=Object.entries(inventory).flatMap(([model,colors])=>colors.map(color=>[model+"-"+color,{model,color}]));
export const byId=Object.fromEntries(entries);
export const allDevices=["14-pro-max-gold",...Object.keys(byId).filter(k=>k!=="14-pro-max-gold")];
// Keep the original 16 catalog keys and the three older 17 aliases in saved ads.
export const catalogId=id=>id.replace(/^iphone-16-/,"16-").replace(/^iphone-17-(lavender|sage|mist-blue)$/, "16-white-as-$1");
const cinemaKeys=new Map(allDevices.map(id=>[catalogId(id),id]));
export const cinemaId=id=>cinemaKeys.get(id)??id;
export const orbit=id=>"films/"+id+"-turn.mp4";
export const modelTitle = key=>key==="12-mini"?"iPhone 12 mini":key==="13-mini"?"iPhone 13 mini":android[key]?.name ?? captures[key]?.name ?? portable[key]?.[0] ?? "iPhone "+key.replace(/^iphone-/,"").split("-").map(title).join(" ");
export const finishTitle = (key,model)=>model==="11"||isTwelve(model)||isThirteen(model)||isFourteen(model)?(key==="red"?"(PRODUCT)RED":title(key)):captures[model]?.finishes[key]?.[0] ?? (android[model]||portable[model]||isFifteen(model)||model?.startsWith("iphone-")||model?.startsWith("17-pro")?key.replace(/^iphone-/,"").split("-").map(title).join(" "):key==="gold" ? "Gold" : title(key)+" Titanium");
function title(word) { return word[0].toUpperCase()+word.slice(1); }
export const devices = Object.entries(models).flatMap(([model,finishes])=>finishes.map(finish=>model+"-"+finish));
export const film = (id,small=false)=>(id==="14-pro-max-gold"?"gold":"films/"+id)+(small?"-preview":"")+".mp4";
