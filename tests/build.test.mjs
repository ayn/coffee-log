import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {Script} from 'node:vm';
import {execFileSync} from 'node:child_process';

execFileSync(process.execPath,['build.mjs']);
const read = file => readFileSync(file,'utf8');
const site=read('site/index.html');
const offline=read('preview.html');
const source=JSON.parse(read('coffees.json'));

test('both versions include the same valid coffee records and executable scripts',()=>{
 for(const html of [site,offline]){
  const payload=html.match(/type="application\/json">([\s\S]+?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(payload),source);
  new Script(html.split('<script>')[1].split('</script>')[0]);
 }
 assert(source.length);
 for(const c of source){
  assert.ok(c.recordMonth>=1&&c.recordMonth<=12);
  for(const n of c.brewMonths??[])assert.ok(Number.isInteger(n)&&n>=1&&n<=12);
  assert(!('evidence' in c));
 }
});
test('the web build resolves all fonts and the offline copy embeds them',()=>{
 const files=Array.from(site.matchAll(/url\(\/(fonts\/[^)]+)\)/g),m=>m[1]);
 assert.equal(files.length,4);
 for(const f of files)assert(existsSync('site/'+f));
 assert.equal(offline.match(/data:font\/woff2;base64/g).length,files.length);
 assert(!offline.includes('url(fonts/'));
});

test('both HYUNAH calendars are complete and brewed once per slot',()=>{
 const calendar=source.filter(c=>c.year===2026&&c.calendar);
 const slots=new Set();
 for(const [track,total] of [['clean',15],['processed',10]]){
  for(let n=1;n<=total;n++)slots.add('https://hyunah.club/advent2026-'+track+'-'+n);
 }
 for(const coffee of calendar){
  assert.ok(slots.delete(coffee.calendar),coffee.coffee);
  assert.ok(coffee.brewMonths?.includes(12)||coffee.month===12);
  assert.ok(coffee.process && coffee.variety && coffee.origin);
 }
 assert.equal(slots.size,0);
});

test('the 2026 Aviary season has one record per regular release',()=>{
 const season=source.filter(c=>c.release?.startsWith('Aviary 2026 season #'));
 assert.deepEqual(season.map(c=>Number(c.release.split('#')[1])).sort((a,b)=>a-b),
  Array.from({length:12},(_,i)=>22+i));
 assert.equal(season.filter(c=>c.calendar).length,1);
 assert.equal(season.filter(c=>c.status==='On the way').length,3);
});
