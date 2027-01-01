(()=>{
'use strict';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],root=document.documentElement,home=root.dataset.view==='door'; // one script for both kinds of page: the front, and a story
/* The sketches: a line drawing beside a name. They come after everything else, and a name never waits for one. */
let SK=null;const sketch=(s,name,k,now)=>{const a=k&&SK&&SK[name],key=a?k:0;if((s.k||0)===key||key&&!now&&drag.on&&s.parentElement.classList.contains('named'))return;s.k=key;s.pad=a?Math.round(a[1]*k)+6:0;s.tall=a?Math.round(a[2]*k):0;
  if(a){let g=$('svg',s);if(!g){const N='http://www.w3.org/2000/svg';g=document.createElementNS(N,'svg');g.setAttribute('aria-hidden','true');g.append(document.createElementNS(N,'path'));s.append(g)}g.setAttribute('viewBox',a[0]);g.setAttribute('width',s.pad-6);g.setAttribute('height',s.tall);g.firstChild.setAttribute('d',a[3]);s.style.setProperty('--p',s.pad+'px');s.style.setProperty('--h',s.tall+'px')}
  else s.style.setProperty('--h','0px'); // the ground goes back to the size of the words
  s.classList.toggle('sk',!!a)},artOf=(name,k)=>{const a=SK&&SK[name];return a?{p:Math.round(a[1]*k)+6,h:Math.round(a[2]*k)}:null},BIG=1.28;
const part=s=>$(s)||document.createElement('div'); // a page that has no such part gets a stand-in that is never shown
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k,wrap=d=>((d+540)%360+360)%360-180,D=Math.PI/180;
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const calm=matchMedia('(prefers-reduced-motion: reduce)'),query=new URLSearchParams(location.search).get('globe');

/* ------------------------------------------------------------------ 1. Read the page.
   On the front, every post is a short <li class="reel"> in <ol id="posts"> with a link for each stop. On its own page it is the <article class="reel"> itself. */
const tidy=t=>t.replace(/\s+/g,' ').trim(),pad=n=>String(n).padStart(2,'0');
const clock=m=>{m=((Math.round(m)%1440)+1440)%1440;const h=Math.floor(m/60);return (h%12||12)+':'+pad(m%60)+(h<12?' AM':' PM')};
const reels=$$('.reel').map((el,n)=>{
  const at=el.dataset.at.split(',').map(Number);let last=0;
  const when=h=>{let [a,b]=h.dataset.time.split(':').map(Number),t=a*60+b;while(t<last)t+=1440;return last=t};
  const stops=$$('.hour,.turn[data-time]',el).map(h=>{
    const t=when(h);if(h.matches('.turn'))return {el:h,t,turn:true};
    const pic=$('.pic',h),i=$('img',h),link=$('a',h),tag=home?h.dataset.tag||'':$('.tag',h)?tidy($('.tag',h).textContent):'';
    return {el:h,t,at:h.dataset.at.split(',').map(Number),town:h.dataset.town,walk:'walk' in h.dataset,name:tidy($(home?'a':'h3',h).textContent),href:home?link.getAttribute('href'):'#'+h.id,pic,shot:$('.shot',h),words:$('.words',h),img:i,tag,real:!!tag&&!/^Substitute/.test(tag),
      subs:$$('.subs li',h),frames:(h.dataset.frames||'').split('/').filter(Boolean).map(f=>f.trim().split(/\s+/).map(Number)),shown:-1,top:0,hold:0};
  });
  return {el,n:n+1,id:el.dataset.id,url:el.dataset.url,minutes:el.dataset.minutes,at,sun:(el.dataset.sun||el.dataset.at).split(',').map(Number),zone:Number(el.dataset.zone),closeup:'closeup' in el.dataset,date:el.dataset.date.split('-').map(Number),title:el.dataset.title,place:el.dataset.place,line:el.dataset.line||'',by:el.dataset.by||'',why:el.dataset.why||'',count:el.dataset.count||'',stops,hours:stops.filter(s=>!s.turn)};
});
const charts=$$('#charts>li').map(el=>({el,id:el.dataset.id,status:el.dataset.status,route:'route' in el.dataset,title:el.dataset.title,line:el.dataset.line,meta:el.dataset.meta||'',from:$('.from',el),
  stops:$$('li',el).map(s=>({name:tidy(s.textContent),code:s.dataset.code||'',note:s.dataset.note||'',left:s.dataset.side==='left',at:s.dataset.at.split(',').map(Number)}))}));
for(const c of charts){c.chart=c;c.reel=reels.find(r=>r.el.dataset.chart===c.id);if(c.reel){c.reel.chart=c;c.status='published'}}
for(const r of reels){const all=r.hours.filter(h=>!h.walk);r.hours.forEach(h=>h.nth=h.walk?'On foot':`Hotel ${all.indexOf(h)+1} of ${all.length}`)} // the walk isn't a hotel, so it isn't counted as one
let reel=reels[0],focus=reel,view=root.dataset.view; // focus: whichever preview the globe is turned to

/* ------------------------------------------------------------------ 2. Where the sun is. */
function sunUTC(ms){ // NOAA's short form: declination and the equation of time
  const d=new Date(ms),day=(ms-Date.UTC(d.getUTCFullYear(),0,1))/864e5,utc=(ms/6e4)%1440,g=2*Math.PI/365*(day-.5),s=Math.sin,c=Math.cos;
  const eot=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g));
  const dec=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g);
  return {lat:dec/D,lon:wrap(-(utc-720+eot)/4),dec,eot};
}
const stamp=(r,min)=>Date.UTC(r.date[0],r.date[1]-1,r.date[2])+(min-r.zone*60)*6e4,sunAt=(r,min)=>sunUTC(stamp(r,min));
function turn(r,noonish,side){ // minutes past the reel's midnight at which the sun crosses the horizon
  const s=sunAt(r,noonish),la=r.sun[0]*D,x=Math.cos(90.833*D)/(Math.cos(la)*Math.cos(s.dec))-Math.tan(la)*Math.tan(s.dec);
  return Math.abs(x)>1?null:720-4*r.sun[1]-s.eot+r.zone*60+side*4*Math.acos(x)/D;
}
const vec=(la,lo)=>[Math.cos(la*D)*Math.cos(lo*D),Math.cos(la*D)*Math.sin(lo*D),Math.sin(la*D)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
for(const r of reels){r.set=turn(r,720,1);r.rise=turn(r,2160,-1);if(r.rise!=null)r.rise+=1440;const q=k=>{const m=r.el.dataset[k];if(m){const [a,b]=m.split(':').map(Number);return a*60+b}};r.set=q('sunset')??r.set;const up=q('sunrise');if(up!=null)r.rise=up+1440}

/* ------------------------------------------------------------------ 3. The door: the published stories, made from the posts; then the atlas, which is every place on the globe and whatever is not a story yet. */
const shelf=$('#shelf'),dpins=part('#dpins'),intro=$('#intro');
const entry=s=>{const a=make('a'),name=make('span','n',s.name);a.href=s.href;if(s.walk)name.append(' ',make('em','','on foot'));a.append(make('span','c',clock(s.t)),name,make('span','p',s.town));const li=make('li',s.walk?'walk':'');li.append(a);return li}; // one row, wherever a story is listed
const day=r=>new Date(Date.UTC(r.date[0],r.date[1]-1,r.date[2])).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
for(const r of reels){
  r.v=vec(...r.at);if(!home)continue;
  const box=make('article','can'),head=make('div','head'),h=make('h3'),go=make('a','',r.title),strip=make('ol','strip35'),cap=make('p','cap',''),H=r.hours,rest='',begin=r.url;
  go.href=begin;h.append(go);const play=make('a','act','Read the story');play.href=begin;play.setAttribute('aria-label','Read the story: '+r.title);
  const nb=m=>clock(m).replace(' ','\u00a0'),facts=make('dl','facts');
  for(const [k,v] of [['Where',r.place],['What',r.count||H.length+' stops'],['Hours',`${nb(H[0].t)} to ${nb(H[H.length-1].t)}${H[H.length-1].t>1440?' the next day':''}`],['Words',`${r.by}. About ${r.minutes} minutes`]])if(v){const d=make('div');d.append(make('dt','',k),make('dd','',v));facts.append(d)}
  head.append(make('p','num',day(r)),h,make('p','line',r.line),facts,play);
  strip.setAttribute('aria-label','Pictures from '+r.title);cap.setAttribute('aria-hidden','true');cap.textContent=rest;
  H.forEach((s,i)=>{const li=make('li'),a=make('a'),f=make('span','f');a.href=s.href;a.setAttribute('aria-label',`${s.name}, ${clock(s.t)}`);if(!s.img)f.append(make('span','card',s.name));else f.append(s.img,make('span','tag'+(s.real?' real':''),s.real?'Real place':'Substitute'));if(s.tag)a.setAttribute('aria-label',`${s.name}, ${clock(s.t)}. ${s.tag}`);
    a.append(f,make('span','ep t',clock(s.t)));li.append(a);strip.append(li);
    const on=()=>{cap.textContent=s.name+'. '+(s.tag?s.tag+'.':'No photograph.')},off=()=>{cap.textContent=rest};a.addEventListener('pointerenter',on);a.addEventListener('focus',on);a.addEventListener('pointerleave',off);a.addEventListener('blur',off)});
  box.append(head,strip,cap);shelf.append(box);r.box=box;box.id='c-'+r.id;
  const pin=make('a','pin');pin.href=r.url+'#map';pin.tabIndex=-1;const tag=make('span','',r.place);const cat=make('small','','Published');cat.append(make('b','',': '+r.title));tag.append(cat);pin.append(tag);pin.classList.add('on','tale-pin');pin.setAttribute('aria-label',`${r.title}, ${r.place}. Published: open its map`);dpins.append(pin);r.pin=pin;
  const look=()=>{if(view==='door'){focus=reel=r;wake()}};box.addEventListener('pointerenter',look);box.addEventListener('focusin',look);pin.addEventListener('focus',look);
}
const done=s=>reels.some(r=>r.hours.some(h=>h.town===s.name)); // a stop on a route to come may have its story already
for(const c of charts){ // the middle of the smallest circle that holds every stop, so a route is seen whole
  for(const s of c.stops)s.v=vec(...s.at);let m=[0,0,0];for(const s of c.stops)m=m.map((x,i)=>x+s.v[i]);const unit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};m=unit(m);
  for(let i=1;i<400;i++){const w=c.stops.reduce((a,b)=>dot(a.v,m)<dot(b.v,m)?a:b).v;m=unit(m.map((x,k)=>x+(w[k]-x)/(i+1)))}
  c.la=clamp(Math.asin(m[2])/D,-72,72);c.lo=Math.atan2(m[1],m[0])/D;
  c.stops.forEach(s=>{s.pin=make('span','pin stop '+c.status);s.pin.setAttribute('aria-hidden','true');s.pin.append(make('span','',s.name));if(c.status==='upcoming')s.pin.firstElementChild.append(' ',make('em','',done(s)?'Published':'Upcoming'));dpins.append(s.pin)});
  if(c.reel){c.box=c.reel.box;continue}
  const soon=c.status==='upcoming',box=make('article','can mapped'+(soon?' soon':'')),head=make('div','head');
  head.append(make('p','num',soon?'Upcoming':'On the map'),make('h3','',c.title),make('p','line',c.line));if(c.meta)head.append(make('p','meta',c.meta));if(c.from)head.append(c.from);box.append(head);
  const ol=make('ol',soon?'strip35':'toc plain');ol.setAttribute('aria-label',soon?'The route':'Places');
  for(const s of c.stops){const li=make('li');if(soon){const f=make('span','f'),k=make('span','card'),n=make('span','',s.code||s.name);if(s.code)n.append(make('small','',s.name));if(s.code)n.append(make('small','how',done(s)?'Published':'Upcoming'));k.append(n);f.append(k);li.append(f)}else li.append(make('span','n',s.name),make('span','p',s.note));ol.append(li)}
  box.append(ol);shelf.append(box);c.box=box;box.id='c-'+c.id;const look=()=>{if(view==='door'){focus=c;wake()}};box.addEventListener('pointerenter',look);
}
/* ------------------------------------------------------------------ 4. A post opens on its map: every scene, by the hour. */
const list=$('#list'),slider=part('#hour'),now=$('#now'),pins=part('#pins'),whole=part('#whole'),state=$('#state'),here=make('span','pin on here');
const sift=make('p','sift');sift.text=make('span');sift.text.setAttribute('role','status');sift.all=make('button','','Show all');sift.all.type='button';sift.append(sift.text,' ',sift.all);sift.text.tabIndex=-1;const count=()=>sift.text.focus({preventScroll:true});sift.all.addEventListener('click',()=>{only=null;say();wake()});if(list)list.before(sift);
let rows=[],towns=[],only=null,T=0,t=0,far=0,farT=0,picked=null;here.setAttribute('aria-hidden','true');
function light(v){
  const {set,rise}=reel,span=m=>{m=Math.round(m);return (m>=60?Math.floor(m/60)+' h ':'')+(m%60)+' min'};if(set==null)return '';
  return v<set-.5?'Sunset in '+span(set-v)+'.':v<rise?(v-set<1?'Sunset.':rise-v<1?'Sunrise.':'Dark. Sunrise in '+span(rise-v)+'.'):v-rise<1?'Sunrise.':'Daylight. The sun came up at '+clock(rise).replace(' AM','')+'.';
}
function say(){ // the clock only ever stops where there is something to do
  const H=reel.hours,h=H.reduce((a,b)=>b.t<=T+.5?b:a,H[0]),s=light(h.t),i=H.indexOf(h);picked=h;
  now.textContent=clock(h.t);state.textContent=s;slider.value=i;slider.setAttribute('aria-valuetext',`${clock(h.t)}, ${h.name}. ${s}`);
  rows.forEach((r,k)=>{r.classList.toggle('on',k===i);r.hidden=!!only&&H[k].town!==only});H.forEach(o=>{o.dot.classList.toggle('on',o===h);o.dot.classList.toggle('off',!!only&&o.town!==only)});
  if(sift.at!==only){const n=H.filter(o=>o.town===only).length;sift.text.textContent=only?`${only}: ${n} of ${H.length} stops`:`All ${H.length} stops`;if(!only&&sift.all===document.activeElement||rows.some(r=>r.hidden&&r.contains(document.activeElement)))count();sift.all.hidden=!only;sift.at=only}
  towns.forEach(p=>{p.b.setAttribute('aria-pressed',p.town===only);p.b.classList.toggle('on',p.town===h.town)});here.textContent='';here.append(make('span','',h.name));
}
function lay(){
  const H=reel.hours,n=H.length-1;$('#why').textContent=reel.why;
  slider.min=0;slider.max=n;slider.step=1;const dial=slider.parentNode; // one step for each stop; sunset and sunrise fall between them
  const where=m=>{let i=H.findIndex(h=>h.t>m);if(i<1)i=i<0?n:1;return clamp((i-1+clamp((m-H[i-1].t)/(H[i].t-H[i-1].t)))/n)*100+'%'};
  for(const [k,m,word] of [['set',reel.set,'Sunset'],['rise',reel.rise,'Sunrise']]){dial.style.setProperty('--'+k,m==null?'0%':where(m));$('#'+k+'at').textContent=m==null?'':word+' '+clock(m).replace(/ .M/,'')}
  list.textContent='';rows=H.map(h=>{
    const li=entry(h),k=$('a',li),look=()=>{if(only&&only!==h.town)only=null;go(h.t)};list.append(li);
    k.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')look()});k.addEventListener('focus',look);return li;
  });
  pins.textContent='';towns=[];only=null;
  for(const h of H){ // a dot for every stop, where it really is, and one name for each town
    h.v=vec(...h.at);h.dot=make('i','dot'+(h.walk?' walk':''));pins.append(h.dot);
    let p=towns.find(p=>p.town===h.town);if(!p){const b=make('button','pin');b.type='button';b.append(make('span','',h.town));pins.append(b);towns.push(p={town:h.town,b,first:h.t,n:0,la:0,lo:0});
      b.addEventListener('click',()=>{only=only===p.town?null:p.town;if(only)go(p.first);say();wake()})}
    p.n++;p.la+=h.at[0];p.lo+=h.at[1];if(!p.w||h.at[1]<p.w.at[1])p.w=h;if(!p.e||h.at[1]>p.e.at[1])p.e=h; // its name hangs off the outermost dot
  }
  pins.append(here);
  towns.forEach(p=>{p.v=vec(p.la/=p.n,p.lo/=p.n);p.b.setAttribute('aria-label',p.town+', '+p.n+(p.n>1?' stops':' stop')+'. Show only these')});
  const first=H.find(h=>!h.walk&&h.t>=(reel.set??0))||H[0];T=t=first.t;far=farT=0;whole.textContent='See the whole earth';say();
}
pins.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))globe.scrollIntoView({behavior:'instant'})}); // by keyboard, the whole map comes into view
function go(v){T=v;if(calm.matches)t=T;say();wake()}
slider.addEventListener('input',()=>{only=null;go(reel.hours[+slider.value].t)});
whole.addEventListener('click',()=>{goHome();farT=farT?0:1;drag.lon=drag.lat=0;if(calm.matches)far=farT;whole.textContent=farT?'Back in close':'See the whole earth';wake()});

/* ------------------------------------------------------------------ 5. The camera. One set of numbers, shared by the picture and the pins. */
/* The atlas: every other place on the globe, as one tree. Two neighbours close in angle share a branch, so what merges depends on how near you are
   and never on which way the earth is turned; a branch opens when there is room for what is on it. */
const sky=$('.sky'),atlas=part('#atlas'),RMAX=home?9600:3600,MOST=3600,JOIN=24*D,room=R=>JOIN*Math.pow(300/Math.max(300,R),2.4); // the widest a group may be, as an angle, with the earth R pixels in radius
// Every group has come apart a little before the nearest one can get; those still too close to tell apart there are set out in a fan, below.
/* The nearest anyone can get is where one dot of the finest picture is one dot of the page: 65,536 round, so 9,600 or so in radius. From LEVEL on, every place has its name and its
   drawing in a spot of its own beside its dot, worked out once: see names-6.js. There are two such sets, one up to HALF and one from there. */
