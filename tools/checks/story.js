/* The map in a story, at each of its stops: has every town with its name up 44 by 44 pixels that are its alone?
     node story.js http://localhost:8801 390x844 */
const {size,open,run,args,count}=require('./lib.js'),[origin,wh]=args;
run(`story ${wh}`,async fail=>{
  const page=await open(origin,'/travel/thirteen-hours/',size(wh));await page.evaluate(()=>{const e=document.querySelector('.globe,#map');scrollTo({top:e.getBoundingClientRect().top+scrollY,behavior:'instant'})});await page.waitForTimeout(1000);
  const last=await page.evaluate(()=>+document.querySelector('input[type=range]').max);let n=0;
  for(let i=0;i<=last;i++){
    await page.evaluate(i=>{const s=document.querySelector('input[type=range]');s.value=i;s.dispatchEvent(new Event('input',{bubbles:true}))},i);await page.waitForTimeout(700);
    const r=await page.evaluate(()=>{const towns=[...document.querySelectorAll('#pins .pin')],out=[],memo=new Map,P=[0,43,11,22,32];let hit=null;
      const own=e=>{hit=e.target.closest('.pin');e.stopImmediatePropagation();e.preventDefault()};for(const e of towns)e.addEventListener('click',own);
      const press=(x,y)=>{const key=x+','+y;if(!memo.has(key)){const t=document.elementFromPoint(x,y);hit=null;if(t?.closest('.pin'))t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y,detail:1}));memo.set(key,hit)}return memo.get(key)};
      for(const e of towns){if(!e.matches('button,a')||e.classList.contains('mute')||e.hidden)continue;const s=e.querySelector('span');if(getComputedStyle(e).visibility==='hidden'||eff(s)<.4)continue;const q=s.getBoundingClientRect();let best=99;
        for(const f of [.5,.25,.75,0,1])for(const d of [0,-4,4,-8,8,-12,12]){if(!best)break;const X=Math.round(q.left+q.width*f)-22,Y=Math.round(q.top+q.height/2+d)-22;let bad=0;for(const a of P)for(const b of P)if(press(X+a,Y+b)!==e)bad++;best=Math.min(best,bad)}
        out.push([e.textContent.slice(0,14),best])}
      for(const e of towns)e.removeEventListener('click',own);return out});
    n+=r.length;for(const [town,bad] of r)if(bad)fail(`stop ${i}: ${town}`)}
  count({towns:n,stops:last+1});console.log(`  ${wh}: ${n} towns over ${last+1} stops`);for(const e of page.errs)fail('error on the page: '+e);
});
