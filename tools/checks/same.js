/* Do two versions of the globe do exactly the same? For a tidy-up that must not change what anybody sees. Both are given one clock that only moves when told to,
   and the same presses, drags, pinches, wheels and keys; then every mark is compared on every frame: where it is, how much of it shows, whether its name is up and
   on which side, its drawing, its line, its place in the Tab order, and on phones the 44 by 44 each one holds at every rest. Also the spots worked out for the closest.
     node same.js http://localhost:8802 http://localhost:8801 390x844 [scene,scene]     (the old one first; python3 serve.py 8802 <another checkout>) */
const {size,open,run}=require('./lib.js'),[before,after,wh,only]=process.argv.slice(2);

async function film(){ // runs in the page
  const frame=requestAnimationFrame.bind(window),N=__night,sky=document.querySelector('.sky'),W=innerWidth,H=innerHeight,real=performance.now.bind(performance);
  const style=document.createElement('style');style.textContent='*{transition:none!important;animation:none!important}';document.head.append(style);Element.prototype.animate=function(){this.hopped=(this.hopped||0)+1;return {}};
  let now=Math.ceil(real()/1e6)*1e6,due=[],id=1e6;performance.now=()=>now;const day=Date.UTC(2027,0,1,12);Date.now=()=>day+now;Object.defineProperty(Event.prototype,'timeStamp',{get:()=>now});
  const later=(f,t,args=[])=>{due.push({id:++id,at:now+Math.max(0,t||0),f:()=>f(...args)});return id};
  window.setTimeout=(f,t,...a)=>later(f,t,a);window.clearTimeout=window.cancelAnimationFrame=k=>{due=due.filter(d=>d.id!==k)};
  window.requestAnimationFrame=f=>{due.push({id:++id,frame:true,f:()=>f(now)});return id};window.requestIdleCallback=f=>later(f,1);
  for(let i=0;i<3;i++)await new Promise(frame); // whatever was still waiting for the real clock
  const out=[],rec=()=>{const L=[];for(const n of N.nodes){if(!n.o)continue;const e=n.el,s=n.tag||(n.kids.length?null:e.firstElementChild);
      L.push([n.kids.length?'#'+e.getAttribute('aria-label').slice(0,60):n.name,e.className,e.style.cssText,e.tabIndex,e.getAttribute('aria-hidden')||'',s?s.className+' '+s.style.cssText+' k'+(s.k||0)+' h'+(s.hopped||0):'',n.line?n.line.style.cssText:'',n.named?1:0].join('|'))}
    for(const r of N.reels)L.push('story|'+r.pin.className+'|'+r.pin.style.cssText+'|'+r.pin.tabIndex);
    L.push('R'+N.cam.R.toFixed(3)+' said:'+(document.querySelector('.sky [role=status]')?.textContent||''));return L};
  const step=async(n,act)=>{for(let i=0;i<n;i++){act?.(i/n,i);now+=i%7===3?33:16;const go=due.filter(d=>d.frame||d.at<=now);due=due.filter(d=>!go.includes(d));for(const d of go)d.f();await null;out.push(rec())}};
  const held=()=>{const C=N.claims();out.push(C.M.map(m=>(m.el.getAttribute('aria-label')||'').slice(0,40)+' '+(m.box?[m.box.a,m.box.t]:'none')))};
  const rest=async(n=90)=>{await step(n);held()},touch=W<900;
  const ev=(type,x,y)=>sky.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:touch?'touch':'mouse',isPrimary:true,button:0,buttons:1,clientX:x,clientY:y,bubbles:true,cancelable:true}));
  const drag=async(dx,dy,n)=>{const x=W/2,y=H*.55;document.querySelector('#earth').setPointerCapture=()=>{};const c=document.querySelector('#earth'),go=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'mouse',isPrimary:true,button:0,buttons:1,clientX:x,clientY:y,bubbles:true,cancelable:true}));go('pointerdown',x,y);await step(n,q=>go('pointermove',x+dx*q,y+dy*q));go('pointerup',x+dx,y+dy);await step(40)};
  const pinch=async(a,b,n)=>{const c=document.querySelector('#earth'),T=(t,g)=>{const l=[-1,1].map((k,i)=>new Touch({identifier:i,target:c,clientX:W/2+k*g*.7,clientY:H/2+k*g*.7}));c.dispatchEvent(new TouchEvent(t,{touches:t==='touchend'?[]:l,changedTouches:l,bubbles:true,cancelable:true}))};T('touchstart',a);await step(n,q=>T('touchmove',a+(b-a)*q));T('touchend',b);await step(20)};
  const wheel=async(d,n,every=3)=>step(n,(q,i)=>{if(i%every===0)sky.dispatchEvent(new WheelEvent('wheel',{deltaY:d,ctrlKey:true,clientX:W/2,clientY:H/2,bubbles:true,cancelable:true}))});
  const node=name=>N.nodes.find(n=>n.name===name&&(n.whole||!n.kids.length))||N.nodes.find(n=>n.name===name),leaves=N.nodes.filter(n=>!n.kids.length);
  const home=async()=>{document.activeElement?.blur?.();document.querySelector('#home').click();await step(200)},at=async(name,R,n=70)=>{const m=node(name);N.visit({kids:[0],v:m.v,h:99,n:1});N.zT=Math.max(1.03,R/N.base);await step(n)};
  const scenes={
    regions:async()=>{for(const n of N.nodes.filter(n=>n.whole||n.soon)){N.visit(n);await rest(110)}},
    leaves:async()=>{for(const n of leaves.filter((_,i)=>i%4===0)){n.el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));await rest(85)}},
    leaves2:async()=>{await at('Nice',900);for(const n of leaves.filter((_,i)=>i%4===2)){n.el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));await rest(85)}},
    groups:async()=>{for(const n of N.nodes.filter(n=>n.kids.length&&!n.whole).slice(0,30)){await home();N.visit(n);await rest(100)}},
    zoom:async()=>{for(const p of ['Nice','Osaka','Naoshima','Hong Kong','Doha','Seville','New York','Mainz']){await at(p,300);await wheel(-14,260);await rest(60);await wheel(12,260);await rest(60)}},
    steps:async()=>{for(const p of ['Kobe','Cannes','Shenzhen','Bologna','Paris','Zurich'])for(const R of [480,800,1250,1700,2300,2900,3350,3560,4300,3400,1900,700]){await at(p,R,26);await rest(64)}},
    push:async()=>{for(const [p,R] of [['Nice',9600],['Kyoto',5200],['Naoshima',3000],['Macau',2400],['Granada',1700],['Brussels',1300],['Frankfurt',2000],['Paris',900],['Boston',700]]){await at(p,R);await rest(50);await drag(160,40,40);await drag(-90,-70,25);await drag(30,90,60);await rest(90)}},
    edge:async()=>{for(const p of ['Nice','Osaka','Hong Kong','Seville']){for(const R of [3700,3300,3600]){await at(p,R,30);for(let i=0;i<5;i++){await wheel(i%2?9:-9,8,2);await step(12)}await rest(60)}}},
    pinch:async()=>{for(const p of ['Nice','Osaka','Okayama','Shenzhen']){await at(p,1200);for(let i=0;i<4;i++)await pinch(40,100,28);await rest(50);for(let i=0;i<5;i++)await pinch(100,40,28);await rest(60)}},
    keys:async()=>{const key=k=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));await at('Milan',1500);await rest(50);const first=[...document.querySelectorAll('#atlas .mark')].find(e=>e.tabIndex===0);first?.focus();await step(40);for(const k of ['ArrowRight','ArrowDown','+','ArrowLeft','+','ArrowUp','ArrowRight','+','-','ArrowLeft','-','0','ArrowRight','ArrowRight']){key(k);await rest(45)}},
    mouse:async()=>{for(const [p,R] of [['Milan',1900],['Tokyo',1400],['Boston',1500]]){await at(p,R);await rest(50);for(const n of N.nodes.filter(n=>n.o>.8).slice(0,6)){n.el.dispatchEvent(new PointerEvent('pointerover',{pointerType:'mouse',bubbles:true}));await step(35)}sky.dispatchEvent(new PointerEvent('pointerleave'))}},
  };
  return {scenes,home,async run(name){out.length=0;await home();await home();out.length=0;await scenes[name]();await rest();return out.map(l=>l.join('\n'))}};
}

