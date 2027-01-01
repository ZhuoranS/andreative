/* Almost Familiar: where the names go at the closest (see chart and LEVEL in the journal's script). It runs in a worker, away from the page, since the page is busy painting the earth.
   In: the size of the screen, what is taken on it, and the places with the widths of their names. Out: two lists, one spot for each place in each, the nearest view first. */
/* Where every name goes at the closest. For each place the spots beside its dot are tried in order of nearness: right of it, left, under, over, then further off with a line to it. A spot is
   good if, all the way from LEVEL to the nearest there is, the name and its drawing keep off every dot, every other name and every line; on a phone each also has a row 44 high to itself.
   The places of one region must all be on the screen together when the region is in the middle. Everybody is seated first, and then a few neighbours at a time look for something better. */
/* A length by way of a square root, which comes out the same to the last digit however often it has been asked for; Math.hypot and Math.pow may not once the browser has made them faster, and one digit is
   enough to send the search below another way. So everybody with the same screen sees the same map. */
const long=(x,y,z=0)=>Math.sqrt(x*x+y*y+z*z);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let IN,W,H,TAP;
const inside=(b,f)=>b.a>=f.a&&b.b<=f.b&&b.t>=f.t&&b.u<=f.u&&!(b.b>f.la&&b.t<f.lu);
const midOf=L=>{const m=L.reduce((s,l)=>s.map((x,k)=>x+l.v[k]),[0,0,0]),l=long(m[0],m[1],m[2]);return m.map(x=>x/l)};
const away=(o,v,R)=>{const l=long(o[0],o[1])||1;return {x:(-o[1]*v[0]+o[0]*v[1])/l*R,y:-((-o[2]*o[0]*v[0]-o[2]*o[1]*v[1])/l+l*v[2])*R}}; // from one place to another, in pixels
function fitted(L,lo,hi){const m=midOf(L),p=L.map(n=>away(m,n.v,1)),q=k=>Math.max(...p.map(o=>o[k]))-Math.min(...p.map(o=>o[k]));return clamp(Math.min((W-(TAP?150:330))/(q('x')||1e-9),(H-320)/(q('y')||1e-9)),lo,hi)}
function plot1(low1,top,over){
  const plan=new Map(),ease=new Map(),vast=W>1600;let lean;const M=5,q=Math.sqrt(top/low1),q2=Math.sqrt(q),Z=[low1,low1*q2,low1*q,low1*q*q2,top],full=Z.map(R=>W<900?0:W/2/R*1.2),none0=[0,0,0,0,0],F=IN.frame,L=IN.L,gone=new Map();
  for(const n of L){const o=L.filter(m=>m!==n&&dot(m.v,n.v)>.98).map(m=>({m,p:Z.map(R=>away(n.v,m.v,R))})).filter(o=>long(o.p[4].x,o.p[4].y)<760||long(o.p[0].x,o.p[0].y)<460);for(const q of o)q.p.wide=dot(q.m.v,n.v)<=.995||long(q.p[4].x,q.p[4].y)>=760;gone.set(n,o)} // whoever could be within reach of its name; those at arm's length (wide) have only to keep off it, without the room that is left between neighbours
  const cut=(x,y,X,Y,b,g)=>{let t0=0,t1=1;for(let k=0;k<2;k++){const d=k?Y-y:X-x,lo=k?b.t-g:b.a-g,hi=k?b.u+g:b.b+g,s=k?y:x;if(Math.abs(d)<1e-6){if(s<lo||s>hi)return false;continue}let p=(lo-s)/d,q=(hi-s)/d;if(p>q){const o=p;p=q;q=o}if(p>t0)t0=p;if(q<t1)t1=q}return t0<=t1}, // does a line touch a box
    by=(x,y,X,Y)=>{const d=X*X+Y*Y,t=d?clamp((x*X+y*Y)/d):0;return long(x-X*t,y-Y*t)},turn=(ax,ay,bx,by1,cx,cy)=>(bx-ax)*(cy-ay)-(by1-ay)*(cx-ax),cross=(a,b,c,d,e,f,g,h)=>turn(a,b,c,d,e,f)*turn(a,b,c,d,g,h)<0&&turn(e,f,g,h,a,b)*turn(e,f,g,h,c,d)<0;
  let tight=false;const spots=(n,group,lone)=>{tight=gone.get(n).some(o=>Math.max(Math.abs(o.p[4].x),Math.abs(o.p[4].y))<52);const A=spots1(n,group,lone,n.art,0);return W<360&&!lone&&!n.drawn?[...A,...spots1(n,group,lone,null,400)].sort((a,b)=>a.cost-b.cost):A}, // on the narrowest phones one may do without its drawing sooner than be off the screen, but for those marked data-drawn on the page
   spots1=(n,group,lone,art,more)=>{const own=ease.get(n)??1,w=n.w+(art?art.p:0),tall=n.kind==='saved'?9:12,down=n.sub?30:tall===9?9:11,mid=n.sub?10.5:(down-tall)/2,h=art?art.h/2+1:0;let up=Math.max(tall,h-mid),low=Math.max(down,mid+h);const out=[],at=group&&fitted(group,low1,top),c0=group&&away(midOf(group),n.v,at);
    const add=(l,x,y,cost,over,e=0)=>{const X=x,b=l===2?{a:-w/2-3,b:w/2+3,t:13,u:13+up+low+1}:l===3?{a:-w/2-3,b:w/2+3,t:-13-up-low,u:-12}:{a:l?X-w-14:X+10,b:l?X-10:X+w+14,t:y-up,u:y+low};if(l>1)y=l===2?13+up:-13-low;
      const c={l,x,y,...b,line:l<2&&(x!==0||y!==0),art:!!art,cost:cost+more};if(TAP){const k=(44-(b.u-b.t))/2;c.T=k>0?{a:b.a,b:b.b,t:b.t-k,u:b.u+k}:b}else c.T=b;
      if(c.line){if(over){c.ex=clamp(e,b.a+10,b.b-10);if(e&&c.ex!==e)return;c.ey=y<0?b.u+1:b.t-1}else{c.ex=x+(l?-9:9);c.ey=y}}
      if(!inside(b,F))c.cost+=6000;else if(c0&&!inside({a:c0.x+b.a,b:c0.x+b.b,t:c0.y+b.t,u:c0.y+b.u},F))c.cost+=1500;
      for(const o of gone.get(n)){const p=o.p[4];if(long(p.x,p.y)<(tight?150:60)&&!inside({a:b.a-p.x,b:b.b-p.x,t:b.t-p.y,u:b.u-p.y},F))c.cost+=tight&&W>=360?150:8} // with a neighbour in the middle it should still be on the screen
      for(const o of gone.get(n))if(!o.p.wide)for(let i=0;i<5;i++){const p=o.p[i],q=M+3+Math.min(30,Math.abs(p.y)*lean[i]*own/2),r=(TAP?1:M)+3+Math.min(30,Math.abs(p.x)*lean[i]*own/2);if(p.x>c.T.a-q&&p.x<c.T.b+q&&p.y>c.T.t-r&&p.y<c.T.u+r)return;if(c.line&&by(p.x,p.y,c.ex,c.ey)<Math.min(6.5,long(p.x,p.y)*.7))return}
      const T=c.T,L=c.line;c.A=Math.min(T.a,L?c.ex:0,0);c.B=Math.max(T.b,L?c.ex:0,0);c.C=Math.min(T.t,L?c.ey:0,0);c.D=Math.max(T.u,L?c.ey:0,0);c.id=[l,x,y,art?1:0,e].join();out.push(c)};
    add(0,0,0,0);add(1,0,0,3);add(2,0,0,9);add(3,0,0,10);
    if(lone&&out.some(c=>c.cost<200)&&!(over&&over.get(n)&&over.get(n).line)){const was=over&&over.get(n);if(was)for(const c of out)if(c.id===was.id&&c.cost<200)c.cost=-30;return out.sort((a,b)=>a.cost-b.cost)}
    const far=tight&&TAP?286:220;for(let y=-far;y<=far;y+=11)for(const l of [0,1]){for(const x of [7,16,27,40,55,72,92,115,140]){const d=long(x+9,y);add(l,l?-x:x,y,14+d*.5+Math.abs(y)*.12)}
      if(Math.abs(y)>=22&&!l)for(let k=0;k<=8;k++){const x=Math.round(-w-14+10+(w-10)*k/8);add(0,x,y,20+Math.abs(y)*.62+Math.abs(k-4)*.8,true);if(tight&&Math.abs(y)>=33)for(const e of [-24,24,-52,52])add(0,x,y,24+Math.abs(y)*.62+Math.abs(k-4)*.8+Math.abs(e)*.2,true,e)}} // among near neighbours a line may meet its name off the middle, or there is no way past their dots
    const was=over&&over.get(n);if(was)for(const c of out)if(c.id===was.id&&c.cost<200)c.cost=-30;return out.sort((a,b)=>a.cost-b.cost)};
  const near1=new Map(L.map(n=>[n,new Map(gone.get(n).map(({m,p})=>{const x=p.map(p=>p.x),y=p.map(p=>p.y),e=M+40;p.a=Math.min(...x)-e;p.b=Math.max(...x)+e;p.t=Math.min(...y)-e;p.u=Math.max(...y)+e;return [m,p]}))]));
  const clash1=(n,c,m,k,P)=>{const e=vast?Math.min(ease.get(n)??1,ease.get(m)??1):1,by1=vast?e<1?lean.map(l=>l*e):lean:P.wide?none0:lean;for(let i=0;i<5;i++){const p=P[i],T=k.T,x=p.x,y=p.y,g=Math.min(16,long(x,y)*far1),r=R1+Math.min(40,g+Math.abs(x)*by1[i]),q=M+Math.min(40,g+Math.abs(y)*by1[i]),s=M+Math.min(25,Math.max(0,long(x,y)-150)*by1[i]);if(c.T.a<T.b+x+q&&T.a+x<c.T.b+q&&c.T.t<T.u+y+r&&T.t+y<c.T.u+r)return true;
      if(c.line&&cut(-x,-y,c.ex-x,c.ey-y,k,s)||k.line&&cut(x,y,x+k.ex,y+k.ey,c,s))return true;if(c.line&&k.line&&cross(0,0,c.ex,c.ey,x,y,x+k.ex,y+k.ey))return true}return false},R1=TAP?1:M,far1=Math.min(.09,(W*W+H*H)/8/low1/low1*1.5); // towards the edge of the screen the earth turns away and everything draws together a little;
  // and on a wide screen north leans over there, so that what stood beside a name may come to stand above it
  const off=(P,c,k)=>!P||c.B<k.A+P.a||c.A>k.B+P.b||c.D<k.C+P.t||c.C>k.D+P.u,touch=(n,c,m,k)=>{const P=near1.get(n).get(m);return !off(P,c,k)&&clash1(n,c,m,k,P)};
  let seen=[],all=0;const clash=(P,n,c,m,k)=>{if(off(P,c,k))return false;const t=seen[k.i]??=new Uint8Array((all>>2)+1),s=(c.i&3)*2,v=t[c.i>>2]>>s&3;if(v)return v>1;const hit=clash1(n,c,m,k,P);t[c.i>>2]|=(hit?2:1)<<s;return hit}; // k sits already; what it was found to touch is kept, two bits for each spot
  // who could be in whose way
  const left=new Set(L),sets=[];while(left.size){const g=[[...left][0]];left.delete(g[0]);for(const n of g)for(const o of gone.get(n))if(left.has(o.m)&&long(o.p[0].x,o.p[0].y)<170){left.delete(o.m);g.push(o.m)}sets.push(g)}
  sets.sort((a,b)=>b.length-a.length);let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,put=(n,c)=>plan.set(n,c);
  for(const g of sets){lean=full;const S=new Map(),fixed=(n,c)=>gone.get(n).some(o=>!g.includes(o.m)&&plan.has(o.m)&&touch(n,c,o.m,plan.get(o.m))),lay=()=>{for(const n of g)S.set(n,spots(n,n.one?L.filter(l=>l.one===n.one):n.fan&&n.fan.length<9?n.fan:null,g.length===1));
    for(const n of g){const a=S.get(n).filter(c=>!fixed(n,c));S.set(n,a.length||g.length>1?a:spots(n,null).filter(c=>!fixed(n,c)))}seen=[];all=0;for(const n of g)for(const c of S.get(n))c.i=all++};lay();const got=new Map(),heavy=new Map(),about=new Map(g.map(n=>[n,g.filter(m=>m!==n&&near1.get(n).has(m))])),far=(n,m)=>long(near1.get(n).get(m)[2].x,near1.get(n).get(m)[2].y);
    /* Those without a spot are seated one after another. Each takes the spot that costs least, counting whoever it would push out; they look again. Only the ones in "who" may be pushed. */
    const seat=(wait,who,most)=>{heavy.clear();for(let t=0;wait.length&&t<most;t++){const n=wait.shift(),near=about.get(n).filter(m=>got.has(m)),by=near.map(m=>near1.get(n).get(m)),on=near.map(m=>got.get(m)),toll=near.map(m=>who.has(m)?50+110*(heavy.get(m)||0):1e9);let pick=null,p=1e9;
        for(const c of S.get(n)){if(c.cost>=p)break;let q=c.cost;for(let i=0;i<near.length;i++)if(clash(by[i],n,c,near[i],on[i])&&(q+=toll[i])>=p)break;if(q<p){p=q;pick=c}}
        if(!pick)continue;for(let i=0;i<near.length;i++)if(clash(by[i],n,pick,near[i],on[i])){const m=near[i];got.delete(m);heavy.set(m,(heavy.get(m)||0)+1);wait.push(m)}got.set(n,pick)}};
    /* Where that leaves somebody out, everybody is packed at once: a sample of each one's spots and a table of which of them touch; then, over and over, one that touches somebody moves to where it touches
       least, and whoever keeps being in the way weighs more. If that does not come out, the best of each sample is kept and the rest drawn anew. */
    const pack=(K,rounds,steps)=>{const N=g.length,all=g.map(n=>S.get(n).filter(c=>c.cost<4000)),P=g.map(n=>g.map(m=>n!==m&&near1.get(n).get(m))),ways=g.map(()=>new Float64Array(N).fill(1));if(all.some(a=>!a.length))return false;let A=all.map(a=>a.slice(0,K>>2)),on=A.map(()=>0);
      for(let r=0;r<rounds;r++){A=A.map((a,i)=>{const s=new Set(a);for(let k=0;s.size<Math.min(K,all[i].length)&&k<K*9;k++)s.add(all[i][Math.floor(rnd()*all[i].length)]);return [...s]});
        const T=g.map(()=>[]),W=A.map(a=>new Float64Array(a.length)),rest=A.map(a=>new Int32Array(a.length));
        for(let i=0;i<N;i++)for(let j=0;j<i;j++)if(P[i][j]){const t=T[i][j]=A[i].map(()=>new Uint8Array(A[j].length)),u=T[j][i]=A[j].map(()=>new Uint8Array(A[i].length));A[i].forEach((c,a)=>A[j].forEach((k,b)=>{if(!off(P[i][j],c,k)&&clash1(g[i],c,g[j],k,P[i][j]))t[a][b]=u[b][a]=1}))}
        const add=(j,b,k)=>{for(let i=0;i<N;i++)if(T[j][i]){const t=T[j][i][b],f=W[i],w=ways[i][j]*k;for(let a=0;a<f.length;a++)if(t[a])f[a]+=w}};for(let j=0;j<N;j++)add(j,on[j],1);
        for(let t=1;t<steps;t++){const bad=[];for(let i=0;i<N;i++)if(W[i][on[i]]>.5)bad.push(i);if(!bad.length){g.forEach((n,i)=>got.set(n,A[i][on[i]]));return true}
          const i=bad[Math.floor(rnd()*bad.length)],f=W[i],own=on[i],low0=f[own]+A[i][own].cost*.002;let p=-1,low=1e9;for(let a=0;a<f.length;a++)if(a!==own&&rest[i][a]<t){const q=f[a]+A[i][a].cost*.002;if(q<low){low=q;p=a}}if(p<0)continue;
          if(low>=low0)for(let j=0;j<N;j++)if(T[i][j]&&T[i][j][own][on[j]]){ways[i][j]++;ways[j][i]++;const x=T[j][i][on[j]],y=T[i][j][own],h=W[j];for(let a=0;a<f.length;a++)if(x[a])f[a]++;for(let b=0;b<h.length;b++)if(y[b])h[b]++}
          add(i,own,-1);add(i,p,1);on[i]=p;rest[i][own]=t+8+Math.floor(rnd()*8)}
        A=A.map((a,i)=>{const mine=a[on[i]],k=[...a.keys()].sort((x,y)=>W[i][x]-W[i][y]).slice(0,K/3);if(!k.includes(on[i]))k[0]=on[i];const b=k.map(x=>a[x]);on[i]=b.indexOf(mine);return b})}
      return false};
    /* Chance comes from a seed, and never from inside a sort: what a browser makes of answers that contradict each other is its own affair, and changes while it runs. */
    const mixed=L=>{const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},order1=go=>{const at=new Map(g.map(n=>[n,S.get(n).length+(go?(rnd()-.5)*600:0)]));return [...g].sort((a,b)=>at.get(a)-at.get(b))};
    const cost=L=>L.reduce((t,n)=>t+(got.get(n)?.cost??20000),0);let best=null;
    /* On a phone that cannot hold them all with their drawings, those not marked data-drawn may do without, as on the narrowest (see spots), sooner than that a name is missing; a tall one holds them all, and is looked at for longer. */
    const plain=()=>{if(!TAP||W<360)return false;for(const n of g)if(!n.drawn&&n.art){const u=n.one?L.filter(l=>l.one===n.one):n.fan&&n.fan.length<9?n.fan:null;S.set(n,[...S.get(n),...spots1(n,u,false,null,400).filter(c=>!fixed(n,c))].sort((a,b)=>a.cost-b.cost))}seen=[];all=0;for(const n of g)for(const c of S.get(n))c.i=all++;return true};let bare=false;
    /* On a very wide screen the room kept for what stands far from the middle, and leans, can be more than there is: after two goes a fifth less has to do, and so on. On the widest that is asked only of those who were left without a spot, and of whoever they meet. */
    for(let go=0;go<(vast?9:6)&&!(best&&g.every(n=>best.got.get(n)?.cost<4000));go++){if(go>1&&W>=900){if(vast){for(const n of g)if(!(got.get(n)?.cost<4000))ease.set(n,(ease.get(n)??1)*.6)}else lean=full.map(l=>l*(1.2-go*.2));lay()}got.clear();if(!(go&&(pack(80,bare||W<360?14:H<760?6:16,15000)||!bare&&(bare=plain())&&pack(80,14,15000))))seat(order1(go),new Set(g),g.length*40); // afresh, in another order, if anyone was left without, or off the screen; every other time those off the screen look as hard as those without
    /* Then somebody gets up, more often one who sits badly, with a few of the nearest, and they are seated again among the rest. That stands if it came out better. */
    for(let t=0,since=0;g.length>1&&since<g.length*6+30&&t<g.length*45;t++){since++;if(!go&&t>g.length&&g.some(n=>!(got.get(n)?.cost<4000)))break; // not to be mended by a few changing places: see pack
      const dear=[...g].sort((a,b)=>(got.get(b)?.cost??20000)-(got.get(a)?.cost??20000)),n=dear[Math.floor(rnd()*rnd()*rnd()*g.length)],none=go%2?!(got.get(n)?.cost<4000):!got.has(n),bad=none||got.get(n).cost>=390,up=[n,...[...about.get(n)].sort((a,b)=>far(n,a)-far(n,b)).slice(0,1+Math.floor(rnd()*(none?18:bad?11:5)))],was=new Map(up.map(m=>[m,got.get(m)])),old=cost(up);
      if(old<=up.reduce((t,m)=>t+(S.get(m)[0]?.cost??20000),0))continue;for(const m of up)got.delete(m);seat(mixed(up),new Set(up),up.length*(none?15:4));const now=cost(up);
      if(now<old-1)since=0;if(now>old)for(const [m,c] of was)c?got.set(m,c):got.delete(m)}
    const sum=cost(g);if(!best||sum<best.sum)best={sum,got:new Map(got)}}
    for(const [n,c] of best.got){c.apart=Math.min(9,...gone.get(n).map(o=>Math.max(Math.abs(o.p[4].x),Math.abs(o.p[4].y))/top));put(n,c)}}
  return plan}
onmessage=e=>{IN=e.data;({W,H,TAP}=IN);for(const n of IN.L)if(n.fan)n.fan=n.fan.map(i=>IN.L[i]);
  const a=plot1(IN.HALF*.95,IN.RMAX,null),b=plot1(IN.LEVEL*.95,IN.HALF*1.02,a);postMessage({fit:IN.fit,sets:[a,b].map(P=>IN.L.map(n=>P.get(n)||null))})};
