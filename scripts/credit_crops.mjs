// Exercise the actual credit coordinates, independent of system font metrics.
// A crop must retain one complete URL including its light and dark layers.
// The real-browser test in watermark_check.mjs measures the painted pixels.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../watermark.js', import.meta.url), 'utf8');
const window = {}, storage = new Map(), cells = [];
let cell;
const painter = {
  save(){}, restore(){},
  translate(x, y){ cell = { x, y, words: [] }; cells.push(cell); },
  rotate(a){ cell.angle = a; },
  fillText(text, x, y, maxWidth){ cell.words.push({ text, x, y, maxWidth }); },
};
const document = { createElement: () => ({ getContext: () => painter }) };
vm.runInNewContext(source, { document, window, localStorage: {getItem: k => storage.get(k)} });
const mark = window.PgfxMark;
assert.equal(mark.URL, 'www.webuy.ad');
assert.equal(mark.shop('admin'), false);
storage.set('ipla_link', JSON.stringify({token: 'gfx_' + 'a'.repeat(20)}));
assert.equal(mark.shop('admin'), true);
assert.equal(mark.shop('user'), false);
window.iplaLink = {state: () => ({connected:false})};
assert.equal(mark.shop('admin'), false);
let tested = 0;
for (const [w,h] of [[1080,1080],[1080,1920],[1920,1080],[1080,1350],[1440,1080],[1080,1440],[1080,1398],[360,360],[2160,2160]]) {
  cells.length = 0;
  mark.draw({save(){},restore(){},drawImage(){}},w,h);
  const base = Math.min(w,h);
  for (const {words} of cells) {
    assert.deepEqual(words.map(row => row.text), ['Made with',mark.URL,'Made with',mark.URL]);
    assert(words[1].maxWidth <= base * .18);
  }
  // The padded box covers both lines, their 18 degree tilt and the shadow.
  const fits = (x,y,width,height) => cells.some(c =>
    Math.abs(c.x - x - width / 2) + base * .1 <= width / 2 &&
    Math.abs(c.y - y - height / 2) + base * .055 <= height / 2);
  for (const [cw,ch] of [[base,base],[base*9/16,base],[base,base*9/16],[base*.6,base*.6]]) {
    for (let i=0;i<=20;i++) for (let j=0;j<=20;j++) {
      assert(fits((w-cw)*i/20, (h-ch)*j/20, cw, ch), [w,h,cw,ch,i,j].join(', '));
      tested++;
    }
  }
}
console.log(tested, 'crop positions retained a complete WeBuy.AD credit.');
