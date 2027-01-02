/* The checks were shared out among several machines: was every one of them done, once, and did it pass? Says so only if
     the list of checks is the one of manifest.json, and nothing was taken from it or put in on the way;
     every machine handed in one book, went through to its end, and ended well; all of them looked at the same commit and the same site, with the browser of browser.json;
     and every check of the list is in the books exactly once, and passed. One that is missing, or there twice, or that nobody knows, is a failure like any other.
   What each machine was to do is not asked of the machines: it is worked out here anew.
     node tally.js folder [--of=8] [--commit=…] [--result=success]     folder: the books (all.js --shard=1/8 --out=…), however deep. --result: what became of the machines, as GitHub has it */
const fs=require('fs'),path=require('path'),{everything,manifest,deal,timed,id}=require('./manifest.js'),{wrong}=require('./browser.js');
function tally(books,{of=8,commit='',result='success'}={}){const bad=[],say=s=>bad.push(s),some=(L,n=12)=>L.slice(0,n).join('; ')+(L.length>n?`; and ${L.length-n} more`:'');
  const rule=everything().map(id),list=Object.keys(manifest().checks),want=new Set(list);
  const a=rule.filter(k=>!want.has(k)),b=list.filter(k=>!rule.includes(k));if(new Set(rule).size!==rule.length)say('the rule names a check twice');if(a.length)say(`not in manifest.json: ${some(a)}`);if(b.length)say(`in manifest.json, and no longer among the checks: ${some(b)}`);
  if(result!=='success')say(`the machines did not all end well: ${result}`);
  const names=[...Array(of)].map((_,k)=>`${k+1}/${of}`),parts=a.length||b.length?null:deal(of).map(p=>new Set(p.map(id))),where=new Map(),failed=[];
  for(const n of names){const c=books.filter(q=>q.shard===n).length;if(c!==1)say(c?`${c} books of ${n}`:`no book of ${n}`)}
  for(const q of books){const n=q.shard||'a book without a number';if(!names.includes(q.shard))say(`${n}: not one of ${of}`);if(!q.done)say(`${n}: did not go through to its end`);const w=wrong(q.browser);if(w)say(`${n}: ${w}`);if(commit&&q.commit!==commit)say(`${n}: looked at ${q.commit||'no commit'}, not at ${commit}`);if(q.pass)say(`${n}: run another way, ${q.pass}`);
    if(q.of!==books[0].of)say(`${n}: not the same site or checks as ${books[0].shard}`);
    for(const j of q.jobs||[]){const k=id(j.args);if(j.status!=='ok'&&j.status!=='failed')continue;where.set(k,[...(where.get(k)||[]),n]);if(j.status==='failed')failed.push([k,n,j]);else if(!(j.ms>0))say(`${k}: passed, and took no time`);const mine=parts?.[names.indexOf(q.shard)];if(mine&&want.has(k)&&!mine.has(k))say(`${k}: done by ${n}, whose it is not`)}}
  const missing=list.filter(k=>!where.has(k)),twice=[...where].filter(([,w])=>w.length>1),unknown=[...where.keys()].filter(k=>!want.has(k)),passed=list.filter(k=>where.get(k)?.length===1&&!failed.some(([f])=>f===k));
  if(missing.length)say(`missing, ${missing.length}: ${some(missing)}`);if(twice.length)say(`done more than once, ${twice.length}: ${some(twice.map(([k,w])=>`${k} (${w.join(', ')})`))}`);if(unknown.length)say(`not on the list, ${unknown.length}: ${some(unknown)}`);if(failed.length)say(`failed, ${failed.length}: ${some(failed.map(([k,n])=>`${k} (${n})`))}`);
  return {bad,failed,expected:list.length,reported:where.size,passed:passed.length,missing:missing.length,twice:twice.length,unknown:unknown.length,good:!bad.length&&passed.length===list.length}}
module.exports={tally};
if(require.main===module){const all=process.argv.slice(2),opt=Object.fromEntries(all.filter(a=>a.startsWith('--')).map(a=>{const i=a.indexOf('=');return [a.slice(2,i),a.slice(i+1)]})),[dir]=all.filter(a=>!a.startsWith('--'));
  const files=fs.existsSync(dir)?fs.readdirSync(dir,{recursive:true}).map(String).filter(f=>f.endsWith('.json')).sort():[],books=[],spoiled=[];for(const f of files)try{books.push(JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')))}catch(e){spoiled.push(`${f} cannot be read: ${e.message}`)}
  const r=tally(books,{of:+(opt.of||8),commit:opt.commit,result:opt.result||'success'});r.bad.unshift(...spoiled);if(spoiled.length)r.good=false;
  const out=['| part | checks | passed | seconds | processor |','|---|---|---|---|---|',...books.sort((a,b)=>String(a.shard)<String(b.shard)?-1:1).map(q=>`| ${q.shard} | ${q.jobs.length} | ${q.jobs.filter(j=>j.status==='ok').length} | ${Math.round(q.ms/1000)} | ${q.processor} |`),'',
    `${r.expected} checks expected: ${r.reported} reported, ${r.passed} passed, ${r.failed.length} failed, ${r.missing} missing, ${r.twice} more than once, ${r.unknown} not on the list`];
  const late=books.flatMap(q=>q.jobs).filter(j=>timed(j.args)&&j.counts);if(late.length)out.push('',`by a reader's clock: ${late.map(j=>`${id(j.args)} ${j.counts.worst!==undefined?`longest frame ${j.counts.worst} ms of 250`:`${j.counts.frames} frames`}${j.alone?', second time, by itself':''}`).join('; ')}`);
  if(r.bad.length)out.push('',...r.bad.map(s=>`- ${s}`));for(const [k,n,j] of r.failed.slice(0,12))out.push(`- ${k} (${n}): ${[j.stopped,...(j.fails||[])].filter(Boolean).slice(0,3).join(' | ').slice(0,400)}`,`    again: ${(j.again||[])[0]||''}`);
  console.log('::group::seconds, and what manifest.json says');for(const q of books)for(const j of q.jobs)console.log(`${q.shard}\t${((j.ms||0)/1000).toFixed(1)}\t${manifest().checks[id(j.args)]}\t${id(j.args)}`);console.log('::endgroup::');
  console.log(out.join('\n'));if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,`### ${r.good?'All of them passed':'Not all is well'}\n\n${out.join('\n')}\n`);
  console.log(`${r.good?'ok':'FAILED'}  tally`);process.exit(r.good?0:1)}
