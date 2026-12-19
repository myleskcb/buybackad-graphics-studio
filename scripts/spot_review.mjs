// Offline private review. Only the dated release media belongs on the public site.
import fs from "node:fs";
import { TRACKS } from "../motion/tracks.js";
const from=".render/season",to=from+"/review";
fs.mkdirSync(to,{recursive:true});
for(const name of ["index.html","review.js","review.css"]) fs.copyFileSync("tools/spot-review/"+name+(name==="index.html"?".in":""),to+"/"+name);
const spots=Array.from({length:32},(_,i)=>{
  const id=i<16?"ny"+String(i+1).padStart(2,"0"):"s"+(i+1);
  const src=from+"/"+id;
  const s=JSON.parse(fs.readFileSync(src+".json"));
  const video=s.video.filename, poster=s.image.filename;
  fs.copyFileSync(src+".mp4",to+"/"+video);fs.copyFileSync(src+".poster.jpg",to+"/"+poster);
  const day=s.date?(s.date.startsWith("2026")?"Dec ":"Jan ")+Number(s.date.slice(-2))+" · LA":"";
  const title = v => v.replaceAll("_"," ").replace(/\b[a-z]/g, c=>c.toUpperCase());
  const arrangement = {club:"Club piano", disco:"Disco vibes", soul:"Soul keys", orchestra:"Strings & upright"};
  const tune = {we_wish:"We Wish You a Merry Christmas", carol_bells:"Carol of the Bells"};
  const song = TRACKS.find(t=>t.id===s.track);
  const track = song ? s.direction+" · "+song.title : s.music ? arrangement[s.music]+" · Auld Lang Syne" :
    (s.melody!=="none" ? (tune[s.melody] || title(s.melody))+" · " : "")+title(s.kit);
  return {id,name:s.name,idea:s.idea,day,track,tempo:s.tempo,video,poster,family:i<12?"New Year":i<16?"Hybrid":i<20?"Christmas":"Everyday"};
});
fs.writeFileSync(to+"/spots.js","const spots="+JSON.stringify(spots,null,2)+";\n");
