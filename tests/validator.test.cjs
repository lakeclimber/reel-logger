// Dependency-free regression harness for the actual inline script.
// Simulates DOM state and local file content; does not claim browser layout testing.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1],sample=fs.readFileSync(path.join(__dirname,'../docs/sample-observations.csv'),'utf8');
class Element{constructor(tag=''){this.tag=tag;this.value='';this.textContent='';this.className='';this.children=[];this.disabled=false;this.attrs={};this.handlers={};this.files=[]}setAttribute(k,v){this.attrs[k]=v}append(e){this.children.push(e)}replaceChildren(){this.children=[]}addEventListener(e,h){this.handlers[e]=h}click(){if(this.tag==='a')download.name=this.download;else if(!this.disabled)this.onclick?.()}remove(){}}
const elements={};for(const id of ['data','result','chart','gaps','report','import','run','bad','reset'])elements[id]=new Element();elements.data.value=sample.trim();const download={};const body=new Element('body');const document={querySelector:s=>elements[s.slice(1)],createElementNS:(_,tag)=>new Element(tag),createElement:tag=>new Element(tag),body};
vm.runInNewContext(code,{document,Blob,URL:{createObjectURL:b=>{download.blob=b;return 'blob:local'},revokeObjectURL(){}},setTimeout:()=>{}});
const e=elements,click=id=>e[id].click(),count=tag=>e.chart.children.filter(x=>x.tag===tag).length;
async function importFile(value,size=Buffer.byteLength(value)){e.import.files=[{size,text:async()=>value}];await e.import.handlers.change()}
(async()=>{
assert.match(e.result.textContent,/PASS · 5 observations · 1 retained gap\(s\) · latest 238 views/);
assert.equal(count('circle'),5);assert.equal(count('line'),3);assert.match(e.gaps.children[0].textContent,/\+44 observed/);console.log('PASS: sample observations, gap and disconnected plot');
assert.equal(sample,'minute,views\n0,100\n1,125\n2,166\n7,210\n8,238\n');assert.match(html,/href="sample-observations.csv" download/);await importFile(sample);assert.match(e.result.textContent,/PASS · 5/);console.log('PASS: sample file matches and import handler validates');
click('report');const txt=await download.blob.text();assert.equal(download.name,'reel-validation-report.txt');assert.match(txt,/Minute 2 to 7: 5 min, observed increase 44/);assert.match(txt,/minute,views\n0,100\n1,125\n2,166\n7,210\n8,238/);console.log('PASS: report download payload exact');
e.data.value='minute,views\n0,10\n4,20';e.data.handlers.input();assert(e.report.disabled);assert.match(e.result.textContent,/Input changed/);assert.equal(count('circle'),0);click('run');assert.match(e.result.textContent,/PASS · 2 observations · 1 retained gap/);assert.equal(count('line'),0);console.log('PASS: invalidation and gap after edit');
click('bad');assert.match(e.result.textContent,/REVIEW · Row 5: cumulative views decreased/);assert(e.report.disabled);assert.equal(count('circle'),0);click('reset');assert.match(e.result.textContent,/latest 238 views/);assert(!e.report.disabled);console.log('PASS: reversal rejection/reset');
await importFile('minute,views\n0,20\n1,10');assert.match(e.result.textContent,/cumulative views decreased/);assert(e.report.disabled);await importFile('minute,views\n0,10\n0,20');assert.match(e.result.textContent,/not strictly ascending/);console.log('PASS: invalid imported counts and duplicate timestamp');
await importFile('x',100001);assert.match(e.result.textContent,/100 KB/);assert(e.report.disabled);assert.equal(e.data.value,'');console.log('PASS: oversize import does not preserve stale accepted data');
await importFile('minute,views\r\n0,100\r\n3,110\r\n4,112\r\n');assert.match(e.result.textContent,/PASS · 3 observations · 0 retained/);assert.equal(count('line'),2);console.log('PASS: CRLF and boundary at 3 minutes');
let resolveDelayed;e.import.files=[{size:20,text:()=>new Promise(r=>resolveDelayed=r)}];const pending=e.import.handlers.change();click('reset');resolveDelayed('minute,views\n0,0\n1,1');await pending;assert.match(e.result.textContent,/latest 238 views/);console.log('PASS: delayed file read cannot overwrite newer reset');
assert(!/\b(fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/.test(code));console.log('PASS: no network transport in inline source');
console.log('ALL 10 REGRESSION CHECK GROUPS PASS')
})().catch(e=>{console.error(e);process.exitCode=1})
