/* Going to a view, and what is asked of it there. labels.js and known.js look at what can be seen, taps.js presses the marks; each of them says which views it wants ("views") and what is wrong with what was found ("judge").
   Each has a page of its own, whether it is run by itself (alone, below) or with many others in a browser that stays (shared.js); what is asked and how it is judged is the same code either way.
     a view: {R, name, v, at}   R: the earth's radius, or 0 to open the place as its own button would; v: where the place is; at: what this view is called when one asks for it with --case */
const {goTo,settle,wait,open,places,size,record,count,now}=require('./lib.js'),look1=require('./look.js');
const go=async(page,{R,name,v})=>{if(R)return goTo(page,v,R);await page.evaluate(name=>{const N=__night;N.visit(N.nodes.find(n=>n.name===name&&!n.kids.length))},name);await wait(page,700);await settle(page)};
const look=async(page,{R,name})=>{const one=()=>page.evaluate(look1,name);let r=await one();
  if(r.bad.length||R>=3500&&!(r.named&&r.drawn)){await wait(page,1800);await settle(page);r=await one()} // a cluster may set its rows out anew a second after the earth has stopped: what counts is how they come to rest
  return r};
const press1=touch=>{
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
  return {n,edge,twins,out,own1}};
const press=async(page,touch)=>{let r=await page.evaluate(press1,touch);
  if(r.out.length){await wait(page,1800);await settle(page);r=await page.evaluate(press1,touch);r.again=1} // a place without room goes back into its circle most of a second after the earth has stopped: what counts is how it comes to rest
  if(page.still)await wait(page,50); // the presses have sent the globe on its way, and a reader's clock does not stop for the next view: circles on that way open, and it starts from there
  return r};
/* On the clock of our own nothing has to wait for the other side: some views at a time are gone to and looked at within the page, without a word between them. It is the same as above, step by step, and comes out the same; half
   of what a view took was talk, and painting a page that nobody sees. */
const within=async({views,asks,touch})=>{const {look1,press1}=window.__ask,done=[],rest=async()=>{if(!await sim.settle())throw Error('it did not come to rest in 7 seconds')};
  for(const {R,name,v} of views){const N=__night;try{
    if(R){N.visit({kids:[0],v,h:99,n:1});N.zT=Math.max(1.03,R/N.base);await sim.run(350)}else{N.visit(N.nodes.find(n=>n.name===name&&!n.kids.length));await sim.run(700)}await rest();let r;
    if(asks==='look'){r=look1(name);if(r.bad.length||R>=3500&&!(r.named&&r.drawn)){await sim.run(1800);await rest();r=look1(name)}}
    else{r=press1(touch);if(r.out.length){await sim.run(1800);await rest();r=press1(touch);r.again=1}await sim.run(50)}done.push(r)}catch(e){return {done,why:e.message}}}
  return {done}};
/* All the views of a check, in its own order: where a name stands depends a little on where one comes from, so no other views come between them. one(view, what was found) is called for each. */
const visit=async(page,views,asks,wh,one)=>{const touch=size(wh)[0]<900;
  if(!page.still){for(const view of views){now.at=view.at;await go(page,view);one(view,asks==='look'?await look(page,view):await press(page,touch))}return}
  await page.evaluate(`window.__ask={look1:${look1},press1:${press1}}`);
  for(let i=0;i<views.length;i+=8){const some=views.slice(i,i+8);now.at=some[0].at;const {done,why}=await page.evaluate(within,{views:some,asks,touch});done.forEach((r,k)=>one(some[k],r));if(why){now.at=some[done.length].at;throw Error(why)}}};
/* One check by itself: its own page, its own views, one after the other. */
const alone=(check,args)=>async fail=>{const wh=args[0],page=await open(alone.origin,'/travel/',size(wh),{still:true}),J=check.judge(args,fail,record,page.context().browser().version());
  await visit(page,check.views(args,await places(page),fail),check.asks,wh,J.one);
  J.end();count(J.T);console.log(J.line());for(const e of page.errs)fail('error on the page: '+e)};
module.exports={visit,alone};
