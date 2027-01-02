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

/* C, planned. The place of every name is known beforehand; this only says whether a name is in its place yet, and up. m: the mark, {x,y,o,s,named,spot,swap}; c: its place, or none.
   P: now; swap: how long a name is out of sight between two places; leaving: the plan is about to be given up, and only who "stays" remains; seen: how much there is to see of it there.
   The answer: spot and swap as they are from now on; settle: it has come to c just now; box: what it fills; up: it comes up or goes, null if neither; wait: it is on its way. */
const planned=(m,c,P)=>{const r={spot:m.spot,swap:m.swap,settle:false,box:null,up:null,wait:false};
  if(!m.o){r.spot=null;return r}
  if(!c||P.leaving){if(!c||!P.stays(m))r.up=false;return r}
  let named=m.named;if(m.spot!==c.id){if(named){r.swap={at:P.now};r.up=named=false}if(r.swap&&P.now-r.swap.at<P.swap){r.wait=true;return r}r.swap=null;r.spot=c.id;r.settle=true}
  r.box={a:m.x+c.a,b:m.x+c.b,t:m.y+c.t,u:m.y+c.u,m};const k=P.seen(m,c),up=m.s>.6&&(named?m.o>.2&&k>.5:m.o>.3&&k>.9);if(up!==named)r.up=up;return r}; // at the edge a name is up or it is not: none stands there half gone

to.Place=Object.freeze({clamp,dot,ease,page:Object.freeze(measured(page)),desk:Object.freeze({long:desk,...measured(desk)}),inside,over,near,extent,nameBox,regionBox,storyBox,boxesRound,lineEnd,along,through,bumps,meets,clearOfWords,airOf,fills,anchored,furtherOff,planned});
})(self);
