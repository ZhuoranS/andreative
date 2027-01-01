/* Can every mark be pressed? Each is pressed, for real, and what answers is noted.
   Touch (narrower than 900): every mark on the screen must have 44 by 44 pixels that are its alone, and all of them must answer with it.
   Mouse: its dot must answer with it, and so must the middle of its name. Two dots less than 4 pixels apart look like one and are only counted (twins): there it is the names that must answer.
     node taps.js http://localhost:8801 390x844 R [part/of]     R: a radius, "far" for a spread of them from 260 to 3,600, or "visit": each place as its own button opens it */
const {size,open,places,goTo,settle,wait,run,args,mine,record,count,now}=require('./lib.js'),[origin,wh,how='9600',part='0/1']=args,[i0,of]=part.split('/').map(Number);
run(`taps ${wh} ${how} part ${part}`,async fail=>{
  const [w,h]=size(wh),page=await open(origin,'/travel/',[w,h],{still:true}),all=await places(page),jobs=[],T={views:0,marks:0,atTheEdge:0,twins:0,again:0,short:0};
  const angle=(a,b)=>Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2]));
  if(how==='far'){for(const R of [260,360,500,700,950,1300,1700,2200,2800,3300,3600])for(const [n,v] of all)if(!jobs.some(j=>j[0]===R&&angle(j[2],v)*R<70))jobs.push([R,n,v])}
  else for(const [n,v] of all)jobs.push([how==='visit'?0:+how,n,v]);
  for(const [,[R,name,v]] of mine(jobs,i0,of,j=>j[1]+(how==='far'?'@'+j[0]:''))){const at=now.at=name+(how==='far'?'@'+R:'');
    if(R)await goTo(page,v,R);else{await page.evaluate(name=>{const N=__night;N.visit(N.nodes.find(n=>n.name===name&&!n.kids.length))},name);await wait(page,700);await settle(page)}
    const press=()=>page.evaluate(touch=>{
      const N=__night,b=document.querySelector('.sky').getBoundingClientRect(),C=N.claims(),out=[],own1=[];let hit=null,n=0,edge=0,twins=0;
      const went=[];let last=null;const own=e=>{hit=e.target.closest('.mark,.tale-pin');e.stopImmediatePropagation();e.preventDefault()};for(const m of C.M)m.el.addEventListener('click',own,true); // before the mark itself hears of it, or each of them sends the globe on its way
      const press=(x,y)=>{const t=document.elementFromPoint(x,y);if(!t?.closest('.mark,.tale-pin'))return null;hit=null;const go=()=>t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y,detail:1}));go();if(hit&&hit!==last){last=hit;went.push(go)}return hit};
      const id=m=>`${(m.el.getAttribute('aria-label')||'').slice(0,24)} @${Math.round(m.x)},${Math.round(m.y)}`;
      for(const m of C.M){const off=m.x<0||m.x>innerWidth||m.y<0||m.y>b.height;
        if(!touch){if(off||m.y<62||m.y>b.height-80||m.x<8||m.x>innerWidth-8){edge++;continue}n++;own1.push([id(m),m.n.named?1:0]);const twin=C.M.some(o=>o!==m&&Math.hypot(o.x-m.x,o.y-m.y)<4);if(twin)twins++;else if(press(b.left+m.x,b.top+m.y)!==m.el)out.push(id(m)+' its dot answers with another');
          const s=m.el.querySelector(':scope>span');if(m.n.named&&s&&eff(s)>.9){const q=s.getBoundingClientRect();if(q.width&&press((q.left+q.right)/2,(q.top+q.bottom)/2)!==m.el)out.push(id(m)+' its name answers with another')}continue}
        if(!m.box){if(off)edge++;else{n++;out.push(id(m)+' has no 44 by 44')}continue}
        n++;let bad=0;for(let i=0;i<=8;i++)for(let j=0;j<=8;j++)if(press(b.left+m.box.a+Math.round(i*5.375),b.top+m.box.t+Math.round(j*5.375))!==m.el)bad++;if(bad)out.push(`${id(m)} ${bad} of 81 presses lost`);own1.push([id(m),[m.box.a,m.box.t],81-bad])}
      for(const m of C.M)m.el.removeEventListener('click',own,true);{const stay=e=>{e.stopImmediatePropagation();e.preventDefault()};for(const m of C.M)m.el.addEventListener('click',stay);for(const go of went)go();for(const m of C.M)m.el.removeEventListener('click',stay)} // now they hear of it, once for each mark in turn and without following a link: see below
      return {n,edge,twins,out,own1}},w<900);let r=await press();
    if(r.out.length){T.again++;await wait(page,1800);await settle(page);r=await press()} // a place without room goes back into its circle most of a second after the earth has stopped: what counts is how it comes to rest
    record([R,name,r.own1]);
    if(page.still)await wait(page,50); // the presses have sent the globe on its way, and a reader's clock does not stop for the next view: circles on that way open, and it starts from there
    T.views++;T.marks+=r.n;T.atTheEdge+=r.edge;T.twins+=r.twins;T.short+=r.out.length;for(const x of r.out)fail(`R ${R||'visit'}, ${name} in the middle: ${x}`,at)}
  count(T);console.log(`  ${wh} ${how}`,JSON.stringify(T));for(const e of page.errs)fail('error on the page: '+e);
});
