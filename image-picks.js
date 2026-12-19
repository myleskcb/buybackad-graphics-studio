import { productFrame } from './motion/product-frames.js';

const $ = id => document.getElementById(id);
const key = 'webuy.image-picks.v1';
let items = [], names = {}, list = [], votes = {}, current, generation = 0, ready = false, adMode = false;
const history = [], cache = new Map();
const isNew = row => ['new','reference'].includes(row.kind);
const title = row => row.label || row.id.replace(/^(photo|ground|ph|qs)-/, '').replace(/\.(webp|jpg|png)$/i, '')
  .replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase());
const rating = row => votes[row.id]?.rev === row.rev ? votes[row.id].vote : '';
const reviewed = () => items.filter(rating);
const browsing = () => $('scope').value === 'voted';
const matches = row => ({new: isNew(row), all: true, used: row.uses.length, voted: rating(row)})[$('scope').value];
const prefs = () => ({scope: $('scope').value, group: $('group').value, at: current?.id});
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({votes, ...prefs(), undo: history.slice(-30)}));
    $('saved').textContent = 'Saved on this device';
  } catch {
    $('saved').textContent = 'Session only';
    $('note').textContent = 'Browser storage is unavailable. Export your picks before closing this tab.';
  }
}
function populate(group = '', at) {
  const pool = items.filter(matches);
  const groups = [...new Set(pool.flatMap(row => row.groups))].sort((a,b) => names[a].localeCompare(names[b]));
  $('group').replaceChildren(new Option('All categories',''), ...groups.map(id => new Option(names[id], id)));
  if (groups.includes(group)) $('group').value = group;
  list = pool.filter(row => !$('group').value || row.groups.includes($('group').value));
  show(list.find(row => row.id === at) || list.find(row => browsing() || !rating(row)));
}
function link(text, href) {
  if (!href) return document.createTextNode(text);
  const a = document.createElement('a');
  a.textContent = text; a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
  return a;
}
// Keep a short window of decoded photos. Evict both the canvas and original outside that window.
function load(row) {
  if (!cache.has(row.id)) {
    const img = new Image();
    img.alt = title(row); img.src = '/' + row.file + '?v=' + row.rev;
    const result = img.decode().then(() => {
      const frame = productFrame(row.id, img);
      frame.setAttribute('aria-label', title(row));
      return {frame, w: img.naturalWidth, h: img.naturalHeight};
    }).catch(() => { cache.delete(row.id); return null; });
    cache.set(row.id, result);
  }
  return cache.get(row.id);
}
function neighbors(row) {
  const strip = $('strip'), index = list.indexOf(row);
  const start = Math.max(0, Math.min(list.length - 7, index - 2));
  const windowRows = row ? list.slice(start, start + 7) : [];
  for (const id of cache.keys()) if (!windowRows.some(r => r.id === id)) cache.delete(id);
  strip.replaceChildren();
  for (const entry of windowRows) {
    const button = document.createElement('button');
    button.setAttribute('aria-current', String(row === entry));
    button.setAttribute('aria-label', [title(entry), rating(entry)].filter(Boolean).join(' · '));
    button.title = title(entry);
    button.onclick = () => show(entry);
    const tile = document.createElement('canvas');
    tile.width = tile.height = 180;
    button.append(tile);
    load(entry).then(result => {
      if (!result || !button.isConnected) return;
      const { frame } = result;
      const w = frame.naturalWidth || frame.width, h = frame.naturalHeight || frame.height, scale = 178 / Math.max(w,h);
      tile.getContext('2d').drawImage(frame, (180 - w * scale) / 2, (180 - h * scale) / 2, w * scale, h * scale);
    });
    if (rating(entry)) {
      const badge = document.createElement('b');
      badge.className = rating(entry); badge.textContent = rating(entry) === 'keep' ? '✓' : '×'; button.append(badge);
    }
    strip.append(button);
  }
}
function count() {
  const done = list.filter(rating), kept = done.filter(r => rating(r) === 'keep').length;
  $('count').textContent = done.length + ' of ' + list.length + ' reviewed';
  $('progress').max = list.length || 1; $('progress').value = done.length;
  $('tally').textContent = kept + ' kept · ' + (done.length - kept) + ' rejected';
  $('export').disabled = !reviewed().length;
  $('undo').disabled = !history.length;
}
async function show(row, inAd = false) {
  const ticket = ++generation;
  current = row; ready = false; adMode = inAd;
  $('error').textContent = '';
  $('keep').disabled = $('reject').disabled = $('zoom').disabled = true;
  $('skip').disabled = !row;
  $('next').hidden = !!row;
  $('mode').hidden = !row?.uses.length;
  document.querySelector('.votes').hidden = !row;
  document.querySelector('.tools').hidden = !row;
  $('product').textContent = row?.groups.includes('grounds') ? 'Scene' : 'Product';
  $('product').setAttribute('aria-pressed', String(!inAd));
  $('ad').setAttribute('aria-pressed', String(inAd));
  $('viewer').textContent = row ? 'Loading…' : '';
  if (!row) {
    const mark = document.createElement('b');
    mark.textContent = list.length ? '✓' : '–';
    $('viewer').append(mark);
  }
  $('info').textContent = ''; $('credit').replaceChildren();
  count(); save();
  if (!row) {
    $('category').textContent = list.length ? 'Complete' : 'Start reviewing';
    $('label').textContent = list.length ? 'All caught up' : 'No picks here yet';
    $('info').textContent = list.length ? 'Export all your votes or revisit them under Reviewed.' : 'Switch collections to pick images.';
    $('next').textContent = $('scope').value === 'all' && !$('group').value ? 'Revisit my picks' : 'Review the whole library';
    neighbors(null); return;
  }
  $('category').textContent = names[$('group').value || row.groups[0]] + (rating(row) ? (rating(row)==='keep' ? ' · Kept' : ' · Rejected') : '');
  $('label').textContent = title(row).replace(' · ', ' ·\u00a0');
  const credit = row.credit;
  if (credit) {
    $('credit').append(link(credit.artist || 'Source', credit.page));
    if (credit.license) $('credit').append(' · ',link(credit.license, credit.terms));
    if (isNew(row)) $('credit').append(' · ', link('Credits', '/credits.html'));
  }
  const product = load(row);
  neighbors(row);
  const result = await product;
  if (generation !== ticket) return;
  if (!result) {
    $('viewer').textContent = 'Photo unavailable';
    $('error').textContent = 'Skip this image or tap its thumbnail to retry.'; return;
  }
  const {frame,w,h} = result;
  const status = row.kind === 'reference' ? 'Review only' : row.uses.length ? row.uses.length + (row.uses.length===1?' ad':' ads') : 'Library';
  $('info').textContent = [w + ' × ' + h, status, row.kind === 'illustration' ? 'Illustration' : '', Math.max(w,h) < 800 ? 'Low resolution' : ''].filter(Boolean).join(' · ');
  let display = frame;
  if (inAd) {
    const ad = new Image();
    ad.alt = title(row) + ' in a sample ad';
    ad.src = '/assets/recipe-stills/' + row.uses[0] + '.webp?v=' + row.rev;
    try { await ad.decode(); display = ad; }
    catch { if (generation === ticket) { $('error').textContent = 'Ad preview unavailable. Return to the photo to vote.'; $('viewer').textContent = ''; } return; }
    if (generation !== ticket) return;
  }
  $('viewer').replaceChildren(display);
  ready = true;
  $('keep').disabled = $('reject').disabled = $('zoom').disabled = false;
}
function advance() {
  if (!current) return;
  const i = list.indexOf(current);
  const next = [...list.slice(i+1),...list.slice(0,i)].find(row => browsing() || !rating(row));
  show(next || (browsing() || !rating(current) ? current : undefined));
}
function choose(vote) {
  if (!current || !ready) return;
  history.push({...prefs(), previous: rating(current)});
  votes[current.id] = {vote, rev: current.rev};
  advance();
}
function undo() {
  const last = history.pop();
  if (!last) return;
  const item = items.find(i => i.id === last.at);
  if (last.previous) votes[last.at] = {vote:last.previous, rev:item.rev};
  else delete votes[last.at];
  $('scope').value = last.scope;
  populate(last.group,last.at);
}
function download() {
  const cell = value => '"' + String(value || '').replace(/^([\s]*[+=@-])/, "'$1").replaceAll('"','""') + '"';
  const rows = reviewed().map(row => [row.id, row.rev, rating(row), title(row), row.groups.join('|'), row.kind, row.file,
    row.aliases?.join('|'), row.uses.join('|'), row.credit?.page, row.credit?.license]);
  rows.unshift(['id','revision','vote','label','categories','kind','file','aliases','recipes','source','license']);
  const blob = new Blob(['\uFEFF' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n'], {type:'text/csv;charset=utf-8'});
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = 'WeBuy-image-picks-' + (rows.length - 1) + '.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function zoom() {
  if (!ready) return;
  $('large').append($('viewer').firstElementChild);
  $('dialog').showModal();
}
$('dialog').onclose = () => $('viewer').append(...$('large').children);
$('close').onclick = () => $('dialog').close();
$('zoom').onclick = $('viewer').onclick = zoom;
$('backdrop').onclick = () => {
  const dark = $('stage').classList.toggle('dark');
  $('dialog').classList.toggle('dark', dark);
  $('backdrop').setAttribute('aria-pressed', String(dark));
};
$('product').onclick = () => show(current);
$('ad').onclick = () => show(current,true);
$('keep').onclick = () => choose('keep');
$('reject').onclick = () => choose('reject');
$('skip').onclick = advance;
$('undo').onclick = undo;
$('export').onclick = download;
$('next').onclick = () => {
  $('scope').value = $('scope').value === 'all' && !$('group').value ? 'voted' : 'all';
  populate();
};
$('scope').onchange = () => { $('scope').blur(); populate(); };
$('group').onchange = () => { $('group').blur(); populate($('group').value); };
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'SELECT' || $('dialog').open || e.altKey || e.metaKey || e.ctrlKey) return;
  const action = {ArrowLeft:'reject', x:'reject', ArrowRight:'keep', k:'keep', z:'undo', s:'skip'}[e.key];
  if (action) { e.preventDefault(); if (!e.repeat) $(action).click(); }
});
// A category link opens the short queue even when the last session was in a different collection.
function openLink() {
  const group = location.hash.slice(1);
  if (!items.length || (group !== 'new' && !Object.hasOwn(names, group))) return false;
  $('scope').value = group === 'new' || items.some(row => isNew(row) && row.groups.includes(group)) ? 'new' : 'all';
  window.history.replaceState(null, '', location.pathname + location.search);
  populate(group === 'new' ? '' : group);
  return true;
}
window.addEventListener('hashchange', openLink);
window.addEventListener('storage', event => {
  if (event.key !== key || !event.newValue || !items.length) return;
  const saved = JSON.parse(event.newValue);
  if (JSON.stringify(saved.votes) === JSON.stringify(votes)) return;
  votes = saved.votes;
  history.length = 0;
  history.push(...saved.undo);
  count();
  neighbors(current);
});
async function start() {
  const data = await fetch('/assets/image-picks.json', {cache:'no-cache'});
  if (!data.ok) throw Error('Catalog unavailable');
  ({items,names} = await data.json());
  let state;
  try { state = JSON.parse(localStorage.getItem(key)); } catch {}
  votes = state?.votes || {};
  history.push(...(state?.undo || []).filter(h => items.some(i => i.id===h.at && rating(i))));
  if (openLink()) return;
  $('scope').value = state?.scope || 'new';
  populate(state?.group,state?.at);
}
start().catch(() => { $('viewer').textContent = 'Unable to open the image library.'; $('error').textContent = 'Reload the page to retry.'; });
