/* What the checks share: a browser, a page with the globe ready, and a way to say how it went. They need Playwright with Chromium.
   The earth itself is not painted, which makes no difference to the names, and lets a check run several times faster.
   After the plain arguments each takes:
     --clock=real     wait as a reader would. Else labels, taps and regions run on a clock of their own (clock.js), since all they look at is how things come to rest
     --plans=fresh    work the spots for the names out again; --plans=off leaves the page's worker quite alone (see kept.js)
     --case=Himeji    that place only, and --lead=2 the two views before it as well, as they were in the full run
     --near=Himeji|Kobe   only these, of all there are
     --record=file    everything that was measured, view by view: see equal.js */
const {chromium}=require('playwright'),fs=require('fs'),kept=require('./kept.js'),clock=require('./clock.js');
const all=process.argv.slice(2),args=all.filter(a=>!a.startsWith('--')),opt=Object.fromEntries(all.filter(a=>a.startsWith('--')).map(a=>{const i=a.indexOf('=');return i<0?[a.slice(2),'1']:[a.slice(2,i),a.slice(i+1)]}));
let browser=null;const T0=Date.now(),report={plans:{fresh:0,kept:0,keys:[]},counts:{},fails:[],repro:[]},views=[];
const size=s=>s.split('x').map(Number),real=()=>opt.clock==='real';

