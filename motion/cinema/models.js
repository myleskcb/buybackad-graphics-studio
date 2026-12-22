// Keys also identify the 120 turn frames and the two film resolutions.
export const models = {
  "14-pro-max":["gold"],
  "15-pro":["black","white","natural","blue"],
  "15-pro-max":["black","white","natural","blue"],
  "16-pro":["black","white","natural","desert"],
  "16-pro-max":["black","white","natural","desert"]
};
export const tints = {gold:"#dec794",black:"#363639",white:"#e5e4df",natural:"#aaa69c",blue:"#485572",desert:"#bd9e82"};
export const modelTitle = key=>"iPhone "+key.split("-").map(title).join(" ");
export const finishTitle = key=>key==="gold" ? "Gold" : title(key)+" Titanium";
function title(word) { return word[0].toUpperCase()+word.slice(1); }
export const devices = Object.entries(models).flatMap(([model,finishes])=>finishes.map(finish=>model+"-"+finish));
export const film = (id,small=false)=>(id==="14-pro-max-gold"?"gold":"films/"+id)+(small?"-preview":"")+".mp4";
