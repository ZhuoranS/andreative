/* Does a name move that should not? At the closest over a region the globe is left alone, pushed about, pinched a little, and then taken all the way out. On every
   frame: a name that is up may not leave its place beside its dot, and, but for the way out, none may come and go more than once or change its drawing.
   On the way out the markers of regions slide to their places; no more than 8 pixels in a frame.
     node still.js http://localhost:8801 1440x900 "Côte d’Azur" Kansai */
const {size,open,quick,during,wall,run,args,count}=require('./lib.js'),[origin,wh,...names]=args;
run(`still ${wh} ${names.join(', ')}`,async fail=>{
  const page=await open(origin,'/travel/',size(wh),{calm:false});if(!wall('still',[wh,...names]))await quick(page);
  let frames=0;for(const name of names){
    const r=await during(page,async name=>{
      const N=__night,W=innerWidth,H=innerHeight,nap=t=>new Promise(r=>setTimeout(r,t)),frame=()=>new Promise(r=>requestAnimationFrame(r)),sky=document.querySelector('.sky'),R={};
      const look=()=>new Map(N.nodes.filter(n=>n.o>0).map(n=>{const s=n.kids.length?n.tag:n.el.firstElementChild,d=n.el.getBoundingClientRect(),b=s&&n.named?s.getBoundingClientRect():null;return [n,{id:n.name||`(${n.n})`,named:n.named,k:s&&s.k,x:b&&b.left-d.left,y:b&&b.top-d.top,o:n.o,op:s?+getComputedStyle(s).opacity:0}]}));
      const watch=async(part,ms,act)=>{const out=R[part]??={frames:0,jumps:[],most:0,blinks:{},drawings:0};let a=look(),i=0;const t0=performance.now();
        while(performance.now()-t0<ms){act?.((performance.now()-t0)/ms,i++);await frame();const b=look();out.frames++;
          for(const [n,q] of b){const p=a.get(n);if(!p)continue;const up=p.named&&q.named&&p.op>.1,d=up?Math.hypot(p.x-q.x,p.y-q.y):0;if(d>.85){out.jumps.push(`${q.id} ${d.toFixed(1)}px at ${Math.round(N.cam.R)}`);out.most=Math.max(out.most,d)}
            if(p.named!==q.named&&q.o>.6&&p.o>.6)out.blinks[q.id]=(out.blinks[q.id]||0)+1;if(up&&p.k!==q.k)out.drawings++}a=b}};
      N.visit(N.nodes.find(n=>n.name===name));await nap(900);N.zT=1e4;await nap(3800);
      await watch('still',2500);
      const ev=(type,x,y)=>sky.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:'mouse',isPrimary:true,button:0,buttons:1,clientX:x,clientY:y,bubbles:true,cancelable:true}));
      for(const [dx,dy] of [[60,20],[-90,-30],[30,10]]){ev('pointerdown',W/2,H*.62);await watch('pushed',900,q=>ev('pointermove',W/2+dx*q,H*.62+dy*q));ev('pointerup',W/2+dx,H*.62+dy);await watch('pushed',700)}
      const wheel=d=>sky.dispatchEvent(new WheelEvent('wheel',{deltaY:d,ctrlKey:true,clientX:W/2,clientY:H/2,bubbles:true,cancelable:true}));
      await watch('pinched',1500,(q,i)=>{if(i%4===0)wheel(q<.45?.55:-.7)});await watch('pinched',900);
      await watch('out',5000,()=>N.cam.R>1200&&wheel(4));await watch('out',1500);return R},name);
    const saw=Object.values(r).reduce((k,q)=>k+q.frames,0);frames+=saw;for(const [part,ms] of Object.entries({still:2500,pushed:4800,pinched:2400,out:6500}))if(r[part].frames<ms*.048)fail(`${name}, ${part}: only ${r[part].frames} frames in ${ms/1000} seconds; the machine was too busy to tell`); // four in five of those a screen shows; with fewer, two steps look like one leap
    for(const [part,q] of Object.entries(r)){const twice=Object.entries(q.blinks).filter(([,n])=>n>2).map(([id])=>id);
      console.log(`  ${wh} ${name}, ${part}: ${q.frames} frames, ${q.jumps.length} moves${q.most?` of up to ${q.most.toFixed(1)}px`:''}, ${Object.keys(q.blinks).length} came or went, ${q.drawings} drawings changed`);
      if(part==='out'){if(q.most>8)fail(`${name}, out: a name moved ${q.most.toFixed(1)}px in one frame`);continue}
      if(q.jumps.length)fail(`${name}, ${part}: ${q.jumps.slice(0,4).join(' | ')}`);if(twice.length)fail(`${name}, ${part}: on and off, ${twice.join(', ')}`);if(q.drawings)fail(`${name}, ${part}: drawings came or went`)}}
  count({regions:names.length,frames});for(const e of page.errs)fail('error on the page: '+e);
});
