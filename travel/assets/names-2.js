/* Almost Familiar: where the names go at the closest (see chart and LEVEL in the journal's script). It runs in a worker, away from the page, since the page is busy painting the earth.
   In: the size of the screen, what is taken on it, and the places with the widths of their names. Out: two lists, one spot for each place in each, the nearest view first. */
/* Where every name goes at the closest. For each place the spots beside its dot are tried in order of nearness: right of it, left, under, over, then further off with a line to it. A spot is
   good if, all the way from LEVEL to the nearest there is, the name and its drawing keep off every dot, every other name and every line; on a phone each also has a row 44 high to itself.
   The places of one region must all be on the screen together when the region is in the middle. Crowded places are gone through in many different orders, and the best is kept. */
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let IN,W,H,TAP;
const inside=(b,f)=>b.a>=f.a&&b.b<=f.b&&b.t>=f.t&&b.u<=f.u&&!(b.b>f.la&&b.t<f.lu);
const midOf=L=>{const m=L.reduce((s,l)=>s.map((x,k)=>x+l.v[k]),[0,0,0]),l=Math.hypot(...m);return m.map(x=>x/l)};
const away=(o,v,R)=>{const l=Math.hypot(o[0],o[1])||1;return {x:(-o[1]*v[0]+o[0]*v[1])/l*R,y:-((-o[2]*o[0]*v[0]-o[2]*o[1]*v[1])/l+l*v[2])*R}}; // from one place to another, in pixels
function fitted(L,lo,hi){const m=midOf(L),p=L.map(n=>away(m,n.v,1)),q=k=>Math.max(...p.map(o=>o[k]))-Math.min(...p.map(o=>o[k]));return clamp(Math.min((W-(TAP?150:330))/(q('x')||1e-9),(H-320)/(q('y')||1e-9)),lo,hi)}
function plot1(low1,top,over){
  const plan=new Map();const M=5,Z=[0,.25,.5,.75,1].map(k=>low1*Math.pow(top/low1,k)),F=IN.frame,L=IN.L,gone=new Map();
  for(const n of L){const o=L.filter(m=>m!==n&&dot(m.v,n.v)>.995).map(m=>({m,p:Z.map(R=>away(n.v,m.v,R))})).filter(o=>Math.hypot(o.p[4].x,o.p[4].y)<760);gone.set(n,o)}
  const cut=(x,y,X,Y,b,g)=>{let t0=0,t1=1;for(const [d,lo,hi,s] of [[X-x,b.a-g,b.b+g,x],[Y-y,b.t-g,b.u+g,y]]){if(Math.abs(d)<1e-6){if(s<lo||s>hi)return false;continue}let p=(lo-s)/d,q=(hi-s)/d;if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q)}return t0<=t1}, // does a line touch a box
    by=(x,y,X,Y)=>{const d=X*X+Y*Y,t=d?clamp((x*X+y*Y)/d):0;return Math.hypot(x-X*t,y-Y*t)},turn=(ax,ay,bx,by1,cx,cy)=>(bx-ax)*(cy-ay)-(by1-ay)*(cx-ax),cross=(a,b,c,d,e,f,g,h)=>turn(a,b,c,d,e,f)*turn(a,b,c,d,g,h)<0&&turn(e,f,g,h,a,b)*turn(e,f,g,h,c,d)<0;
  let tight=false;const spots=(n,group,lone)=>{tight=gone.get(n).some(o=>Math.max(Math.abs(o.p[4].x),Math.abs(o.p[4].y))<52);const A=spots1(n,group,lone,n.art,0);return W<360&&!lone&&!n.drawn?[...A,...spots1(n,group,lone,null,400)].sort((a,b)=>a.cost-b.cost):A}, // on the narrowest phones one may do without its drawing sooner than be off the screen, but for those marked data-drawn on the page
   spots1=(n,group,lone,art,more)=>{const w=n.w+(art?art.p:0),tall=n.kind==='saved'?9:12,down=n.sub?30:tall===9?9:11,mid=n.sub?10.5:(down-tall)/2,h=art?art.h/2+1:0;let up=Math.max(tall,h-mid),low=Math.max(down,mid+h);const out=[],at=group&&fitted(group,low1,top),c0=group&&away(midOf(group),n.v,at);
    const add=(l,x,y,cost,over)=>{const X=x,b=l===2?{a:-w/2-3,b:w/2+3,t:13,u:13+up+low+1}:l===3?{a:-w/2-3,b:w/2+3,t:-13-up-low,u:-12}:{a:l?X-w-14:X+10,b:l?X-10:X+w+14,t:y-up,u:y+low};if(l>1)y=l===2?13+up:-13-low;
      const c={l,x,y,...b,line:l<2&&(x!==0||y!==0),art:!!art,cost:cost+more};if(TAP){const k=(44-(b.u-b.t))/2;c.T=k>0?{a:b.a,b:b.b,t:b.t-k,u:b.u+k}:b}else c.T=b;
      if(c.line){if(over){c.ex=clamp(0,b.a+10,b.b-10);c.ey=y<0?b.u+1:b.t-1}else{c.ex=x+(l?-9:9);c.ey=y}}
      if(!inside(b,F))c.cost+=6000;else if(c0&&!inside({a:c0.x+b.a,b:c0.x+b.b,t:c0.y+b.t,u:c0.y+b.u},F))c.cost+=1500;
      for(const o of gone.get(n)){const p=o.p[4];if(Math.hypot(p.x,p.y)<(tight?150:60)&&!inside({a:b.a-p.x,b:b.b-p.x,t:b.t-p.y,u:b.u-p.y},F))c.cost+=tight&&W>=360?150:8} // with a neighbour in the middle it should still be on the screen
      for(const o of gone.get(n))for(const p of o.p){if(p.x>c.T.a-M-3&&p.x<c.T.b+M+3&&p.y>c.T.t-(TAP?1:M)-3&&p.y<c.T.u+(TAP?1:M)+3)return;if(c.line&&by(p.x,p.y,c.ex,c.ey)<Math.min(6.5,Math.hypot(p.x,p.y)*.7))return}
      c.id=[l,x,y,art?1:0].join();out.push(c)};
    add(0,0,0,0);add(1,0,0,3);add(2,0,0,9);add(3,0,0,10);
    if(lone&&out.some(c=>c.cost<200)&&!(over&&over.get(n)&&over.get(n).line)){const was=over&&over.get(n);if(was)for(const c of out)if(c.id===was.id&&c.cost<200)c.cost=-30;return out.sort((a,b)=>a.cost-b.cost)}
    for(let y=-220;y<=220;y+=11)for(const l of [0,1]){for(const x of [7,16,27,40,55,72,92,115,140]){const d=Math.hypot(x+9,y);add(l,l?-x:x,y,14+d*.5+Math.abs(y)*.12)}
      if(Math.abs(y)>=22&&!l)for(let k=0;k<=8;k++){const x=-w-14+10+(w-10)*k/8-(k?0:0);add(0,Math.round(x),y,20+Math.abs(y)*.62+Math.abs(k-4)*.8,true)}}
    const was=over&&over.get(n);if(was)for(const c of out)if(c.id===was.id&&c.cost<200)c.cost=-30;return out.sort((a,b)=>a.cost-b.cost)};
  const near1=new Map(L.map(n=>[n,new Map(gone.get(n).map(o=>[o.m,o.p]))])),known=new Map();let ids=0;
  const clash1=(n,c,m,k,P)=>{for(const p of P){const T=k.T,x=p.x,y=p.y,g=Math.min(16,Math.hypot(x,y)*far1),r=R1+g,q=M+g;if(c.T.a<T.b+x+q&&T.a+x<c.T.b+q&&c.T.t<T.u+y+r&&T.t+y<c.T.u+r)return true;
      if(c.line&&cut(-x,-y,c.ex-x,c.ey-y,k,M)||k.line&&cut(x,y,x+k.ex,y+k.ey,c,M))return true;if(c.line&&k.line&&cross(0,0,c.ex,c.ey,x,y,x+k.ex,y+k.ey))return true}return false},R1=TAP?1:M,far1=Math.min(.09,(W*W+H*H)/8/low1/low1*1.5); // towards the edge of the screen the earth turns away and everything draws together a little
  const clash=(n,c,m,k)=>{const P=near1.get(n).get(m);if(!P)return false;const a=c.i??=++ids,b=k.i??=++ids,key=a<b?a*65536+b:b*65536+a;let v=known.get(key);if(v===undefined)known.set(key,v=clash1(n,c,m,k,P));return v};
  // who could be in whose way
  const left=new Set(L),sets=[];while(left.size){const g=[[...left][0]];left.delete(g[0]);for(const n of g)for(const o of gone.get(n))if(left.has(o.m)&&Math.hypot(o.p[0].x,o.p[0].y)<170){left.delete(o.m);g.push(o.m)}sets.push(g)}
  sets.sort((a,b)=>b.length-a.length);let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,put=(n,c)=>plan.set(n,c);
  for(const g of sets){const S=new Map();for(const n of g){S.set(n,spots(n,n.one?L.filter(l=>l.one===n.one):n.fan&&n.fan.length<9?n.fan:null,g.length===1))}const fixed=(n,c)=>gone.get(n).some(o=>!g.includes(o.m)&&plan.has(o.m)&&clash(n,c,o.m,plan.get(o.m)));
    for(const n of g){const a=S.get(n).filter(c=>!fixed(n,c));S.set(n,a.length||g.length>1?a:spots(n,null).filter(c=>!fixed(n,c)))}const got=new Map(),heavy=new Map(g.map(n=>[n,1])),count=()=>g.reduce((t,n)=>t+(got.has(n)?got.get(n).cost:20000),0),price=(n,c,most)=>{let p=c.cost;for(const [m,k] of got)if(m!==n&&clash(n,c,m,k)&&(p+=110*heavy.get(m)-60)>=most)return most;return p};
    // whoever has no spot takes the one that costs least, counting those it would push out; they look again. Once all are seated the dearest few get up and try for something better
    let best=null,since=0,wait=[...g].sort((a,b)=>S.get(a).length-S.get(b).length);
    for(let t=0;t<(g.length===1?1:7000)&&t-since<(best&&best.good?g.length*14:4200);t++){if(t%700===699&&!best?.good){got.clear();for(const n of g)heavy.set(n,1);wait=[...g].sort(()=>rnd()-.5)} // stuck: from the beginning, in another order
      if(wait.length){const n=wait.shift();let pick=null,p=1e9;for(const c of S.get(n)){if(c.cost>=p)break;const q=price(n,c,p);if(q<p){p=q;pick=c}}if(!pick)continue;for(const [m,k] of [...got])if(clash(n,pick,m,k)){got.delete(m);heavy.set(m,heavy.get(m)+1);wait.push(m)}got.set(n,pick);if(wait.length)continue}
      for(const n of g){if(!got.has(n))continue;const own=got.get(n);for(const c of S.get(n)){if(c.cost>=own.cost)break;if(price(n,c,own.cost)<own.cost&&![...got].some(([m,k])=>m!==n&&clash(n,c,m,k))){got.set(n,c);break}}}
      const cost=count();if(!best||cost<best.cost-1){best={cost,got:new Map(got),good:g.every(n=>got.get(n)?.cost<1400)};since=t}
      if(g.length<2)break;for(const n of g)heavy.set(n,1);const dear=[...got].sort((a,b)=>b[1].cost-a[1].cost),out=[dear[Math.floor(rnd()*rnd()*dear.length)][0],dear[Math.floor(rnd()*dear.length)][0]];const near=out[0];
      for(const n of new Set(out)){got.delete(n);wait.push(n)}for(const m of near1.get(near).keys())if(got.has(m)&&rnd()<.25){got.delete(m);wait.push(m)}}
    best??={got};
    for(const [n,c] of best.got){c.apart=Math.min(9,...gone.get(n).map(o=>Math.max(Math.abs(o.p[4].x),Math.abs(o.p[4].y))/top));put(n,c)}}
  return plan}
onmessage=e=>{IN=e.data;({W,H,TAP}=IN);for(const n of IN.L)if(n.fan)n.fan=n.fan.map(i=>IN.L[i]);
  const a=plot1(IN.HALF*.95,IN.RMAX,null),b=plot1(IN.LEVEL*.95,IN.HALF*1.02,a);postMessage({fit:IN.fit,sets:[a,b].map(P=>IN.L.map(n=>P.get(n)||null))})};