const LEVEL=3500,HALF=.52*RMAX;
// How near to go for one place: near enough that every group around it has come apart.
const TAP=matchMedia('(pointer:coarse),(max-width:699px)').matches,ROW=TAP?22:12; // half of what a finger needs, between one name and the next
const alone=n=>{let R=900;for(let u=n.up;u;u=u.up)R=Math.max(R,Math.min(u.tight||OPEN,Math.max(u.clear,opens(u.h/1.1)))*1.03);return R};
const opens=h=>300*Math.pow(JOIN/Math.min(JOIN,h),1/2.4),ALL=1950,OPEN=TAP?3400:ALL; // on a phone a circle stays whole until its places are 44 apart, or as near as the globe goes
let roots=[],nodes=[],leaves=[],fans=[],regs=[];
{
  const gap=(a,b)=>Math.acos(clamp(dot(a,b),-1,1)),add=(kind,name,v,href,one,seat,drawn)=>{const near=leaves.find(l=>gap(l.v,v)<.6*D&&!l.reel&&!(kind==='saved'&&l.kind==='saved'));
    if(near){if(kind==='upcoming'){near.mark='Upcoming';near.kind='upcoming'}if(kind==='saved'&&near.name!==name&&!near.sub){near.sub=near.mark?'':near.name;near.name=name}return} // one light for one place: the city's name, with the journal's own under it
    const r=reels.find(r=>dot(r.v,v)>.9995);if(r){const at=kind==='saved'&&!leaves.some(l=>l.reel===r&&l.name===name)&&r.hours.find(h=>h.town===name);if(at)leaves.push({kind:'published',name,v,href:at.href,mark:'Published',n:1,h:0,kids:[],reel:r});return}leaves.push({kind,name,v,mark:kind==='upcoming'?'Upcoming':'',n:1,h:0,kids:[],one,seat,drawn})};
  for(const s of ['lived','upcoming','published'])for(const c of charts)if(c.status===s)for(const p of c.stops)add(s,p.name,p.v);
  for(const li of $$('#saved>li'))add('saved',tidy(li.textContent),vec(...li.dataset.at.split(',').map(Number)),null,li.dataset.one,'seat' in li.dataset,'drawn' in li.dataset);
  const all=n=>n.kids.length?n.kids.flatMap(all):[n],grow=live=>{while(live.length>1){let m=null;for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const A=all(live[i]),B=all(live[j]);let s=0;for(const a of A)for(const b of B)s+=gap(a.v,b.v);s/=A.length*B.length;if(!m||s<m.h)m={h:s,i,j}}
    if(m.h>JOIN)break;const a=live[m.i],b=live[m.j],w=a.v.map((x,k)=>x*a.n+b.v[k]*b.n),l=Math.hypot(...w);live=live.filter(x=>x!==a&&x!==b);live.push(a.up=b.up={kids:[a,b],v:w.map(x=>x/l),n:a.n+b.n,h:m.h,reel:a.reel})}return live};
  // Places marked as one (data-one, in the list on the page) keep a single circle between them at every size, until all of them can be shown at once.
  const spare=leaves.filter(l=>!l.reel&&!l.one),ones=[...new Set(leaves.map(l=>l.one).filter(Boolean))].map(k=>{const [n]=grow(leaves.filter(l=>l.one===k));if(n.kids.length){n.whole=true;n.name=k;n.place=0}return n}),regions=ones.filter(n=>n.whole);
  /* A place that is coming always has its name up, however far off the globe is. It stands by itself, or with its nearest neighbours round it: the circle is then
     drawn on the place itself, and has its name. */
  const coming=spare.filter(l=>l.mark==='Upcoming'),pals=l=>spare.filter(x=>x!==l&&!coming.includes(x)&&gap(x.v,l.v)<3*D),ofs=new Map(coming.map(l=>[l,pals(l)])),rest=spare.filter(l=>!coming.includes(l)&&![...ofs.values()].some(p=>p.includes(l)));
  const close1=n=>coming.find(l=>gap(l.v,n.v)<3*D),come=coming.flatMap(l=>{const g=grow([l,...ofs.get(l),...ones.filter(n=>close1(n)===l)]);for(const n of g)(function mark(n){if(n.kids.length&&all(n).includes(l)){n.soon=l;n.name=l.name;regions.push(n);n.kids.forEach(mark)}})(n);return g});
  roots=[...grow([...rest,...ones.filter(n=>!close1(n))]),...come,...reels.flatMap(r=>grow(leaves.filter(l=>l.reel===r)))];regs=regions;const walk=n=>{nodes.push(n);n.kids.forEach(walk)};roots.forEach(walk);
  // A group stands on one of its own places, the one nearest its middle, never on the sea between them; the middle is where the glass goes.
  for(const n of nodes)if(n.kids.length){n.m=n.v;const A=all(n),by=k=>A.filter(a=>coming.every(c=>gap(a.v,c.v)>k*D)),ok=[n.whole?A.filter(a=>a.seat):[],...(TAP?[by(15)]:[]),by(10),by(6),A].find(l=>l.length);n.v=n.soon?n.soon.v:ok.reduce((a,b)=>dot(a.v,n.m)>=dot(b.v,n.m)?a:b).v} // and clear of a place that has its name up
  // A group also waits until what comes out of it, at that size and every nearer one, stands clear of the rest of it. Children come after their parents in the list.
  const wide2=n=>TAP?n.whole?18:25:n.kids.length?16:6.5,front=(n,R)=>n.kids.length&&R>Math.max(n.clear,opens(n.h/1.1))?n.kids.flatMap(k=>front(k,R)):[n];
  for(const n of [...nodes].reverse())if(n.kids.length){if(n.whole){n.clear=Infinity;continue}const [p,q]=n.kids;n.clear=0;for(let R=OPEN;R>(TAP?120:300);R/=1.02)if(front(p,R).some(a=>front(q,R).some(b=>(TAP||a.kids.length||b.kids.length)&&(TAP?gap(a.v,b.v)/Math.SQRT2*1.18:Math.sin(gap(a.v,b.v)))*R<wide2(a)+wide2(b)))){n.clear=R*1.02;break}}
  // Two towns of one story may be nearer still: Macau and Dong'ao share a circle until their dots can stand apart, however far in that is.
  if(!TAP)for(const n of nodes)if(n.reel&&n.kids.length){const r=9/Math.min(...all(n.kids[0]).flatMap(a=>all(n.kids[1]).map(b=>gap(a.v,b.v))));if(r>ALL*1.02){n.tight=r;n.clear=Math.max(n.clear,r);const u=n.up;if(u&&!u.tight)u.tight=u.clear=ALL*1.05}}
  // two places almost on top of one another, or three and more crowded together
  const free=leaves.filter(l=>TAP?l.mark!=='Upcoming':!l.reel&&l.kind==='saved'),crowd=new Map(free.map(a=>[a,free.filter(b=>b!==a&&gap(a.v,b.v)<.65*D)])),apart=(a,b)=>a.one&&b.one&&a.one!==b.one&&gap(a.v,b.v)>=.22*D,tied=(a,b)=>gap(a.v,b.v)<.22*D||crowd.get(a).includes(b)&&(crowd.get(a).length>1||crowd.get(b).length>1);
  for(const l of free)if(!l.fan){const f=[l];l.fan=f;for(const a of f)for(const b of free)if(!b.fan&&!f.some(c=>apart(c,b))&&(TAP?gap(a.v,b.v)<.8*D&&f.every(c=>gap(c.v,b.v)<1.5*D):tied(a,b))){b.fan=f;f.push(b)}if(f.length>1)fans.push(f);else l.fan=null}for(const F of fans)F.past={};
  for(const n of nodes){n.s=0;n.p=0;n.open=false;n.is='new';n.past={};Object.defineProperty(n,'named',{get(){return this.is==='up'}});const many=n.kids.length,e=n.el=make(n.href?'a':'button','pin mark '+(many?'many':n.kind));if(n.href)e.href=n.href;else e.type='button';e.tabIndex=-1;e.style.visibility='hidden';
    if(many){const A=all(n);e.append(make('b','',n.n));if(n.whole||n.soon){e.classList.add('region');e.append(n.tag=make('span','',n.name));if(n.soon){e.classList.add('coming');n.tag.append(' ',make('em','','Upcoming'))}}if(A.some(a=>a.mark))e.classList.add('told');e.setAttribute('aria-label',(n.whole?n.name+', ':n.soon?n.name+', upcoming, and its neighbours. ':'')+n.n+' places: '+A.map(a=>a.name).join(', ')+'. Move closer')}
    else{const g=make('span','',n.name);if(n.mark)g.append(' ',make('em','',n.mark));if(n.sub)g.append(make('small','',n.sub));e.append(g);n.arm={out:0,x:0,y:0};n.fanned={};e.append(n.line=make('i'));if(n.fan)e.classList.add('fan');e.setAttribute('aria-label',n.name+(n.href?', published: open the entry':n.mark?', upcoming. Move closer':', map only. Move closer'))}
    if(!n.href)e.addEventListener('click',()=>visit(n));atlas.append(e)}
}
if(home){ // every place, and whether there is anything to read about it
  const box=make('section','places'),h=make('h2','','Atlas'),names=(l,sub)=>{const p=make('p','names');l.forEach((x,i)=>{if(i)p.append(', ');if(x.href){const a=make('a','',x.name);a.href=x.href;p.append(a)}else p.append(make('span','',x.name+(x.sub?' ('+x.sub+')':'')))});return p},
    out=[],route=charts.filter(c=>c.status==='upcoming'&&!c.reel).flatMap(c=>c.stops);
  for(const r of reels)for(const s of r.hours){const name=s.el.dataset.in||s.town;if(!out.some(o=>o.name===name))out.push({name,href:s.href})}
  const rest=leaves.filter(l=>!l.reel),soon=rest.filter(l=>route.some(s=>Math.acos(clamp(dot(s.v,l.v),-1,1))<.6*D)),only=rest.filter(l=>!soon.includes(l)),of=n=>n+(n===1?' place':' places'),
    where=l=>{const la=Math.asin(l.v[2])/D,lo=Math.atan2(l.v[1],l.v[0])/D;return lo<-30&&la<13?'South America':lo<-30?'North America and Hawaii':lo>60?'Asia':'Europe'},row=(k,count,...body)=>{const d=make('div','kind-of'),t=make('dt','',k),v=make('dd','');t.append(make('small','',count));v.append(...body);d.append(t,v);dl.append(d)},dl=make('dl');
  row('Published',of(out.length),make('p','',reels.length>1?'Each name opens its story.':`All in ${reels[0].title}.`),names(out));
  if(soon.length)row('Upcoming',of(soon.length),make('p','','One review, San Francisco to Doha to Hong Kong. Hong Kong is counted under Published.'),names1(soon,`Upcoming, ${of(soon.length)}`));
  const by=[];for(const r of ['Europe','North America and Hawaii','South America','Asia']){const l=only.filter(x=>where(x)===r);if(l.length)by.push(make('h4','',`${r}, ${l.length}`),names1(l,`${r}, ${of(l.length)}`))}
  row('Map only',of(only.length),...by);
  box.append(h,make('p','sum',`${of(out.length+rest.length)} on the globe: ${out.length} published, ${soon.length} upcoming, ${only.length} map only.`),dl);const old=$('#places');if(old)old.remove();box.id='places';h.id='placesh';h.tabIndex=-1;box.setAttribute('aria-labelledby','placesh');reels[reels.length-1].box.after(box);
}
let chosen=null,held=null,over=null; // the place last asked for, the one the keyboard is on, the one under the mouse
atlas.addEventListener('focusin',e=>{const by=e.target.matches(':focus-visible');kbd=nodes.find(n=>n.el===e.target)||null;held=by&&kbd&&!kbd.kids.length?kbd:null;wake()});atlas.addEventListener('focusout',()=>{held=kbd=null;wake()});
/* The globe is one stop for the Tab key. From there the arrow keys go to the nearest place that way, turning the earth when there is none in view; Enter goes
   closer or opens the story, + and - zoom, Escape shows the whole earth. Only what can be seen can be reached; the lists in the atlas have every place there is. */
let kbd=null,after=null,lens=null,telling=0;
const status=home?make('p','sr'):null,tell=s=>{if(!status)return;clearTimeout(telling);telling=setTimeout(()=>{status.textContent='';requestAnimationFrame(()=>status.textContent=s)},450)};
const inSight=()=>{const L=[],inside=(x,y)=>x>6&&x<W-6&&y>6&&y<H-6;if(atlas.classList.contains('show'))for(const n of nodes)if(n.o>.6&&n.s>.9&&n.k>.6&&inside(n.x,n.y))L.push({n,el:n.el,x:n.x,y:n.y});
  for(const r of reels)if(!r.pin.hidden&&r.k>.6){const [x,y]=spotAt(r.pin);if(inside(x,y))L.push({el:r.pin,x,y,story:true})}return L};
const nearest=(L,x,y)=>L.reduce((a,b)=>!a||Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a,null);
let going=null; // where the globe is on its way to, and what to say when its name is up
const shown=n=>{const s=n.tag||n.el.firstElementChild;return n.o>.9&&n.named&&!s.veil&&!n.el.veil&&+getComputedStyle(s).opacity>.96&&n.x>0&&n.x<W&&n.y>0&&n.y<H};
function arrived(still){
  const {n,at,said}=going,now=performance.now();if(still&&!n.kids.length&&root.classList.contains('flat')&&dot(cam.F,n.v)<.15){going=null;tell(`${n.name} is on the far side of this picture of the globe.`);return}
  if(!going.n||fly||z!==zT||!still){going.since=0;if(now-at>WAIT.lost)going=null;return}
  going.since=going.since||now;const up=n.kids.length?nodes.some(m=>(!m.kids.length||m.tag)&&shown(m)):shown(n);
  if(up){going=null;clearTimeout(telling);status.textContent='';requestAnimationFrame(()=>status.textContent=said);return}
  if(n.kids.length&&!chosen&&now-going.since>WAIT.name)chosen=nodes.filter(m=>!m.kids.length&&m.o>.9&&m.s>.9).reduce((a,b)=>!a||Math.hypot(b.x-cam.x,b.y-cam.y)<Math.hypot(a.x-cam.x,a.y-cam.y)?b:a,null); // none of its names has room: the nearest is given it
  if(now-going.since>WAIT.quit)going=null;
}
/* Where the keyboard goes when what it was on is no longer there. */
function refuge(){const b=lens&&!lens.hidden&&$('.in',lens);if(b)b.focus({preventScroll:true});else{globe.tabIndex=-1;globe.focus({preventScroll:true})}}
let opener=null; // the name in the list that turned the globe; Escape goes back to it
function leave(){
  const A=document.activeElement,here=!A||A===document.body||A===globe||A.closest('#atlas,#dpins,.lens,#home'),was=zT>1;if(was){goHome();tell('The whole earth.')}
  if(opener&&(here||A===opener)){const b=opener;opener=null;b.focus({preventScroll:true});const q=b.getBoundingClientRect();if(q.top<0||q.bottom>innerHeight)b.scrollIntoView({block:'center',behavior:'instant'})}
}
function rove(settled){
  const L=inSight(),A=document.activeElement,on=A&&A.closest('#atlas,#dpins')?A:null;let c=L.find(q=>q.el===(on||A))||L.find(q=>q.el.tabIndex===0)||L.find(q=>q.story)||nearest(L,cam.x,cam.y);
  if(on&&settled&&after){const d=after;after=null;if(L.some(q=>q.el===on)?step(d,true):false)return}
  if(on&&settled&&!L.some(q=>q.el===on)){const n=kbd,under=n&&n.kids.length?L.filter(q=>{for(let u=q.n;u;u=u.up)if(u===n)return true}):[],over1=[];for(let u=n&&n.up;u;u=u.up)over1.push(...L.filter(q=>q.n===u)); // it opened, or was folded away, or went behind something
    const near=under.length?under:over1;if(!near.length&&performance.now()-atRest<800)return true; // it may be on its way
    if(!near.length&&!L.length){refuge();return}c=nearest(near.length?near:L,n?n.x:cam.x,n?n.y:cam.y);c.el.tabIndex=0;c.el.focus({preventScroll:true})}
  for(const e of [...nodes.map(n=>n.el),...reels.map(r=>r.pin)]){const k=c&&e===c.el?0:-1;if(e.tabIndex!==k)e.tabIndex=k}
}
function step(d,last){
  const L=inSight(),A=document.activeElement,me=L.find(q=>q.el===A)||{x:kbd?kbd.x:cam.x,y:kbd?kbd.y:cam.y};let best=null,cost=1e9;
  for(const q of L){if(q.el===A)continue;const x=q.x-me.x,y=q.y-me.y,p=x*d[0]+y*d[1],s=Math.abs(x*d[1])+Math.abs(y*d[0]);if(p>2&&s<p*2.6&&p+s*1.6<cost){cost=p+s*1.6;best=q}}
  if(best){best.el.tabIndex=0;best.el.focus({preventScroll:true});return true}
  if(last||stuck()||d[1]&&zT<1.02)return false;
  const g=clamp(W*.3/cam.R,.05,.7)/D,la=clamp(Math.asin(cam.F[2])/D-d[1]*g,-70,70),lo=Math.atan2(cam.F[1],cam.F[0])/D+d[0]*g;fly={la,lo,v:vec(la,lo)};hold=null;after=d;wake();return true;
}
/* Closer, with no place chosen: the middle of the earth as it first stands is open sea, and going straight in would leave every name behind. So the nearest place comes along to the middle,
   unless there is one about there already. */
function toward(k){
  if(stuck())softAsk();
  if(!home||v>.02)return false;let b=null,d=1e9;const see=(x,y,v)=>{const q=Math.hypot(x-cam.x,y-cam.y);if(q<d&&x>0&&x<W&&y>0&&y<H){d=q;b={x:(x-cam.x)*k,y:(y-cam.y)*k,v}}};
  for(const n of nodes)if(n.o>.5&&n.el.classList.contains('up'))see(n.x,n.y,n.v);for(const r of reels)if(!r.pin.hidden&&r.k>.5)see(...spotAt(r.pin),r.v);
  if(!b){const n=leaves.reduce((a,l)=>dot(l.v,cam.F)>dot(a.v,cam.F)?l:a);if(dot(n.v,cam.F)<.8)return false;b={x:W,y:H,v:n.v}}
  if(Math.abs(b.x)<W/5&&Math.abs(b.y)<H/8)return false;
  zT=clamp(zT*k,1,zMax());zv=0;fly={la:Math.asin(b.v[2])/D,lo:Math.atan2(b.v[1],b.v[0])/D,v:b.v};hold=null;homing=false;zoomY=scrollY;drag.vx=drag.vy=0;wake();return true}
function nearer(k){const n=kbd&&kbd.o>.5?kbd:chosen&&chosen.o>.5?chosen:null,x=clamp(n?n.x:cam.x,10,W-10),y=clamp(n?n.y:cam.y,10,H-10);if(k<1&&zT*k<1.08)goHome();else if(k>1&&!n&&toward(k));else zoomBy(k,x,y);tell(zT===1?'The whole earth.':`${zT.toFixed(zT<9.95?1:0)} times closer.`)}
function names1(l,of){ // a list of places: one stop for the Tab key, then the arrow keys, Home and End, or a letter. Each turns the globe to its place
  const box=make('div','names');box.setAttribute('role','toolbar');box.setAttribute('aria-label',of+', to find on the globe');let reg=null;const all=l.map((n,i)=>{if(i)box.append(' ');const one=n.one&&l.filter(m=>m.one===n.one).every(m=>!n.one.includes(m.name))?n.one:null;if(!one)reg=null;else if(!reg||reg.one!==one){reg=make('span','reg');reg.one=one;reg.setAttribute('role','group');reg.setAttribute('aria-label',one);const t=make('i','',one);t.setAttribute('aria-hidden','true');reg.append(t);box.append(reg)}if(reg)reg.append(' ');const b=make('button','',n.name+(n.sub?' ('+n.sub+')':''));b.type='button';b.tabIndex=i?-1:0;b.addEventListener('click',e=>find(n,b));(reg||box).append(b);return b});
  const to=b=>{for(const x of all)x.tabIndex=x===b?0:-1;b.focus()};box.addEventListener('focusin',e=>{for(const x of all)x.tabIndex=x===e.target?0:-1});
  box.addEventListener('keydown',e=>{const i=all.indexOf(e.target);if(i<0||e.ctrlKey||e.metaKey||e.altKey)return;const n=all.length,flat=s=>s.normalize('NFD').toLowerCase();let j={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:n-1}[e.key];
    if(j==null&&/^\p{L}$/u.test(e.key)){for(let k=1;k<=n;k++)if(flat(all[(i+k)%n].textContent).startsWith(flat(e.key))){j=(i+k)%n;break}}if(j==null)return;e.preventDefault();to(all[(j+n)%n])});return box}
function find(n,b){ // beside the list where there is room for both; otherwise at the top of the page
  opener=b;
  if(wide&&land){focus=reel;visit(n);return}
  goHome(true);scrollTo({top:0,behavior:'instant'});aim(performance.now());visit(n);n.el.style.visibility='';n.el.focus({preventScroll:true});opener=b;
}
if(home)addEventListener('focusin',e=>{if(opener&&e.target!==opener&&e.target!==globe&&!e.target.closest('#atlas,#dpins,.lens,#home'))opener=null});
if(home){
  status.setAttribute('role','status');const tip=make('p','tip','Arrow keys move, Enter goes closer');tip.append(make('span','',', Escape shows the whole earth'),'.');tip.id='tip';for(const g of [atlas,dpins])g.setAttribute('aria-describedby','tip');
  lens=make('div','lens');lens.setAttribute('role','group');lens.setAttribute('aria-label','Zoom');lens.box={a:0,b:0,t:0,u:0};
  const key=(cls,name,path,f)=>{const b=make('button',cls);b.type='button';b.setAttribute('aria-label',name);b.title=name;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;b.addEventListener('click',f);lens.append(b);return b};
  key('in','Closer','M5 12h14M12 5v14',()=>nearer(1.7));lens.out=key('back','Further','M5 12h14',()=>nearer(1/1.7));lens.all=key('all','See the whole earth','M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c5 5 5 11 0 16M12 4c-5 5-5 11 0 16',()=>{goHome();tell('The whole earth.')});
  sky.append(lens,tip,status);
  for(const g of [atlas,dpins])g.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(e.ctrlKey||e.metaKey||e.altKey)return;if(d){e.preventDefault();after=null;sky.classList.add('walked');step(d)}else if('+='.includes(e.key)||'-_'.includes(e.key)||e.key==='0'){e.preventDefault();e.key==='0'?(goHome(),tell('The whole earth.')):nearer('+='.includes(e.key)?1.7:1/1.7)}});
}
function lensStep(){ // out of the way of the black parts of the page, and of a route
  if(!lens)return;const near=zT>1.02,b={a:lens.offsetLeft,b:lens.offsetLeft+lens.offsetWidth,t:lens.offsetTop,u:lens.offsetTop+lens.offsetHeight};if(b.b)lens.box=b;const c=lens.box,off=v>.03||root.classList.contains('charted')||around.some(o=>o.a<c.b&&o.b>c.a&&o.t<c.u&&o.u>c.t&&o.w>.5);
  if(off!==lens.hidden){if(off&&lens.contains(document.activeElement)){lens.hidden=true;refuge()}lens.hidden=off}for(const x of [lens.out,lens.all])if(x.hidden===near){if(!near&&x===document.activeElement)$('.in',lens).focus({preventScroll:true});x.hidden=!near}
}
atlas.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){const b=e.target.closest('.mark');over=b?leaves.find(n=>n.el===b)||null:null;wake()}});atlas.addEventListener('pointerleave',()=>{over=null});
// ...and near enough that its name, with its drawing, covers neither a dot nor a circle once it is in the middle.
function clearOf(n,R0){
  const v=n.v,l=Math.hypot(v[0],v[1])||1,E=[-v[1]/l,v[0]/l,0],N=[-v[2]*v[0]/l,-v[2]*v[1]/l,l],art=artOf(n.name,1),w=wide1(n)+(art?art.p:0),h=Math.max(12,art?art.h/2+1:0)+(n.sub?18:0),c=w/2-20;
  const spots=[[10,w+14,-h,h],[-w-14,-10,-h,h],...[0,c,-c].flatMap(x=>[[x-w/2-3,x+w/2+3,13,14+2*h],[x-w/2-3,x+w/2+3,-13-2*h,-12]])].filter(b=>b[0]>4-W/2&&b[1]<W/2-4);
  const shown=(m,R)=>m.kids.length&&(R>OPEN||R>Math.max(m.clear,opens(m.h/1.1)))?m.kids.flatMap(k=>shown(k,R)):[m];
  for(let R=R0;R<MOST;R*=1.04){const near=roots.filter(m=>!m.reel).flatMap(m=>shown(m,R)).filter(m=>m!==n&&dot(m.v,v)>.5).map(m=>({x:dot(E,m.v)*R,y:-dot(N,m.v)*R,g:m.kids.length?18:7}));
    if(spots.some(b=>!near.some(m=>m.x+m.g>b[0]&&m.x-m.g<b[1]&&m.y+m.g>b[2]&&m.y-m.g<b[3])))return R}
  return R0;
}
/* A region may be so wide (Peru on a phone) that not all of it is on the screen from where regions open. It opens from further off, then, and round its own middle; and there is room for its drawings (airy). */
function wideAt(n){
  const o=n.m,p=all1(n).map(l=>away(o,l.v,1)),[x0,x1,y0,y1]=['x','y'].flatMap(k=>[Math.min(...p.map(q=>q[k])),Math.max(...p.map(q=>q[k]))]),R=Math.min((W-100)/(x1-x0),(H-330)/(y1-y0));if(R>=LEVEL)return 0;
  const l=Math.hypot(o[0],o[1]),x=(x0+x1)/2,y=-(y0+y1)/2,m=[o[0]-o[1]/l*x-o[2]*o[0]/l*y,o[1]+o[0]/l*x-o[2]*o[1]/l*y,o[2]+l*y],h=Math.hypot(...m);n.m=m.map(k=>k/h);return R}
const all1=n=>n.kids.length?n.kids.flatMap(all1):[n];
let awaited=null,sought=null,shutAt=0; // the region gone to last; when a circle last closed to make room
function visit(n){ // a group opens up; a lone place is brought to the middle
  if(stuck()&&home){const m=n.v;awaited=n;softAsk();if(dot(cam.F,m)<.3)return} // a still picture cannot turn to the far side: the globe that can is sent for again, and goes there when it comes
  sought=n.whole?n:null;
  for(const m of nodes)m.shut=null;
  chosen=n.kids.length?null:n;
  if((n.whole||n.fan||n.one)&&!(plans&&plans.fit===fitNow()))owing=n;else owing=null; // gone to again, nearer, as soon as the places for the names are known
  const big=n.whole&&n.tight,mid=big||n.whole&&!owing&&!fits(all1(n),n.v,0)&&fits(all1(n),n.m,0);if(big)owing=null; // mid: not all of its names are on the screen round the place it stands on, but they are round its own middle
  const R=big?n.tight/.9:n.whole?fits(all1(n),mid?n.m:n.v):n.kids.length?Math.max(opens(n.h/1.3),(n.tight||0)*1.04,TAP?Math.min(n.clear*1.04,MOST):0):n.fan||n.one?Math.max(fits(n.one?leaves.filter(l=>l.one===n.one):n.fan,n.v),n.fan?MOST:0):clearOf(n,Math.max(alone(n),z>1.02?cam.R:0)),b=cam.R/z;zT=clamp(n.whole&&!owing?R/b:Math.max(R/b,n.kids.length?z*1.35:z),1,zMax());const m=mid?n.m:n.v;fly={la:Math.asin(m[2])/D,lo:Math.atan2(m[1],m[0])/D,v:m};hold=null;homing=false;zoomY=scrollY;drag.vx=drag.vy=0;wake();
  if(n.name||n.kids.length>1){clearTimeout(telling);going={n,at:performance.now(),said:n.kids.length?`${n.soon?n.name+' and its neighbours':n.name||n.n+' places'}, closer.`:`${n.name}, ${n.mark?n.mark.toLowerCase():'map only'}. In the middle of the globe.`}} // said once it is so: see arrived
}

