/* What there is to check, every one of it, and how it is shared out among several machines.
   manifest.json names every check and says how long it takes, in seconds, on the slowest of the machines at GitHub. It is there twice over, here as a rule and there as a list, so that none can go missing unseen: tally.js holds one against the other, and both against what was done.
     node manifest.js            what each of eight would do, and how long it should take; --of=6 for six
     node manifest.js --write [book.json...]     the list anew, with the times of these runs (all.js --out) where there are any. After adding a check, or taking one away */
const fs=require('fs'),path=require('path'),file=path.join(__dirname,'manifest.json');
const WIDE='1440x900',PHONE='390x844',SMALL='320x640',SIZES=[PHONE,SMALL,WIDE],parts=n=>[...Array(n).keys()].map(i=>`${i}/${n}`),FAMED=['Côte d’Azur','Kansai','Peru'];
const everything=()=>{const jobs=[],add=(...j)=>jobs.push(j.map(String));
  add('place');for(const s of SIZES)add('plans',s);
  for(const s of SIZES){
    for(const p of parts(2))for(const R of [9600,7300,5200,4200,3560])add('labels',s,R,p);for(const p of parts(4))add('labels',s,'700,1300,2000,2900',p);
    for(const p of parts(4))for(const R of [9600,5200,3560,'visit'])add('taps',s,R,p);for(const p of parts(8))add('taps',s,'far',p);
    for(const how of ['live','soft','still','plain'])add('front',s,how);for(const [i,c] of ['light','dark','forced','dark'].entries())add('zoom',s,'soft',c,`${i}/4`);add('zoom',s,'still','dark');add('zoom',s,'live','light','0/4');add('regions',s);add('fans',s,15);for(const r of FAMED)add('still',s,r);add('late',s);
  }
  add('labels','1920x1080','3560,4200','0/2'); // the names of a wider screen are worked out with other room
  for(const s of ['2560x1440','2560x1300','1728x1000','1920x969'])for(const p of parts(2))add('known',s,'wide',p);for(const p of parts(2))add('known',SMALL,'dots',p);for(const s of SIZES)add('known',s,'florida');for(const s of [WIDE,'2560x1300'])add('known',s,'emilion'); // no better and no worse than it was
  for(const s of [PHONE,SMALL]){add('story',s);for(const r of FAMED)add('pinch',s,r)}
  return jobs};
const id=a=>a.join(' ');let kept=null;const manifest=()=>kept??=JSON.parse(fs.readFileSync(file,'utf8'));
/* Seen once of each kind by a reader's clock: see lib.js. */
const WALL=['pinch 390x844 Kansai','still 390x844 Kansai','zoom 390x844 soft light 0/4'],byReader=a=>a[0]==='fans'||WALL.includes(id(a));
/* Those that count every frame have the machine to themselves, after all the others; those that mostly wait; and those that need the spots for the names. */
const timed=a=>['still','pinch','fans'].includes(a[0])&&byReader(a),idle=a=>['story','late'].includes(a[0])||a[0]==='front'&&/live|plain/.test(a[2])||a[0]==='zoom'&&byReader(a),spots=a=>['plans','labels','taps','regions','known','still','pinch'].includes(a[0])||a[0]==='zoom'&&a[2]!=='still';
/* How long a frame takes is a matter of who else is at work. Five of the timed ones side by side, and on the slowest machines at GitHub the longest frame came to 168 of the 250 ms there are; fans.js by itself, three sizes at once, and it was 63.
   So on a machine that has a part of the checks fans.js comes first, and the other timed ones when it is done. */
const frames=a=>a[0]==='fans',gives=(a,on,left)=>frames(a)?on.every(frames):!on.some(frames)&&!left.some(frames);
/* In what order: first whoever finds the spots for a screen that nobody has found them for yet, plans.js or else the shortest there is, as all the others of that screen wait for it; then the longest first; and the timed ones last. */
const order=(list,{args=a=>a,guess,found=()=>false})=>{const by=(a,b)=>guess(args(b))-guess(args(a))||(id(args(a))<id(args(b))?-1:1),main=list.filter(j=>!timed(args(j))).sort(by),first=new Map();
  for(const j of main){const a=args(j);if(spots(a)&&!found(a[1])&&(a[0]==='plans'||first.get(a[1])===undefined||args(first.get(a[1]))[0]!=='plans'))first.set(a[1],j)}
  const go=new Set(first.values());return [...main.filter(j=>go.has(j)),...main.filter(j=>!go.has(j)),...list.filter(j=>timed(args(j))).sort((a,b)=>frames(args(b))-frames(args(a))||by(a,b))]};
