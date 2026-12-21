import { shopCopy } from '../../motion/shop-offer.js';
import newYear from './ny27.mjs';
import christmas from './christmas26.mjs';
export const releases = [...christmas, ...newYear];

const shop = new Intl.DateTimeFormat('en-CA', { timeZone:'America/Los_Angeles', year:'numeric', month:'2-digit', day:'2-digit' });
function day(ms) {
  const d = Object.fromEntries(shop.formatToParts(ms).map(({type,value}) => [type,value]));
  return d.year + d.month + d.day;
}

// Only the linked iPhones LA reader requests this campaign. Preview two
// days ahead for review. The shop checks the date again at claim time.
export function holidayQueue(regular, origin, now) {
  const today = day(now);
  if (today < '20261219' || today > '20270103') return regular;
  const last = day(now + 2 * 86400000);
  const asset = x => ({ ...x, url:origin + '/assets/offerup-ny27/' + x.filename });
  const rows = releases.filter(r => r.date >= today && r.date <= last && shopCopy(r.texts)).sort((a,b)=>a.date.localeCompare(b.date)).map(r => {
    const {id,date,name,products,texts,pair_id,image,video,frame} = r;
    const due = date.slice(0,4)+'-'+date.slice(4,6)+'-'+date.slice(6)+'T08:00:00Z';
    const roles = ['headline','tag','points','cta','message','business','area','sticker'];
    return { id: 'ad_ipla27'+id, pair_id, category:'phones', kind:'video', source:'studio',
      title:'iPhones LA · ' + name, products, texts:texts.map((text,i)=>({role:roles[i],text})),
      image:{...asset(image), format:'jpg', frame}, video:asset(video),
      fresh:true, autopost:true, created:due, repost_days:0,
      post:{slot_id:'ipla-ny27-'+date+'-'+id, due_at:due, next_at:null, round:1} };
  });
  return today < '20261225' ? [...rows,...regular] : rows;
}