const globe=$('.globe'),canvas=$('#earth'),still=$('.still'),bay=part('.bay'),TILT=5,LEAN=-6,SHADE=38; // the front looks at the delta half an hour after its sunset: day behind it, night ahead
const across=matchMedia('(min-aspect-ratio:1/1)');
let W=1,H=1,wide=true,land=true,hero={},rack={},near={},wideR=1,v=home?0:1,turnK=0;
const cam={x:0,y:0,R:1,E:[0,0,0],N:[0,0,0],F:[0,0,0],k:0,sun:[1,0,0]},drag={lon:0,lat:0,vx:0,vy:0,on:false},eye={lat:reel.at[0],lon:reel.at[1],sl:0,so:0,c:0};
let z=1,zT=1,zv=0,zi=0,hold=null,fly=null,homing=false,zoomY=0,pinch=null,base=1,capt=null;const pan={x:0,y:0}; // how much nearer than the page would have it, and what is being held still meanwhile
let sized=null,sizedAt=0; // the view there was before the window changed
function measure(){
  const w0=W,h0=H;W=sky.clientWidth;H=sky.clientHeight;
  if(home&&w0>1&&(w0!==W||h0!==H)){sizedAt=performance.now();zoomY=scrollY;if(zT>1.02)sized={R:cam.R*zT/z,F:[...cam.F]};lastAt='';for(const F of fans)F.sign='';for(const n of nodes){if(n.is==='gone')n.is='free';n.past.hop=n.past.tried=null;if(n.fanned)n.fanned.held=null}}
  wide=W>=900;land=across.matches;
  hero=land?{x:W*.785,y:H*.385,R:Math.min(H*.36,W*.215)}:H<=640?{x:W*.5,y:H*.29,R:Math.min(W*.56,H*.235)}:{x:W*.5,y:H*.285,R:Math.min(W*.58,H*.245)};
  rack=wide?{x:W*.74,y:H*.33,R:Math.min(H*.35,W*.23)}:{x:W*.7,y:H*.165,R:Math.min(W*.44,H*.175)};
  const box=wide?Math.min(W*.4,H*.78):Math.min(W*.8,H*.36);near={x:wide?W*.735:W*.5,y:wide?H*.49:home?H*.2:H*.24,R:box/(1.32*D)};wideR=box*(wide?.54:.5);for(const n of [...leaves,...regs])n.w=0;if(home&&TAP)for(const n of regs)if(n.whole){const R=wideAt(n)*.9,all=n=>{n.airy=R>0;if(n.kids.length){n.tight=R;n.kids.forEach(all)}};all(n)}
    if(home){const s=globe.getBoundingClientRect();words=WORDS.flatMap(([sel,k])=>$$(sel).map(e=>{const g=document.createRange();g.selectNodeContents(e);const b=(e.matches('.peek,.strip35 li')?e:g).getBoundingClientRect();return {k,a:b.left-s.left,b:b.right-s.left,t:b.top-s.top,u:b.bottom-s.top}})).filter(b=>b.b>b.a&&b.u>b.t);
    if(!wide){const at=e=>e.getBoundingClientRect(),solid=(t,u)=>words.push({k:0,solid:true,a:-999,b:9999,t:t-s.top,u:u-s.top}),i=at(intro),pl=$('#places');solid(i.top+H*.33,i.bottom+24);if(pl)solid(at($('#shelfh')).top-64,at(pl).bottom+30);for(const c of $$('.can.mapped'))solid(at(c).top+H*.33,at(c).bottom)}} // on a narrow screen the page itself is black from here on

}
/* Words come before places. Everything there is to read in front of the earth is measured, whenever the page is laid out, as so many rectangles; 'opening' ones
   count only for as long as the opening is still to be seen (it steps aside as you come closer). A dot, a circle, a name or a drawing fades over the last few
   pixels before it would reach one, and comes back the same way. Names also look for a side that is clear, as they do of each other. */
const WORDS=[['.opening h1,.strap,.peek,.tale h2,.tale .first,.tale .act',1],['.opening .kind,.opening .ways,#introh,.intro p,#shelfh,.can .head>*,.can .toc,.strip35 li,.places>h2,.places>.sum,.places>dl',0]];
let words=[],around=[];
function heed(){const dy=globe.getBoundingClientRect().top-sky.getBoundingClientRect().top,open=1-zi*(1-turnK);around=[];for(const o of words){const t=o.t+dy,u=o.u+dy,w=o.k?clamp(open/.25):1;if(w>0&&u>-40&&t<H+40)around.push({a:o.a,b:o.b,t,u,w,solid:o.solid})}
  if(!home){const b=$('.bar'),q=b&&b.getBoundingClientRect(),y=q&&q.top-sky.getBoundingClientRect().top;if(q&&q.height&&y<H+60)around.push({a:-999,b:9999,t:y,u:y+999,w:1});
    const s0=sky.getBoundingClientRect(),g=document.createRange();if(!wide){const p=$('.globe .panel');if(p){const b=p.getBoundingClientRect();around.push({a:-999,b:9999,t:b.top-s0.top+56,u:b.bottom-s0.top,w:1})}}for(const e of $$('.globe .panel *')){if(e.closest('svg')||!(e.matches('input')||[...e.childNodes].some(c=>c.nodeType===3&&c.data.trim())))continue;g.selectNodeContents(e);const b=(e.matches('input')?e:g).getBoundingClientRect();if(b.width&&b.height&&b.top<s0.bottom&&b.bottom>s0.top)around.push({a:b.left-s0.left,b:b.right-s0.left,t:b.top-s0.top,u:b.bottom-s0.top,w:1})}return}
  lensStep();if(lens&&!lens.hidden)around.push({...lens.box,w:1});
  if(zT>1.02&&!root.classList.contains('turned')){around.push({a:W/2-105,b:W/2+105,t:H-76,u:H,w:1});if(keyBox)around.push({...keyBox,w:1})}} // nor under the button and the small print at the bottom
const clearOfWords=(b,m=16)=>{let k=1;for(const o of around){const x=Math.max(o.a-b.b,b.a-o.b,0),y=Math.max(o.t-b.u,b.t-o.u,0);if(x<m&&y<m)k=Math.min(k,1-o.w*(1-ease((Math.hypot(x,y)-2)/(m-2))))}return k},
  /* How far down (or up) a name should stand to have 14 pixels of air above and below it, or the middle of what air there is. */
  airOf=(b,m=14)=>{let lo=-99,hi=99;for(const o of around){if(o.w<.5||o.a-b.b>=6||b.a-o.b>=6)continue;if(o.t+o.u<b.t+b.u)lo=Math.max(lo,o.u+m-b.t);else hi=Math.min(hi,o.t-m-b.u)}return clamp(lo>hi?(lo+hi)/2:clamp(0,lo,hi),-24,24)},
  veil=(el,k)=>{const f=k>.99?'':`opacity(${k<.02?0:k.toFixed(2)})`;if((el.veil||'')!==f){el.veil=f;el.style.filter=f}}; // a filter, so that it neither waits for the names' own fading nor gets in its way
function aim(ms){
  turnK=home?ease((-globe.getBoundingClientRect().top/Math.max(1,intro.offsetTop)-.08)/.86):0;
  const s0=sunUTC(Date.now()),s1=sunAt(reel,(reel.set??1080)+30),q=calm.matches||stuck()?1:.07,c=focus.chart,lo0=reel.at[1]+LEAN;
  const to=c?{la:c.la,lo:c.lo,sl:s0.lat,so:c.lo-90-SHADE}:{la:TILT,lo:reel.at[1]+LEAN,sl:s1.lat,so:s1.lon}; // a route is seen from above its middle, with dusk on the same side
  eye.lat+=(to.la-eye.lat)*q;eye.lon+=wrap(to.lo-eye.lon)*q;eye.so+=wrap(to.so-eye.so)*q;eye.sl+=(to.sl-eye.sl)*q;eye.c+=((c&&!wide?1:0)-eye.c)*q;
  const kd=turnK,A={x:mix(hero.x,mix(rack.x,W*.5,eye.c),kd),y:mix(hero.y,rack.y,kd),R:mix(hero.R,rack.R*mix(1,.74,eye.c),kd),la:mix(TILT,eye.lat,kd),lo:lo0+wrap(eye.lon-lo0)*kd,sl:mix(s1.lat,eye.sl,kd),so:s1.lon+wrap(eye.so-s1.lon)*kd};
  /* the post: close enough to read the streets by */
  let f=ease(far),Rn=reel.closeup?near.R:near.R/24,s2=sunAt(reel,t),pullB=f,B={x:near.x,y:near.y,R:Math.exp(mix(Math.log(Rn),Math.log(wideR),f)),la:reel.at[0]-9*pullB,lo:reel.at[1],sl:s2.lat,so:s2.lon};
  const e=ease(v),R=Math.exp(mix(Math.log(A.R),Math.log(B.R),e)),w=(1-e)*Math.min(1,A.R/R);
  cam.x=mix(A.x,B.x,e);cam.y=mix(A.y,B.y,e);base=R;cam.R=R*z;cam.k=e*(1-f);
  if(sized){z=zT=clamp(sized.R/base,1.03,zMax());cam.R=R*z;const f0=sized.F;fly={la:Math.asin(f0[2])/D,lo:Math.atan2(f0[1],f0[0])/D,v:f0};hold=null;zoomY=scrollY;sized=null}
  zi=ease(Math.log(z)/Math.log(1.55))*(1-e);{const m=zi*(1-kd);cam.x=mix(cam.x,W*.5,m);cam.y=mix(cam.y,H*.5,m)} // on the front, the words step aside for it
  if(e>.5&&R/wideR>40){drag.lon=clamp(drag.lon,-1.1,1.1);drag.lat=clamp(drag.lat,-.9,.9)}
  const la=clamp(B.la+(A.la-B.la)*w+drag.lat,-72,72),lo=B.lo+wrap(A.lo-B.lo)*w+drag.lon;
  if(!calm.matches&&!dead&&!soft&&v<.02&&zi<1){const h=1-zi;cam.x+=h*(3.2*Math.sin(ms*.00041)+1.7*Math.sin(ms*.00103));cam.y+=h*(2.4*Math.sin(ms*.00053+1)+1.2*Math.sin(ms*.00127))} // a held camera; near to, it is on a tripod
  cam.sun=vec(mix(A.sl,B.sl,e),A.so+wrap(B.so-A.so)*e);point(la,lo);
  if(stuck()&&!focus.chart)return;const put=(a,o,g)=>{drag.lat+=clamp((a-Math.asin(cam.F[2])/D)*g,-9,9);drag.lon+=clamp(wrap(o-Math.atan2(cam.F[1],cam.F[0])/D)*g,-14,14);drag.lat=clamp(drag.lat,-72-(la-drag.lat),72-(la-drag.lat))},now=()=>point(clamp(la-d0.lat+drag.lat,-72,72),lo-d0.lon+drag.lon),d0={lat:drag.lat,lon:drag.lon};
  if(fly){put(fly.la,fly.lo,calm.matches?1:.13);now()}
  else if(hold){for(let i=0;i<3;i++){const g=under(hold.x,hold.y,hold.most);if(!g)break;drag.lat=clamp(drag.lat+clamp(hold.la-g.la,-8,8)*.9,-80,80);drag.lon+=clamp(wrap(hold.lo-g.lo),-12,12)*.9;now()}}
}
function under(x,y,most=.74){let p=(x-cam.x)/cam.R,q=(cam.y-y)/cam.R,r=p*p+q*q;if(r>most){const k=Math.sqrt(most/r);p*=k;q*=k;r=most} // off the edge, or all but: the nearest of the earth that can be taken hold of
  const n=Math.sqrt(1-r),v=cam.F.map((f,i)=>cam.E[i]*p+cam.N[i]*q+f*n);return {la:Math.asin(clamp(v[2],-1,1))/D,lo:Math.atan2(v[1],v[0])/D,v}}
/* What a pinch takes hold of: the nearest place with its name up, if there is one within the hand's reach (from the middle of the two fingers to the place, or to
   its name); otherwise the bit of earth between the fingers. The place then stays where it is under the hand, however far in or out it goes. */
function holdOn(x,y,far){let b=null,d=far;const try1=(n,X,Y,v,t)=>{const q=Math.min(Math.hypot(X-x,Y-y),t?Math.hypot(Math.max(t.a-x,0,x-t.b),Math.max(t.t-y,0,y-t.u)):1e9);if(q<d&&X>0&&X<W&&Y>0&&Y<H){d=q;b={x:X,y:Y,dx:X-x,dy:Y-y,la:Math.asin(clamp(v[2],-1,1))/D,lo:Math.atan2(v[1],v[0])/D,v,n,most:.97}}};
  if(home&&v<.02){for(const n of nodes)if(n.named&&n.o>.6&&n.s>.6)try1(n,n.x,n.y,n.v,n.took);for(const r of reels)if(!r.pin.hidden&&r.k>.6){const [X,Y]=spotAt(r.pin);try1(r,X,Y,r.v)}}
  if(b)return b;const g=under(x,y);return g&&{x,y,dx:0,dy:0,...g}}
const tied=n=>!!hold&&hold.n===n;
const zMax=()=>view==='post'&&farT===0?1.6:Math.max(1,(stuck()&&!focus.chart?900:RMAX)/base);
function zoomBy(k,x,y,pin){const to=clamp(zT*k,1,zMax());if(pin?!(hold&&hold.pin):to!==zT||!hold){const g=pin?holdOn(x,y,110):under(x,y);hold=g&&{x,y,...g,pin}}fly=null;homing=false;zT=to;zoomY=scrollY;drag.vx=drag.vy=0;wake()}
function goHome(now){chosen=going=awaited=null;if(z===1&&zT===1)return;zT=1;zv=0;hold=fly=null;homing=true;if(now||calm.matches){z=1;drag.lon=drag.lat=0;pan.x=pan.y=0}wake()}
function zoomStep(dt){ // the glass moves by ratios, so near and far feel the same speed
  if(!pinch&&Math.abs(zv)>1e-5){zT=clamp(zT*Math.exp(zv*dt),1,zMax());zv*=Math.exp(-dt/130)}else if(!pinch)zv=0;
  if(zT>zMax())zT=zMax();const d=Math.log(zT/z),k=calm.matches?1:1-Math.exp(-dt/(pinch?35:fly?260:120));z=Math.abs(d)<.0008?zT:z*Math.exp(d*k);
  if(homing||(zT===1&&z<1.02&&!pinch)){const q=calm.matches?0:Math.exp(-dt/260);if(homing)drag.lon*=q;drag.lat*=q;if(z===1&&Math.abs(drag.lat)<.05&&(!homing||Math.abs(drag.lon)<.05))homing=false}
  if(z===zT&&!pinch&&!zv)hold=null;if(fly&&z===zT&&!stuck()&&(Math.abs(Math.asin(cam.F[2])/D-clamp(fly.la,-72,72))+Math.abs(wrap(fly.lo-Math.atan2(cam.F[1],cam.F[0])/D))<.05))fly=null;
  root.classList.toggle('zoomed',zT>1.02);if(zT<=1.02&&document.activeElement&&document.activeElement.id==='home')refuge();root.classList.toggle('turned',turnK>.5);root.classList.toggle('away',turnK>.01);root.style.setProperty('--zi',(zi*(1-turnK)).toFixed(3));return z!==zT||!!hold||!!fly||homing||!!zv;
}
function point(la,lo){const a=la*D,o=lo*D;cam.E=[-Math.sin(o),Math.cos(o),0];cam.N=[-Math.sin(a)*Math.cos(o),-Math.sin(a)*Math.sin(o),Math.cos(a)];cam.F=vec(la,lo)}
const spot=(el,v3,lo)=>{const x=cam.x+dot(cam.E,v3)*cam.R,y=cam.y-dot(cam.N,v3)*cam.R;el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;el.classList.toggle('l',lo&&x>150);el.hidden=dot(cam.F,v3)<.1};
const spotAt=el=>el.style.transform.match(/-?[\d.]+(?=px)/g).map(Number),label=el=>{const [x,y]=spotAt(el),w=el.firstElementChild.offsetWidth,l=el.classList.contains('l');return {a:l?x-w-13:x+13,b:l?x-13:x+w+13,t:y-14,u:y+14}},hit=(p,q)=>p.a<q.b+4&&q.a<p.b+4&&p.t<q.u&&q.t<p.u;
function keep(el,g,lift){ // a name stays on the screen: nudged along if it nearly fits, lifted clear of its dot if it doesn't
  const s=el.firstElementChild,[x]=spotAt(el),w=s.offsetWidth,a=el.classList.contains('l')?x-g-w:x+g,d=x<0||x>W?0:a<5?5-a:a+w>W-5?W-5-a-w:0,up=lift&&Math.abs(d)>5;
  s.style.transform=d?`translate(${d}px,${up?-30:0}px)`:'';return {d,up:up?30:0};
}
function place(){
  const a=v>.97&&far<.05,d=v<.03,b=d&&turnK>.9;pins.classList.toggle('show',a);coast.classList.toggle('show',a);dpins.classList.toggle('show',d);dpins.classList.toggle('all',b&&!!focus.chart);
  if(a){
    heed();const off=(el,b)=>{const k=clearOfWords(b);veil(el,k);const s=k<.4?'hidden':'';if(el.style.visibility!==s)el.style.visibility=s;return k},at=(el,g)=>{const [x,y]=spotAt(el);return {a:x-g,b:x+g,t:y-g,u:y+g}};
    for(const h of reel.hours){spot(h.dot,h.v,false);off(h.dot,at(h.dot,5))}
    spot(here,picked.v,false);const [hx]=spotAt(here),hw=here.firstElementChild.offsetWidth;here.classList.toggle('l',hx+hw+22>W);
    const nudge=keep(here,18,true),own=label(here);own.a+=nudge.d;own.b+=nudge.d;own.t-=nudge.up;own.u-=nudge.up;off(here,at(here,8));veil(here.firstElementChild,clearOfWords(own));const taken=[own,{a:hx-14,b:hx+14,t:spotAt(here)[1]-14,u:spotAt(here)[1]+14},...reel.hours.map(h=>{const [x,y]=spotAt(h.dot);return {a:x-8,b:x+8,t:y-8,u:y+8,town:h.town}})]; // no name may sit on another town's dot
    // the chosen stop is named first; a town gives way, first to the other side, then altogether
    for(const p of [...towns].sort((a,b)=>b.lo-a.lo)){const side=l=>{spot(p.b,(l?p.w:p.e).v,false);p.b.classList.toggle('l',l)};side(p.lo<reel.at[1]);let q=label(p.b);const bad=()=>q.a<4||q.b>W-4||around.some(o=>hit(o,q))||taken.some(o=>o.town!==p.town&&hit(o,q));
      const s=p.b.firstElementChild,plain=()=>{const b=label(p.b);if(s.pad)b[p.b.classList.contains('l')?'a':'b']+=(p.b.classList.contains('l')?1:-1)*s.pad;return b};q=plain();if(bad()){side(!p.b.classList.contains('l'));q=plain()}const mute=p.town===picked.town||bad();p.b.classList.toggle('mute',mute);
      const name=p.town,art=!mute&&(wide||only===p.town)&&artOf(name,1);let yes=false;if(art){const b=q;q={...b,t:Math.min(b.t,b.t+14-art.h/2-2),u:Math.max(b.u,b.u-14+art.h/2+2)};q[p.b.classList.contains('l')?'a':'b']+=(p.b.classList.contains('l')?-1:1)*art.p;yes=!bad();if(!yes)q=b}sketch(s,name,yes?1:0);if(!mute)taken.push(q);if(off(p.b,at(p.b,8))<.4&&p.b===document.activeElement){sift.text.tabIndex=-1;sift.text.focus({preventScroll:true})}}
    const c=trace(COAST);for(const p of coast.children)p.setAttribute('d',c);
  }
  const fc=focus.chart;root.classList.toggle('charted',!!fc&&b);arcs.classList.toggle('show',b);if(d){const p=$('.prints');if(p)p.remove()}atlas.classList.toggle('show',d&&!(b&&fc));if(!(d&&!(b&&fc))&&atlas.contains(document.activeElement))refuge();
  if(d)for(const r of reels){sketch(r.pin.firstElementChild,r.place,wide?1.1:0);spot(r.pin,r.v,false);r.pin.classList.toggle('l',spotAt(r.pin)[0]+r.pin.firstElementChild.offsetWidth+20>W);if(b&&fc&&fc!==r.chart)r.pin.hidden=true}
  if(d)heed();if(b)drawCharts(fc);if(d&&!(b&&fc))chart();
  root.classList.toggle('close',cam.k>.5);
}
/* The atlas, drawn. Every branch and every place slides between its own spot and that of the group it is folded into, so nothing jumps.
   What a mark n remembers from one frame to the next:
     is       its name: 'new' (never asked about yet), 'free' (down, may come up), 'up', or 'gone' (down, and not to come back at once)
     past     when that changed last, and at what size of the earth: gone {at,R}, hop {at,R} (it came, went or changed sides), ask {at,last} (waiting to come up),
              tried (looked for room with a line), turned (the rest in which it has tried its other side)
     side     where its name stands: 0 right, 1 left, 2 under, 3 over the dot; slid: pushed along from there; took: the box it fills; at0: the same, from its dot
     arm      the line to a name that stands further off: out (0 without one, or its side and 1), x and y to the name, ex and ey to the end of the line
     fanned   its seat in a cluster: side, now (what it was given last), held (where it rides while the earth is turned)
     spot     at the closest: which of its spots it is in
     swap     its name is out of sight, to come up on another side: since when, and where
     pick     the place in hand: the spot its name has, and since when
     tuck     a dot put away for want of 44 pixels; shut: a circle kept closed
     s p o k  how far it has come up, folded in, and can be seen; open: whether its circle has come apart
   The waits are all here, in thousandths of a second. A name takes 300 to fade (see .mark span in the style sheet); fade and swap go with that. */
const WAIT={
  still:250,wheel:600, // the earth is at rest when it has not moved for so long, and the wheel has not either
  ask:400,lapse:200, // on the way somewhere, a name comes up only once it has had room for so long, with no more of a break than this
  back:900, // a name that went, or changed sides, does neither again before this
  fade:340,swap:300,rise:360, // going; out of sight between two sides; coming up again in another place
  rethink:1200,retry:400, // a cluster is set out anew at rest; for the place in hand, sooner
  pick:900, // the place in hand may be in the way of something for so long before its name moves
  line:120, // between two searches for room with a line
  tuck:260, // a dot goes or comes back
  level:300, // leaving the closest: the names there go first
  shut:700, // after circles have closed to make room, until the names are laid out once more
  settle:120,rove:220, // at rest for so long before the place gone to is announced, or the keyboard is moved on
  name:700,quit:4000,lost:9000, // somebody is given the name that is announced; it is not said after all
};
/* ...and how much nearer or farther, as a logarithm, before things are looked at afresh. */
const FAR={back:.15,shut:.1,zoom:.03,fly:.02};
let drawn=0,lastAt='',atRest=0,rested=0; // where the camera was, and since when
const wide1=n=>{if(!n.w){const s=n.tag||n.el.firstElementChild;s.style.transition='none';n.w=s.offsetWidth-(s.pad||0);s.style.transition=''}return n.w};
const key=part('#key');let keyBox=null; // the line of small print at the bottom, which no name may sit under
const shows=(n,c)=>clearOfWords({a:n.x+c.a,b:n.x+c.b,t:n.y+c.t,u:n.y+c.u})*clamp((Math.min(n.x+c.a,n.y+c.t,W-n.x-c.b,H-n.y-c.u)-1)/4+1); // how much of a name there is to see
const under1=(u,k)=>{for(let n=k;n;n=n.up)if(n===u)return true;return false};
let lit=null; // the place in hand, as it was
let levelOn=false,levelOff=0,plan=null,plans=null,high=true;const deep=k=>home&&zT>1.02&&!focus.chart&&cam.R>LEVEL*k&&!!plans&&plans.w===W;
const frame=()=>{const l=lens&&!lens.hidden&&lens.box;return {a:-W/2+5,b:W/2-5,t:76-H/2,u:keyNow().t-H/2-14,la:(l&&l.b?l.a:W-56)-W/2-14,lu:(l&&l.b?l.t:62)+90-H/2+14}}; // clear of the menu, whose links reach down to 62 at most, of the small print and of both buttons, by as much as a name needs to be seen in full
const inside=(b,f)=>b.a>=f.a&&b.b<=f.b&&b.t>=f.t&&b.u<=f.u&&!(b.b>f.la&&b.t<f.lu);
const away=(o,v,R)=>{const l=Math.hypot(o[0],o[1])||1;return {x:(-o[1]*v[0]+o[0]*v[1])/l*R,y:-((-o[2]*o[0]*v[0]-o[2]*o[1]*v[1])/l+l*v[2])*R}}; // from one place to another, in pixels
/* The spots are worked out once for each size of screen, by a worker. Until they are there, or if there is no worker, names look for room as they do farther off. */
let lettered=false; // the letters have come once: one more kind of them, for a region's name or a story's, changes nothing for the places
const fitNow=()=>[W,H,TAP,(lettered||=document.fonts?.status==='loaded')?'loaded':document.fonts?.status,Math.round(keyNow().t)].join(),keyNow=()=>{if(!keyBox||keyBox.W!==W||keyBox.H!==H){const k=key.getBoundingClientRect(),g=globe.getBoundingClientRect();keyBox={a:k.left-2,b:k.right+2,t:H-(innerHeight-k.top)-2,u:H,W,H}}return keyBox};
let owing=null,sent='',desk=null;
function ahead(){if(!home||!SK||!window.Worker||document.fonts?.status==='loading')return;const fit=fitNow();if(sent===fit)return;sent=fit;
  try{if(!desk){desk=new Worker('/travel/assets/names-6.js');desk.onmessage=({data:{fit,sets}})=>{if(fit!==fitNow())return;plan=null;plans=Object.assign(sets.map(S=>new Map(leaves.flatMap((n,i)=>S[i]?[[n,S[i]]]:[]))),{fit,w:W,frame:frame()});if(owing&&zT>1.02&&cam.R<MOST*1.2&&dot(cam.F,owing.v)>.9998)visit(owing);owing=null;wake()}}
    for(const n of leaves)n.w=0;desk.postMessage({fit,W,H,TAP,LEVEL,HALF,RMAX,frame:frame(),L:leaves.map(n=>({v:n.v,name:n.name,kind:n.kind,sub:!!n.sub,one:n.one,drawn:!!n.drawn,w:wide1(n),art:artOf(n.name,1),fan:n.fan&&n.fan.map(m=>leaves.indexOf(m))}))})}catch(e){}}
