/* Where the names on the globe go: what the page (journal-N.js) and the worker that looks ahead (names-N.js) have in common. Nothing in here knows of a page, a clock or an element: numbers come in, numbers go out.
   A box is {a,b,t,u}: left, right, top and bottom, in pixels. A side is 0 right of the dot, 1 left, 2 under, 3 over. Both bring this file in before themselves, and it is the same one for both. */
(to=>{
'use strict';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],ease=v=>{v=clamp(v);return v*v*(3-2*v)};
/* How long a line is can be asked in two ways, and they need not agree in the very last digit. The page has always asked the one, and the worker, whose search goes another way for the least difference, the other; each keeps to its own. */
const page=Math.hypot,desk=(x,y,z=0)=>Math.sqrt(x*x+y*y+z*z),measured=long=>({
  away:(o,v,R)=>{const l=long(o[0],o[1])||1;return {x:(-o[1]*v[0]+o[0]*v[1])/l*R,y:-((-o[2]*o[0]*v[0]-o[2]*o[1]*v[1])/l+l*v[2])*R}}, // from one place to another, in pixels
  midOf:V=>{const m=V.reduce((s,v)=>s.map((x,k)=>x+v[k]),[0,0,0]),l=long(m[0],m[1],m[2]);return m.map(x=>x/l)}});
/* Inside a frame, whose upper right corner (from la, down to lu) is taken by the buttons. */
const inside=(b,f)=>b.a>=f.a&&b.b<=f.b&&b.t>=f.t&&b.u<=f.u&&!(b.b>f.la&&b.t<f.lu);
/* Do two boxes meet? "near" keeps them s apart to the sides, and .4 of that up and down. */
const over=(o,b)=>o.a<b.b&&b.a<o.b&&o.t<b.u&&b.t<o.u,near=(o,b,s)=>o.a<b.b+s&&b.a<o.b+s&&o.t<b.u+s*.4&&b.t<o.u+s*.4;

/* How wide a name is with its drawing, and how far it reaches up and down from the middle of its line. w: the letters; small: a place that is map only; sub: with a second line; art: the drawing, {p,h}, or none. */
const extent=(w,small,sub,art)=>{const tall=small?9:12,down=sub?30:tall===9?9:11,mid=sub?10.5:(down-tall)/2,h=art?art.h/2+1:0;return {w:w+(art?art.p:0),up:Math.max(tall,h-mid),low:Math.max(down,mid+h)}};
/* The box of a name of a place at x,y. X,Y: where its line ends, or the place itself. s: pushed along, where it stands under or over. */
const nameBox=({w,up,low},l,x,y,X=x,Y=y,s=0)=>{const m=l===2?Y+13+up:l===3?Y-13-low:Y;
  return l>1?{a:x+s-w/2-3,b:x+s+w/2+3,t:m-up,u:m+low+1}:{a:l?X-w-14:X+10,b:l?X-10:X+w+14,t:m-up,u:m+low}};
/* The name of a region beside its circle: it is moved along to stay on a screen W wide, for as long as the circle is on it. h: half its height. */
const regionBox=(w,h,l,x,y,W)=>{const X=clamp(x,0,W)===x?clamp(x-w/2-3,5,Math.max(5,W-11-w)):x-w/2-3;
  return l>1?{a:X,b:X+w+6,dx:X-(x-w/2-3),t:l===2?y+19:y-19-2*h,u:l===2?y+19+2*h:y-19}:{a:l?x-w-21:x+17,b:l?x-17:x+w+21,t:y-h,u:y+h}};
/* The name of a story beside its light; top and tall: where its letters are. */
const storyBox=(w,top,tall,l,x,y)=>({a:l?x-w-16:x+16,b:l?x-16:x+w+16,t:y+top,u:y+top+tall});
/* Every box a name could have round a place in the middle of the screen, from its dot. */
const boxesRound=(w,h)=>{const c=w/2-20;return [{a:10,b:w+14,t:-h,u:h},{a:-w-14,b:-10,t:-h,u:h},...[0,c,-c].flatMap(x=>[{a:x-w/2-3,b:x+w/2+3,t:13,u:14+2*h},{a:x-w/2-3,b:x+w/2+3,t:-13-2*h,u:-12}])]};

/* A line goes from a dot to the near end of its name: here, for a name whose spot is x away on side l. Along it, small boxes stand for it. */
const lineEnd=(l,x)=>x+(l?-9:9),STEPS=[.12,.25,.37,.5,.62,.75,.87,.97],TENTHS=[.1,.2,.3,.4,.5,.6,.7,.8,.9,1];
const along=(x,y,ex,ey,m)=>STEPS.map(t=>({a:x+ex*t-3,b:x+ex*t+3,t:y+ey*t-2,u:y+ey*t+2,m}));
const through=(boxes,x,y,X,Y)=>boxes.length>0&&TENTHS.some(t=>boxes.some(o=>x+X*t>o.a&&x+X*t<o.b&&y+Y*t>o.t&&y+Y*t<o.u)); // does a line run through one of these?

/* What is in the way of a box? "taken" holds all that has its place already, in the order it got it: a dot or a circle has its mark in n, a name or a line in m, and those of the mark itself do not count. s: how far to keep off;
   a dot may be nearer. "low": the menu is there, down to 62. Asked some thousand times in a frame. */
const bumps=(taken,n,b,s,W,low)=>{const t=s*.3,far=b.b+s;let k=0;for(const o of taken){if(o.a>=far||b.a>=o.b+s||o.n===n||o.m===n)continue;const q=o.n?t:s;if(o.a<b.b+q&&b.a<o.b+q&&o.t<b.u+q*.4&&b.t<o.u+q*.4)k+=o.n&&o.n.kids.length?4:1}return k+(b.a>4+s*2&&b.b<W-4-s*2?0:9)+(low&&b.t<62+s?9:0)};
const meets=(taken,n,b,s,W,low)=>{if(!(b.a>4+s*2&&b.b<W-4-s*2)||low&&b.t<62+s)return true;const t=s*.3,far=b.b+s;for(const o of taken){if(o.a>=far||b.a>=o.b+s||o.n===n||o.m===n)continue;const q=o.n?t:s;if(o.a<b.b+q&&b.a<o.b+q&&o.t<b.u+q*.4&&b.t<o.u+q*.4)return true}return false};
/* Words come before places. How much of a box is left to see beside all there is to read (around: boxes, each with its weight w): it fades over the last m pixels. */
const clearOfWords=(around,b,m=16)=>{let k=1;for(const o of around){const x=Math.max(o.a-b.b,b.a-o.b,0),y=Math.max(o.t-b.u,b.t-o.u,0);if(x<m&&y<m)k=Math.min(k,1-o.w*(1-ease((Math.hypot(x,y)-2)/(m-2))))}return k};
/* How far down (or up) a name should stand to have m pixels of air above and below it, or the middle of what air there is. */
const airOf=(around,b,m=14)=>{let lo=-99,hi=99;for(const o of around){if(o.w<.5||o.a-b.b>=6||b.a-o.b>=6)continue;if(o.t+o.u<b.t+b.u)lo=Math.max(lo,o.u+m-b.t);else hi=Math.min(hi,o.t-m-b.u)}return clamp(lo>hi?(lo+hi)/2:clamp(0,lo,hi),-24,24)};

/* ------------------------------------------------------------------ How a name gets its place: three ways. Each is told all it needs to know and says what is to be done; it changes nothing itself. */
/* What a name fills in a certain spot: {l: the side, art: its drawing or none, d: how far pushed along, x,y: how far off, with a line}. W: how wide the screen is, for a region's. The name of a story is measured as it is: {w,top,tall}. */
const fills=(m,q,W)=>{const {art}=q;let b;if(m.kind==='story')b=storyBox(m.w,m.top,m.tall,q.l,m.x,m.y);else if(m.kids&&m.kids.length)b=regionBox(m.w+(art?art.p:0),Math.max(10,art?art.h/2+1:0),q.l,m.x,m.y,W);
  else{const e=extent(m.w,m.kind==='saved',m.sub,art),d=(q.d||0)*(e.w/2-20);b=nameBox(e,q.l,m.x,m.y,m.x+(q.x||0),m.y+(q.y||0),d);if(q.l>1)b.dx=d}b.m=m;return b};
/* A, anchored. A name stands by its own dot, and there is a list of spots it could have there, the best first. R: what is taken already, and how wide it all is.
   It gets the first with nothing in its way, or none. need: how far to keep off in that spot; ex,ey: where the line to it ends, which then has to be clear too. Only the name of a story is asked
   about in a way of its own, clear: it is never given up for being near something, so what counts is how much of it can be seen.
   One that has to stand somewhere comes with "stay": it gets the spot with the least in its way, "more" being held against it from the start; but it stays in its own, if it has one, when stay(what is in the way there,
   and in the best one) says so. The answer is the spot and what the name fills there. */
const anchored=(m,spots,R,stay)=>{let top=null,own=null;
  for(const q of spots){const b=fills(m,q,R.W);
    if(stay){const c={spot:q,box:b,cost:bumps(R.taken,m,b,0,R.W,R.low)+(q.more||0)};if(!top||c.cost<top.cost)top=c;if(q.own&&!own)own=c}
    else if(R.clear?R.clear(q,b):!meets(R.taken,m,b,q.need,R.W,R.low)&&(q.ex===undefined||!along(m.x,m.y,q.ex,q.ey,m).some(p=>R.taken.some(o=>o.n!==m&&over(o,p)))))return {spot:q,box:b}}
  return own&&stay(own.cost,top.cost)?own:top};
/* Every spot further off, with a line, the nearest first: for each of the drawings in turn. */
const OFF=[0,1].flatMap(l=>[8,22,38,56].flatMap(x=>[0,14,20,27,35,44,54,-14,-20,-27,-35,-44,-54].map(y=>({l,x:l?-x:x,y,ex:lineEnd(l,l?-x:x),ey:y,far:Math.hypot(x,y)})))).sort((a,b)=>a.far-b.far);
function*furtherOff(arts,need){for(const art of arts)for(const q of OFF)yield {...q,art,need}}

/* B, shared out. A cluster: its places are shared out to left and right of it, each side in order down the map so that no two lines cross, and moved up or down only as
   far as they must. Of up to EXACT places every way of sharing is tried, and the one with the fewest things in its way and the shortest lines is kept. The ways double
   with each place more, so from there on only TRIES of them are, in the same order every time: the one there was, west to the left, turn and turn about; then
   whatever a single place, or two neighbours, can better by crossing over. At most SEATS are seated, in the order of the lists, and while it does not come out the last of
   them stand back; those wait for the earth to come nearer, as every name does. While the earth is turned nothing is thought out anew. */
const EXACT=7,TRIES=64,SEATS=18,SPELL=12; // in thousandths of a second: what may be spent on one cluster in one frame
// Down the map, but two that are all but level keep the order they had: a slight turn of the earth must not make them change places.
const down=(M,f)=>{const o=(M.order||[]).filter(n=>f.includes(n));if(o.length!==f.length)return M.order=[...f].sort((a,b)=>a.y-b.y||a.x-b.x);
  for(let k=0;k<o.length;k++)for(let i=1;i<o.length;i++)if(o[i-1].y-o[i].y>10)[o[i-1],o[i]]=[o[i],o[i-1]];return M.order=o};
/* F: the cluster, with what it remembers: shift, order, who, sign, head, plain and past; f: those of it that stand by themselves now. Of a mark it is asked what fills and fanned say of it.
   V, all there is to know besides:
     lead     the place in hand, or null; W,H the screen, touch and wide what kind; top how far down a name must keep, low whether the menu is there; R the size of the earth
     now,at   the time, and where the earth is, in writing; quiet: it is at rest; afresh(was): it is long enough since, or far enough from, was; rethink, retry: the waits
     taken    what is in the way, in the order it came; out: all the marks there are to see; art(name,k): a drawing; drawn: there are drawings at all; big, row: how large the one in hand, how high a line
     index    where a place is in the lists; searched: another cluster has been thought out in this frame already
     clock    the time as it runs on, for SPELL: it is asked for nowhere else, and nothing in here knows of another
   The answer: seats, each {n,l,k,art,fx,fy,ex,ey,box}; memory, what F is to remember from now on; sides, for each of f; wait: it is not finished; thought: it has been thought out just now. */
const shared=(F,f,V)=>{
  const {lead,taken,out,quiet,now,at,W,H}=V,M={shift:F.shift,order:F.order,who:F.who,sign:F.sign,head:F.head,plain:F.plain,past:{...F.past}},P=M.past,side=new Map(f.map(n=>[n,n.fanned.side]));let wait=false,thought=false;
  const sign=(lead&&f.includes(lead)?lead.name:'')+V.drawn,many=f.length>EXACT,
    first=()=>{const r=n=>n===lead?0:(n.kind!=='saved'?0:2)+(n.named?1:2);return [...f].sort((a,b)=>r(a)-r(b)||V.index(a)-V.index(b))};
  let who=f;if(many){who=M.who;if(!who||M.sign!==sign||!who.every(n=>f.includes(n)))who=M.who=first().slice(0,SEATS)}
  const lim=V.touch?170:F.length>4?120:84,L=Math.min(...f.map(n=>n.x)),R=Math.max(...f.map(n=>n.x)),mid=f.reduce((a,n)=>a+n.y,0)/f.length,la=lead&&f.includes(lead)&&V.art(lead.name,V.big),lw=la?lead.w+la.p:0,mast=lw&&L-30-lw<4&&R+30+lw>W-4&&lw<W-24,rows=down(M,f).filter(n=>!mast||n!==lead);let order,full;const use=w=>{who=w;order=many?rows.filter(n=>w.includes(n)):rows;full=(1<<w.length)-1};use(who);
  const about=taken.filter(o=>o.b>L-300&&o.a<R+300&&o.u>mid-190&&o.t<mid+190),dots=out.filter(n=>Math.abs(n.x-L)<220&&Math.abs(n.y-mid)<190),tags=about.filter(o=>o.m&&!f.includes(o.m)&&o.u-o.t>8),
    crosses=(n,X,Y)=>through(tags,n.x,n.y,X,Y); // a line may not run through a name of another cluster
  const column=(m,l,plain,search)=>{let top=null;const g=search?quiet?5:14:0;const c=order.filter(n=>m>>who.indexOf(n)&1);if(!c.length)return {cost:0,hit:0,set:[],s:M.shift?M.shift[l]:0}; // one side: these places, in this order, as near level with themselves as they can be
    const it=c.map(n=>{const k=n===lead?plain===2?1:V.big:plain?0:1,art=k?V.art(n.name,k):null;return {n,l,k,art,h:art?Math.max(V.touch?V.row:11,art.h/2+3):V.row,y:n.y}});
    for(let r=0;r<40;r++){let ok=true;for(let i=1;i<it.length;i++){const g=it[i-1].h+it[i].h-(it[i].y-it[i-1].y);if(g>.05){it[i].y+=g/2;it[i-1].y-=g/2;ok=false}}if(ok)break}
    for(const s of search?F.length>4?[0,12,-12,24,-24,38,-38,54,-54,72,-72]:[0,12,-12,24,-24,38,-38]:[M.shift[l]]){let cost=search&&M.shift&&M.shift[l]!==s?6:0,hit=0;const set=it.map(q=>({...q,x:l?L-16:R+16,y:q.y+s}));
      for(const q of set){const n=q.n;q.fx=q.x-n.x;q.fy=q.y-n.y;q.box=fills(n,{l,art:q.art,x:q.fx,y:q.fy});if(!(n.o>.9))continue;const b=q.box,X=lineEnd(l,q.fx),dd=X*X+q.fy*q.fy;
        if(b.a<4+g||b.b>W-4-g){hit++;cost+=n===lead?480:140}if(b.t<V.top+g||b.u>H-4-g){hit++;cost+=60}if(Math.hypot(q.fx,q.fy)>=lim){hit++;cost+=60}cost+=Math.abs(q.fy)*.6+Math.abs(q.fx)*.35;for(const o of about)if(o.a<b.b+g&&b.a<o.b+g&&o.t<b.u+g&&b.t<o.u+g){hit++;cost+=60}if(crosses(n,X,q.fy)){hit++;cost+=60}
        for(const o of dots)if(o!==n){const t=clamp(((o.x-n.x)*X+(o.y-n.y)*q.fy)/dd);if(t>.02&&Math.hypot(n.x+X*t-o.x,n.y+q.fy*t-o.y)<2.5)cost+=14}}
      if(!top||cost<top.cost)top={cost,hit,set,s}}
    return top};
  /* More than EXACT: a few ways of sharing, and what comes of them by one step at a time. "go" tries one, and says whether it was the best so far. */
  let left=0,t0=0;const few=(go,best,was,most)=>{const seen=new Set(),x=[...who].sort((a,b)=>a.x-b.x),ask=m=>{if(most<1||seen.has(m)||seen.size+P.tries>0&&V.clock()-t0>SPELL)return false;seen.add(m);most--;left--;P.tries++;return go(m)},of=g=>who.reduce((m,n,i)=>m|(g(n)?1<<i:0),0),bit=n=>1<<who.indexOf(n);
    if(who.every(n=>side.get(n)!=null))ask(was);ask(of(n=>x.indexOf(n)<x.length/2));ask(of(n=>n.x<(L+R)/2));ask(of(n=>{const i=order.indexOf(n),o=order[i^1];return o?n.x<o.x||n.x===o.x&&i%2===0:n.x<(L+R)/2}));for(const k of [0,1])ask(of(n=>order.indexOf(n)%2===k));
    if(quiet)for(let on=true;on&&most>0;){on=false;const m=()=>best().m;for(const n of order)on=ask(m()^bit(n))||on;for(let i=1;i<order.length;i++){const a=bit(order[i-1]),b=bit(order[i]);if(!(m()&a)!==!(m()&b))on=ask(m()^a^b)||on}if(V.clock()-t0>SPELL)break}};
  const seat=()=>who.reduce((m,n,i)=>m|(side.get(n)?1<<i:0),0),arrange=(search,best0)=>{let best=null,spare=left>>1;const was=seat(),how=search?[0,1,2].slice(best0?M.plain:V.wide||f.every(n=>n.airy)?0:1):[M.plain];let turns=how.length;
  for(const plain of how){const tryOut=m=>{const l=column(m,1,plain,search),r=column(full^m,0,plain,search),set=[...l.set,...r.set];let cost=l.cost+r.cost+plain*50;
      if(search)who.forEach((n,i)=>{if(side.get(n)!=null&&side.get(n)!==(m>>i&1))cost+=n.named?45:12});
      for(const a of l.set)for(const b of r.set)if(b.n.x<a.n.x-.5)cost+=25+2*(a.n.x-b.n.x); // west to the left
      if(!best||cost<best.cost){best={cost,m,set,plain,hit:l.hit+r.hit,shift:[r.s,l.s]};return true}return false};
    if(!search||!many)for(let m=search?0:was;m<=(search?full:was);m++)tryOut(m);else{const had=left;few(tryOut,()=>best,was,Math.ceil(spare/turns--));spare-=had-left}
    if(!best?.hit)break}if(!best)return null;
  if(mast){const n=lead,h=la.h/2+1,a=clamp(n.x-lw/2,12,W-12-lw),fx=a-10-n.x,B=best.set.map(q=>q.box),spots=[Math.max(n.y+9,...B.map(b=>b.u))+h+7,Math.min(n.y-9,...B.map(b=>b.t))-h-7].map((y,i)=>{ // a long name on a narrow screen: across the foot of the cluster, or its head
      const fy=y-n.y,b=fills(n,{l:0,art:la,x:fx,y:fy});return {n,l:0,k:V.big,fx,fy,ex:0,ey:fy+(i?h+1:-h-1),box:b,bad:taken.filter(o=>o.n!==n&&over(o,b)).length+(b.t<V.top||b.u>H-4?3:0)}});
    const k=M.head||0;M.head=spots[1-k].bad<spots[k].bad?1-k:k;best.set.unshift(spots[M.head])}
  return best};
  const free=q=>!(q.n.o>.9)||q.box.a>=4&&q.box.b<=W-4&&!(V.low&&q.box.t<62)&&!taken.some(o=>o.n!==q.n&&over(o,q.box))&&!crosses(q.n,q.ex??lineEnd(q.l,q.fx),q.ey??q.fy);
  const clear=q=>q.n===lead||free(q); // the place in hand is always named, but the rest makes room for it
  /* Many: first as many as there are seats, then, while some have no room, without the last of them. Whichever leaves most names up. */
  const think=best=>{let top=null;left=TRIES;t0=V.clock();P.tries=0;if(quiet)use(first().slice(0,SEATS));
    for(let i=0;i<3;i++){const b=arrange(true,best&&!quiet);if(!b)break;b.who=who;b.up=b.set.filter(q=>q.n===lead||free(q)&&Math.hypot(q.fx,q.fy)<lim).length;if(!top||b.up>top.up)top=b;const none=who.length-b.up;if(!quiet||!none||who.length<3||V.clock()-t0>SPELL)break;use(who.slice(0,who.length-(none+1>>1)))}
    use(top.who);P.most=Math.max(P.most||0,P.tries);return top};
  /* An arrangement is kept for as long as it fits, however the earth is turned. It is thought out again when a name in it is in the way of something, or when
     what is in it changes; and once more when all is still, in case there is now a plainly better one. */
  let best=M.sign===sign&&M.shift&&who.every(n=>side.get(n)!=null)?arrange(false):null;const fits=best&&best.set.every(free),rest=quiet&&P.still!==at&&now-P.at>V.rethink,
    off=a=>a.set.some(q=>q.n===lead&&!free(q)),lost=quiet&&best&&P.again!==at&&off(best),again=lost&&now-P.at>V.retry;if(lost)wait=true;if(again)P.again=at; // the place in hand is the one that does not fit: one more try, once all the names are in
  if(!best||again||!fits&&(quiet?P.still!==at:!many&&V.afresh(P.at&&P))||rest&&!V.searched){const had=who,kept=best?best.set.filter(free).length:0,b=many?think(best):arrange(true,best&&!quiet);thought=true;P.at=now;P.R=V.R;if(quiet)P.still=at;
    if(!best||again&&!off(b)||!fits&&b.set.filter(free).length>kept||many&&best&&b.set.filter(free).length>kept||fits&&!b.hit&&(!many||b.who.length===had.length)&&(b.plain<best.plain||b.plain===best.plain&&b.cost<best.cost-25)){if(many){M.who=who;for(const n of f)side.set(n,null)}M.plain=b.plain;M.shift=b.shift;who.forEach((n,i)=>side.set(n,b.m>>i&1));M.sign=sign}else if(many)use(had);best=arrange(false)}
  if(P.still!==at)wait=true;
  /* While the globe is being turned a name does not stir from beside its own dot: it rides along as it was, or bows out. If it has a better place once all is
     still, it goes out here and comes up there; it is never seen to cross. */
  best.set=best.set.map(q=>{const n=q.n,f=n.fanned.held;if(!f||!n.named||n===lead)return q;if(!quiet)return {n,...f,box:{a:n.x+f.r.a,b:n.x+f.r.b,t:n.y+f.r.t,u:n.y+f.r.u,m:n}};return Math.hypot(q.fx-f.fx,q.fy-f.fy)>5||q.l!==f.l?{...q,gone:true}:q});
  const seats=best.set.filter(q=>q.n.o>.9&&!q.gone&&(q.n===lead||Math.hypot(q.fx,q.fy)<lim)&&clear(q));
  return {seats,memory:M,sides:side,wait,thought}};

/* C, planned. The place of every name is known beforehand; this only says whether a name is in its place yet, and up. m: the mark, {x,y,o,s,named,spot,swap}; c: its place, or none.
   P: now; swap: how long a name is out of sight between two places; leaving: the plan is about to be given up, and only who "stays" remains; seen: how much there is to see of it there.
   The answer: spot and swap as they are from now on; settle: it has come to c just now; box: what it fills; up: it comes up or goes, null if neither; wait: it is on its way. */
const planned=(m,c,P)=>{const r={spot:m.spot,swap:m.swap,settle:false,box:null,up:null,wait:false};
  if(!m.o){r.spot=null;return r}
  if(!c||P.leaving){if(!c||!P.stays(m))r.up=false;return r}
  let named=m.named;if(m.spot!==c.id){if(named){r.swap={at:P.now};r.up=named=false}if(r.swap&&P.now-r.swap.at<P.swap){r.wait=true;return r}r.swap=null;r.spot=c.id;r.settle=true}
  r.box={a:m.x+c.a,b:m.x+c.b,t:m.y+c.t,u:m.y+c.u,m};const k=P.seen(m,c),up=m.s>.6&&(named?m.o>.2&&k>.5:m.o>.3&&k>.9);if(up!==named)r.up=up;return r}; // at the edge a name is up or it is not: none stands there half gone

/* D, mended. The spots of C were found for a place in the middle of the screen, and hold for nearly every view of it. Towards the edge of a very wide screen the earth turns away further than was reckoned with, and there two names can meet; on
   the narrowest phone a spot can be cut off by the edge of the screen while there is room on the other side of the dot; and now and then no spot was found at all. Once the earth is at rest, whoever that happened to has another spot looked for, in just this view.
   Everybody else stays where he is: a spot is only good if it touches nobody, and no dot, line, word or button.
   L: every mark there is to see, {n,x,y,c: its planned spot or none, up: it is there already, keep: it is to have that one or none}; the first come first, and of two that touch the later one has to move.
   P: seen(n,c) how much there is to see of a name in a spot; art(n) its drawing or none; W,H: the screen; walls: boxes, all there is besides the names (those of a mark itself have it in n); row: how high a row a name has to itself, or 0;
   cut: a spot that is cut off is to be mended too, else only those that touch and those without one; bare: how much further off a name may go sooner than do without its drawing.
   The answer: for whoever does not keep to the plan, the spot it has instead, or null if there is none. */
const crosses=(x,y,X,Y,b,g)=>{const a=b.a-g,c=b.b+g,d=b.t-g,e=b.u+g;if(x<a&&X<a||x>c&&X>c||y<d&&Y<d||y>e&&Y>e)return false;if(x>=a&&x<=c&&y>=d&&y<=e||X>=a&&X<=c&&Y>=d&&Y<=e)return true;const w=X-x,h=Y-y,p=h*(a-x)-w*(d-y),q=h*(c-x)-w*(d-y),r=h*(a-x)-w*(e-y),s=h*(c-x)-w*(e-y);
    return !(p>0&&q>0&&r>0&&s>0||p<0&&q<0&&r<0&&s<0)}, // does a line touch a box
  turn=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax),meet=(a,b,c,d,e,f,g,h)=>turn(a,b,c,d,e,f)*turn(a,b,c,d,g,h)<0&&turn(e,f,g,h,a,b)*turn(e,f,g,h,c,d)<0;
