/* What the checks share: a browser, a page with the globe ready, and a way to say how it went. They need Playwright with Chromium.
   The earth itself is not painted, which makes no difference to the names, and lets a check run several times faster. */
const {chromium}=require('playwright');
let browser=null;
const size=s=>s.split('x').map(Number);

async function open(origin,path,[w,h],{calm=true,paint=false,touch=w<900}={}){
  browser??=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const context=await browser.newContext({viewport:{width:w,height:h},reducedMotion:calm?'reduce':'no-preference',hasTouch:touch}),page=await context.newPage();
  page.errs=[];page.on('pageerror',e=>page.errs.push(e.message));
  await page.route(paint?/insights/:/insights|assets\/map\//,r=>r.abort());
  if(!paint)await page.addInitScript(()=>{WebGL2RenderingContext.prototype.drawArrays=()=>{}});
  await page.addInitScript(()=>{ // how much of an element there is to see, with everything it is in
    window.eff=e=>{let k=1;for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||x===e&&c.visibility==='hidden')return 0;k*=+c.opacity;const f=/opacity\(([\d.]+)\)/.exec(c.filter);if(f)k*=+f[1]}return k}});
  await page.goto(`${origin}${path}?globe=live&n=${Math.random()}`);
  if(path==='/travel/'){
    await page.waitForFunction(()=>window.__night&&__night.ready,null,{timeout:40000});
    await page.waitForFunction(()=>__night.planned,null,{timeout:60000}); // the spots for the names at the closest: see names-*.js
  }
  await page.waitForTimeout(900);return page;
}
/* Every place, from the page itself. */
const places=page=>page.evaluate(()=>__night.nodes.filter(n=>!n.kids.length).map(n=>[n.name,[...n.v]]));
/* Brings a place to the middle with the earth R pixels in radius, and waits until nothing moves any more. */
async function goTo(page,v,R){
  await page.evaluate(([v,R])=>{const N=__night;N.visit({kids:[0],v,h:99,n:1});N.zT=Math.max(1.03,R/N.base)},[v,R]);await page.waitForTimeout(350);await settle(page);
}
const settle=page=>page.evaluate(async()=>{let was='';const t=performance.now();for(;;){const is=__night.claims().sig;if(is===was&&!__night.busy||performance.now()-t>7000)return;was=is;await new Promise(r=>setTimeout(r,__night.cam.R<7000?450:200))}});
/* Runs a check, says "ok" or "FAILED" on its last line, and leaves with 1 if it failed or broke down. */
const run=(name,check)=>{
  const fails=[],fail=s=>{fails.push(s);if(fails.length<=12)console.log('  '+s)};
  check(fail).then(()=>fails.length,e=>{console.log('  stopped: '+e.message.slice(0,300));return -1}).then(async n=>{console.log(`${n?'FAILED':'ok'}  ${name}${n>0?`: ${n}`:''}`);await browser?.close();process.exit(n?1:0)});
};
module.exports={size,open,places,goTo,settle,run};