run(`same ${wh} ${only||'all scenes'}`,async fail=>{
  const two=[];for(const o of [before,after])two.push(await open(o,'/travel/',size(wh),{calm:false}));
  const spots=await Promise.all(two.map(p=>p.evaluate(()=>{const N=__night,L=N.nodes.filter(n=>!n.kids.length);return N.plans.map(P=>L.map(n=>{const c=P.get(n);return c?[n.name,c.l,c.x,c.y,c.ex,c.ey,c.a,c.b,c.t,c.u,c.art,c.cost].join():n.name+' none'}))})));
  const off=spots[0].flatMap((S,i)=>S.filter((s,k)=>s!==spots[1][i][k]));console.log(`  ${wh}: ${spots[0].flat().length} spots for the closest, ${off.length} different`);if(off.length)fail('spots: '+off.slice(0,4).join(' | '));
  for(const p of two)await p.evaluate(`(${film})().then(s=>{window.studio=s})`);
  const names=only?only.split(','):await two[0].evaluate(()=>Object.keys(studio.scenes));
  for(const name of names){
    const [a,b]=await Promise.all(two.map(p=>p.evaluate(name=>studio.run(name),name)));let bad=a.length===b.length?0:1,marks=0,first='';
    for(let i=0;i<Math.min(a.length,b.length);i++){marks+=a[i].split('\n').length;if(a[i]!==b[i]){bad++;if(!first){const x=a[i].split('\n'),y=b[i].split('\n'),k=x.findIndex((s,k)=>s!==y[k]);first=`frame ${i}:\n      ${x[k]}\n      ${y[k]}`}}}
    console.log(`  ${wh} ${name}: ${a.length} frames, ${marks} marks, ${bad} frames different`);if(bad)fail(`${name}, ${first}`)}
  two.forEach((p,i)=>{for(const e of p.errs)fail(`error on the ${i?'new':'old'} page: ${e}`)});
});
