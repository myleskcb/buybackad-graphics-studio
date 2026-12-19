// Draw in the existing sticker allocation. No element is positioned by screen
// coordinates. No clock reads during preview, export or when reopening a look.
const pi = Math.PI, tau = 2*pi;
const clip = n => Math.max(0,Math.min(n,1));
const rand = n => { const s=Math.sin(n*42.73+7)*33751.83; return s-Math.floor(s); };

export function calendarLook(date, seed = 0) {
  const parts = new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"numeric",day:"numeric"}).formatToParts(date);
  const md = 100*Number(parts.find(p=>p.type==="month").value)+Number(parts.find(p=>p.type==="day").value);
  const n=seed>>>0;
  if(md>=1225 || md<=103) return {season:"new_year",festive:"ny"+String(md>=1225 && md<1229 ? 13+n%4 : 1+n%12).padStart(2,"0"),line:md>=1225&&md<1229?"HOLIDAY CASH • NEW YEAR":"HAPPY NEW YEAR"};
  // Thanksgiving is the fourth Thursday in November. Start Christmas on Friday.
  const year=Number(parts.find(p=>p.type==="year").value);
  const thanksgiving=1122+(4-new Date(Date.UTC(year,10,1)).getUTCDay()+7)%7;
  if(md>thanksgiving) return {season:"christmas",line:["HOLIDAY CASH","HAPPY HOLIDAYS","CHRISTMAS CASH"][n%3],icon:["tree","snowman","cane"][n%3]};
  if(md>=1015 && md<=1031) return {season:"halloween",line:"HALLOWEEN CASH"};
  if(md>=901) return {season:"off",icon:"leaf",line:md>=thanksgiving-6?"THANKSGIVING WEEK":"EXTRA FALL CASH"};
  if(md>=525) return {season:"off",icon:"sun",line:["EXTRA SUMMER CASH","SUMMER CASH","SUMMER UPGRADE?"][n%3]};
  if(md>=301) return {season:"off",icon:"bloom",line:"SPRING CLEANOUT"};
  return {season:"off",icon:"snowman",line:"WINTER UPGRADE?"};
}

export function winter(st) {
  return st.season==="christmas" || st.season==="new_year" && /^ny1[3-6]$/.test(st.festive);
}

// Snow lives in the plate's own coordinate system and follows its animation.
// Integrate ballistic impacts analytically. A random seek or shutter sample
// must have exactly the same deposit as uninterrupted playback.
export function ledge(c,st,x,y,w,h,time,id,headroom) {
  if(!winter(st) || st.snow==="fall" || w<1 || h<1) return;
  const packed=st.snow==="settled" || (!st.snow && (st.seed&1)===0);
  const age=Math.max(0,time);
  const depth=Math.min(headroom,h*.29,w*.076);
  if(depth<.5) return;
  const seed=(st.seed>>>0)%60000+id*607;
  const bins=36, n=Math.max(20,Math.min(84,Math.round(w/h*9)));
  const level = new Float32Array(bins+1);
  c.save(); c.translate(x,y);
  for(let i=0;i<n;i++){
    const k=seed+i*9, f=.04+.92*rand(k);
    const dt=age-(.36+rand(k+1)*3.36);
    const radius=depth*(.12+.165*rand(k+2)), span=.38+rand(k+3)*.56;
    if(!packed && dt<0 && dt>=-span) {
      const u=1+dt/span, d=Math.min(h*1.32, w*.55);
      c.globalAlpha=.92*clip(u*3);
      c.fillStyle="#fff";
      c.beginPath(); c.arc(w*f+Math.sin(4*u+k)*h*.14*(1-u),-radius-d*(1-u*u),radius,0,tau); c.fill();
      c.globalAlpha=1;
    }
    if(!packed && dt<0) continue;
    const amount=(packed?1:clip(dt/.12))*.32;
    for(let j=1;j<bins;j++) {
      const dx=(j/bins-f)*10;
      if(Math.abs(dx)<1) level[j]+=amount*(1-dx*dx);
    }
  }
  c.globalAlpha=1;
  const g=c.createLinearGradient(0,-depth,0,depth*.17);
  g.addColorStop(0,"#fff"); g.addColorStop(.67,"#f4fbff");g.addColorStop(1,"#9bd0ee");
  c.fillStyle=g;
  c.beginPath();c.moveTo(0,0);
  let height=0;
  for(let j=1;j<=bins;j++){
    const v=j/bins, a=Math.min(1,level[j])*Math.min(1,9*v,9*(1-v));
    const next=-depth*a*(.75+.18*Math.cos(v*14+id)+.07*Math.sin(v*35));
    c.quadraticCurveTo(w*(j-1)/bins,height,w*(j-.5)/bins,(height+next)/2);
    height=next;
  }
  c.lineTo(w,0);
  for(let j=bins-1;j>0;j--) c.lineTo(w*j/bins, Math.min(1,level[j])*depth*(.12+.14*Math.max(0,Math.sin(j*.71+id))**6));
  c.closePath();c.fill();c.restore();
}