/* How near to go for a region: as near as all its names are still on the screen, with the place it stands on in the middle; "none" if they never are. */
function fits(L,m,none=MOST){if(!SK||!plans||plans.fit!==fitNow())return MOST;const P=plans;for(let R=RMAX;R>LEVEL*1.02;R*=.96){const Q=P[R>HALF?0:1];if(R<HALF*1.04&&R>HALF*.94)continue;if(L.every(n=>{const c=Q.get(n),p=away(m,n.v,R);return c&&Math.abs(p.x)<W/2-40&&p.y>96-H/2&&p.y<P.frame.u-22&&inside({a:p.x+c.a,b:p.x+c.b,t:p.y+c.t,u:p.y+c.u},P.frame)}))return R}return none}
function chart(){
  const now=performance.now(),dt=Math.min(60,now-drawn),q=calm.matches||now-drawn>400?1:1-Math.exp(-dt/110),a=room(cam.R);drawn=now;let moving=false;
  const taken=[];for(const r of reels){const G=roots.filter(n=>n.reel===r),parts=!!G.length,to=!parts?0:(L=>L.length>1?L.filter(n=>n.s>.5).length*2>L.length?1:0:ease((cam.R-1250)/350))(G.flatMap(all1));r.near??=to;r.near+=(to-r.near)*q;if(Math.abs(to-r.near)<.01)r.near=to;else moving=true; // a story's name stays until most of its places stand apart: a circle with a number in it would say less
    const near=r.near,[px,py]=spotAt(r.pin),o=(parts?1-near:1)*(zi>0?mix(1,clamp((py-60)/22)*(px>0&&px<W&&py<H?1:0),Math.min(1,zi*4)):1)*clamp((dot(cam.F,r.v)-.15)/.14),k=clearOfWords({a:px-10,b:px+10,t:py-10,u:py+10}),mine=r.pin===document.activeElement;r.pin.style.opacity=o<1?o:'';veil(r.pin,mine?1:k);r.pin.style.pointerEvents=o*k<.5?'none':'';r.pin.style.visibility=o*k<.02&&!mine?'hidden':'';r.off=o*k<.5;r.k=o*k;const hush=r.off&&!mine;if(r.pin.hush!==hush){r.pin.hush=hush;if(hush)r.pin.setAttribute('aria-hidden','true');else r.pin.removeAttribute('aria-hidden')}}
  /* A published story's name is never given up for being near something: it stands between the + button above it and the title below, and only goes when one of them would touch it. */
  for(const r of reels)if(!r.pin.hidden&&!r.off){const [x,y]=spotAt(r.pin),s=r.pin.firstElementChild,w=s.offsetWidth,l0=r.pin.classList.contains('l'),at=l=>{const b={a:l?x-w-16:x+16,b:l?x-16:x+w+16,t:y+s.offsetTop,u:y+s.offsetTop+s.offsetHeight},to=airOf(b);return {b,to,l,k:b.a<4||b.b>W-4?0:clearOfWords({...b,t:b.t+to,u:b.u+to},6)}};
    let p=at(l0);if(p.k<(r.flip?.98:.5)){const q=at(!l0);r.flip=q.k>.9;if(r.flip){p=q;r.pin.classList.toggle('l',q.l)}}else r.flip=false;const {b,to,l}=p; // the other side of its dot, if there is no room on this one
    r.dy??=to;r.dy+=(to-r.dy)*q;if(Math.abs(to-r.dy)<.3)r.dy=to;else moving=true;const d=r.dy.toFixed(1);if(s.dy!==d){s.dy=d;s.style.translate=`0 ${d}px`}
    veil(s,clearOfWords({...b,t:b.t+r.dy,u:b.u+r.dy},6));taken.push({a:x-16,b:x+16,t:y-16,u:y+16},{a:l?x-w-18:x+10,b:l?x-10:x+w+18,t:y-14+r.dy,u:y+32+r.dy})}
  if(zT>1.02){taken.push({a:W/2-105,b:W/2+105,t:H-76,u:H});taken.push(keyNow())}ahead();
  if(lens&&!lens.hidden)taken.push({...lens.box});for(const o of around)if(o.w>.5)taken.push({a:o.a-12,b:o.b+12,t:o.t-12,u:o.u+12});
  const out=[];
  const walk=(n,host)=>{
    if(n.kids.length)n.open=n.open?n.h>a*.88&&cam.R>n.clear*.96||cam.R>(n.tight||OPEN)*.95:n.h>a*1.1&&cam.R>n.clear||cam.R>(n.tight||OPEN); // a little reluctance either way, so it never dithers
    if(n.shut){const x=cam.x+dot(cam.E,n.v)*cam.R,y=cam.y-dot(cam.N,n.v)*cam.R;if(Math.abs(Math.log(cam.R/n.shut.R))>FAR.shut||Math.hypot(x-n.shut.x,y-n.shut.y)>60)n.shut=null;else n.open=false}
    const show=!host&&!n.open,x0=cam.x+dot(cam.E,n.v)*cam.R,y0=cam.y-dot(cam.N,n.v)*cam.R,sT=show?1:0,pT=host?1:0;
    n.s+=(sT-n.s)*q;n.p+=(pT-n.p)*q;if(Math.abs(sT-n.s)<.01)n.s=sT;if(Math.abs(pT-n.p)<.01)n.p=pT;if(n.s!==sT||n.p!==pT)moving=true;
    const to=host||n.from;if(host)n.from=host;n.x=x0;n.y=y0;if(to&&n.p){n.x=mix(x0,to.x,n.p);n.y=mix(y0,to.y,n.p)}
    let o=n.s*clamp((dot(cam.F,n.v)-.15)/.14)*(n.reel?n.reel.near:1);if(turnK<.9)o*=clamp((n.y-(TAP?56:52))/22); // clear of the menu
    n.k=1;if(o){const m=n.kids.length?15:6;n.k=clearOfWords({a:n.x-m,b:n.x+m,t:n.y-m,u:n.y+m});if(n!==kbd)o*=n.k}if(n===kbd)o=Math.max(o,clamp((dot(cam.F,n.v)-.15)/.14)); // the one the keyboard is on stays until it can be left for another: see rove
    if(TAP&&o&&levelOn&&!n.kids.length){const c=plan&&plan.get(n),g=20;o*=clamp((Math.min(n.x,W-n.x,n.y-60)-22)/14)*clearOfWords({a:n.x-g,b:n.x+g,t:n.y-g,u:n.y+g});if(c&&n.tuck){if(!n.tuck.back&&(shows(n,c)>.95||c.apart*cam.R>54))n.tuck={back:now};const t=(now-(n.tuck.back||n.tuck.at))/WAIT.tuck;if(t<1)moving=true;if(n.tuck.back){o*=clamp(t);if(t>=1)n.tuck=null}else o*=clamp(1-t)}}else if(n.tuck)n.tuck=null;
    // at the closest a mark is gone before its 44 pixels are; see tuck, below, for one that has no room at all
    if(TAP&&o)o*=clamp(1+Math.min(n.x,W-n.x,n.y,H-n.y)/14); // on a phone a mark leaves with its dot; no name hangs on at the edge without one
    if(o&&(n.x<-30||n.x>W+30||n.y<-30||n.y>H+30))o=0;
    if(o>0&&!n.reel&&n.kids.length&&taken.length&&reels.some(r=>!r.pin.hidden&&Math.hypot(spotAt(r.pin)[0]-n.x,spotAt(r.pin)[1]-n.y)<(TAP?40:26)))o*=.0;
    const e=n.el,hush=o<.4;if(e.hush!==hush){e.hush=hush;if(hush)e.setAttribute('aria-hidden','true');else e.removeAttribute('aria-hidden')}
    if(o<.01&&n!==kbd){if(n.o!==0){e.style.opacity=0;e.style.visibility='hidden';e.classList.remove('up','named');n.o=0;n.is='free'}}
    else{if(!n.o)e.style.visibility='';e.style.opacity=n.o=o;e.style.transform=`translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px)`;e.classList.toggle('up',show&&o>.4);out.push(n)}
    for(const k of n.kids)walk(k,host||(n.open?null:n));
  };
  roots.forEach(n=>walk(n,null));
  for(const n of out)if(n.s>.5){const g=n.kids.length?TAP?22:17:n.fan?3:n===chosen||n===held?10:6;taken.push(n.box={a:n.x-g,b:n.x+g,t:n.y-g,u:n.y+g,n})}
  /* Names, in the order of the lists; one that has no room waits for it. The place in hand goes first, with its sketch. After the names, and only where nothing
     has to move for it, the others are given theirs. */
  const lead=[held,chosen].find(n=>n&&n.o>.9&&n.s>.6),calmNow=!drag.on&&!pinch&&Math.abs(zT/z-1)<.01;root.classList.toggle('held',!calmNow);
  const at=[cam.R.toFixed(1),...cam.F.map(f=>Math.round(f*cam.R*20)),W,H].join();if(at!==lastAt){lastAt=at;atRest=now}const quiet=calmNow&&now-atRest>WAIT.still&&now-wheelAt>WAIT.wheel;if(quiet)rested=now;else moving=true;
  const box=(n,l,art,dx=0)=>{const w=wide1(n)+(art?art.p:0),tall=n.kind==='saved'?9:12,down=n.sub?30:tall===9?9:11,mid=n.sub?10.5:(down-tall)/2,h=art?art.h/2+1:0,up=Math.max(tall,h-mid),low=Math.max(down,mid+h),X=n.x+n.arm.x,Y=n.y+n.arm.y,y=l===2?Y+13+up:l===3?Y-13-low:Y;
    return l>1?{dx:dx*(w/2-20),a:n.x+dx*(w/2-20)-w/2-3,b:n.x+dx*(w/2-20)+w/2+3,t:y-up,u:y+low+1,m:n}:{a:l?X-w-14:X+10,b:l?X-10:X+w+14,t:y-up,u:y+low,m:n}};
  const bumps=(n,b,s)=>{const t=s*.3,far=b.b+s;let k=0;for(const o of taken){if(o.a>=far||b.a>=o.b+s||o.n===n||o.m===n)continue;const q=o.n?t:s;if(o.a<b.b+q&&b.a<o.b+q&&o.t<b.u+q*.4&&b.t<o.u+q*.4)k+=o.n&&o.n.kids.length?4:1}return k+(b.a>4+s*2&&b.b<W-4-s*2?0:9)+(home&&zT>1.02&&b.t<62+s?9:0)}; // asked for some thousand times in a frame
  
  const meets=(n,b,s)=>{if(!(b.a>4+s*2&&b.b<W-4-s*2)||home&&zT>1.02&&b.t<62+s)return true;const t=s*.3,far=b.b+s;for(const o of taken){if(o.a>=far||b.a>=o.b+s||o.n===n||o.m===n)continue;const q=o.n?t:s;if(o.a<b.b+q&&b.a<o.b+q&&o.t<b.u+q*.4&&b.t<o.u+q*.4)return true}return false};
  const setOut=(n,l,x,y,ex=x+(l?-9:9),ey=y)=>{const key=[l,x.toFixed(1),y.toFixed(1),ex.toFixed(1),ey.toFixed(1)].join(),same=n.arm.key===key;n.arm={out:l+1,x,y,ex,ey,key};if(same)return;const st=n.el.style;st.setProperty('--fx',x.toFixed(1)+'px');st.setProperty('--fy',y.toFixed(1)+'px');n.line.style.width=Math.hypot(ex,ey).toFixed(1)+'px';n.line.style.transform=`rotate(${Math.atan2(ey,ex).toFixed(4)}rad)`;n.el.classList.add('out')},
    putBack=n=>{if(n.arm.out){n.arm={out:0,x:0,y:0};n.el.classList.remove('out')}},
    rest1=n=>{if(n.named||n.is==='gone'&&now-n.past.gone.at<WAIT.fade){moving=true;return}putBack(n)}, // a name that is going fades where it was
    along=n=>{const X=n.arm.ex;return [.12,.25,.37,.5,.62,.75,.87,.97].map(t=>({a:n.x+X*t-3,b:n.x+X*t+3,t:n.y+n.arm.ey*t-2,u:n.y+n.arm.ey*t+2,m:n}))};
  /* A fan: the places are shared out to left and right of the cluster, each side in order down the map so that no two lines cross, and moved up or down only as
     far as they must. Of up to EXACT places every way of sharing is tried, and the one with the fewest things in its way and the shortest lines is kept. The ways double
     with each place more, so from there on only TRIES of them are, in the same order every time: the one there was, west to the left, turn and turn about; then
     whatever a single place, or two neighbours, can better by crossing over. At most SEATS are seated, in the order of the lists, and while it does not come out the last of
     them stand back; those wait for the earth to come nearer, as every name does. While the earth is turned nothing is thought out anew. */
  // Down the map, but two that are all but level keep the order they had: a slight turn of the earth must not make them change places.
  const down=(F,f)=>{const o=(F.order||[]).filter(n=>f.includes(n));if(o.length!==f.length)return F.order=[...f].sort((a,b)=>a.y-b.y||a.x-b.x);
    for(let k=0;k<o.length;k++)for(let i=1;i<o.length;i++)if(o[i-1].y-o[i].y>10)[o[i-1],o[i]]=[o[i],o[i-1]];return F.order=o};
  let fanned=false,searched=false;const may=n=>{if(n.is!=='gone'||n===lead||tied(n))return true;if(now-n.past.gone.at<WAIT.back){moving=true;return false}return quiet||Math.abs(Math.log(cam.R/n.past.gone.R))>FAR.back}, // a name that had to go comes back when the earth is at rest, or a good deal nearer or farther; not while it is being turned
    hold1=n=>{if(n.named||n===lead||tied(n)||quiet)return true;if(Math.abs(Math.log(zT/z))>(fly?FAR.fly:FAR.zoom))return false;const q=n.past.ask;if(!q||now-q.last>=WAIT.lapse)n.past.ask={at:now,last:now};else q.last=now;return now-n.past.ask.at>WAIT.ask}, // on the way somewhere, or in a quick zoom, a name shows only where it can stay a moment
    afresh=was=>quiet||!was||now-was.at>WAIT.back&&(was.at<=rested||Math.abs(Math.log(cam.R/was.R))>FAR.back),hop=n=>!n.named||afresh(n.past.hop),hopped=n=>{n.past.hop={at:now,R:cam.R}}, // nor does it move from side to side: once in one turn of the earth, and after that it bows out
    call=(n,yes)=>{if(yes?n.is==='up':n.is==='gone'||n.is==='free')return;n.is=yes?'up':'gone';if(!yes)n.past.gone={at:now,R:cam.R};hopped(n);n.el.classList.toggle('named',yes)};
  const EXACT=7,TRIES=64,SEATS=18,SPELL=12; // in thousandths of a second: what may be spent on one cluster in one frame
  const setFans=()=>{for(const F of lead&&lead.fan?[lead.fan,...fans.filter(F=>F!==lead.fan)]:fans){
    const f=F.filter(n=>n.s>.6);for(const n of F)n.fanned.now=null;if(!f.some(n=>n.o>.9)){ // the whole cluster has its places, on the screen or not, so that nobody moves up when a neighbour leaves it
      F.shift=F.order=null;for(const n of F)n.fanned.side=null;continue}const sign=(lead&&f.includes(lead)?lead.name:'')+!!SK,many=f.length>EXACT,P=F.past,
      first=()=>{const r=n=>n===lead?0:(told(n)?0:2)+(n.named?1:2);return [...f].sort((a,b)=>r(a)-r(b)||leaves.indexOf(a)-leaves.indexOf(b))};
    let who=f;if(many){who=F.who;if(!who||F.sign!==sign||!who.every(n=>f.includes(n)))who=F.who=first().slice(0,SEATS)}
    const lim=TAP?170:F.length>4?120:84,L=Math.min(...f.map(n=>n.x)),R=Math.max(...f.map(n=>n.x)),mid=f.reduce((a,n)=>a+n.y,0)/f.length,la=lead&&f.includes(lead)&&artOf(lead.name,BIG),lw=la?wide1(lead)+la.p:0,mast=lw&&L-30-lw<4&&R+30+lw>W-4&&lw<W-24,rows=down(F,f).filter(n=>!mast||n!==lead);let order,full;const use=w=>{who=w;order=many?rows.filter(n=>w.includes(n)):rows;full=(1<<w.length)-1};use(who);
    const about=taken.filter(o=>o.b>L-300&&o.a<R+300&&o.u>mid-190&&o.t<mid+190),dots=out.filter(n=>Math.abs(n.x-L)<220&&Math.abs(n.y-mid)<190),tags=about.filter(o=>o.m&&!f.includes(o.m)&&o.u-o.t>8),
      through=(n,X,Y)=>tags.length>0&&[.1,.2,.3,.4,.5,.6,.7,.8,.9,1].some(t=>tags.some(o=>n.x+X*t>o.a&&n.x+X*t<o.b&&n.y+Y*t>o.t&&n.y+Y*t<o.u)); // a line may not run through a name of another cluster
    const column=(m,l,plain,search)=>{let top=null;const g=search?quiet?5:14:0;const c=order.filter(n=>m>>who.indexOf(n)&1);if(!c.length)return {cost:0,hit:0,set:[],s:F.shift?F.shift[l]:0}; // one side: these places, in this order, as near level with themselves as they can be
      const it=c.map(n=>{const k=n===lead?plain===2?1:BIG:plain?0:1,art=k?artOf(n.name,k):null;return {n,l,k,art,h:art?Math.max(TAP?ROW:11,art.h/2+3):ROW,y:n.y}});
      for(let r=0;r<40;r++){let ok=true;for(let i=1;i<it.length;i++){const g=it[i-1].h+it[i].h-(it[i].y-it[i-1].y);if(g>.05){it[i].y+=g/2;it[i-1].y-=g/2;ok=false}}if(ok)break}
      for(const s of search?F.length>4?[0,12,-12,24,-24,38,-38,54,-54,72,-72]:[0,12,-12,24,-24,38,-38]:[F.shift[l]]){let cost=search&&F.shift&&F.shift[l]!==s?6:0,hit=0;const set=it.map(q=>({...q,x:l?L-16:R+16,y:q.y+s}));
        for(const q of set){const n=q.n;q.fx=n.arm.x=q.x-n.x;q.fy=n.arm.y=q.y-n.y;q.box=box(n,l,q.art);if(!(n.o>.9))continue;const b=q.box,X=q.fx+(l?-9:9),dd=X*X+q.fy*q.fy;
          if(b.a<4+g||b.b>W-4-g){hit++;cost+=n===lead?480:140}if(b.t<(home?62:4)+g||b.u>H-4-g){hit++;cost+=60}if(Math.hypot(q.fx,q.fy)>=lim){hit++;cost+=60}cost+=Math.abs(q.fy)*.6+Math.abs(q.fx)*.35;for(const o of about)if(o.a<b.b+g&&b.a<o.b+g&&o.t<b.u+g&&b.t<o.u+g){hit++;cost+=60}if(through(n,X,q.fy)){hit++;cost+=60}
          for(const o of dots)if(o!==n){const t=clamp(((o.x-n.x)*X+(o.y-n.y)*q.fy)/dd);if(t>.02&&Math.hypot(n.x+X*t-o.x,n.y+q.fy*t-o.y)<2.5)cost+=14}}
        if(!top||cost<top.cost)top={cost,hit,set,s}}
      return top};
    /* More than EXACT: a few ways of sharing, and what comes of them by one step at a time. "go" tries one, and says whether it was the best so far. */
    let left=0,t0=0;const few=(go,best,was,most)=>{const seen=new Set(),x=[...who].sort((a,b)=>a.x-b.x),ask=m=>{if(most<1||seen.has(m)||seen.size+P.tries>0&&performance.now()-t0>SPELL)return false;seen.add(m);most--;left--;P.tries++;return go(m)},of=g=>who.reduce((m,n,i)=>m|(g(n)?1<<i:0),0),bit=n=>1<<who.indexOf(n);
      if(who.every(n=>n.fanned.side!=null))ask(was);ask(of(n=>x.indexOf(n)<x.length/2));ask(of(n=>n.x<(L+R)/2));ask(of(n=>{const i=order.indexOf(n),o=order[i^1];return o?n.x<o.x||n.x===o.x&&i%2===0:n.x<(L+R)/2}));for(const k of [0,1])ask(of(n=>order.indexOf(n)%2===k));
      if(quiet)for(let on=true;on&&most>0;){on=false;const m=()=>best().m;for(const n of order)on=ask(m()^bit(n))||on;for(let i=1;i<order.length;i++){const a=bit(order[i-1]),b=bit(order[i]);if(!(m()&a)!==!(m()&b))on=ask(m()^a^b)||on}if(performance.now()-t0>SPELL)break}};
    const seat=()=>who.reduce((m,n,i)=>m|(n.fanned.side?1<<i:0),0),arrange=(search,best0)=>{let best=null,spare=left>>1;const was=seat(),how=search?[0,1,2].slice(best0?F.plain:wide||f.every(n=>n.airy)?0:1):[F.plain];let turns=how.length;
    for(const plain of how){const tryOut=m=>{const l=column(m,1,plain,search),r=column(full^m,0,plain,search),set=[...l.set,...r.set];let cost=l.cost+r.cost+plain*50;
        if(search)who.forEach((n,i)=>{if(n.fanned.side!=null&&n.fanned.side!==(m>>i&1))cost+=n.named?45:12});
        for(const a of l.set)for(const b of r.set)if(b.n.x<a.n.x-.5)cost+=25+2*(a.n.x-b.n.x); // west to the left
        if(!best||cost<best.cost){best={cost,m,set,plain,hit:l.hit+r.hit,shift:[r.s,l.s]};return true}return false};
      if(!search||!many)for(let m=search?0:was;m<=(search?full:was);m++)tryOut(m);else{const had=left;few(tryOut,()=>best,was,Math.ceil(spare/turns--));spare-=had-left}
      if(!best?.hit)break}if(!best)return null;
    if(mast){const n=lead,h=la.h/2+1,a=clamp(n.x-lw/2,12,W-12-lw),fx=a-10-n.x,B=best.set.map(q=>q.box),spots=[Math.max(n.y+9,...B.map(b=>b.u))+h+7,Math.min(n.y-9,...B.map(b=>b.t))-h-7].map((y,i)=>{ // a long name on a narrow screen: across the foot of the cluster, or its head
        n.arm.x=fx;n.arm.y=y-n.y;const b=box(n,0,la);return {n,l:0,k:BIG,fx,fy:n.arm.y,ex:0,ey:n.arm.y+(i?h+1:-h-1),box:b,bad:taken.filter(o=>o.n!==n&&o.a<b.b&&b.a<o.b&&o.t<b.u&&b.t<o.u).length+(b.t<(home?62:4)||b.u>H-4?3:0)}});
      const k=F.head||0;F.head=spots[1-k].bad<spots[k].bad?1-k:k;best.set.unshift(spots[F.head])}
    return best};
    const free=q=>!(q.n.o>.9)||q.box.a>=4&&q.box.b<=W-4&&!(home&&zT>1.02&&q.box.t<62)&&!taken.some(o=>o.n!==q.n&&o.a<q.box.b&&q.box.a<o.b&&o.t<q.box.u&&q.box.t<o.u)&&!through(q.n,q.ex??q.fx+(q.l?-9:9),q.ey??q.fy);
    const clear=q=>q.n===lead||free(q); // the place in hand is always named, but the rest makes room for it
    /* Many: first as many as there are seats, then, while some have no room, without the last of them. Whichever leaves most names up. */
    const think=best=>{let top=null;left=TRIES;t0=performance.now();P.tries=0;if(quiet)use(first().slice(0,SEATS));
      for(let i=0;i<3;i++){const b=arrange(true,best&&!quiet);if(!b)break;b.who=who;b.up=b.set.filter(q=>q.n===lead||free(q)&&Math.hypot(q.fx,q.fy)<lim).length;if(!top||b.up>top.up)top=b;const none=who.length-b.up;if(!quiet||!none||who.length<3||performance.now()-t0>SPELL)break;use(who.slice(0,who.length-(none+1>>1)))}
      use(top.who);P.most=Math.max(P.most||0,P.tries);return top};
    /* An arrangement is kept for as long as it fits, however the earth is turned. It is thought out again when a name in it is in the way of something, or when
       what is in it changes; and once more when all is still, in case there is now a plainly better one. */
    let best=F.sign===sign&&F.shift&&who.every(n=>n.fanned.side!=null)?arrange(false):null;const fits=best&&best.set.every(free),rest=quiet&&P.still!==at&&now-P.at>WAIT.rethink,
      off=a=>a.set.some(q=>q.n===lead&&!free(q)),lost=quiet&&best&&P.again!==at&&off(best),again=lost&&now-P.at>WAIT.retry;if(lost)moving=true;if(again)P.again=at; // the place in hand is the one that does not fit: one more try, once all the names are in
   
    if(!best||again||!fits&&(quiet?P.still!==at:!many&&afresh(P.at&&P))||rest&&!searched){const had=who,kept=best?best.set.filter(free).length:0,b=many?think(best):arrange(true,best&&!quiet);searched=true;P.at=now;P.R=cam.R;if(quiet)P.still=at;
      if(!best||again&&!off(b)||!fits&&b.set.filter(free).length>kept||many&&best&&b.set.filter(free).length>kept||fits&&!b.hit&&(!many||b.who.length===had.length)&&(b.plain<best.plain||b.plain===best.plain&&b.cost<best.cost-25)){if(many){F.who=who;for(const n of f)n.fanned.side=null}F.plain=b.plain;F.shift=b.shift;who.forEach((n,i)=>n.fanned.side=b.m>>i&1);F.sign=sign}else if(many)use(had);best=arrange(false)}
    if(P.still!==at)moving=true;
    /* While the globe is being turned a name does not stir from beside its own dot: it rides along as it was, or bows out. If it has a better place once all is
       still, it goes out here and comes up there; it is never seen to cross. */
    best.set=best.set.map(q=>{const n=q.n,f=n.fanned.held;if(!f||!n.named||n===lead)return q;if(!quiet)return {n,...f,box:{a:n.x+f.r.a,b:n.x+f.r.b,t:n.y+f.r.t,u:n.y+f.r.u,m:n}};return Math.hypot(q.fx-f.fx,q.fy-f.fy)>5||q.l!==f.l?{...q,gone:true}:q});
    const ok=best.set.filter(q=>q.n.o>.9&&!q.gone&&(q.n===lead||Math.hypot(q.fx,q.fy)<lim)&&clear(q)&&may(q.n)&&hold1(q.n));for(const q of ok)if(quiet||!q.n.fanned.held||!q.n.named)q.n.fanned.held={l:q.l,k:q.k,art:q.art,fx:q.fx,fy:q.fy,ex:q.ex,ey:q.ey,r:{a:q.box.a-q.n.x,b:q.box.b-q.n.x,t:q.box.t-q.n.y,u:q.box.u-q.n.y}};
    for(const q of best.set)q.n.arm.x=q.n.arm.y=0;for(const q of ok){q.n.fanned.now=q;setOut(q.n,q.l,q.fx,q.fy,q.ex,q.ey);taken.push(q.box)}for(const q of ok)taken.push(...along(q.n))}};
  // the place in hand, then those with a story, then the clusters, then everyone else; and of each kind, whoever has a name up already before whoever has not
  const told=n=>n.kind!=='saved',up=leaves.map(n=>n.named),later=(k,on)=>leaves.filter((n,i)=>n!==lead&&n.mark!=='Upcoming'&&told(n)===k&&up[i]===on);
  /* A region that keeps one circle has a name and a drawing beside it for as long as the circle is there: the two together where they fit, or the name alone.
     The drawing comes and goes only when the earth is at rest. */
  /* From LEVEL on nobody looks for room any more. Each name goes where names-6.js has put it and rides along with its dot; one that is up in another spot goes out there first and comes up here. */
  const dress=(s,name,k)=>{s.style.transition='none';sketch(s,name,k,true);s.offsetWidth;s.style.transition=''}; // its drawing comes or goes while it is out of sight, so that nothing is seen to slide
  const stay=n=>{const c=plan&&plan.get(n),s=n.el.firstElementChild;return !!c&&wide&&n.named&&!n.fan&&!n.arm.out&&!c.line&&c.l<2&&(n.side||0)===c.l&&!n.slid&&c.art&&s.k===1}; // up already just where it is to be, on this side of LEVEL and on that: it need not go out at all
  const leave=levelOn&&!deep(.95);if(!leave)levelOff=0;else if(!levelOff)levelOff=now;
  if(!levelOn&&deep(1)||levelOn&&(!home||focus.chart||zT<=1.02||leave&&now-levelOff>WAIT.level)){levelOn=!levelOn;levelOff=0;for(const F of fans){F.sign='';F.past.still=null}for(const n of leaves){n.swap=n.spot=n.fanned.held=n.fanned.now=null;if(stay(n)){n.spot=levelOn?plan.get(n).id:null;continue}if(!levelOn){if(n.named)call(n,false);if(n.is==='gone')n.is='free';dress(n.el.firstElementChild,n.name,0)}}}
  if(plans&&(!plan||levelOn)){if(cam.R>HALF)high=true;else if(cam.R<HALF*.95)high=false;plan=plans[high?0:1]}else if(plans&&!levelOn){high=false;plan=plans[1]}
  if(lit!==lead){for(const n of [lit,lead])if(n){n.pick=null;n.el.classList.toggle('lit',n===lead)}lit=lead}
  const level=levelOn;if(level){if(levelOff)moving=true;const P=plan;for(const n of leaves){const e=n.el,s=e.firstElementChild,c=P.get(n);
      if(!n.o||!c){if(!n.o)n.spot=null;if(n.o)call(n,false);continue}
      if(levelOff){if(!stay(n))call(n,false);continue}
      if(n.spot!==c.id){if(n.named){n.swap={at:now};call(n,false)}if(n.swap&&now-n.swap.at<WAIT.swap){moving=true;continue}n.swap=null;n.spot=c.id;e.classList.toggle('l',c.l===1);e.classList.toggle('d',c.l===2);e.classList.toggle('u',c.l===3);s.style.setProperty('--x','0px');n.side=c.l;n.slid=0;if(c.line)setOut(n,c.l,c.x,c.y,c.ex,c.ey);else putBack(n);dress(s,n.name,c.art?1:0)}
      sketch(s,n.name,c.art?1:0,true);n.took={a:n.x+c.a,b:n.x+c.b,t:n.y+c.t,u:n.y+c.u,m:n};const k=n===kbd?1:shows(n,c),up=n.s>.6&&(n.named?n.o>.2&&k>.5:n.o>.3&&k>.9);if(up!==n.named)call(n,up)}} // at the edge a name is up or it is not: none stands there half gone
  const again1=s=>{s.animate?.([{opacity:0},{opacity:0,offset:.25},{}],{duration:WAIT.rise,easing:'ease-out'})}; // one that is always up, and has to change sides, comes up anew there
  const REGIONS=[],setRegions=()=>{for(const n of [...regs].sort((a,b)=>(b.soon?2:b.named?1:0)-(a.soon?2:a.named?1:0))){const s=n.tag;if(!n.o){if(s.k)sketch(s,n.name,0);continue}
    const old=n.side||0,rbox=(l,art)=>{const w=wide1(n)+(art?art.p:0),h=Math.max(10,art?art.h/2+1:0);const c=clamp(n.x-w/2-3,5,Math.max(5,W-11-w)),X=clamp(n.x,0,W)===n.x?c:n.x-w/2-3;return l>1?{a:X,b:X+w+6,dx:X-(n.x-w/2-3),t:l===2?n.y+19:n.y-19-2*h,u:l===2?n.y+19+2*h:n.y-19,m:n}:{a:l?n.x-w-21:n.x+17,b:l?n.x-17:n.x+w+21,t:n.y-h,u:n.y+h,m:n}};
    let yes=null;if(n.s>.6&&n.o>(n.named?.9:.94)&&!n.open&&may(n))for(const art of n.named&&!s.k&&!quiet?[null]:[artOf(n.name,1),null]){if(yes)break;for(const l of hop(n)&&!n.named?[old,0,1,2,3]:[old])if(!bumps(n,rbox(l,art),n.named?l===old&&(!art||s.k)?0:6:quiet&&n.whole?1:8)){yes={l,art,b:rbox(l,art)};break}}
    if(!yes&&n.soon&&n.s>.6&&n.o>.5&&!n.open){const over=l=>{const b=rbox(l,null);return out.some(m=>m!==n&&m.kids.length&&m.s>.5&&m.x+15>b.a&&m.x-15<b.b&&m.y+14>b.t&&m.y-14<b.u)},T=[old,0,1,2,3].map((l,i)=>[bumps(n,rbox(l,null),0)+(i?.5:0)+(over(l)?4:0),l]).sort((a,b)=>a[0]-b[0]),l=hop(n)||T[0][0]<9&&(over(old)||bumps(n,rbox(old,null),0)>=9)?T[0][1]:old;if(!over(l))yes={l,art:null,b:rbox(l,null)}} // its name keeps off the other circles; where no side is clear of them the gold circle stands alone
    if(n.x<0||n.x>W)yes=null; // with its circle off the screen, no name either
    if(yes&&!n.soon&&!hold1(n)){taken.push(yes.b);yes=null}
    if(yes){if(yes.l!==old){hopped(n);if(n.named)again1(s)}n.side=yes.l;s.style.setProperty('--x',(yes.b.dx||0).toFixed(1)+'px');taken.push(n.took=yes.b);['l','d','u'].forEach((c,i)=>n.el.classList.toggle(c,yes.l===i+1))}
    call(n,!!yes);sketch(s,n.name,yes&&yes.art?1:0)}};
  for(const list of level?[REGIONS]:[lead?[lead]:[],leaves.filter(n=>n!==lead&&n.mark==='Upcoming'),later(true,true),later(true,false),REGIONS,null,later(false,true),later(false,false)]){
  if(!list){if(!fanned){fanned=true;setFans()}continue}
  if(list===REGIONS){setRegions();continue}
  // A name with a line goes back beside its dot when there is room. It is out of sight for that, and then it is the turn of everybody who is up: what they fill counts too, or it finds its room gone, comes up with a line again, and so on for ever.
  const roomLater=(n,b,s=8)=>!leaves.some(m=>m!==n&&m.named&&m.o>.5&&(m.took&&m.took.a<b.b+s&&b.a<m.took.b+s&&m.took.t<b.u+s*.4&&b.t<m.took.u+s*.4||m.arm.out&&along(m).some(o=>o.a<b.b+s&&b.a<o.b+s&&o.t<b.u+s*.4&&b.t<o.u+s*.4)));
  const crowded=[],beside=(n,q)=>TAP&&n.one&&leaves.some(m=>m!==n&&m.one===n.one&&m.o>.9&&Math.abs(m.y-n.y)<45&&(q===1?n.x-m.x:m.x-n.x)>0&&Math.abs(m.x-n.x)<140);
  for(const n of list){
    if(!fanned&&n===lead&&n.fan){fanned=true;setFans()}
    const e=n.el,s=e.firstElementChild;
    if(!n.o){if(s.k)sketch(s,n.name,0);continue}
    if(n.fan){const q=n.fanned.now,yes=!!q;if(yes){n.side=q.l;n.took=q.box;e.classList.toggle('l',q.l===1);e.classList.toggle('d',false);e.classList.toggle('u',false)}else rest1(n);call(n,yes);if(yes||!n.arm.out)sketch(s,n.name,yes?q.k:0);continue}
    if(n.swap){moving=true;if(quiet&&n!==lead&&now-n.swap.at<WAIT.swap){taken.push(n.swap.b);call(n,false);sketch(s,n.name,0);continue}if(quiet)n.side=n.swap.l;n.swap=null}
    const {out,x:ox,y:oy}=n.arm;n.arm.x=n.arm.y=0;const slack=out?10:n.named?0:8,soon=n.mark==='Upcoming',close=n===lead||soon&&n.o>.5&&n.s>.6||cam.R>(n.kind==='saved'?620:460)*(n.named?.96:1)&&n.s>.6&&n.o>(n.named?.9:.94);let art=n===lead?artOf(n.name,BIG):null,big=BIG;
    let l=n.side||0,yes=false,slid=0,wait=false,home1=false; // a name that is up does not move from one side to another in plain sight: it goes out, and comes up there
    if(n===lead){const t=[[l,n.pick?n.slid||0:0],[0,0],[1,0],[2,0],[3,0],[3,1],[3,-1],[2,1],[2,-1]].flatMap(([q,d])=>[BIG,1].map(k=>[bumps(n,box(n,q,artOf(n.name,k),d),0)+(k===1?.5:0)+(d?.1:0)+(beside(n,q)?.3:0),q,d,k])).sort((a,b)=>a[0]-b[0]);
      // while the earth moves it stays where it is, unless that is off the screen or has been in the way for a while; at rest it takes the best place there is
      const c=n.pick,kept=c&&!quiet&&t.find(o=>o[1]===c.l&&o[2]===c.d&&o[3]===c.k),q=kept&&kept[0]<9&&(now-c.at<WAIT.pick||kept[0]<1.7)?kept:t[0];if(!c||q[1]!==c.l||q[2]!==c.d||q[3]!==c.k)n.pick={l:q[1],d:q[2],k:q[3],at:now};
      l=q[1];slid=q[2];big=q[3];art=artOf(n.name,big);yes=true}
    else if(close&&may(n))for(const q of out&&cam.R>ALL*.8&&!(quiet&&fans.every(F=>!F.shift||F.past.still===at))?[]:n.named?out?quiet&&hop(n)?[0,1,2]:[]:[l]:hop(n)?n.reel?[l,0,1,2,3]:[l,0,1,2]:out?[]:[l])if(!bumps(n,box(n,q),q===l||quiet?slack:Math.max(6,slack))){if(n.named&&out){if(!roomLater(n,box(n,q)))continue;home1=true;break}if(!hold1(n)){wait=true;taken.push(box(n,q));break}if(q!==l||out)hopped(n);l=q;yes=true;break}
    if(soon&&n!==lead&&close&&(!yes||wait)){const T=[[l,n.slid||0],[0,0],[1,0],[2,0],[3,0],[3,1],[2,1],[3,-1],[2,-1]].map(([q,d],i)=>[bumps(n,box(n,q,null,d),0)+(i?.5:0),q,d]).sort((a,b)=>a[0]-b[0]);const c=hop(n)||T[0][0]<9&&bumps(n,box(n,l,null,n.slid||0),0)>=1?T[0]:[0,l,n.slid||0];if(c[1]!==l||c[2]!==(n.slid||0))hopped(n);l=c[1];slid=c[2];yes=true;wait=false}
    if(home1){n.arm.x=ox;n.arm.y=oy;call(n,false);continue}
    if(n!==lead&&!yes&&!wait&&close&&may(n)&&cam.R>ALL*(out?.8:1)){n.arm.x=ox;n.arm.y=oy;crowded.push(n);continue}if(yes&&n.named&&(l!==(n.side||0)||out||slid!==(n.slid||0)))again1(s);putBack(n);
    if(yes){n.side=l;e.classList.toggle('l',l===1);e.classList.toggle('d',l===2);e.classList.toggle('u',l===3);taken.push(n.took=box(n,l,art,slid));if(slid!==(n.slid||0)||slid){n.slid=slid;s.style.setProperty('--x',(n.took.dx||0)+'px')}}
    call(n,yes);
    if(n===lead)sketch(s,n.name,big);else if(!yes)sketch(s,n.name,0);
  }
  // whoever is still without a place, very close up, is set out to the nearest clear one
  for(const n of crowded){const e=n.el,s=e.firstElementChild,was=n.arm,side=was.out-1;let best=null;
    const free=(b,s=1)=>!meets(n,b,s)&&!along(n).some(p=>taken.some(o=>o.n!==n&&o.a<p.b&&p.a<o.b&&o.t<p.u&&p.t<o.u));
    
    if(was.out){for(const big of (wide||n.airy)&&s.k?[1,0]:[0]){const b=box(n,side,big?artOf(n.name,1):null);if(free(b)){best={cost:0,l:side,fx:was.x,y:was.y,b,big};break}}}
    if(!best&&!n.named&&hop(n)&&(was.out||quiet||now-(n.past.tried||0)>WAIT.line)){n.past.tried=now;hopped(n);
    for(const big of wide||n.airy?[1,0]:[0]){for(const l of [0,1])for(const x of [8,22,38,56])for(const y of [0,14,20,27,35,44,54,-14,-20,-27,-35,-44,-54]){
        const fx=l?-x:x,cost=Math.hypot(x,y)-0;if(best&&cost>=best.cost)continue;n.arm={out:l+1,x:fx,y,ex:fx+(l?-9:9),ey:y};const b=box(n,l,big?artOf(n.name,1):null);
        if(free(b,quiet?1:6))best={cost,l,fx,y,b,big}}if(best)break}}
    n.arm=was;const yes=!!best&&hold1(n);if(yes){n.side=best.l;setOut(n,best.l,best.fx,best.y);e.classList.toggle('l',best.l===1);e.classList.toggle('d',false);e.classList.toggle('u',false);taken.push(n.took=best.b,...along(n))}else rest1(n);
    call(n,yes);if(!yes)sketch(s,n.name,0)}}
  let turning=leaves.some(n=>n.swap);const rank=n=>n===over?0:n.kind==='published'?1:n.kind==='upcoming'?2:n.kind==='lived'?3:4;
  for(const n of level?[]:leaves.filter(n=>n.o&&n.named&&n!==lead&&!n.fan).sort((a,b)=>rank(a)-rank(b))){
    const s=n.el.firstElementChild,art=(wide||n.airy)&&artOf(n.name,1);let yes=false;
    if(art&&(s.k||quiet)){const b=box(n,n.side,art);if(!bumps(n,b,s.k?0:8)){yes=true;taken[taken.indexOf(n.took)]=n.took=b}
      else if(quiet&&n.kind==='saved'&&!n.arm.out&&n.side<2&&n.past.turned!==at&&!turning){const c=box(n,1-n.side,art);if(!bumps(n,c,8)){n.past.turned=at;n.swap={l:1-n.side,at:now,b:c};turning=moving=true}}}
    sketch(s,n.name,yes?1:0);
  }
  for(const n of out){const s=n.tag||n.el.firstElementChild,b=n.took;if(b&&n.named)n.at0={a:b.a-n.x,b:b.b-n.x,t:b.t-n.y,u:b.u-n.y};const c=n.at0,k=!c||n===kbd?1:clearOfWords({a:n.x+c.a,b:n.x+c.b,t:n.y+c.t,u:n.y+c.u})*clamp((Math.min(n.x+c.a,n.y+c.t,W-n.x-c.b,H-n.y-c.u)-1)/4+1);if(!n.kids.length||n.tag)veil(s,level&&!n.kids.length?1:k); // a name on its way out keeps to the same rule
    if(n.line)veil(n.line,!n.arm.out||n===kbd||level?1:along(n).reduce((k,b)=>Math.min(k,clearOfWords(b)),1))}
  if(rove(calmNow&&!fly&&now-atRest>WAIT.rove))moving=true;
  if(going){moving=true;arrived(calmNow&&now-atRest>WAIT.settle)}
  /* All is still, and somebody has no 44 pixels of their own (a crowded coast half under the menu, say): those places go back into their circle until the earth
     is turned. A press on it brings them to the middle, where there is room for all of them. The place in hand is never put away. */
  const put=u=>{u.shut={x:cam.x+dot(cam.E,u.v)*cam.R,y:cam.y-dot(cam.N,u.v)*cam.R,R:cam.R};shutAt=now;moving=true},whole1=n=>{for(let u=n;u;u=u.up)if(u.whole)return u;return null};
  /* The region in the middle, or the one just gone to, has all its names up. If one of them finds no room, the regions beside it close until the earth is moved. */
  if(shutAt&&!quiet)shutAt=0;else if(shutAt){moving=true;if(now-shutAt>WAIT.shut){shutAt=0;for(const F of fans)F.past.still=null}} // with the circles closed there is more room: the names are laid out once more
  let mine=null;if(quiet&&!moving&&!focus.chart&&!level){
    const pick=[chosen,held,kbd].find(n=>n&&n.v),far1=n=>Math.hypot(n.x-cam.x,n.y-cam.y),up1=n=>n.o>.4&&n.s>.6,mid=n=>Math.hypot(dot(cam.E,n.m)*cam.R,dot(cam.N,n.m)*cam.R);
    mine=pick?whole1(pick):sought&&mid(sought)<60?sought:whole1(leaves.filter(up1).reduce((a,b)=>!a||far1(b)<far1(a)?b:a,null));
    if(mine&&mine.open&&!mine.shut){const lost=TAP?claims().miss.map(m=>m.n):[],bad=leaves.filter(n=>n.o>.9&&under1(mine,n)&&n.x>20&&n.x<W-20&&n.y>80&&n.y<H-80&&(!n.named||lost.includes(n)));
      if(bad.length)for(const u of nodes)if(u.whole&&u!==mine&&u.open&&!u.shut&&!(pick&&under1(u,pick))&&leaves.some(l=>under1(u,l)&&bad.some(b=>Math.abs(b.x-l.x)<190&&Math.abs(b.y-l.y)<130)))put(u)}}
  // at the closest, a dot whose name is off the screen and that has no 44 pixels among its neighbours goes too, until its name can be seen or there is room
  if(TAP&&level&&quiet&&!moving)for(const m of claims().miss)if(!m.n.named&&!m.n.tuck&&m.n!==held&&m.n!==lead){m.n.tuck={at:now};moving=true}
  if(TAP&&quiet&&!moving&&!focus.chart&&!level)for(const m of claims().miss){let u=whole1(m.n)||m.n.up;while(u&&u.shut)u=u.up;if(!u||mine&&under1(mine,m.n)||m.x<0||m.x>W||m.y<0||m.y>H||[held,chosen,kbd].some(k=>k&&under1(u,k)))continue;put(u)}
  if(moving){until=Math.max(until,now+120);if(!raf&&seen&&!document.hidden)raf=requestAnimationFrame(tick)} // asked for by name: after a slow frame the loop may have stopped already
}
/* Routes: great circles, lifted a little off the ground, and cut where the earth is in front of them. */
const arcs=part('#arcs'),svg=(tag,cls,to)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);if(cls)e.setAttribute('class',cls);to.append(e);return e};
const plain=svg('g','plain',arcs),disc=svg('circle','disc',plain),grid=svg('path','grid',plain); // without WebGL a route is drawn on a plain chart, since the still only shows one side
for(const c of charts)if(c.route){c.g=svg('g',c.status,arcs);c.under=svg('path','under',c.g);c.path=svg('path','line',c.g);
  c.legs=c.stops.slice(1).map((s,i)=>{const a=c.stops[i].v,b=s.v,w=Math.acos(clamp(dot(a,b),-1,1)),n=Math.max(12,Math.ceil(w/D/2)),o=[];
    for(let k=0;k<=n;k++){const u=k/n,p=Math.sin((1-u)*w)/Math.sin(w),q=Math.sin(u*w)/Math.sin(w),h=1+.035*w*Math.sin(Math.PI*u);o.push(a.map((x,j)=>(x*p+b[j]*q)*h))}return o})}
