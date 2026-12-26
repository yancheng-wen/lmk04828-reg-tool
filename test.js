const assert = require('node:assert/strict');
const fs = require('node:fs');
const convert = require('./converter');
for (const bad of ['', '0x00009', 'R4 0x000300','WAIT 1','800010','200000','000001\nbad']) {
  assert.throws(()=>convert(bad));
}
const sample = fs.readFileSync(__dirname+'/ui.js','utf8').match(/'([0-9A-F ]{900,})'/)[1].split(' ');
assert.equal(sample.length,131);
const texts = [sample.join('\n'),'R0 (INIT)\t0x000090\r\nR0 0x000010 # reset','010078',...process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'))];
for(const text of texts){
  const expected = text.trim().split('\n').map(l=>l.match(/[0-9A-F]{6}/)[0]);
  const {files} = convert(text);
  for (const name of ['lmk_rom.v','lmk_case.v','lmk04828_ctrl.v']) {
    assert.deepEqual([...files[name].matchAll(/24'h([A-F0-9]{6})/g)].slice(0,-1).map(m=>m[1]),expected);
  }
  assert.deepEqual(files['profile.hex'].trim().split('\n'),expected);
  assert.deepEqual(files['registers.csv'].trim().split('\n').slice(1).map(l=>l.slice(-6)),expected);
}
console.log('Passed',texts.length,'profiles');

