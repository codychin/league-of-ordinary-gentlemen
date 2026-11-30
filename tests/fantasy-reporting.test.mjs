import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import {fantasyReporting,fantasyNewsroom} from '../lib/fantasy-reporting.mjs';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');

test('Fantasy uses the published matchup title, author, text and scores',async()=>{
 const sample=fantasyReporting[0];
 const recaps=JSON.parse(await read('data/matchup-recaps.json'));
 const source=recaps.find(row=>row.edition==='loog'&&row.season===2026&&row.week===10&&row.teamIds.join(',')==='5,8');
 assert.ok(source);
 assert.equal(sample.title,source.headline);
 assert.equal(sample.writer,source.writer);
 assert.ok(source.body.includes(sample.excerpt));
 assert.deepEqual(sample.receipt.map(row=>Number(row.split(' ').at(-1))),source.source.scores.map(row=>row.points));
});
test('Fantasy shows the verified Autopsy text without a live provider call',async()=>{
 const sample=fantasyReporting[1];
 const {loog}=JSON.parse(await read('data/week10-autopsies.json'));
 const source=loog.findings[0];
 assert.equal(loog.status,'FINAL');
 assert.equal(sample.title,source.title);
 assert.equal(sample.writer,source.writer);
 assert.equal(sample.excerpt+' '+sample.fullExcerpt,source.body);
});
test('The actual Route 22 dispatch and six author portraits are represented without invented bylines',async()=>{
 const sample=fantasyReporting[2],source=await read('app/articles/data.js'),writers=await read('app/articles/writers.js');
 const row=source.split('\n').find(line=>line.startsWith("'route-22-phones':"));
 assert.ok(row.includes(sample.title)&&row.includes(sample.excerpt));
 assert.match(writers,/'route-22-phones':'pike'/);
 assert.deepEqual(fantasyNewsroom.map(([key])=>key),['kells','gannon','pike','crane','sorrell','march']);
});