/* Every spot there could be round a dot, the nearest first: beside it, or further off with a line to the near end of the name, or (over) to its upper or lower edge. How near is the same for every name, so they are put in order once;
   from "bare" on comes the same again without the drawing. They are looked at one by one, and only as far as need be. */
const RING=(()=>{const out=[],add=(l,x,y,cost,over)=>out.push({l,x,y,cost,over});for(let l=0;l<4;l++)add(l,0,0,l*3);
  for(let y=-220;y<=220;y+=11){for(const l of [0,1])for(const x of [7,16,27,40,55,72,92,115,140])add(l,l?-x:x,y,14+Math.hypot(x+9,y)*.5+Math.abs(y)*.12);if(Math.abs(y)>=22)for(let i=0;i<=8;i++)add(0,i,y,20+Math.abs(y)*.62+Math.abs(i-4)*.8,true)}return out.sort((a,b)=>a.cost-b.cost)})(),
  rings=new Map([[0,RING.map(q=>({...q,k:0}))]]),ringOf=bare=>{if(!rings.has(bare))rings.set(bare,[0,1].flatMap(k=>RING.map(q=>({...q,k,cost:q.cost+k*bare}))).sort((a,b)=>a.cost-b.cost));return rings.get(bare)};
const spotIn=(e,q,art)=>{const {l,y,over:up}=q,x=up?Math.round(-e.w-4+(e.w-10)*q.x/8):q.x,b=nameBox(e,l,0,0,x,l>1?0:y),line=l<2&&(x!==0||y!==0),c={l,x,y:l===2?13+e.up:l===3?-13-e.low:y,a:b.a,b:b.b,t:b.t,u:b.u,line,art:!!art,cost:q.cost,id:''};
  if(line){c.ex=up?clamp(0,b.a+10,b.b-10):lineEnd(l,x);c.ey=up?y<0?b.u+1:b.t-1:y}return c};