// A small hand-drawn ornament on the product side. The 2R square is already
// reserved by FullAd. The same space normally holds a cash sticker.
export function ornament(c,kind,x,y,R,t) {
  if(!kind || kind==="off" || R<=0) return;
  c.save();c.translate(x,y);c.scale(R,R);c.lineCap="round";c.lineJoin="round";
  const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();};
  const shape=(d,fill,stroke,l=.025)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke(p);}};
  const coat=(x,y,r,a,b)=>{const g=c.createRadialGradient(x-r*.34,y-r*.36,0,x,y,r);g.addColorStop(0,a);g.addColorStop(.65,a);g.addColorStop(1,b);dot(x,y,r,g);};
  const gold="#ffcb44",red="#dc253b",white="#fffaf0",ink="#0b2239";
  const shadow=()=>{c.save();c.scale(1,.135);dot(0,6,.76,"#07132b55");c.restore();};
  if(kind==="tree"){
    shadow();
    shape("M-.14 .43H.14V.88H-.14Z","#824929");
    for(let j=2;j>=0;j--){
      c.save(); c.translate(0,-.79+.35*j);c.scale(.58+.21*j,.86);
      shape("M0 0Q-.34 .58-.88 .8Q0 1.04 .88 .8Q.34 .58 0 0Z",["#0f9267","#007257","#034938"][j],"#cceede",.026);
      shape("M-.83 .78Q-.53 .64-.29 .34Q0 .54 .32 .39Q.6 .69 .83 .78Q.37 .76 .23 .67Q0 .87-.23 .68Q-.47 .8-.83 .78",white);
      for(let b=-1;b<=1;b++){
        const X=b*.48,Y=b===0?.84:.73;
        dot(X,Y,.106,(j+b)%2 ? red : gold);dot(X-.027,Y-.03,.037,white);
        if(Math.sin(t*3+j+b*2)>.5)dot(X,Y,.065,white);
      }
      c.restore();
    }
    c.translate(0,-.745);c.rotate(Math.sin(t*2)*.09);
    shape("M0-.24L.075-.08L.255-.08L.11.04L.17.22L0 .115L-.17.22L-.11.04L-.255-.08L-.075-.08Z",gold,white,.024);
  } else if(kind==="snowman"){
    shadow();
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.translate(.38,.205);c.rotate(.13*Math.cos(t*3+d));
      shape("M0 0L.45-.29M.31-.20L.30-.39M.32-.2L.52-.18",null,"#894a27",.063);c.restore();
    }
    coat(0,.34,.55,"#fff","#a2cce5");
    for(let i=0;i<3;i++)dot(.03,.25+i*.18,.046,ink);
    c.rotate(-.08+.055*Math.cos(t*2));
    coat(0,-.31,.413,"#fff","#a7cde4");
    shape("M-.41-.058Q0 .055 .4-.058L.43 .075Q.16 .16-.14 .12L-.21 .43L-.39 .38L-.31 .09L-.43 .05Z",red,"#9b1027",.017);
    shape("M-.37-.54Q-.3-.96 .19-.88L.55-.72Q.24-.73 .32-.53Z",red);
    shape("M-.399-.53Q-.08-.63 .37-.54",null,white,.14);coat(.55,-.71,.115,white,"#b6dcf1");
    for(const d of [-1,1])dot(.145*d,-.34,.047,ink);
    shape("M-.03-.297L.325-.21L-.025-.184Z","#ed7312");
    shape("M-.132-.16Q-.022-.057 .109-.14",null,ink,.024);
  } else if(kind==="cane"){
    c.rotate(.34+.08*Math.sin(2.3*t));
    const cane="M-.26 .77V-.49C-.26-.98 .48-.98 .48-.48";
    shape(cane,null,"#b0c9d7",.316);shape(cane,null,white,.285);
    c.setLineDash([.172,.16]);shape(cane,null,red,.277);c.setLineDash([]);
    shape("M-.324 .71V-.46Q-.31-.745-.064-.775",null,"#ffffff99",.042);
    c.translate(-.23,-.02);c.rotate(-.46);
    shape("M0 0L-.06.42L.08.34L.174.45L.10 0L.45.42L.47.26L.61.31L.1-.05Z","#047456",gold);
    shape("M0 0C-.78-.65-.65.57 0 0C.78-.65 .65.57 0 0Z","#0a835d",gold,.03);
    coat(.025,.004,.122,"#ffe689","#ba7211");
  } else if(kind==="sun" || kind==="bloom") {
    c.rotate(.13*t);
    for(let i=0;i<12;i++){c.rotate(pi/6);if(kind==="sun")shape("M0 .67V.88",null,gold,.085);else dot(0,.61,.202,white);}
    coat(0,0,.52,"#ffef83","#f49c18");
  } else if(kind==="leaf"){
    c.rotate(.38+.13*Math.sin(t*2));
    shape("M0 .72Q-1.17 .1 0-.91Q1.17 .1 0 .72","#dd6626",gold,.05);
    shape("M0 .89V-.56M0 .36L.34 .04M0 .15L-.34-.17M0-.15L.22-.35",null,gold,.06);
  }
  c.restore();
}