const GRID=[];for(let lo=-180;lo<180;lo+=30){const l=[];for(let la=-90;la<=90;la+=6)l.push(vec(la,lo));GRID.push(l)}for(let la=-60;la<=60;la+=30){const l=[];for(let lo=0;lo<=360;lo+=6)l.push(vec(la,lo));GRID.push(l)}
const coast=part('#coast'),COAST='115.585,22.881 115.577,22.877 115.559,22.849 115.541,22.854 115.534,22.862 115.549,22.896 115.505,22.898 115.469,22.926 115.451,22.931 115.430,22.918 115.405,22.925 115.426,22.901 115.437,22.898 115.466,22.911 115.484,22.901 115.495,22.881 115.495,22.861 115.469,22.857 115.469,22.849 115.505,22.849 115.531,22.839 115.559,22.837 115.588,22.849 115.599,22.862/115.592,22.847 115.538,22.790 115.527,22.768 115.523,22.742 115.556,22.714 115.567,22.747 115.585,22.746 115.592,22.737 115.563,22.705 115.563,22.685 115.574,22.668 115.538,22.668 115.466,22.702 115.437,22.700 115.423,22.690 115.372,22.693 115.347,22.717 115.340,22.734 115.351,22.747 115.390,22.747 115.423,22.763 115.412,22.788 115.387,22.783 115.365,22.764 115.329,22.788 115.232,22.788 115.232,22.805 115.322,22.850 115.325,22.859 115.311,22.869 115.318,22.904 115.293,22.896 115.271,22.874 115.246,22.835 115.232,22.830 115.217,22.835 115.196,22.832 115.174,22.822 115.181,22.785 115.160,22.793 115.149,22.810 115.135,22.812 115.113,22.801 115.066,22.796 115.045,22.776 115.037,22.754 115.019,22.737 115.030,22.709 114.998,22.702 114.987,22.690 114.958,22.697 114.955,22.703 114.958,22.715 114.940,22.754 114.926,22.761 114.919,22.744 114.904,22.749 114.890,22.764 114.875,22.768 114.861,22.763 114.883,22.747 114.886,22.736 114.879,22.722 114.890,22.714 114.904,22.714 114.911,22.724 114.926,22.717 114.965,22.676 114.940,22.658 114.901,22.599 114.904,22.579 114.919,22.562 114.897,22.548 114.883,22.552 114.879,22.560 114.890,22.573 114.886,22.590 114.865,22.602 114.832,22.602 114.807,22.592 114.775,22.597 114.753,22.590 114.742,22.609 114.739,22.670 114.749,22.678 114.753,22.693 114.739,22.710 114.742,22.732 114.753,22.749 114.814,22.774 114.821,22.791 114.818,22.800 114.785,22.817 114.775,22.817 114.757,22.781 114.735,22.776 114.717,22.791 114.695,22.793 114.685,22.781 114.645,22.768 114.638,22.756 114.616,22.751 114.602,22.741 114.562,22.732 114.569,22.702 114.541,22.695 114.523,22.705 114.523,22.687 114.501,22.653 114.508,22.646 114.548,22.644 114.584,22.655 114.591,22.644 114.577,22.636 114.562,22.609 114.530,22.599 114.494,22.562 114.508,22.550 114.530,22.555 114.544,22.570 114.555,22.557 114.613,22.530 114.616,22.514 114.609,22.504 114.569,22.484 114.541,22.477 114.515,22.452 114.501,22.452 114.476,22.489 114.479,22.501 114.476,22.509 114.487,22.521 114.487,22.535 114.479,22.540 114.479,22.546 114.454,22.570 114.440,22.568 114.436,22.577 114.440,22.584 114.425,22.602 114.407,22.612 114.379,22.611 114.339,22.597 114.328,22.606 114.325,22.599 114.317,22.602 114.307,22.594 114.303,22.584 114.278,22.589 114.231,22.557 114.217,22.535 114.209,22.535 114.209,22.524 114.217,22.526 114.235,22.536 114.242,22.550 114.256,22.552 114.253,22.540 114.260,22.541 114.267,22.528 114.281,22.526 114.278,22.511 114.299,22.501 114.332,22.513 114.335,22.506 114.307,22.482 114.267,22.465 114.253,22.452 114.245,22.452 114.231,22.470 114.213,22.470 114.209,22.457 114.217,22.455 114.217,22.449 114.202,22.459 114.166,22.449 114.213,22.420 114.209,22.413 114.217,22.410 114.209,22.398 114.217,22.400 114.238,22.435 114.267,22.430 114.271,22.425 114.267,22.416 114.274,22.410 114.278,22.420 114.289,22.427 114.278,22.443 114.289,22.454 114.303,22.457 114.299,22.465 114.325,22.481 114.325,22.476 114.332,22.474 114.325,22.464 114.335,22.462 114.339,22.447 114.332,22.440 114.339,22.432 114.343,22.438 114.346,22.423 114.353,22.423 114.361,22.462 114.371,22.440 114.400,22.437 114.397,22.428 114.400,22.413 114.382,22.420 114.371,22.398 114.375,22.401 114.386,22.388 114.389,22.366 114.386,22.371 114.375,22.371 114.379,22.362 114.375,22.354 114.361,22.346 114.357,22.332 114.353,22.352 114.343,22.346 114.332,22.359 114.335,22.376 114.321,22.381 114.317,22.389 114.299,22.381 114.278,22.391 114.267,22.379 114.281,22.356 114.278,22.349 114.267,22.356 114.267,22.366 114.256,22.356 114.267,22.346 114.274,22.320 114.292,22.317 114.292,22.305 114.303,22.307 114.310,22.297 114.299,22.286 114.289,22.286 114.289,22.275 114.299,22.276 114.303,22.270 114.303,22.263 114.296,22.258 114.278,22.271 114.281,22.280 114.274,22.297 114.263,22.302 114.267,22.317 114.256,22.322 114.253,22.297 114.238,22.281 114.213,22.310 114.217,22.302 114.213,22.302 114.195,22.318 114.188,22.308 114.191,22.298 114.184,22.302 114.173,22.288 114.166,22.295 114.170,22.305 114.166,22.315 114.159,22.315 114.152,22.329 114.123,22.342 114.123,22.337 114.112,22.352 114.112,22.366 114.105,22.369 114.098,22.362 114.080,22.366 114.069,22.359 114.058,22.361 114.022,22.351 114.015,22.359 113.997,22.359 113.983,22.367 113.972,22.379 113.972,22.388 113.965,22.381 113.975,22.373 113.954,22.369 113.947,22.362 113.914,22.376 113.918,22.388 113.896,22.408 113.911,22.418 113.932,22.420 113.954,22.450 113.979,22.459 113.997,22.489 114.011,22.486 114.011,22.472 114.029,22.479 114.033,22.482 114.029,22.496 114.058,22.504 114.065,22.516 114.087,22.523 114.083,22.530 114.058,22.518 114.055,22.508 114.044,22.508 114.001,22.531 113.972,22.533 113.965,22.538 113.961,22.528 113.950,22.524 113.947,22.491 113.914,22.489 113.911,22.477 113.889,22.452 113.882,22.474 113.867,22.494 113.867,22.511 113.893,22.521 113.842,22.562 113.799,22.631 113.795,22.661 113.774,22.673 113.759,22.754 113.745,22.761 113.713,22.763 113.698,22.761 113.684,22.747 113.673,22.747 113.655,22.759 113.662,22.798 113.619,22.891 113.612,22.876 113.612,22.849 113.619,22.837 113.605,22.847 113.601,22.866 113.612,22.904 113.597,22.889 113.597,22.881 113.594,22.889 113.619,22.957 113.619,22.979 113.637,23.034 113.630,23.034 113.615,23.007 113.597,22.918 113.594,22.945 113.605,22.974 113.601,22.987 113.619,23.034 113.601,23.009 113.587,22.953 113.576,22.938 113.583,22.957 113.583,23.021 113.554,22.987 113.543,22.987 113.533,22.996 113.529,23.038 113.536,23.063 113.583,23.099 113.637,23.109 113.691,23.132 113.720,23.137 113.759,23.122 113.785,23.132 113.831,23.117 113.799,23.134 113.759,23.137 113.720,23.156 113.702,23.158 113.673,23.151 113.626,23.117 113.594,23.110 113.543,23.087 113.525,23.067 113.507,23.061 113.493,23.063 113.446,23.090 113.417,23.097 113.399,23.083 113.421,23.065 113.450,23.063 113.482,23.051 113.504,23.021 113.504,22.991 113.493,22.953 113.482,22.937 113.486,22.925 113.475,22.918 113.432,22.931 113.338,22.898 113.309,22.894 113.212,22.911 113.212,22.904 113.259,22.898 113.291,22.877 113.349,22.889 113.367,22.881 113.439,22.805 113.493,22.774 113.453,22.756 113.439,22.739 113.378,22.768 113.396,22.747 113.468,22.717 113.475,22.700 113.554,22.639 113.565,22.614 113.601,22.575 113.594,22.523 113.561,22.481 113.547,22.438 113.551,22.396 113.558,22.381 113.583,22.371 113.612,22.371 113.597,22.342 113.594,22.317 113.572,22.300 113.576,22.266 113.590,22.253 113.587,22.237 113.561,22.234 113.554,22.219 113.540,22.222 113.522,22.214 113.529,22.202/113.529,22.202 113.482,22.155 113.461,22.158 113.425,22.187 113.410,22.226 113.363,22.268 113.353,22.308 113.302,22.344 113.255,22.405 113.234,22.479 113.165,22.575 113.158,22.506 113.165,22.479 113.191,22.462 113.227,22.425 113.327,22.268 113.353,22.244 113.403,22.180 113.353,22.172 113.324,22.183 113.302,22.183 113.277,22.141 113.263,22.138 113.248,22.104 113.255,22.082 113.252,22.060 113.230,22.043 113.194,22.047 113.158,22.025 113.140,22.036 113.119,22.065 113.111,22.099 113.126,22.131 113.119,22.145 113.126,22.161 113.119,22.172 113.111,22.219 113.086,22.207 113.079,22.148 113.057,22.121 113.025,22.143 113.018,22.082 113.021,22.003 113.018,21.977 113.029,21.961 113.025,21.949 113.018,21.942 112.989,21.937 112.982,21.906 112.971,21.891 112.957,21.876 112.913,21.856 112.881,21.874 112.852,21.949 112.841,21.961 112.827,21.966 112.816,21.962 112.802,21.947 112.787,21.952 112.744,21.932 112.737,21.896 112.730,21.890 112.705,21.891 112.687,21.869 112.643,21.849 112.647,21.822 112.633,21.795 112.607,21.775 112.579,21.766 112.550,21.773 112.442,21.829 112.427,21.846 112.417,21.868 112.413,21.901 112.424,21.918 112.481,21.945 112.492,21.966 112.435,21.945 112.406,21.944 112.391,21.955 112.377,21.977 112.377,21.994 112.391,22.057 112.399,22.069 112.377,22.058 112.366,22.035 112.355,21.979 112.370,21.939 112.391,21.901 112.388,21.863 112.399,21.851 112.406,21.812 112.391,21.785 112.388,21.756 112.363,21.733 112.287,21.709 112.244,21.707 112.226,21.729 112.183,21.753 112.201,21.787 112.204,21.807 112.193,21.844 112.172,21.814 112.085,21.797 112.046,21.795 112.028,21.797 112.013,21.805 112.006,21.819 112.039,21.863 112.042,21.885 112.035,21.885 112.021,21.859/113.558,22.163 113.576,22.161 113.561,22.141 113.579,22.139 113.576,22.134 113.587,22.133 113.587,22.124 113.576,22.126 113.579,22.121 113.576,22.119 113.569,22.123 113.565,22.107 113.558,22.111 113.547,22.106 113.540,22.112 113.547,22.114 113.543,22.141 113.533,22.153 113.540,22.163 113.558,22.163/113.529,22.202 113.536,22.207 113.525,22.212 113.536,22.214 113.540,22.221 113.554,22.212 113.558,22.204 113.547,22.202 113.558,22.202 113.543,22.183 113.536,22.183 113.525,22.173 113.518,22.183 113.529,22.202/113.392,22.028 113.407,22.008 113.324,22.011 113.309,22.025 113.345,22.069 113.374,22.080 113.378,22.089 113.385,22.089 113.389,22.075 113.399,22.069 113.414,22.075 113.392,22.028/113.363,22.158 113.335,22.101 113.313,22.077 113.288,22.069 113.270,22.089 113.263,22.106 113.273,22.119 113.299,22.129 113.309,22.148 113.324,22.158 113.327,22.146 113.363,22.158/112.845,21.775 112.863,21.770 112.867,21.758 112.863,21.746 112.831,21.736 112.798,21.706 112.809,21.658 112.795,21.623 112.795,21.608 112.809,21.589 112.791,21.577 112.766,21.582 112.755,21.594 112.755,21.608 112.737,21.613 112.733,21.630 112.769,21.663 112.773,21.692 112.715,21.680 112.705,21.689 112.712,21.702 112.748,21.733 112.766,21.733 112.777,21.773 112.795,21.766 112.809,21.773 112.845,21.775/113.846,22.197 113.839,22.205 113.839,22.234 113.849,22.234 113.849,22.244 113.857,22.246 113.857,22.253 113.849,22.258 113.867,22.271 113.878,22.273 113.893,22.293 113.921,22.291 113.929,22.285 113.961,22.302 113.975,22.298 114.019,22.335 114.022,22.329 114.044,22.346 114.055,22.337 114.051,22.320 114.033,22.325 114.029,22.308 114.011,22.312 114.011,22.298 114.022,22.302 114.019,22.264 113.997,22.268 114.008,22.253 113.993,22.241 114.015,22.227 114.001,22.215 113.983,22.209 113.979,22.237 113.947,22.237 113.921,22.224 113.918,22.219 113.929,22.217 113.929,22.210 113.918,22.205 113.907,22.204 113.893,22.215 113.893,22.222 113.846,22.197/113.547,22.742 113.558,22.736 113.572,22.700 113.605,22.685 113.637,22.656 113.644,22.626 113.641,22.602 113.630,22.595 113.601,22.612 113.561,22.656 113.475,22.719 113.475,22.730 113.525,22.746 113.547,22.742/113.277,21.925 113.284,21.913 113.277,21.908 113.277,21.898 113.259,21.881 113.227,21.901 113.223,21.915 113.230,21.935 113.259,21.947 113.277,21.932 113.277,21.925/113.770,22.001 113.777,21.986 113.763,21.967 113.749,21.972 113.738,21.986 113.738,21.998 113.770,22.001/114.307,22.057 114.303,22.045 114.224,22.021 114.206,22.026 114.281,22.053 114.303,22.069 114.310,22.069 114.307,22.057/113.475,22.099 113.464,22.107 113.471,22.114 113.518,22.128 113.533,22.121 113.533,22.112 113.525,22.106 113.533,22.096 113.547,22.092 113.540,22.082 113.486,22.072 113.471,22.077 113.475,22.099/114.137,22.178 114.112,22.177 114.116,22.215 114.105,22.215 114.105,22.236 114.112,22.234 114.116,22.222 114.127,22.214 114.134,22.215 114.127,22.205 114.155,22.204 114.137,22.192 114.145,22.178 114.137,22.178/113.623,22.440 113.651,22.438 113.659,22.432 113.655,22.413 113.644,22.411 113.644,22.400 113.623,22.391 113.612,22.398 113.612,22.430 113.623,22.440/113.529,22.960 113.529,22.948 113.547,22.938 113.554,22.911 113.554,22.886 113.543,22.881 113.525,22.896 113.511,22.921 113.507,22.952 113.515,22.969 113.529,22.960/112.647,21.712 112.654,21.699 112.640,21.665 112.651,21.650 112.651,21.640 112.625,21.633 112.618,21.619 112.607,21.616 112.579,21.616 112.557,21.623 112.535,21.596 112.525,21.599 112.517,21.616 112.525,21.626 112.561,21.648 112.568,21.660 112.557,21.679 112.647,21.712/113.594,22.785 113.605,22.773 113.605,22.763 113.579,22.754 113.558,22.758 113.543,22.769 113.529,22.801 113.522,22.788 113.507,22.798 113.482,22.849 113.475,22.849 113.475,22.825 113.457,22.830 113.403,22.882 113.396,22.898 113.407,22.908 113.432,22.911 113.475,22.901 113.489,22.893 113.525,22.847 113.547,22.835 113.572,22.830 113.594,22.785/114.217,22.286 114.220,22.280 114.235,22.278 114.253,22.259 114.253,22.249 114.245,22.242 114.256,22.204 114.245,22.202 114.235,22.212 114.231,22.234 114.224,22.239 114.217,22.234 114.224,22.232 114.224,22.224 114.213,22.215 114.220,22.205 114.217,22.199 114.220,22.192 114.209,22.190 114.206,22.205 114.209,22.207 114.206,22.212 114.195,22.207 114.191,22.210 114.195,22.215 114.188,22.219 114.195,22.226 114.184,22.232 114.184,22.241 114.166,22.227 114.163,22.241 114.130,22.249 114.119,22.270 114.112,22.271 114.112,22.278 114.137,22.288 114.166,22.280 114.181,22.280 114.199,22.291 114.217,22.286'.split('/').map(l=>l.split(' ').map(p=>{const [lo,la]=p.split(',');return vec(+la,+lo)})); // Natural Earth, 1:10m
const trace=lines=>{let d='';for(const l of lines){let on=false;for(const p of l){const x=dot(cam.E,p),y=dot(cam.N,p),seen=dot(cam.F,p)>0||x*x+y*y>1;if(seen)d+=(on?'L':'M')+(cam.x+x*cam.R).toFixed(1)+' '+(cam.y-y*cam.R).toFixed(1);on=seen}}return d};
function drawCharts(fc){
  if(fc&&root.classList.contains('flat')){disc.setAttribute('cx',cam.x);disc.setAttribute('cy',cam.y);disc.setAttribute('r',cam.R);grid.setAttribute('d',trace(GRID))}
  for(const c of charts){const on=c===fc;if(c.route){const d=trace(c.legs);c.path.setAttribute('d',d);c.under.setAttribute('d',d);c.g.classList.toggle('on',on)}
    for(const s of c.stops){spot(s.pin,s.v,false);s.pin.classList.toggle('on',on);{const [x]=spotAt(s.pin),w=s.pin.firstElementChild.offsetWidth+18,l=(s.left||dot(cam.E,s.v)<-.35)&&!(c.status==='upcoming'&&clearOfWords({a:x-w,b:x,t:spotAt(s.pin)[1]-14,u:spotAt(s.pin)[1]+14})<(s.pin.classList.contains('l')?.5:.9));s.pin.classList.toggle('l',on&&(l?x-w>4:x+w>W-4&&x-w>4))}if(on){const {d}=keep(s.pin,16),q=label(s.pin),[x,y]=spotAt(s.pin);veil(s.pin.firstElementChild,clearOfWords({a:q.a+d,b:q.b+d,t:q.t,u:q.u}));veil(s.pin,clearOfWords({a:x-7,b:x+7,t:y-7,u:y+7}))}if(fc?!on:c.route&&reels.some(r=>dot(r.v,s.v)>.9995))s.pin.hidden=true}}
}

