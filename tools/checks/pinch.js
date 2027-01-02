/* Two real fingers on a region, all the way in and all the way out. At the closest every one of its places that is on the screen has its name; on the way out
   it is one circle with others, and right out, where the page is as it opens and a circle gives way to the name of a story, none of its places stands by itself; and on no frame does a name that can be seen leave its place beside its dot.
     node pinch.js http://localhost:8801 390x844 "Côte d’Azur" Kansai */
const {size,open,quick,wall,run,args,count}=require('./lib.js'),[origin,wh,...regions]=args;
run(`pinch ${wh} ${regions.join(', ')}`,async fail=>{
  const [w,h]=size(wh),page=await open(origin,'/travel/',[w,h],{calm:false,touch:true}),reader=wall('pinch',[wh,...regions]),hand=await page.context().newCDPSession(page);
  if(!reader)await quick(page);
  const fingers=(type,gap)=>hand.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[-1,1].map((k,id)=>({x:w/2+k*gap*.7,y:h/2+k*gap*.7,id}))});
  /* A hand takes a second and a half for it: by a reader's clock 24 ms of waiting for each of thirty steps, and about as much again until the browser has passed the step on; on our own clock that takes no time, and is waited for as well. */
  const pinch=async(a,b)=>{await fingers('touchStart',a);for(let i=1;i<=30;i++){await fingers('touchMove',a+(b-a)*i/30);await page.waitForTimeout(reader?24:48)}await fingers('touchEnd');await page.waitForTimeout(250);return page.evaluate(()=>Math.round(__night.cam.R))};
  const seen=()=>page.evaluate(()=>__night.nodes.filter(n=>n.o>.5&&n.el.classList.contains('up')&&n.x>30&&n.x<innerWidth-30&&n.y>90&&n.y<innerHeight-90).map(n=>({group:n.kids.length,name:n.name||`(${n.n})`,named:!!n.named})));
  let frames=0;for(const region of regions){
    await page.evaluate(region=>{const N=__night,n=N.nodes.find(n=>n.name===region);N.visit({kids:[0],v:n.v,h:99,n:1});N.zT=1500/N.base},region);await page.waitForTimeout(3000);
    await page.evaluate(()=>{const N=__night;window.moves=[];window.frames=0;window.watching=true;let was=new Map,then=performance.now();const look=()=>{if(!watching)return; /* A name goes out on one side and comes up on another in no less than a tenth of a second: two frames further apart than that say nothing. */ frames++;const is=new Map,now=performance.now(),gap=now-then;then=now;
      for(const n of N.nodes){if(!n.o||!n.named)continue;const s=n.tag||n.el.firstElementChild,q=s.getBoundingClientRect(),d=n.el.getBoundingClientRect(),o=+getComputedStyle(s).opacity,p=was.get(n);is.set(n,[q.left-d.left,q.top-d.top,o]);
        if(p&&p[2]>.15&&o>.15&&gap<100&&Math.hypot(p[0]-q.left+d.left,p[1]-q.top+d.top)>9)moves.push(`${n.name||n.n} at ${Math.round(N.cam.R)}, ${Math.round(gap)} ms after the frame before`)}was=is;requestAnimationFrame(look)};look()});
    const R=[];for(let i=0;i<4;i++)R.push(await pinch(40,95));await page.waitForTimeout(1600);const near=await seen();
    for(let i=0;i<3;i++)R.push(await pinch(95,40));await page.waitForTimeout(1600);const mid=await seen();R.push(await pinch(95,40));await page.waitForTimeout(2200);const own=await page.evaluate(r=>{const all=n=>n.kids.length?n.kids.flatMap(all):[n.name];return all(__night.nodes.find(n=>n.name===r))},region),far=await seen(),[moves,saw]=await page.evaluate(()=>{watching=false;return [moves,frames]});frames+=saw;if(saw<900)fail(`${region}: only ${saw} frames in 12 seconds; the machine was too busy to tell`);
    console.log(`  ${wh} ${region}: ${R.join(' > ')}; closest: ${near.map(n=>n.name+(n.named?'':' -')).join(', ')}; on the way out: ${mid.map(n=>n.name).join(', ')}; out again: ${far.map(n=>n.name).join(', ')}; ${moves.length} moves`);
    if(R[3]<9000)fail(`${region}: got only to ${R[3]}`);if(!near.length||near.some(n=>n.group||!n.named))fail(`${region}: at the closest somebody is without a name`);
    if(!mid.some(n=>n.group))fail(`${region}: no circle again on the way out`);for(const n of far)if(!n.group&&own.includes(n.name))fail(`${region}: right out ${n.name} still stands by itself`);if(moves.length)fail(`${region}: ${moves.slice(0,5).join(' | ')}`)}
  count({regions:regions.length,frames});for(const e of page.errs)fail('error on the page: '+e);
});