async function open(origin,path,[w,h],{calm=true,paint=false,touch=w<900,still=false,plans=opt.plans||'keep',crowd=0,even=still&&!real()}={}){ // still: on the clock of its own, unless --clock=real
  browser??=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const context=await browser.newContext({viewport:{width:w,height:h},reducedMotion:calm?'reduce':'no-preference',hasTouch:touch}),page=await context.newPage();
  page.errs=[];page.on('pageerror',e=>page.errs.push(e.message));
  await page.route(paint?/insights/:/insights|assets\/map\//,r=>r.abort());
  if(still&&!real())await page.route(/globe-[^/]*\.webp/,r=>r.fulfill({contentType:'image/webp',body:Buffer.from('UklGRkAAAABXRUJQVlA4IDQAAAAQAwCdASpAACAAPm02l0ikIyIhJAgAgA2JaQAAH2A8tGAA/vT0P/dJ+p/ov+qqevv0AAAA','base64')})); // the pictures of an earth that is not painted: a speck will do
  if(!paint)await page.addInitScript(()=>{WebGL2RenderingContext.prototype.drawArrays=()=>{}});
  await page.addInitScript(()=>{ // how much of an element there is to see, with everything it is in
    window.eff=e=>{let k=1;for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||x===e&&c.visibility==='hidden')return 0;k*=+c.opacity;const f=/opacity\(([\d.]+)\)/.exec(c.filter);if(f)k*=+f[1]}return k}});
  if(crowd)await crowded(page,crowd);await plansFor(page,crowd?'off':plans);
  await page.goto(`${origin}${path}?globe=live&n=${Math.random()}`);
  if(path==='/travel/'){
    await page.waitForFunction(()=>window.__night&&__night.ready,null,{timeout:40000});
    if(!crowd)await page.waitForFunction(()=>__night.planned,null,{timeout:90000}); // the spots for the names at the closest: see names-*.js
  }
  if(even)await page.evaluate(()=>{if(window.__night)__night.tiles.asked=true}); // the list of the sharper pictures, which are not painted here, is not asked for: it would wake the page at a moment of its own, and two runs of one version would come to rest apart
  if(!still||real())await page.waitForTimeout(900);else{await page.evaluate(()=>{const ask=window.fetch;window.fetch=(u,...a)=>/assets\/map\//.test(u.url||u)?Promise.reject(new TypeError('refused')):ask(u,...a)}); // refused above too, but by the network, which does not wait for this clock
    await page.evaluate(`(${clock})().then(c=>{window.sim=c;return c.run(900)})`);page.still=true}
  return page;
}
/* A cluster far more crowded than any there is: the first N places of the list are put within half a degree of one another, and the spots for the closest never arrive. */
const CROWD=[23,8],crowded=async(page,N)=>{await page.route(/assets\/names-/,r=>r.abort());
  await page.route(/\/travel\/\?/,async r=>{const q=await r.fetch();let i=0;const body=(await q.text()).replace(/<li data-at="[^"]*">/g,s=>{if(i>=N)return s;const a=i*2.39996,d=.46*Math.sqrt((i+.5)/N);i++;return `<li data-at="${(CROWD[0]+d*Math.sin(a)).toFixed(3)},${(CROWD[1]+d*Math.cos(a)).toFixed(3)}">`});if(i<N)throw Error('too few places to move');r.fulfill({response:q,body})})};
const plansFor=async(page,how=opt.plans||'keep')=>{page.plans=await kept.install(page,how,page.context().browser().version());(report.logs??=[]).push(page.plans);return page.plans};
/* Every place, from the page itself. */
const places=page=>page.evaluate(()=>__night.nodes.filter(n=>!n.kids.length).map(n=>[n.name,[...n.v]]));
/* The clock of clock.js, fades and all, for a page that is already up: from here on time passes only while the check waits (page.waitForTimeout), or while something it has put into the page does (during).
   What the page has sent for comes by the real clock all the same, and a second here may be over sooner than a file is there: so first the earth drawn without WebGL (soft) has to have come, as it has on the real clock by then. Should it come just after
   somebody has pressed the +, the flight to the nearest place is given up for what is under the middle then, which may be open sea: so it is for a reader too, when the file is late by just so much. */
const quick=async(page,soft)=>{if(soft)await page.waitForSelector('#soft',{state:'attached',timeout:30000});await page.evaluate(()=>{if(window.__night?.tiles)__night.tiles.asked=true;const ask=window.fetch;window.fetch=(u,...a)=>/assets\/map\//.test(u.url||u)?Promise.reject(new TypeError('refused')):ask(u,...a)});
  await page.evaluate(`(${clock})(true).then(c=>{window.sim=c})`);page.quick=true;page.waitForTimeout=ms=>page.evaluate(ms=>sim.run(ms),ms);return page};
/* What is about movement, or about waiting for it, is seen once of each kind by a reader's clock as well, on the page as it is painted; and so are fans.js, which measures how long a frame takes, and pinch.js. front.js sees to its own: the first page of "live". */
const WALL=['still 390x844 Kansai','zoom 390x844 soft light 0/4'],wall=(file,args)=>real()||['fans','pinch'].includes(file)||WALL.includes([file,...args].join(' '));
/* The earth painted without WebGL takes the processor a whole frame's time, and nothing but the picture comes of it. Here it is left out, as it is with WebGL. */
const unpainted=page=>page.route(/globe-soft-\d+\.js/,async r=>{const q=await r.fetch(),t=await q.text(),at='function rows(buf,w,h,k,cam,y0,y1){';if(t.split(at).length!==2)throw Error('globe-soft.js does not paint where it did: see unpainted in lib.js');await r.fulfill({response:q,body:t.replace(at,at+'return;')})});
const during=(page,f,arg)=>page.quick?page.evaluate(`sim.during(()=>(${f})(${JSON.stringify(arg)}))`):page.evaluate(f,arg);
/* Time passes, on whichever clock the page has. */
const wait=(page,ms)=>page.still?page.evaluate(ms=>sim.run(ms),ms):page.waitForTimeout(ms);
/* Brings a place to the middle with the earth R pixels in radius, and waits until nothing moves any more. */
async function goTo(page,v,R){
  await page.evaluate(([v,R])=>{const N=__night;N.visit({kids:[0],v,h:99,n:1});N.zT=Math.max(1.03,R/N.base)},[v,R]);await wait(page,350);await settle(page);
}
/* Until nothing moves. What never comes to rest cannot be measured, and that is a failure of its own. */
const settle=async page=>{const ok=await page.evaluate(async still=>{if(still)return sim.settle();let was='';const t=performance.now();for(;;){const is=__night.claims().sig;if(is===was&&!__night.busy)return true;if(performance.now()-t>7000)return false;was=is;await new Promise(r=>setTimeout(r,__night.cam.R<7000?450:200))}},!!page.still);if(!ok)throw Error('it did not come to rest in 7 seconds')};
/* Which of a check's cases to look at: every one of its part, or the one asked for. */
const mine=(list,i0,of,nameOf)=>{const near=opt.near&&opt.near.split('|'),L=list.map((x,i)=>[i,x]).filter(([i,x])=>i%of===i0&&(!near||near.includes(nameOf(x).split('@')[0])));if(!opt.case)return L;const k=L.findIndex(([,x])=>nameOf(x)===opt.case);if(k<0)throw Error(`there is no ${opt.case} in this part`);return L.slice(Math.max(0,k-(+opt.lead||0)),k+1)};
const again=(name,file,from)=>`node ${file?`tools/checks/${file}.js`:require('path').relative(process.cwd(),process.argv[1])} ${(from||all).filter(a=>!/^--(case|lead|record)/.test(a)).map(a=>/[^\w./:=,-]/.test(a)?JSON.stringify(a):a).join(' ')} --case=${JSON.stringify(name)} --lead=1`;
const record=v=>{if(opt.record)views.push(v)},count=o=>Object.assign(report.counts,o);
function finish(name,n,why){report.ms=Date.now()-T0;report.name=name;report.ok=!n;report.clock=real()?'real':'own';if(why)report.stopped=why;for(const l of report.logs||[]){report.plans.fresh+=l.fresh||0;report.plans.kept+=l.kept||0;for(const k of l.keys||[])if(!report.plans.keys.includes(k.slice(0,12)))report.plans.keys.push(k.slice(0,12))}delete report.logs;
  for(const r of [...new Set(report.repro)].slice(0,3))console.log('  again: '+r);
  if(opt.record)fs.writeFileSync(opt.record,JSON.stringify({name,views}));if(process.env.CHECKS_REPORT)fs.writeFileSync(process.env.CHECKS_REPORT,JSON.stringify(report))}
/* Runs a check, says "ok" or "FAILED" on its last line, and leaves with 1 if it failed or broke down. fail(what, place) also says how to see just that again. */
const run=(name,check)=>{
  const fails=[],fail=(s,at)=>{fails.push(s);report.fails.push(s);if(at)report.repro.push(again(at));if(fails.length<=12)console.log('  '+s)};
  let why;check(fail).then(()=>fails.length,e=>{why=e.message.slice(0,300);console.log('  stopped: '+why);if(now.at)report.repro.push(again(now.at));return -1}).then(async n=>{finish(name,n,why);console.log(`${n?'FAILED':'ok'}  ${name}${n>0?`: ${n}`:''}`);await browser?.close();process.exit(n?1:0)});
};
const now={at:null}; // the case in hand, for when a check breaks down in the middle of it
module.exports={again,size,open,quick,during,wall,unpainted,places,goTo,settle,wait,run,args,opt,mine,record,count,plansFor,finish,report,now,crowded,CROWD};
