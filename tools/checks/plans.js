/* The spots for the names at the closest, found for real: the page is left to itself with its own worker, and everybody must get a spot in both plans. Then a page that is handed the kept ones must have the very
   same, to the last digit, and what was kept before must be what comes out now. And what if they do not come: the page goes on without an error, with names up; a kept file that was tampered with is not used; and a page
   that never comes to rest is reported, not measured.
     node plans.js http://localhost:8801 390x844 */
const fs=require('fs'),path=require('path'),os=require('os'),kept=require('./kept.js'),{size,open,places,goTo,settle,run,args,count}=require('./lib.js'),[origin,wh]=args;
run(`plans ${wh}`,async fail=>{
  const spots=p=>p.evaluate(()=>{const L=__night.nodes.filter(n=>!n.kids.length);return __night.plans.map(P=>L.map(n=>JSON.stringify([n.name,P.get(n)||null])))}),T0=Date.now(),[w,h]=size(wh);
  const own=await open(origin,'/travel/',[w,h],{plans:'off'}),ms=Date.now()-T0-900,a=await spots(own),none=a.flat().filter(s=>s.endsWith(',null]'));if(none.length)fail(`no spot for ${none.slice(0,5).join(', ')}`); // nothing of ours near the worker
  const before=await open(origin,'/travel/',[w,h],{plans:'keep'}),was=before.plans.kept,b=await spots(before),off=(x,y)=>x.flatMap((S,i)=>S.filter((s,k)=>s!==y[i][k]));let d=off(a,b);if(d.length)fail(`kept and found for real differ for ${d.length}: ${d.slice(0,2).join(' ')}`);
  let third=[];if(!was){const again=await open(origin,'/travel/',[w,h],{plans:'keep'});if(!again.plans.kept)fail('what was found was not kept');third=off(a,await spots(again));if(third.length)fail(`handed over and found for real differ for ${third.length}`)}
  const key=before.plans.keys[0],input=before.plans.input,q=JSON.parse(fs.readFileSync(`${kept.dir}/${key}.json`,'utf8')),dir=fs.mkdtempSync(path.join(os.tmpdir(),'plans-')),lay=q=>{fs.writeFileSync(`${dir}/${key}.json`,JSON.stringify(q));return kept.read(key,input,dir)};
  if(!lay(q))fail('a good file was not used');if(lay({...q,data:q.data.replace(/"x":(-?\d)/,(m,n)=>`"x":${-n||5}`)}))fail('a kept file that was tampered with was used');if(kept.read(key,input.replace(/"W":\d+/,'"W":7'),dir))fail('spots for another screen were used');fs.rmSync(dir,{recursive:true});
  // no worker at all
  const alone=async()=>{  const ctx=await own.context().browser().newContext({viewport:{width:w,height:h},reducedMotion:'reduce',hasTouch:w<900}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/insights|assets\/map\/|assets\/names-/,r=>r.abort());await p.addInitScript(()=>{WebGL2RenderingContext.prototype.drawArrays=()=>{}});
  await p.goto(`${origin}/travel/?globe=live`);await p.waitForFunction(()=>window.__night&&__night.ready,null,{timeout:40000});await p.waitForTimeout(1500);const paris=(await places(p)).find(x=>x[0]==='Paris')[1];await goTo(p,paris,w<900?3600:2300);await p.waitForTimeout(900);
  const r=await p.evaluate(()=>({planned:__night.planned,up:__night.nodes.filter(n=>n.named&&n.o>.9).length}));if(r.planned)fail('planned, without a worker');if(!r.up)fail('without the worker no name is up');for(const e of errs)fail('without the worker: '+e);return r};
  // never at rest, by a reader's clock or by our own
  const restless=async p=>{await p.evaluate(()=>{for(const k of ['claims','marks']){const c=__night[k];if(c)__night[k]=()=>({...c(),sig:String(Math.random())})}});let told='';try{await settle(p)}catch(e){told=e.message}if(!/come to rest/.test(told))fail('a page that never came to rest was taken to be still')};const [r]=await Promise.all([alone(),restless(own),open(origin,'/travel/',[w,h],{still:true}).then(restless)]);
  count({spots:a.flat().length,ms,keptBefore:was});console.log(`  ${wh}: ${a.flat().length} spots found in ${(ms/1000).toFixed(1)} s, the same when handed over${was?' as kept before':''}; without the worker ${r.up} names up`);for(const e of own.errs)fail('error on the page: '+e);
});