const mended=(L,P)=>{const out=new Map(),set=[],late=[],lie=(m,c,g=0,i=g*2)=>{const k=Math.max(0,(P.row-(c.u-c.t))/2),q={m,c,a:m.x+c.a+i,b:m.x+c.b-i,t:m.y+c.t+g,u:m.y+c.u-g,T:m.y+c.t-k,U:m.y+c.u+k};
    q.A=Math.min(q.a,m.x,c.line?m.x+c.ex:m.x);q.B=Math.max(q.b,m.x,c.line?m.x+c.ex:m.x);q.C=Math.min(q.T,m.y,c.line?m.y+c.ey:m.y);q.D=Math.max(q.U,m.y,c.line?m.y+c.ey:m.y);return q}, // A to D: all of it, with its line and its dot
    apart=(p,q)=>p.A>q.B+6||q.A>p.B+6||p.C>q.D+6||q.C>p.D+6,line=(q,b,g)=>q.c.line&&crosses(q.m.x,q.m.y,q.m.x+q.c.ex,q.m.y+q.c.ey,b,g),
    touch=(p,q)=>!apart(p,q)&&(over(p,q)||line(p,q,0)||line(q,p,0)), // as they lie, without the air a name has round its letters
    onDot=(q,m)=>q.m!==m&&m.x+1>q.a&&m.x-1<q.b&&m.y+3>q.t&&m.y-3<q.u;
  for(const m of L){if(!m.c){if(!m.keep)late.push(m);continue}if(P.seen(m.n,m.c)<=(m.up?.5:.9)){if(P.cut&&!m.keep)late.push(m);continue}
    const q=lie(m,m.c,2);if(!P.cut&&(set.some(o=>touch(o,q))||L.some(o=>onDot(q,o))))late.push(m);else set.push(q)}
  for(const q of set)Object.assign(q,lie(q.m,q.c));
  const bar=(o,q)=>!apart(o,q)&&(o.a<q.b+4&&q.a<o.b+4&&o.T<q.U+1&&q.T<o.U+1||line(o,q,3)||line(q,o,3)||o.c.line&&q.c.line&&meet(o.m.x,o.m.y,o.m.x+o.c.ex,o.m.y+o.c.ey,q.m.x,q.m.y,q.m.x+q.c.ex,q.m.y+q.c.ey)), // two names in each other's way
    known=new Map(),about=m=>{if(!known.has(m)){const art=P.art(m.n),e=[art,null].map(a=>extent(m.n.w,m.n.kind==='saved',m.n.sub,a)),far=e[0].w+175,all=art?ringOf(P.bare):rings.get(0);
      known.set(m,{all,got:new Array(all.length),art:art?[art,null]:[null],e:art?e:[e[1]],walls:P.walls.filter(o=>o.n!==m.n&&o.b>m.x-far&&o.a<m.x+far&&o.u>m.y-270&&o.t<m.y+270),dots:L.filter(o=>o!==m&&Math.abs(o.x-m.x)<far&&Math.abs(o.y-m.y)<240).map(o=>({a:o.x,b:o.x,t:o.y,u:o.y,g:Math.min(6,Math.hypot(o.x-m.x,o.y-m.y)*.6)}))})}return known.get(m)},
    /* The i-th spot of a mark, or null if the screen, a dot or the words are in its way; that is found out last, and once. */
    spot=(m,i)=>{const K=about(m);let q=K.got[i];if(q===undefined){const r=K.all[i],e=K.e[r.k],{x,y}=m;q=null;if(r.l>1||y+r.y-e.up>=1&&y+r.y+e.low<=P.H-1&&(r.over||(r.l?x+r.x-e.w>=15:x+r.x+e.w<=P.W-15))){const c=spotIn(e,r,K.art[r.k]),b={a:x+c.a,b:x+c.b,t:y+c.t,u:y+c.u};if(b.a>=1&&b.t>=1&&b.b<=P.W-1&&b.u<=P.H-1&&!K.walls.some(o=>over(o,b)))q=lie(m,c)}K.got[i]=q}return q},
    open=(m,q)=>q.open??=!(q.c.line&&about(m).dots.some(o=>o.a<=q.B+6&&o.a>=q.A-6&&o.t<=q.D+6&&o.t>=q.C-6&&crosses(m.x,m.y,m.x+q.c.ex,m.y+q.c.ey,o,o.g)))&&P.seen(m.n,q.c)>=1,
    near=(m,but)=>{const far=about(m).e[0].w+185;return set.filter(o=>o!==but&&o.B>m.x-far&&o.A<m.x+far&&o.D>m.y-280&&o.C<m.y+280)},
    seat=m=>{const N=about(m).all.length,by=near(m);for(let i=0;i<N;i++){const q=spot(m,i);if(q&&!by.some(o=>bar(o,q))&&open(m,q))return q}},
    take=q=>{q.c.id=['m',q.c.l,q.c.x,q.c.l>1?0:q.c.y,q.c.art?1:0].join();return q};
  /* If all of them are taken, one other name may step aside, as long as there is another spot for it; but not the first of all, which is the place in hand or in the middle. */
  const free=new Map(),others=o=>{if(!free.has(o)){const n=about(o.m).all.length,by=near(o.m,o),L=[];for(let i=0;i<n;i++){const q=spot(o.m,i);if(q&&!by.some(p=>bar(p,q))&&open(o.m,q))L.push(q)}free.set(o,L)}return free.get(o)}; // where a name could go, as long as nobody else moves
  const aside=(m,drawn)=>{const N=about(m).all.length,by=near(m),had=P.art(m.n);for(let i=0;i<N;i++){const q=spot(m,i);if(!q||drawn&&!q.c.art&&had)continue;let o=null,n=0;for(const p of by)if(bar(p,q)){o=p;if(++n>1)break}if(n!==1||o.m===L[0]||o.m.keep||!others(o).length||!open(m,q))continue;
      const to=others(o).find(p=>!bar(q,p));if(to&&(!drawn||to.c.art||!P.art(o.m.n))){set[set.indexOf(o)]=take(q);set.push(take(to));free.clear();return true}}return false};
  for(const m of late){const q=seat(m),bare=q&&!P.cut&&!q.c.art&&P.art(m.n);if(q&&!(bare&&aside(m,true))){set.push(take(q));free.clear()}else if(!q&&!aside(m,true)&&!aside(m,false)&&m.c&&!P.cut)out.set(m.n,null)}
  for(const q of set)if(q.c!==q.m.c)out.set(q.m.n,q.c);
  return out};

to.Place=Object.freeze({clamp,dot,ease,page:Object.freeze(measured(page)),desk:Object.freeze({long:desk,...measured(desk)}),inside,over,near,extent,nameBox,boxesRound,lineEnd,along,clearOfWords,airOf,fills,anchored,furtherOff,shared,planned,mended});
})(self);
