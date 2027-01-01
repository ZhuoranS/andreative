/* A cluster far more crowded than any there is: so many real places, with their names and drawings, are put within half a degree of one another, and the spots for the closest never
   arrive, so that the names look for room by themselves however near one goes. Does any frame take long, does the search keep to its bounds, does the earth turn without one, and are
   names up that do not touch?
     node fans.js http://localhost:8801 390x844 [how many] [longest frame allowed, in ms] */
const {chromium}=require('playwright'),{size,goTo,settle,run,args,count}=require('./lib.js'),[origin,wh,many='15',most='250']=args,N=+many,AT=[23,8];
run(`fans ${wh}, ${N} places`,async fail=>{
  const [w,h]=size(wh),browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
  const page=await (await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce',hasTouch:w<900})).newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.route(/insights|assets\/map\/|assets\/names-/,r=>r.abort());
  await page.route(/\/travel\/\?/,async r=>{const q=await r.fetch();let i=0;const body=(await q.text()).replace(/<li data-at="[^"]*">/g,s=>{if(i>=N)return s;const a=i*2.39996,d=.46*Math.sqrt((i+.5)/N);i++;return `<li data-at="${(AT[0]+d*Math.sin(a)).toFixed(3)},${(AT[1]+d*Math.cos(a)).toFixed(3)}">`});if(i<N)throw Error('too few places to move');r.fulfill({response:q,body})});
  await page.addInitScript(()=>{WebGL2RenderingContext.prototype.drawArrays=()=>{};const ask=requestAnimationFrame.bind(window);window.slow=0;window.requestAnimationFrame=f=>ask(t=>{const a=performance.now();f(t);slow=Math.max(slow,performance.now()-a)})});
  await page.goto(`${origin}/travel/?globe=live&n=${Math.random()}`);await page.waitForFunction(()=>window.__night&&__night.ready,null,{timeout:40000});await page.waitForTimeout(900);
  let worst=0;const k=await page.evaluate(()=>Math.max(0,...__night.fans.map(F=>F.length)));if(k<N)fail(`the largest cluster has ${k} places, not ${N}`);
  const r=Math.PI/180,v=[Math.cos(AT[0]*r)*Math.cos(AT[1]*r),Math.cos(AT[0]*r)*Math.sin(AT[1]*r),Math.sin(AT[0]*r)],line=[];
  const look=()=>page.evaluate(()=>{const F=__night.fans.reduce((a,b)=>b.length>a.length?b:a),up=F.filter(n=>n.named&&n.o>.9&&n.took),bad=[];
    for(const a of up)for(const b of up)if(a!==b&&a.name<b.name&&a.took.a<b.took.b-1&&b.took.a<a.took.b-1&&a.took.t<b.took.u-1&&b.took.t<a.took.u-1)bad.push(a.name+' x '+b.name);
    const o={up:up.length,bad,tries:F.past.most||0,at:F.past.at,slow:Math.round(slow)};slow=0;return o});
  for(const R of w<900?[3450,5200,9000]:[2000,2700,4200,9000]){await page.evaluate(()=>{slow=0});await goTo(page,v,R);await page.waitForTimeout(1600);await settle(page);
    const a=await look(),x=w/2,y=h*.55;
    await page.mouse.move(x,y);await page.mouse.down();await page.waitForTimeout(60);const was=(await look()).at;for(let i=1;i<=24;i++){await page.mouse.move(x+i*2,y+i);await page.waitForTimeout(25)}const t=await look();await page.mouse.up();await page.waitForTimeout(2200);await settle(page);const b=await look(),s=Math.max(a.slow,t.slow,b.slow);worst=Math.max(worst,s);
    line.push(`R ${R} ${a.up} names up, ${s} ms`);
    if(s>+most)fail(`R ${R}: a frame of ${s} ms`);if(Math.max(a.tries,b.tries)>64)fail(`R ${R}: ${Math.max(a.tries,b.tries)} ways tried`);if(t.at!==was)fail(`R ${R}: thought out anew while the earth was being turned`);
    if(a.up<4)fail(`R ${R}: only ${a.up} names up`);for(const o of [a,b])if(o.bad.length)fail(`R ${R}: ${o.bad.slice(0,3).join(' | ')}`)}
  count({places:k,worst});console.log(`  ${wh}: cluster of ${k}; ${line.join('; ')}`);for(const e of errs)fail('error on the page: '+e)}finally{await browser.close()}
});