/* ------------------------------------------------------------------ 6. The photograph of the earth, taken again every frame. */
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DArray;
uniform vec2 C,mid;uniform float R,near,ht,pr;uniform vec3 E,N,F,S;uniform vec4 bb;
uniform sampler2D day,lights,relief,water,bayday,baylights,idA,idB,idC;uniform sampler2DArray dayT,litT;uniform float tiled;out vec4 o;
const float PI=3.14159265;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// a finer picture of one square of the earth, where one has been fetched: xyz colour and how much of it to use
vec2 cell(vec2 uv,float n,out ivec2 i){vec2 g=vec2(fract(uv.x),clamp(uv.y,0.,.99999))*vec2(n,n*.5);i=ivec2(floor(g));return (fract(g)*1024.+4.)/1032.;}
void main(){
  vec2 q=vec2(gl_FragCoord.x-C.x,gl_FragCoord.y-C.y)/R;float r2=dot(q,q),r=sqrt(r2);vec3 col=vec3(0.);
  float rim=1.5/R;vec3 side=normalize(E*q.x+N*q.y+F*1e-4);
  float lit=smoothstep(-.32,.45,dot(side,S));
  if(r<1.+rim){
    float nz=sqrt(max(0.,1.-r2));vec3 n=normalize(E*q.x+N*q.y+F*nz);
    float lat=asin(clamp(n.z,-1.,1.)),lon=atan(n.y,n.x);vec2 uv=vec2(lon/(2.*PI)+.5,.5-lat/PI);
    float ea=nz*N.z-q.y*F.z,ca=sqrt(q.x*q.x+ea*ea),tl=q.x/ea,sl=n.z*N.z-ca*F.z;if(ea>0.&&abs(tl)<.2&&abs(sl)<.2){float t2=tl*tl,s2=sl*sl;uv=mid+vec2(tl*(1.-t2*(1./3.-t2*(.2-t2/7.)))/(2.*PI),-sl*(1.+s2*(1./6.+s2*(.075+s2*.0446)))/PI);} // near the middle, counted from the middle: a phone's own arcs are not fine enough for this
    
    float px=1./(R*max(.22,nz)),l=log2(px*4096./(2.*PI));
    vec3 east=normalize(vec3(-n.y,n.x,1e-5)),north=cross(n,east);
    float raw=dot(n,S),e=max(1./2048.,px*.35);
    float hx=textureLod(relief,uv+vec2(e,0.),l-1.).r-textureLod(relief,uv-vec2(e,0.),l-1.).r,hy=textureLod(relief,uv-vec2(0.,e*2.),l-1.).r-textureLod(relief,uv+vec2(0.,e*2.),l-1.).r;
    vec3 bn=normalize(n-(east*hx+north*hy)*1.5*(1.-near));
    vec3 d=lin(textureLod(day,uv,l+.4).rgb);float w=textureLod(water,uv,l-2.).r,g=max(textureLod(lights,uv,l-1.4).r,textureLod(lights,uv,l+.6).r*1.25);
    if(tiled>0.){
      float sharp=log2(px*32768./(2.*PI)),kB=1.-smoothstep(.9,1.9,sharp),kA=1.-smoothstep(1.9,2.9,sharp);ivec2 i;vec2 t=cell(uv,16.,i);vec4 e=texelFetch(idA,i,0)*255.;vec3 hd=vec3(0.);float a=0.,hl=0.,la=0.;
      if(e.r>.5){a=e.g/255.*kA;hd=textureLod(dayT,vec3(t,e.r-1.),0.).rgb;}if(e.b>.5){la=e.a/255.*kA;hl=textureLod(litT,vec3(t,e.b-1.),0.).r;}
      t=cell(uv,32.,i);e=texelFetch(idB,i,0)*255.;
      if(e.r>.5){float k=e.g/255.*kB;hd=mix(hd,textureLod(dayT,vec3(t,e.r-1.),0.).rgb,a>0.?k:1.);a=max(a,k);}if(e.b>.5){float k=e.a/255.*kB;hl=mix(hl,textureLod(litT,vec3(t,e.b-1.),0.).r,la>0.?k:1.);la=max(la,k);}
      float kC=1.-smoothstep(-.1,.9,sharp);t=cell(uv,64.,i);e=texelFetch(idC,i,0)*255.;
      if(e.r>.5){float k=e.g/255.*kC;hd=mix(hd,textureLod(dayT,vec3(t,e.r-1.),0.).rgb,a>0.?k:1.);a=max(a,k);}if(e.b>.5){float k=e.a/255.*kC;hl=mix(hl,textureLod(litT,vec3(t,e.b-1.),0.).r,la>0.?k:1.);la=max(la,k);}
      if(a>0.){float sea=smoothstep(.015,.07,hd.b-hd.r*1.12)*smoothstep(-.02,.04,hd.b-hd.g*.98);sea=mix(w,sea,smoothstep(.07,.17,max(hd.r,max(hd.g,hd.b))));d=mix(d,lin(hd),a);w=mix(w,sea,a);} // the shore as sharp as the picture, not as soft as the mask
      if(la>0.)g=mix(g,max(hl*.86,textureLod(lights,uv,max(l+.6,1.2)).r*.6),la);
    }
    vec2 b=(vec2(lon,lat)*180./PI-bb.xy)/(bb.zw-bb.xy);vec2 ed=smoothstep(vec2(0.),vec2(.16),b)*smoothstep(vec2(0.),vec2(.16),1.-b);float m=ed.x*ed.y*near;
    if(m>0.){vec3 bd=lin(texture(bayday,vec2(b.x,1.-b.y)).rgb);float sea=smoothstep(.02,.16,bd.b-bd.r*1.1);bd=mix(bd*1.25,vec3(.006,.028,.055),sea);d=mix(d,bd,m);w=mix(w,sea,m);g=mix(g,texture(baylights,vec2(b.x,1.-b.y)).r,m);}
    d=mix(vec3(dot(d,vec3(.3,.59,.11))),d,.86);d=mix(d,vec3(.007,.03,.062)+d*vec3(.22,.34,.4),w*(1.-m));
    float mu=dot(bn,S),sun=smoothstep(-.03,.34,mu)*mix(.6,1.,clamp(raw,0.,1.));
    vec3 tint=mix(vec3(1.,.36,.13),vec3(1.,.97,.92),smoothstep(-.02,.33,raw));
    col=d*sun*tint*2.35;
    vec3 hv=normalize(S+F);col+=tint*w*sun*(pow(max(0.,dot(n,hv)),90.)*.1+pow(max(0.,dot(n,hv)),16.)*.075);
    float dark=1.-smoothstep(-.13,.05,raw);
    float gl=pow(g,mix(1.45,1.7,near));col+=(vec3(1.,.5,.17)*gl*mix(1.9,.3,near)+vec3(1.,.84,.6)*gl*gl*gl*mix(1.8,.42,near))*dark;
    col+=(d*vec3(.03,.042,.07)*mix(1.,3.2,near)+vec3(.0012,.0019,.0038))*dark; // starlight, so the night has a floor
    float f=pow(1.-nz,2.6);col=mix(col,vec3(.22,.46,.95)*(.12+.88*smoothstep(-.12,.5,raw))*mix(vec3(1.5,.62,.3),vec3(1.),smoothstep(-.15,.25,raw)),clamp(f*.82,0.,1.)*smoothstep(-.28,.16,raw));
    col*=smoothstep(1.+rim,1.-rim,r);
  }
  if(r>1.-rim){float h=r-1.;vec3 air=vec3(.17,.42,.98)*exp(-h*46.)*.62+vec3(.35,.6,1.)*exp(-h*190.)*.7;air=mix(air*vec3(2.1,.7,.3),air,smoothstep(.02,.5,lit));col+=air*lit*smoothstep(1.-rim,1.+rim,r);}
  col=col*(1.+col*.12)/(1.+col*.55);col=pow(max(col,0.),vec3(1./2.2));
  col+=(hash(gl_FragCoord.xy)-.5)*(.006+.014*smoothstep(.0,.25,dot(col,vec3(.33))));
  o=vec4(col,1.);
}`;
/* The finer pictures. The whole earth comes first, as one light picture; near to, the squares in view are fetched from three sharper sets (16,384, 32,768 and, round the places, 65,536 pixels round)
   and laid over it as they arrive, day where the sun is and lights where it isn't. A square that is late or missing just leaves the lighter picture showing. */
const FINE='/travel/assets/map/', // the lights are in n16/, cut again without the joins that showed in l16/
  tiles={on:false,list:null,busy:0,pools:null,ups:[],last:0,got:0,bytes:0};
async function tileStart(){
  if(tiles.on||tiles.asked||!gl||dead)return;tiles.asked=true;
  try{tiles.list=(await import('/travel/assets/globe-tiles-2.js')).default}catch(e){return}
  tilePools();
}
function tilePools(){
  if(!tiles.list||gl.isContextLost())return;const few=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4,pool=(unit,n,int,fmt,name,kind)=>{const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,int,1032,1032,n);
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);gl.uniform1i(U[name],unit);return {unit,fmt,kind,slots:Array.from({length:n},()=>null)}};
  while(gl.getError());const pools={d:pool(8,few?12:24,gl.RGB8,gl.RGB,'dayT','d'),l:pool(9,few?8:14,gl.R8,gl.RED,'litT','l')};
  tiles.ids=[[16,10,'idA'],[32,11,'idB'],[64,12,'idC']].map(([n,unit,name])=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());const data=new Uint8Array(n*n/2*4);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n/2,0,gl.RGBA,gl.UNSIGNED_BYTE,data);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);gl.uniform1i(U[name],unit);return {n,unit,data}});
  if(gl.getError()!==gl.NO_ERROR)return; // no room on this card: the lighter picture stays
  tiles.pools=pools;tiles.on=true;gl.uniform1f(U.tiled,1);wake();
}
const has=(kind,n,i)=>{const h=tiles.list[kind+n];return !!h&&!!(parseInt(h[i>>2],16)>>(3-(i&3))&1)};
function tileWant(k){ // which squares are in view, nearest the middle first
  const need=new Map(),round=2*Math.PI*cam.R*k,sun=cam.sun,slow=/(^|-)2g|3g/.test(navigator.connection?.effectiveType||''),rest=Math.abs(zT/z-1)<.02&&!drag.on&&!fly,nx=Math.ceil(W/110),ny=Math.ceil(H/110);
  if(round<6200)return need;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=i/nx*W,y=j/ny*H,a=(x-cam.x)/cam.R,b=(cam.y-y)/cam.R,q=a*a+b*b;if(q>.93)continue;const c=Math.sqrt(1-q),v=cam.F.map((f,m)=>cam.E[m]*a+cam.N[m]*b+f*c),u=Math.atan2(v[1],v[0])/2/Math.PI+.5,t=.5-Math.asin(clamp(v[2],-1,1))/Math.PI,mu=dot(v,sun),far2=Math.hypot(x-W/2,y-H/2)/Math.hypot(W,H);
    for(const n of round*c>17500&&rest&&!slow?round*c>48000?[16,32,64]:[16,32]:[16]){const X=Math.min(n-1,Math.floor(u*n)),Y=Math.min(n/2-1,Math.floor(t*n/2)),id=Y*n+X;
      for(const kind of [mu>-.06?'d':'',mu<.07?'l':''])if(kind&&has(kind,n,id)){const key=kind+n+'/'+X+'-'+Y,p=far2+(n===64?.5:n===32?.35:0);if(!(need.get(key)?.p<=p))need.set(key,{key,kind,n,id,p})}}}
  return need;
}
function tileStep(k,ms){ // before each frame: ask, put one arrival on the card, bring the new ones up gently
  if(!tiles.on)return;const dt=Math.min(80,ms-tiles.last);
  if(!tiles.seen||ms-tiles.seen>90){tiles.seen=ms;const need=tiles.need=tileWant(k);
    for(const P of Object.values(tiles.pools)){const mine=[...need.values()].filter(t=>t.kind===P.kind).sort((a,b)=>a.p-b.p).slice(0,P.slots.length);P.want=new Set(mine.map(t=>t.key));
      for(const s of P.slots)if(s&&P.want.has(s.key))s.used=ms;else if(s&&s.stop&&!s.ready){s.stop.abort();P.slots[P.slots.indexOf(s)]=null;tiles.busy--}
      for(const t of mine){if(tiles.busy>=6)break;if(P.slots.some(s=>s&&s.key===t.key)||tiles.bad?.[t.key]>ms)continue;
        let i=P.slots.indexOf(null);if(i<0){let old=null;P.slots.forEach((s,m)=>{if(!P.want.has(s.key)&&(!old||s.used<old.used)){old=s;i=m}});if(!old)break;tileMark(old,0,P,i)}
        const s=P.slots[i]={...t,used:ms,fade:0,ready:false,stop:new AbortController()};tiles.busy++;tileGet(s,P,i)}}}
  const up=tiles.ups.shift();if(up){const {s,P,i,im}=up;if(P.slots[i]===s){gl.activeTexture(gl.TEXTURE0+P.unit);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,1032,1032,1,P.fmt,gl.UNSIGNED_BYTE,im);s.ready=true;tiles.got++}im.close?.()}
  let going=tiles.ups.length||tiles.busy;for(const P of Object.values(tiles.pools))P.slots.forEach((s,i)=>{if(s&&s.ready&&s.fade<1){s.fade=calm.matches?1:Math.min(1,s.fade+dt/320);tileMark(s,s.fade,P,i);going=true}});
  tiles.last=ms;tiles.going=!!going;if(going)until=Math.max(until,ms+1000);
}
function tileMark(s,fade,P,i){const T=tiles.ids[s.n===16?0:s.n===32?1:2],o=s.id*4+(P.kind==='d'?0:2);T.data[o]=fade?i+1:0;T.data[o+1]=Math.round(fade*255);gl.activeTexture(gl.TEXTURE0+T.unit);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,T.n,T.n/2,gl.RGBA,gl.UNSIGNED_BYTE,T.data)}
async function tileGet(s,P,i){
  try{const a=await fetch(FINE+s.key.replace('l16','n16')+'.webp',{signal:s.stop.signal});if(!a.ok)throw Error(a.status);const b=await a.blob();tiles.bytes+=b.size;let im;
    try{im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch(e){im=new Image();im.src=URL.createObjectURL(b);await im.decode();URL.revokeObjectURL(im.src)}
    if(P.slots[i]!==s)return;s.stop=null;tiles.busy--;tiles.ups.push({s,P,i,im});wake()}
  catch(e){if(P.slots[i]!==s)return;P.slots[i]=null;tiles.busy--;if(e.name!=='AbortError')(tiles.bad=tiles.bad||{})[s.key]=performance.now()+15000} // try again in a while, not at once
}
const TEX=['day','lights','relief','water',...(home?[]:['bayday','baylights'])],AT='/travel/assets/globe-'; // the close-up of the delta is only ever seen from its story
let gl=null,U={},ready=false,fine=1,dead=false,shots=[],lastDraw=0;
const mode=k=>{root.classList.remove('live','flat');root.classList.add(k)},say2=mode;
function giveUp(){dead=true;ready=false;if(bay.dataset.src)bay.src=bay.dataset.src;mode('flat');spare();wake()}
/* Without WebGL the globe is worked out dot by dot instead (globe-soft-1.js), so it can still be turned and brought nearer. Until that has arrived, or if it never
   does, the still picture stands in, and can be moved and enlarged. Someone who asked for less data gets the still until they touch the globe. */
let soft=null,asked=null,tries=0,softKey='',softAt=0;const stuck=()=>dead&&!soft;
function spare(){if(!home||query==='still')return;if(navigator.connection?.saveData){const go=e=>{if(e.target.closest?.('.sky,.names')){for(const k of ['pointerdown','keydown','wheel'])removeEventListener(k,go,true);softAsk()}};for(const k of ['pointerdown','keydown','wheel'])addEventListener(k,go,{capture:true,passive:true})}else later(softAsk)}
function softAsk(){if(asked||ready)return;const c=make('canvas');c.id='soft';c.setAttribute('aria-hidden','true');asked=import('/travel/assets/globe-soft-1.js'+(tries++?'?'+tries:'')).then(m=>m.default(c,navigator.deviceMemory<=2)).then(f=>{if(ready){asked=null;return}const at=zT>1.02&&!awaited&&under(W/2,H/2);soft=f;softKey='';canvas.after(c);c.dt=0;pan.x=pan.y=0;if(at){fly=at;hold=null}if(awaited)visit(awaited);awaited=null;root.classList.add('soft');mode('live');wake()}).catch(()=>{asked=null})}
function hard(){if(soft){soft=null;part('#soft').remove();root.classList.remove('soft')}asked=null} // WebGL is back
function softly(ms){const key=[cam.x,cam.y,cam.R,...cam.F.map(f=>f*cam.R),W,H].map(x=>x.toFixed(1)).join();if(key!==softKey){softKey=key;softAt=ms}if(soft(cam,W,H,ms-softAt<140))until=Math.max(until,ms+200)}
function slow(){try{sessionStorage.setItem('almostfamiliar','still')}catch(e){}giveUp()}
async function start(){
  let kept=null;try{kept=sessionStorage.getItem('almostfamiliar')}catch(e){}
  if(query==='still'||(query!=='live'&&(kept||navigator.connection?.saveData||(navigator.deviceMemory<=2&&navigator.hardwareConcurrency<=4))))return giveUp();
  gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:query!=='live',preserveDrawingBuffer:query==='live'});
  if(!gl)return giveUp();
  const info=gl.getExtension('WEBGL_debug_renderer_info');if(query!=='live'&&info&&/swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))return giveUp();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;if(bay.dataset.src)bay.src=bay.dataset.src;mode('flat');spare()});
  canvas.addEventListener('webglcontextrestored',()=>build().catch(giveUp));
  await build();
}
async function build(){
  const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);return x},pg=gl.createProgram();
  gl.attachShader(pg,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pg);
  if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg)||'link');
  gl.useProgram(pg);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pg,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pg,'p'),2,gl.FLOAT,false,0,0);
  U={};for(const k of ['C','mid','R','near','E','N','F','S','bb','idA','idB','idC','dayT','litT','tiled',...TEX])U[k]=gl.getUniformLocation(pg,k);
  const small=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE),matchMedia('(pointer:coarse)').matches?2048:4096),an=gl.getExtension('EXT_texture_filter_anisotropic');
  await Promise.all(TEX.map(async(k,i)=>{
    const im=new Image();im.src=AT+(k==='relief'||k==='water'?k:k+'-2')+(small<4096&&(k==='day'||k==='lights')?'-small':'')+'.webp';await im.decode();let src=im;const most=k==='day'?Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),small<4096?4096:8192):small;
    if(im.naturalWidth>most){src=document.createElement('canvas');src.width=most;src.height=most/2;src.getContext('2d').drawImage(im,0,0,most,most/2)}
    if(gl.isContextLost())return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());const one=!/day/.test(k);
    gl.texImage2D(gl.TEXTURE_2D,0,one?gl.R8:gl.RGB8,one?gl.RED:gl.RGB,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,/bay/.test(k)?gl.CLAMP_TO_EDGE:gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
    gl.uniform1i(U[k],i);
  }));
  if(home)for(const k of ['bayday','baylights'])gl.uniform1i(U[k],0); // never read here, but a sampler has to point at something
  gl.uniform1i(U.idA,10);gl.uniform1i(U.idB,11);gl.uniform1i(U.idC,12);gl.uniform1i(U.dayT,8);gl.uniform1i(U.litT,9);gl.uniform1f(U.tiled,0);
  if(tiles.list){Object.assign(tiles,{on:false,pools:null,ups:[],busy:0});tilePools()}
  if(gl.isContextLost())return;ready=true;hard();shots=[];wake();
}
let sharpest=0,owed=false; // owed: that last picture is still to come, however slow the ones before it were
// near to and at rest, the picture is drawn once more at the screen's own full size
function draw(ms){
  const still2=home&&z>1.5&&z===zT&&!drag.on&&!fly&&!pinch&&v<.02&&!zv&&fine===1&&!tiles.going;sharpest=still2?sharpest||ms:0;const full=sharpest&&ms-sharpest>140;owed=home&&z>1.5&&!full&&!!(still2||tiles.going);
 
  const px=Math.min(devicePixelRatio||1,2),s=Math.min(px,Math.sqrt((full?5.3e6:2.6e6)/(W*H)))*fine,w=Math.round(W*s),h=Math.round(H*s);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h);const k=w/W;if(home&&z>1.15){if(!tiles.asked)tileStart();tileStep(Math.min(px,Math.sqrt(5.3e6/(W*H))),ms)}
  gl.uniform2f(U.C,cam.x*k,h-cam.y*k);gl.uniform1f(U.R,cam.R*k);gl.uniform2f(U.mid,Math.atan2(cam.F[1],cam.F[0])/2/Math.PI+.5,.5-Math.asin(cam.F[2])/Math.PI);gl.uniform3fv(U.E,cam.E);gl.uniform3fv(U.N,cam.N);gl.uniform3fv(U.F,cam.F);gl.uniform3fv(U.S,cam.sun);
  gl.uniform1f(U.near,reel.closeup?ease((Math.log(base/wideR))/3.2):0);gl.uniform4f(U.bb,112.4,21.2,115.2,24);gl.drawArrays(gl.TRIANGLES,0,3);
  if(!root.classList.contains('live'))mode('live');
}
function flat(){ // no WebGL: the same two views, already developed
  const R=near.R,s=R*2.3*D;Object.assign(bay.style,{width:s+'px',height:s+'px',left:near.x-s/2+'px',top:near.y-s/2+'px'});
  if(view==='post'&&reel.closeup&&v>.5){cam.k=1;cam.R=R;cam.x=near.x;cam.y=near.y;point(reel.at[0],reel.at[1])}
  else if(!(focus.chart&&view==='door'&&turnK>.9)){const z=cam.R*2.3;if(v<.5){point(TILT,reel.at[1]+LEAN);const b=still.offsetWidth;{const h=fly?{x:W/2,y:H/2,v:fly.v}:hold;if(h&&h.v){const u=fly&&!calm.matches?.16:1,dx=h.x-cam.x-pan.x-dot(cam.E,h.v)*cam.R,dy=h.y-cam.y-pan.y+dot(cam.N,h.v)*cam.R;pan.x+=dx*u;pan.y+=dy*u;if(fly&&z===zT&&Math.hypot(dx,dy)<1)fly=null}const g=clamp(Math.log(z)*4);cam.x+=pan.x*g;cam.y+=pan.y*g;if(z===1)pan.x=pan.y=0}
    still.style.transform=`translate(${cam.x-still.offsetLeft-b/2}px,${cam.y-still.offsetTop-b/2}px) scale(${z/b})`}}
}

const later=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:2500}):setTimeout(f,900);
if(home||view==='post')addEventListener('load',()=>later(()=>import('/travel/assets/sketches-14.js').then(m=>{SK={...m.default};for(const e of $$('[data-sketch]'))SK[e.dataset.town||tidy(e.textContent)]=SK[e.dataset.sketch];wake();if(home)(document.fonts?.ready||Promise.resolve()).then(ahead)}).catch(()=>{})),{once:true}); // without them the names stand alone

/* ------------------------------------------------------------------ 7. The loop. It only runs while something is moving and someone can see it. */
let raf=0,seen=true,until=0,lastCam='';
function wake(){until=performance.now()+600;if(!raf&&seen&&!document.hidden)raf=requestAnimationFrame(tick)}
function tick(ms){
  raf=0;if(!seen||document.hidden)return;
  const dt=Math.min(60,ms-(lastDraw||ms-16)),st=calm.matches?1:1-Math.exp(-dt/170);t+=(T-t)*st;if(Math.abs(T-t)<.05)t=T;
  const goal=view==='post'?1:0,slide=(a,b,d)=>calm.matches?b:clamp(a+Math.sign(b-a)*Math.min(d,Math.abs(b-a)));far=slide(far,farT,dt/1500);v=slide(v,goal,dt/2300);
  if(!drag.on&&!calm.matches&&(Math.abs(drag.vx)+Math.abs(drag.vy)>.004)){drag.lon+=drag.vx*dt;drag.lat+=drag.vy*dt;const q=Math.exp(-dt/420);drag.vx*=q;drag.vy*=q;until=ms+200}
  const glass=zoomStep(dt);if(glass)until=ms+200;aim(ms);const idle=!calm.matches&&view==='door'&&!dead,busy=t!==T||far!==farT||v!==goal||drag.on||owed||ms<until;
  const same=[cam.x,cam.y,cam.R,...cam.F,W,H].join();const unmoved=home&&same===lastCam&&zi===1&&!owed&&ms>until+400;lastCam=same;
  if(soft&&!ready)softly(ms);else if(dead||!ready)flat();else if(unmoved);else if(busy||!lastDraw||ms-lastDraw>30){
    draw(ms);if(lastDraw&&busy){shots.push(ms-lastDraw);if(shots.length>=40){const m=shots.reduce((a,b)=>a+b)/40;shots=[];if(query!=='live'){if(m>66&&fine<.6)slow();else if(m>42)fine*=.7}}}else shots=[];
  }
  if(busy||idle){if(busy||ms-lastDraw>30||!lastDraw)lastDraw=ms;raf=requestAnimationFrame(tick)}else lastDraw=0;
  place();
}
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)wake()}).observe(globe);
document.addEventListener('visibilitychange',()=>{lastDraw=0;wake()});
let pt=null; // turning it by hand
const grab=e=>{if(pinch)return;hold=fly=going=null;zT=z;zv=0;homing=false;pt={x:e.clientX,y:e.clientY,ms:e.timeStamp};drag.on=true;drag.vx=drag.vy=0;canvas.setPointerCapture(e.pointerId);wake()};
canvas.addEventListener('pointerdown',e=>{if(!e.button&&e.isPrimary&&!pinch)grab(e)});
canvas.addEventListener('pointermove',e=>{if(!pt||pinch||!e.isPrimary)return;if(stuck()&&zT>1.02){const m=cam.R;pan.x=clamp(pan.x+e.clientX-pt.x,-m,m);if(e.pointerType==='mouse')pan.y=clamp(pan.y+e.clientY-pt.y,-m,m);pt={x:e.clientX,y:e.clientY,ms:e.timeStamp};wake();return}const g=1/(cam.R*D),dx=-(e.clientX-pt.x)*g,dy=(e.clientY-pt.y)*g,dt=Math.max(8,e.timeStamp-pt.ms);
  drag.lon+=dx;if(e.pointerType==='mouse')drag.lat+=dy;drag.vx=dx/dt;drag.vy=e.pointerType==='mouse'?dy/dt:0;pt={x:e.clientX,y:e.clientY,ms:e.timeStamp};wake()});
/* Every mark can be pressed anywhere within a finger's width of it. Where two are nearer together than that, the nearer one is meant. A drag may start on one. */
let lazy=null;
/* On a phone every mark that can be seen has 44 by 44 pixels that are its alone: a square on its dot or on its name, over no other mark's square, dot or
   circle, inside the screen and clear of the buttons. They are dealt out together, the most hemmed in first; a press inside one goes to whoever holds it. */
const HOLD=44;let dealt=null;
function pressable(){
  const M=[];for(const n of nodes)if(n.o>.4&&n.el.classList.contains('up'))M.push({n,el:n.el,x:n.x,y:n.y,g:n.kids.length?15:(n.fan||levelOn)&&n.named?3:6,t:n.named?n.took:null});
  for(const r of reels)if(!r.pin.hidden&&!r.off){const [x,y]=spotAt(r.pin),s=r.pin.firstElementChild,w=s.offsetWidth,h=s.offsetHeight,l=r.pin.classList.contains('l');M.push({n:r,el:r.pin,x,y,g:12,t:s.style.visibility==='hidden'?null:{a:l?x-w-16:x+16,b:l?x-16:x+w+16,t:y-11+(r.dy||0),u:y-11+h+(r.dy||0)}})}
  const sig=M.map(m=>[m.x.toFixed(1),m.y.toFixed(1),m.t?m.t.a.toFixed(1)+'/'+m.t.t.toFixed(1):'']).join()+z.toFixed(2)+(lens&&!lens.hidden);return {M,sig}}
function claims(){
  const {M,sig}=pressable();if(dealt&&dealt.sig===sig)return dealt;
  const no=[];if(lens&&!lens.hidden)no.push({a:lens.box.a-5,b:lens.box.b+5,t:lens.box.t-5,u:lens.box.u+5});if(zT>1.02)no.push({a:W/2-80,b:W/2+80,t:H-62,u:H});no.push({a:0,b:W,t:-99,u:turnK>.9?0:61});
  const near=[...M];for(const m of M){m.c=[];const put=(x,y,k)=>{x=clamp(x,22,W-22);y=clamp(y,22,H-22);const a=Math.round(x)-22,b=a+44,t=Math.round(y)-22,u=t+44,dot=m.x>=a&&m.x<=b&&m.y>=t&&m.y<=u,tag=m.t&&x>=m.t.a&&x<=m.t.b&&Math.abs(y-(m.t.t+m.t.u)/2)<=12;
      if(!dot&&!tag||no.some(o=>o.a<b&&a<o.b&&o.t<u&&t<o.u))return;let bad=0;for(const o of near)if(o!==m){if(o.x+o.g>a&&o.x-o.g<b&&o.y+o.g>t&&o.y-o.g<u){if(o.g>3)return;bad+=6}const q=o.t;if(q)bad+=Math.max(0,Math.min(q.b,b)-Math.max(q.a,a))*Math.max(0,Math.min(q.u,u)-Math.max(q.t,t))/60}
      m.c.push({a,b,t,u,k:k+bad})};
    const row=m.n.fan&&m.t;for(let i=-22;i<=22;i+=5.5)for(let j=-22;j<=22;j+=5.5)put(m.x+i,m.y+j,Math.hypot(i,j)*.5+(row?20:0));
    if(m.t){const y=(m.t.t+m.t.u)/2,w=m.t.b-m.t.a;for(let i=0;i<=8;i++)for(const j of [0,-4,4,-8,8,-11,11])put(m.t.a+w*i/8,y+j,Math.abs(j)*.8+(row?0:14)+Math.abs(i-4)*.3)}
    m.c.sort((a,b)=>a.k-b.k)}
  const over=(p,q)=>p.a<q.b&&q.a<p.b&&p.t<q.u&&q.t<p.u;let left=6000;
  const deal=(todo)=>{if(!todo.length)return true;if(--left<0)return false;let b=null;for(const m of todo){const c=m.c.filter(c=>!m.no.some(o=>over(o,c)));if(!b||c.length<b.c.length)b={m,c};if(!c.length)return false}
    const rest=todo.filter(m=>m!==b.m);for(const c of b.c){b.m.box=c;for(const m of rest)m.no.push(c);if(deal(rest))return true;for(const m of rest)m.no.pop();if(left<0)break}b.m.box=null;return false};
  // whoever could touch is dealt with together
  const todo=new Set(M),miss=[];for(const m of M)m.no=[],m.box=null;while(todo.size){const g=[[...todo][0]];todo.delete(g[0]);for(const m of g)for(const o of [...todo])if(m.c.some(p=>o.c.some(q=>over(p,q)))){todo.delete(o);g.push(o)}
    let act=g;for(;;){left=6000;for(const m of act)m.no=[];if(deal(act))break;const w=act.reduce((a,b)=>(b.c.length<a.c.length?b:a));miss.push(w);w.box=null;act=act.filter(m=>m!==w)}}
  return dealt={sig,M,miss}}
const reach=(n,X,Y)=>{if(!TAP)return Math.hypot(n.x-X,n.y-Y);const q=Math.max(Math.abs(n.x-X),Math.abs(n.y-Y)),t=n.named&&n.took;if(n.kids.length&&q<=ROW)return q-99;return t?Math.min(n.fan?q+ROW:q,Math.max(t.a-X,0,X-t.b,t.t-Y,Y-t.u)+(n.fan?0:8)):q};
let press0=null; // where the finger really came down: a phone may shift the press towards what it takes to be meant
if(!home&&TAP){ // on a story's map, too, a press goes to the town whose name is nearest it
  pins.addEventListener('pointerdown',e=>{press0=e.isPrimary?{x:e.clientX,y:e.clientY,ms:e.timeStamp}:null},true);
  pins.addEventListener('click',e=>{const m=e.target.closest('.pin');if(!m||!e.detail)return;const P=press0&&e.timeStamp-press0.ms<1200&&Math.hypot(e.clientX-press0.x,e.clientY-press0.y)<30?press0:{x:e.clientX,y:e.clientY};let best=m,d=1e9;
    for(const p of towns)if(!p.b.hidden&&!p.b.classList.contains('mute')&&p.b.style.visibility!=='hidden'){const q=p.b.firstElementChild.getBoundingClientRect(),k=Math.hypot(Math.max(q.left-P.x,0,P.x-q.right),Math.max(q.top-P.y,0,P.y-q.bottom));if(k<d){d=k;best=p.b}}
    if(best!==m){e.preventDefault();e.stopPropagation();best.click()}},true);
}
if(home){
  sky.addEventListener('pointerdown',e=>{press0=e.isPrimary?{x:e.clientX,y:e.clientY,ms:e.timeStamp}:null},true);
  sky.addEventListener('click',e=>{const m=e.target.closest('.mark,.tale-pin');if(!m||!e.detail)return;const b=sky.getBoundingClientRect(),P=TAP&&press0&&e.timeStamp-press0.ms<1200&&Math.hypot(e.clientX-press0.x,e.clientY-press0.y)<30?press0:e,X=(P===e?e.clientX:P.x)-b.left,Y=(P===e?e.clientY:P.y)-b.top;let best=m,d=1e9;const own=TAP&&claims().M.find(c=>c.box&&X>=c.box.a&&X<c.box.b&&Y>=c.box.t&&Y<c.box.u);const on=!TAP&&nodes.find(n=>{const q=n.o&&n.named&&n.el.querySelector(':scope>span')?.getBoundingClientRect();return q&&e.clientX>=q.left&&e.clientX<q.right&&e.clientY>=q.top&&e.clientY<q.bottom}); // a mouse on a name means that name, unless it is right on another's dot
    if(own)best=own.el;else if(on&&!nodes.some(n=>n!==on&&n.o&&n.el.classList.contains('up')&&Math.hypot(n.x-X,n.y-Y)<6)){best=on.el;d=0}else for(const n of nodes)if(n.el.classList.contains('up')&&n.o){const q=reach(n,X,Y);if(q<d){d=q;best=n.el}}
    if(!own)for(const r of reels)if(!r.pin.hidden&&!r.off){const [x,y]=spotAt(r.pin),q=TAP?Math.max(Math.abs(x-X),Math.abs(y-Y)):Math.hypot(x-X,y-Y);if(q<d){d=q;best=r.pin}}if(best!==m){e.preventDefault();e.stopPropagation();best.click()}},true);
  for(const g of [atlas,dpins]){g.addEventListener('pointerdown',e=>{lazy=e.button||!e.isPrimary||pinch?null:{x:e.clientX,y:e.clientY,id:e.pointerId}});g.addEventListener('dragstart',e=>e.preventDefault())}
  sky.addEventListener('pointermove',e=>{if(!lazy||pinch||e.pointerId!==lazy.id||Math.hypot(e.clientX-lazy.x,e.clientY-lazy.y)<8)return;lazy=null;grab(e)});for(const k of ['pointerup','pointercancel'])sky.addEventListener(k,()=>{lazy=null});
}
for(const k of ['pointerup','pointercancel'])canvas.addEventListener(k,()=>{pt=null;drag.on=false;wake()});

/* Nearer and further. One finger still scrolls the page and turns the globe; two fingers on the globe zoom it, and carry it with them.
   A wheel zooms from the top of the page, or once you are already in; at full size it goes back to being the page's. */
const onGlobe=(x,y,e,g=1.03)=>{const b=sky.getBoundingClientRect(),X=x-b.left,Y=y-b.top,t=e.target,free=t.closest('.sky')||(view==='door'&&t.closest('.opening')&&!t.closest('nav'));return free&&Y<H&&(z>1.02||t.closest('.sky')&&g>1.1||Math.hypot(X-cam.x,Y-cam.y)<cam.R*g)?{x:X,y:Y}:null};
let wheelAt=0,wheelOurs=false;
globe.addEventListener('wheel',e=>{
  const fresh=e.timeStamp-wheelAt>350,p=onGlobe(e.clientX,e.clientY,e),dy=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?300:1);wheelAt=e.timeStamp;
  if(fresh)wheelOurs=!!p&&(e.ctrlKey||e.metaKey||zT>1.02||(dy<0&&scrollY<8));if(!wheelOurs||!p&&!e.ctrlKey){return}
  e.preventDefault();if(p)zoomBy(Math.exp(-clamp(dy,-160,160)*(e.ctrlKey&&Math.abs(dy)<50?.011:.0021)),p.x,p.y,e.ctrlKey);
},{passive:false});
const two=e=>{const [a,b]=e.touches;return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.max(24,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}};
globe.addEventListener('touchstart',e=>{if(e.touches.length!==2){return}const m=two(e),p=onGlobe(m.x,m.y,e,1.5);if(!p)return;going=lazy=null;if(e.cancelable)e.preventDefault();pt=null;drag.on=false;drag.vx=drag.vy=0;fly=null;homing=false;zv=0;zT=z;hold=holdOn(p.x,p.y,clamp(m.d/2+44,96,150));pinch={d:m.d,z,ms:e.timeStamp,l:z};wake()},{passive:false});
globe.addEventListener('touchmove',e=>{if(!pinch||e.touches.length<2)return;if(e.cancelable)e.preventDefault();const m=two(e),b=sky.getBoundingClientRect(),to=clamp(pinch.z*m.d/pinch.d,1,zMax()),dt=Math.max(8,e.timeStamp-pinch.ms);
  zv=mix(zv,Math.log(to/pinch.l)/dt,.5);pinch.l=zT=to;pinch.ms=e.timeStamp;if(hold){hold.x=m.x-b.left+hold.dx;hold.y=m.y-b.top+hold.dy}zoomY=scrollY;wake()},{passive:false});
for(const k of ['touchend','touchcancel'])globe.addEventListener(k,e=>{if(!pinch||e.touches.length>1)return;if(e.timeStamp-pinch.ms>80||calm.matches)zv=0;zv=clamp(zv,-.004,.004);pinch=null;wake()});
for(const k of ['gesturestart','gesturechange'])globe.addEventListener(k,e=>{if(pinch)e.preventDefault()});
part('#home').addEventListener('click',()=>goHome());addEventListener('keydown',e=>{if(e.key==='Escape'&&(zT>1||opener))leave()});
part('.opening .deck').addEventListener('focusin',()=>goHome());
addEventListener('scroll',()=>{if(performance.now()-sizedAt<900){zoomY=scrollY;return}if(zT>1&&Math.abs(scrollY-zoomY)>H*.18)goHome()},{passive:true}); // reading on puts it back

/* ------------------------------------------------------------------ 8. The film. Each picture is a strip of frames; scrolling pulls it through the gate,
   one frame at a time, with a rest on each. The subtitle belongs to the frame, not to the page. */
for(const r of reels)r.hours.forEach((h,si)=>{
  if(!h.pic)return;const n=h.frames.length,b=$('.pic b',h.el),film=make('div','film');h.el.style.setProperty('--n',n);
  h.frames.forEach(([x,y,s],i)=>{const f=make('div','fr'),im=i?make('img'):h.img;im.style.transformOrigin=x+'% '+y+'%';im.style.transform=`scale(${s})`;if(i)im.alt='';f.append(im);film.append(f)});
  b.textContent='';b.append(film);
  const rest=$$('img',film).slice(1),fill=()=>{for(const im of rest)for(const k of ['sizes','srcset','src'])im[k]=h.img[k]}; // the same picture again, from the cache, once the first has come (a copy made at once would fetch every picture in the story)
  for(const im of rest){im.alt='';im.width=h.img.getAttribute('width');im.height=h.img.getAttribute('height');im.decoding='async'}
  if(h.img.complete&&h.img.naturalWidth)fill();else h.img.addEventListener('load',fill,{once:true});
});
const bar=part('#bar'),tc=$('#tc'),where=$('#where'),jog=part('#jog'),roomy=matchMedia('(min-width:900px) and (min-height:620px)');
let cuts=[],marks=[],due=0;
function survey(){ // where every frame sits on the page, for the timecode and the jog
  cuts=[];marks=[];if(view!=='post')return;const y0=scrollY;
  reel.stops.forEach(s=>{const b=s.el.getBoundingClientRect(),top=b.top+y0;s.top=top;marks.push([top,s.t]);if(s.turn)return marks.push([top+b.height*.3,s.t]);
    const n=Math.max(1,s.frames.length);s.hold=calm.matches||n<2?0:roomy.matches?s.el.offsetHeight-s.shot.offsetHeight:s.words.getBoundingClientRect().top-b.top-s.pic.offsetHeight-s.pic.offsetTop;
    if(s.hold<40)s.hold=0;const m=s.hold?n:1;marks.push([top+(s.hold||b.height*.3),s.t+2*m]);for(let i=0;i<m;i++)cuts.push({y:Math.round(top+s.hold*(i+.3)/m*(i||s.hold===0?1:0)),s,i,m})});
  jog.max=cuts.length-1;ask();
}
function reelTick(){
  due=0;const y=scrollY,vh=innerHeight;wake();
  if(view!=='post'){const all=[...reels,...charts.filter(c=>!c.reel)],at=vh*(wide?.45:.6);let f=reels[0];for(const o of all)if(o.box.getBoundingClientRect().top<at)f=o;focus=f;if(!f.stops||reels.includes(f))reel=f;return}
  const rolling=marks.length&&y>=marks[0][0]-vh*.5;bar.classList.toggle('rolling',!!rolling);
  if(rolling){let c=0;cuts.forEach((k,i)=>{if(k.y<=y+vh*.12)c=i});const k=cuts[c],n=reel.hours.indexOf(k.s)+1;jog.value=c;jog.style.setProperty('--p',c/Math.max(1,cuts.length-1)*100+'%');
    const past=y>k.s.top+k.s.el.offsetHeight-vh*.35&&c===cuts.length-1;const up=reel.stops.find(s=>s.turn&&y>s.top-vh*.4&&y<s.top+s.el.offsetHeight-vh*.4);tc.textContent=clock((up||k.s).t);where.textContent='';const nm=up?'Sunrise':past?'The end':k.s.nth;where.append(nm);if(nm===k.s.nth)where.append(make('span','wn','. '+k.s.name));jog.setAttribute('aria-valuetext',`${k.s.nth}, ${k.s.name}, picture ${k.i+1} of ${k.m}, ${clock(k.s.t+k.i*2)}`)}
  else where.textContent=reel.title;
  for(const h of reel.hours){
    if(!h.pic)continue;const b=h.pic.getBoundingClientRect(),on=b.top<vh&&b.bottom>0;h.pic.classList.toggle('roll',on);if(!on)continue;
    h.pic.style.setProperty('--r',calm.matches?1:(.3+.7*Math.min(ease((vh-b.top)/(vh*.95)),ease(b.bottom/(vh*.8)))).toFixed(3));
    if(calm.matches||!h.hold)continue;
    const n=h.frames.length,p=clamp((y-h.top)/h.hold),x=Math.min(p*n,n-.001),i=Math.floor(x),yy=i<n-1?i+ease((x-i-.7)/.3):i,near=Math.round(yy);
    h.pic.style.setProperty('--y',(-yy/n*100).toFixed(3)+'%');
    const line=Math.abs(yy-near)<.12?near:-1;if(line!==h.shown){h.shown=line;h.subs.forEach((s,k)=>s.classList.toggle('on',k===line))}
  }
}
const ask=()=>{if(!due)due=requestAnimationFrame(reelTick)};
jog.addEventListener('input',()=>{const c=cuts[+jog.value];if(c)scrollTo({top:c.y,behavior:'instant'})});
addEventListener('scroll',ask,{passive:true});
const moved=()=>{if(scrollY>8){root.classList.add('moved');removeEventListener('scroll',moved)}};addEventListener('scroll',moved,{passive:true}); // the hint has done its job
let pending=0;const remeasure=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{measure();lastDraw=0;survey();if(landed)settle(true);ask();wake()})};
new ResizeObserver(remeasure).observe($('main'));document.fonts?.ready.then(remeasure);addEventListener('resize',remeasure);calm.addEventListener('change',()=>{reel.hours.forEach(h=>{h.shown=-1;h.pic&&h.pic.style.removeProperty('--y')});remeasure()});

/* ------------------------------------------------------------------ 9. Getting about. The part after the # is a place on this page. Old addresses of stories are sent on by the few lines in the head of the front page. */
function route(first){
  if(first){if(!home)lay();measure();survey()}
  settle(first)
  lastDraw=0;ask();wake();
}
let landed=false;const pinned=v=>{landed=v;root.style.overflowAnchor=v?'none':''}; // where an address put you. Type that arrives late moves the page, so you are put there again, unless you have touched anything since
for(const e of ['wheel','touchstart','pointerdown','keydown'])addEventListener(e,()=>{if(landed)pinned(false)},{passive:true,capture:true});
function settle(first){
  pinned(false);
  const id=decodeURIComponent(location.hash.slice(1)),el=id&&document.getElementById(id),behavior=first||calm.matches?'instant':'smooth',held=first&&/reload|back_forward/.test(performance.getEntriesByType('navigation')[0]?.type); // the browser puts you back where you were
  if(el&&!held){
    const stop=!home&&reel.stops.find(s=>s.el===el);goHome(true);
    if(id==='reels')scrollTo({top:shelf.parentNode.offsetTop,behavior});else if(id==='top')scrollTo({top:0,behavior});else if(stop)scrollTo({top:stop.top,behavior:'instant'});else el.scrollIntoView({behavior});
    const f=$('h1[tabindex],h2,h3',el);if(f&&!first){f.tabIndex=-1;f.focus({preventScroll:true})}
    if(first||calm.matches)pinned(true);
  }
}
addEventListener('hashchange',()=>route(false));
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')===location.hash&&!e.defaultPrevented){e.preventDefault();route(false)}}); // the same address twice still goes there

const COPY=!!navigator.clipboard&&isSecureContext,copier=(word,what)=>{const b=make('button','copy',word),s=make('span','sr');b.type='button';s.setAttribute('role','status');b.addEventListener('click',()=>navigator.clipboard.writeText(what).then(()=>{b.textContent='Copied';s.textContent='Copied.'},()=>{b.textContent='Couldn’t copy';s.textContent='Couldn’t copy. The address is beside the button.'}).then(()=>setTimeout(()=>{b.textContent=word;s.textContent=''},2600)));const w=make('span');w.append(b,s);return w};
if(COPY)for(const p of $$('.feed'))p.append(' ',copier('Copy the address',$('a',p).href));
const post=$('.post');if(post)post.addEventListener('submit',e=>{ // no list and no server: the note is written here and sent by the reader's own mail app
  e.preventDefault();const bad=wrong();complain(bad);if(bad){tried=true;field.focus();return}const to=post.getAttribute('action').slice(7),from=field.value.trim();
  location.href=`mailto:${to}?subject=${encodeURIComponent('Tell me about the next story')}&body=${encodeURIComponent(`Please write to me at ${from} when a new story appears.`)}`;
  const p=$('#sent');p.textContent=`Nothing opened? Write to ${to}`;if(COPY)p.append(', or ',copier('copy the note',`To: ${to}\nPlease write to me at ${from} when a new story appears.`));p.append('.')});
const field=$('#yours'),error=$('#wrong');let tried=false;
const wrong=()=>{const v=field.value.trim();return !v?'Put your email address here first.':!field.validity.valid||!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)?'That address isn’t complete. It should look like you@example.com.':''},
  complain=s=>{if(error.textContent!==s)error.textContent=s;if(s)field.setAttribute('aria-invalid','true');else field.removeAttribute('aria-invalid');field.setAttribute('aria-describedby',s?'wrong how':'how')};
if(post){post.noValidate=true;field.addEventListener('input',()=>{$('#sent').textContent='';if(tried){const s=wrong();if(!s||error.textContent)complain(s);if(!s)tried=false}})} // without a script the browser's own check does this

measure();route(true);
const boot=()=>start().catch(giveUp),near1=()=>new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();boot()}},{rootMargin:'40% 0px'}).observe(globe); // the earth is large: it comes after the page, and in a story not until you are near it
document.readyState==='complete'?near1():addEventListener('load',near1);
if(query)window.__night={claims,marks:pressable,get plans(){return plans},get planned(){return !!plans&&plans.fit===fitNow()},get hold(){return hold},get soft(){return soft},cam,tiles,nodes,fans,get z(){return z},get zT(){return zT},set zT(k){zT=k;zoomY=scrollY;wake()},visit,wake,get base(){return base},room,get ready(){return ready},get busy(){return performance.now()<until},get v(){return v},reels,draw,point,vec,sunAt,set(o){Object.assign(cam,o)}};
})();
