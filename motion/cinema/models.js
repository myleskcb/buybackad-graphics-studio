import {captures} from "./captures.js";
// Keys also identify the 120 turn frames and the two film resolutions.
const sixteen={ultramarine:"#7d91d9",teal:"#99c2c2",pink:"#e89ccc",white:"#f4f5f2",black:"#3d3d3d"};
export const models = {
  "14-pro-max":["gold"],
  "15-pro":["black","white","natural","blue"],
  "15-pro-max":["black","white","natural","blue"],
  "iphone-16":Object.keys(sixteen),
  "iphone-16-plus":Object.keys(sixteen),
  "16-pro":["black","white","natural","desert"],
  "16-pro-max":["black","white","natural","desert"],
  "17-pro":["cosmic-orange","deep-blue","silver"],
  "17-pro-max":["cosmic-orange","deep-blue","silver"],
  "iphone-17":["lavender","sage","mist-blue","white","black"],
  "iphone-air":["sky-blue","light-gold","cloud-white","space-black"]
};
export const tints = {gold:"#b99a88",black:"#363639",white:"#e5e4df",natural:"#aaa69c",blue:"#485572",desert:"#b59080",
  "cosmic-orange":"#ee793e","deep-blue":"#3d455c",silver:"#dededc"};
// Private production sources stay outside the maker. Only the title and
// finish swatches are needed to identify each baked film and orbit.
export const portable = {
  "tab-pro-13":["iPad Pro 13″", {"space-black": "#414144", "silver": "#d2d2d0"}],
  "tab-pro-11":["iPad Pro 11″", {"space-black":"#414144", "silver":"#d2d2d0"}],
  "tab-air-11":["iPad Air 11″", {"blue":"#a0b8c6", "purple":"#bdb4d0", "starlight":"#dbd1bf", "space-gray":"#78797e"}],
  "tab-air-13":["iPad Air 13″", {"blue": "#a0b8c6", "purple": "#bdb4d0", "starlight": "#dbd1bf", "space-gray": "#78797e"}],
  "tab-mini":["iPad mini", {"purple": "#b9aec9", "blue": "#9fb9c9", "starlight": "#ded5c2", "space-gray": "#78797e"}],
  "tab-a16":["iPad (A16)", {"blue": "#75b4d9", "pink": "#ed7b9a", "yellow": "#f1cb54", "silver": "#d5d6d5"}],
  "book-pro-16":["MacBook Pro 16″", {"space-black": "#414144", "silver": "#d4d5d4"}],
  "book-pro-14":["MacBook Pro 14″", {"space-black": "#414144", "silver": "#d4d5d4"}],
  "book-air-13":["MacBook Air 13″", {"sky-blue": "#b4c6d9", "midnight": "#303c4c", "starlight": "#d9ccba", "silver": "#d4d5d4"}],
  "book-air-15":["MacBook Air 15″", {"sky-blue": "#b4c6d9", "midnight": "#303c4c", "starlight": "#d9ccba", "silver": "#d4d5d4"}],
  "book-neo":["MacBook Neo 13″", {"blush":"#eac4c4","indigo":"#354664","silver":"#d4d5d4","citrus":"#e1e581"}],
};
export const products={iphone:"iPhones",ipad:"iPads",mac:"MacBooks"};
export const family=key=>key.startsWith("book-")?"mac":key.startsWith("tab-")?"ipad":"iphone";
const phoneFinishes={
  "iphone-16":sixteen,"iphone-16-plus":sixteen,
  "iphone-17":{lavender:"#e1d4ec",sage:"#ced8c7","mist-blue":"#d2deef",white:"#f7f7f6",black:"#37383a"},
  "iphone-air":{"sky-blue":"#d7e6ee","light-gold":"#f2e8d5","cloud-white":"#f7f8f6","space-black":"#313133"}
};
export const captured=id=>!!captures[byId[id]?.model] && id!=="14-pro-max-gold";
export const swatch=(model,color)=>captures[model]?.finishes[color]?.[1] ?? portable[model]?.[1][color] ?? phoneFinishes[model]?.[color] ?? tints[color];
const recorded=Object.fromEntries(Object.entries(captures).map(([model,{finishes}])=>[model,Object.keys(finishes)]));
export const inventory={...models,...recorded,...Object.fromEntries(Object.entries(portable).map(([id,[,colors]])=>[id,Object.keys(colors)]))};
const entries=Object.entries(inventory).flatMap(([model,colors])=>colors.map(color=>[model+"-"+color,{model,color}]));
export const byId=Object.fromEntries(entries);
export const allDevices=["14-pro-max-gold",...Object.keys(byId).filter(k=>k!=="14-pro-max-gold")];
// Keep the original 16 catalog keys and the three older 17 aliases in saved ads.
export const catalogId=id=>id.replace(/^iphone-16-/,"16-").replace(/^iphone-17-(lavender|sage|mist-blue)$/, "16-white-as-$1");
const cinemaKeys=new Map(allDevices.map(id=>[catalogId(id),id]));
export const cinemaId=id=>cinemaKeys.get(id)??id;
export const orbit=id=>"films/"+id+"-turn.mp4";
export const modelTitle = key=>captures[key]?.name ?? portable[key]?.[0] ?? "iPhone "+key.replace(/^iphone-/,"").split("-").map(title).join(" ");
export const finishTitle = (key,model)=>captures[model]?.finishes[key]?.[0] ?? (portable[model]||phoneFinishes[model]||model?.startsWith("17-pro")?key.replace(/^iphone-/,"").split("-").map(title).join(" "):key==="gold" ? "Gold" : title(key)+" Titanium");
function title(word) { return word[0].toUpperCase()+word.slice(1); }
export const devices = Object.entries(models).flatMap(([model,finishes])=>finishes.map(finish=>model+"-"+finish));
export const film = (id,small=false)=>(id==="14-pro-max-gold"?"gold":"films/"+id)+(small?"-preview":"")+".mp4";