/* How long all.js would be about these, on a machine that has found no spots yet: the same steps, with the times of the list in place of the work. */
const takes=jobs=>{const {checks,search}=manifest(),queue=order(jobs,{guess:a=>checks[id(a)]}),found=new Set(),finding=new Set(),on=[];let now=0,load=0,late=0;
  for(;;){for(let k=0;k<queue.length;k++){const a=queue[k],t=timed(a),l=idle(a)?.6:1;if(t?on.some(o=>!o.t)||late>=6||queue.some(q=>!timed(q))||!gives(a,on.map(o=>o.a),queue):late||load+l>4.01||spots(a)&&!found.has(a[1])&&(finding.has(a[1])||a[0]!=='plans'&&queue.some(q=>q[0]==='plans'&&q[1]===a[1])))continue;
      queue.splice(k,1);k=-1;const s=spots(a)&&!found.has(a[1])&&!t;if(s)finding.add(a[1]);if(t)late++;else load+=l;on.push({a,t,l,s,end:now+checks[id(a)]+(s&&a[0]!=='plans'?search[a[1]]??40:0)})}
    if(!on.length)return now;on.sort((a,b)=>a.end-b.end);const o=on.shift();now=o.end;if(o.t)late--;else load-=o.l;if(o.s){finding.delete(o.a[1]);found.add(o.a[1])}}};
/* Shared out so that the last to be done is done as soon as may be: the longest first, each to whoever is then done first; after that, whatever can be moved from the one that takes longest, or changed for another, is, as long as it helps. The same list gives the same
   parts on every machine. The timed ones stay together: they wait for the rest of their machine to be done, and one machine doing so is enough. */
const dealt=new Map(),deal=n=>{if(!dealt.has(n))dealt.set(n,shareOut(n));return dealt.get(n).map(p=>[...p])};
function shareOut(n){const {checks}=manifest(),all=everything(),T=all.filter(timed),parts=[...Array(n)].map(()=>[]),sum=p=>p.reduce((s,a)=>s+checks[id(a)],0);for(const a of all)if(!(checks[id(a)]>0))throw Error(`${id(a)} is not in manifest.json: node tools/checks/manifest.js --write`);parts[0].push(...T);
  const size=new Map();for(const a of all)if(!timed(a)){const k=['known'].includes(a[0])&&!SIZES.includes(a[1])?a[1]:id(a);size.set(k,[...(size.get(k)||[]),a])} // the checks of a screen that is looked at for nothing else go together: to find its spots takes longer than they do
  for(const g of [...size.values()].sort((a,b)=>sum(b)-sum(a)||(id(a[0])<id(b[0])?-1:1))){let best=null;parts.forEach((p,k)=>{const t=takes([...p,...g]);if(!best||t<best[0]-1e-9||Math.abs(t-best[0])<1e-9&&sum(p)<sum(parts[best[1]]))best=[t,k]});parts[best[1]].push(...g)}
  let t=parts.map(takes);for(let round=0;round<60;round++){const w=t.indexOf(Math.max(...t));let best=null;
    for(const a of parts[w])if(!timed(a))for(let k=0;k<n;k++)if(k!==w)for(const b of [null,...parts[k].filter(b=>!timed(b)&&checks[id(b)]<checks[id(a)])]){const x=takes([...parts[w].filter(c=>c!==a),...(b?[b]:[])]);if(x>=t[w]-.3)continue;const y=takes([...parts[k].filter(c=>c!==b),a]),m=Math.max(x,y);if(m<t[w]-.3&&(!best||m<best[0]-1e-9))best=[m,a,k,b,x,y]}
    if(!best)break;const [,a,k,b,x,y]=best;parts[w]=[...parts[w].filter(c=>c!==a),...(b?[b]:[])];parts[k]=[...parts[k].filter(c=>c!==b),a];t[w]=x;t[k]=y}
  return parts}
const share=s=>{const [k,n]=s.split('/').map(Number);if(!(k>=1&&k<=n))throw Error(`--shard=1/8 to 8/8, not ${s}`);return deal(n)[k-1]};
module.exports={gives,WIDE,PHONE,SMALL,SIZES,everything,manifest,order,takes,deal,share,timed,idle,spots,byReader,id};
if(require.main===module){const a=process.argv.slice(2),n=+((a.find(x=>x.startsWith('--of='))||'--of=8').slice(5));
  if(a[0]==='--write'){let was={search:{},checks:{}};try{was=manifest()}catch(e){}const T={};for(const f of a.slice(1))for(const j of JSON.parse(fs.readFileSync(f,'utf8')).jobs)if(j.ms&&!j.shared)(T[id(j.args)]??=[]).push(j.ms/1000);
    const L=everything().map(id);if(new Set(L).size!==L.length)throw Error('a check is there twice');const checks=Object.fromEntries(L.map(k=>[k,T[k]?+(T[k].reduce((x,y)=>x+y)/T[k].length).toFixed(1):was.checks[k]??15]));kept={search:was.search,checks};
    fs.writeFileSync(file,`{\n "search": ${JSON.stringify(was.search).replace(/([:,])/g,"$1 ")},\n "checks": {\n${Object.entries(checks).map(([k,v])=>`  ${JSON.stringify(k)}: ${v}`).join(',\n')}\n }\n}\n`);console.log(`  ${L.length} checks written down`)}
  deal(n).forEach((p,k)=>console.log(`  ${k+1}/${n}: ${p.length} checks, ${Math.round(takes(p))} s: ${Object.entries(p.reduce((o,a)=>(o[a[0]]=(o[a[0]]||0)+1,o),{})).map(([x,c])=>x+' '+c).join(', ')}`))}
