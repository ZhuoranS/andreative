/* Every check, four at a time. Start a server first: python3 tools/checks/serve.py
     node tools/checks/all.js [http://localhost:8801] [plans|front|zoom|labels|taps|still|pinch|regions|story]...
   and one of:
     --smoke            a little of each, in under a minute
     --affected[=main]  what the changes since then can have touched, in a few minutes. Not instead of all of them before anything goes up
     --failed           those that failed last time
     --resume           those that had not passed when the last run stopped; if anything has changed since, all of them
     --list             what would be run, and nothing else
   --clock=real and --plans=fresh run them as a reader would wait for them (over an hour), --record=folder keeps what was measured: see lib.js, and equal.js to compare.
   What came of each is written down as it is done: how long it took, what it counted, what failed and how to see just that again. The last line but one says where. */
const {spawn,execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),{createHash}=require('crypto');
const argv=process.argv.slice(2),opt=Object.fromEntries(argv.filter(a=>a.startsWith('--')).map(a=>{const i=a.indexOf('=');return i<0?[a.slice(2),'1']:[a.slice(2,i),a.slice(i+1)]})),[origin='http://localhost:8801',...only]=argv.filter(a=>!a.startsWith('--'));
const WIDE='1440x900',PHONE='390x844',SMALL='320x640',SIZES=[PHONE,SMALL,WIDE],parts=n=>[...Array(n).keys()].map(i=>`${i}/${n}`),FAMED=['Côte d’Azur','Kansai','Peru'],sha=s=>createHash('sha256').update(s).digest('hex');
const everything=()=>{const jobs=[],add=(...j)=>jobs.push(j.map(String));
  for(const s of SIZES)add('plans',s);
  for(const s of SIZES){
    for(const p of parts(2))for(const R of [9600,7300,5200,4200,3560])add('labels',s,R,p);for(const p of parts(4))add('labels',s,'700,1300,2000,2900',p);
    for(const p of parts(4))for(const R of [9600,5200,3560,'visit'])add('taps',s,R,p);for(const p of parts(8))add('taps',s,'far',p);
    for(const how of ['live','soft','still','plain'])add('front',s,how);for(const [i,c] of ['light','dark','forced','dark'].entries())add('zoom',s,'soft',c,`${i}/4`);add('zoom',s,'still','dark');add('zoom',s,'live','light','0/4');add('regions',s);add('fans',s,15);for(const r of FAMED)add('still',s,r);
  }
  add('labels','1920x1080','3560,4200','0/2'); // the names of a wider screen are worked out with other room
  for(const s of [PHONE,SMALL]){add('story',s);for(const r of FAMED)add('pinch',s,r)}
  return jobs};
const smoke=()=>[['labels',SMALL,'3560','0/2'],['labels',PHONE,'9600','1/2'],['labels',WIDE,'700,1300,2000,2900','0/4'],['taps',PHONE,'5200','0/4'],['taps',SMALL,'visit','0/4'],['taps',WIDE,'3560','1/4'],['regions',SMALL],['regions',WIDE],['front',PHONE,'soft','1'],['story',PHONE]];
/* What was changed, and who has to look at it again. */
function affected(base){const git=(...a)=>execFileSync('git',a,{cwd:path.join(__dirname,'../..'),encoding:'utf8',maxBuffer:1e8}),files=[...git('diff','--name-only',base).split('\n'),...git('ls-files','--others','--exclude-standard').split('\n')].filter(Boolean),jobs=smoke(),why=[],has=r=>files.some(f=>r.test(f));
  const list=h=>new Map([...h.matchAll(/<li data-at="([^"]*)"([^>]*)>([^<]*)<\/li>/g)].map(([,at,more,name])=>[name.replace(/&amp;/g,'&').trim(),[at,more]])),was=list(git('show',base+':travel/index.html')),is=list(fs.readFileSync(path.join(__dirname,'../../travel/index.html'),'utf8'));
  const moved=[...new Set([...was.keys(),...is.keys()])].filter(n=>String(was.get(n))!==String(is.get(n)));
  if(moved.length){const at=n=>(is.get(n)||was.get(n))[0].split(',').map(Number),near=[...is.keys()].filter(n=>moved.some(m=>{const [a,b]=at(n),[c,d]=at(m);return Math.hypot(a-c,(b-d)*Math.cos(a*Math.PI/180))<(moved.length>6?2.5:5)}));why.push(`${moved.length} places changed: they and their neighbours, ${near.length} in all`);
    for(const s of SIZES){jobs.push(['plans',s],['regions',s]);for(const R of ['9600,7300,5200','4200,3560','700,1300,2000,2900'])jobs.push(['labels',s,R,'0/1','--near='+near.join('|')]);for(const R of ['9600','5200','3560','visit'])jobs.push(['taps',s,R,'0/1','--near='+near.join('|')])}}
  if(has(/travel\/assets\/(journal|names|sketches)-\d+\.js/)){why.push('the globe’s own scripts: every size, a part of each check');for(const s of SIZES){jobs.push(['plans',s],['regions',s],['front',s,'live','1'],['zoom',s,'soft','light','0/4'],['still',s,'Kansai'],['labels',s,'9600','0/2'],['labels',s,'4200','1/2'],['labels',s,'3560','0/2'],['labels',s,'700,1300,2000,2900',s===WIDE?'0/4':'2/4'],['taps',s,'3560',s===WIDE?'1/4':'2/4'],['taps',s,'visit','1/4'],['taps',s,'far','3/8'])}jobs.push(['pinch',PHONE,'Kansai'],['fans',PHONE,'15']);if(has(/names-\d+\.js/))jobs.push(['labels','1920x1080','3560,4200','0/2'])}
  const lines=files.filter(f=>/^(travel|andreative)\/.*index\.html$/.test(f)).some(f=>{let d='x';try{d=git('diff','-U0',base,'--',f)||'+'+f}catch(e){}return d.split('\n').some(l=>/^[+-](?![+-]{2})/.test(l)&&!/<script src=|<li data-at=|class="pin/.test(l)&&l.length>1)}); // a new number for the script, or a place in the atlas, is not a change to the page itself
  if(lines||has(/^travel\/.*\.css$|^andreative\/(?!.*index\.html$)/)){why.push('pages or styles');for(const s of SIZES)for(const how of ['live','soft','still','plain'])jobs.push(['front',s,how,'1']);jobs.push(['story',PHONE],['story',SMALL])}
  for(const k of new Set(files.map(f=>/^tools\/checks\/(\w+)\.js$/.exec(f)?.[1]).filter(Boolean))){const own=everything().filter(j=>j[0]===k);if(own.length){why.push(`the check ${k} itself`);for(const s of [PHONE,SMALL,WIDE]){const j=everything().find(j=>j[0]===k&&j[1]===s);if(j&&!jobs.some(q=>q[0]===k&&q[1]===s))jobs.push(j)}}}
  console.log(`  since ${base}: ${why.join('; ')||'nothing that the checks look at'}`);return jobs}

(async()=>{
  const keep=path.join(os.tmpdir(),'andreative-checks',sha(origin).slice(0,10));fs.mkdirSync(keep,{recursive:true});const book=opt.out||path.join(keep,'last.json');let last=null;try{last=JSON.parse(fs.readFileSync(book,'utf8'))}catch(e){}
  /* What is being checked, to the letter: the pages, everything they bring, and the checks. */
  const get=async u=>{const r=await fetch(new URL(u,origin));if(!r.ok)throw Error(`${u}: ${r.status}`);return r.text()},seen=new Map(),look=async u=>{if(seen.has(u))return;seen.set(u,'');const t=await get(u);seen.set(u,sha(t.replace(/<!--.*?-->/gs,'')));for(const [m] of t.matchAll(/\/travel\/assets\/(?:journal|names|sketches)-\d+\.(?:js|css)/g))await look(m)};
  let of;try{for(const u of ['/travel/','/travel/thirteen-hours/','/about/'])await look(u)}catch(e){console.log(`  nothing to check at ${origin}: ${e.message}`);process.exit(1)}
  of=sha(JSON.stringify([...seen].sort())+fs.readdirSync(__dirname).filter(f=>/\.js$/.test(f)).sort().map(f=>sha(fs.readFileSync(path.join(__dirname,f)))).join());
  const id=j=>j.join(' '),pass=argv.filter(a=>/^--(clock|plans)=/.test(a));
  let jobs=opt.smoke?smoke():opt.affected?affected(opt.affected==='1'?'origin/main':opt.affected):everything();jobs=jobs.filter((j,i)=>(!only.length||only.includes(j[0]))&&jobs.findIndex(k=>id(k)===id(j))===i);let before=[];
  if(opt.failed){if(!last)return console.log('  no run to go by'),process.exit(1);jobs=last.jobs.filter(j=>j.status==='failed').map(j=>j.args)}
  if(opt.resume&&last){if(last.of===of&&last.pass===id(pass)){const done=new Map(last.jobs.filter(j=>j.status==='ok').map(j=>[id(j.args),j]));jobs=last.jobs.map(j=>j.args);before=jobs.filter(j=>done.has(id(j))).map(j=>done.get(id(j)));jobs=jobs.filter(j=>!done.has(id(j)))}else console.log('  the site, the checks or the way of running them changed since: all of them, then')}
  if(opt.list){jobs.forEach(j=>console.log(id(j)));return console.log(`${jobs.length} checks`)}
  const M={origin,of,pass:id(pass),mode:['smoke','affected','failed','resume'].find(k=>opt[k])||(only.length?only.join():'all'),files:Object.fromEntries(seen),at:new Date().toISOString(),cpus:os.cpus().length,done:false,jobs:[...before,...jobs.map(args=>({args,status:'waiting'}))]},save=()=>{fs.writeFileSync(book+'~',JSON.stringify(M,null,1));fs.renameSync(book+'~',book)};save();if(opt.record)fs.mkdirSync(opt.record,{recursive:true});
  /* Those that watch every frame go last and by themselves, six at a time on four processors: each needs a third of one, and says so if it has not seen enough frames to tell; it is then run once more by itself. The others are of two kinds, those that compute and those that mostly wait (zoom, front, story), and on four processors three of the one and two of the other run side by side for as long as there are both, or three and three while there is more waiting left to do. Whoever needs the spots for the names waits until they have been found once for that size. */
  const start=Date.now(),most=+(opt.jobs||4),timed=j=>['still','pinch','fans'].includes(j.args[0]),idle=j=>['zoom','front','story'].includes(j.args[0]),lanes=Math.round(most*1.5),todo=M.jobs.filter(j=>j.status==='waiting'),took=new Map((last?.jobs||[]).filter(j=>j.ms).map(j=>[id(j.args),j.ms])),guess=j=>took.get(id(j.args))||({plans:9e4,zoom:32e3,front:3e4,still:25e3,pinch:25e3}[j.args[0]]||(/far|700,/.test(id(j.args))?2e4:8e3)),byTime=L=>L.sort((a,b)=>(b.args[0]==='plans')-(a.args[0]==='plans')||guess(b)-guess(a)),queue=[...byTime(todo.filter(j=>!timed(j))),...byTime(todo.filter(timed))],finding=new Set(todo.filter(j=>j.args[0]==='plans').map(j=>j.args[1]));let running=0,slow=0,alone=null,waiting=0,tmp=0;
  const free=j=>j.args[0]==='plans'||['front','story'].includes(j.args[0])||!finding.has(j.args[1]);
  const room=j=>(running-waiting)+waiting*.6+(idle(j)?.6:1)<=most+.01;
  await new Promise(end=>{const next=()=>{for(;;){const i=queue.findIndex(j=>alone?false:j.alone?running===0&&queue.every(q=>q.alone):timed(j)?running-slow===0&&slow<lanes&&!queue.some(q=>!timed(q)):slow===0&&room(j)&&free(j));if(i<0)break;const [j]=queue.splice(i,1),[file,...rest]=j.args;running++;if(j.alone)alone=j;if(idle(j))waiting++;if(timed(j))slow++;
      const t0=Date.now(),note=path.join(keep,`job-${process.pid}-${tmp++}.json`),extra=opt.record&&['labels','taps','regions'].includes(file)?[`--record=${path.join(opt.record,id(j.args).replace(/[^\w.]+/g,'_').slice(0,90)+'.json')}`]:[];let text='';
      const p=spawn(process.execPath,[path.join(__dirname,file+'.js'),origin,...rest,...pass,...extra],{env:{...process.env,CHECKS_REPORT:note}}),stop=setTimeout(()=>{text+='  stopped: no answer in 20 minutes\n';p.kill('SIGKILL')},12e5);p.stdout.on('data',d=>text+=d);p.stderr.on('data',d=>text+=d);
      p.on('close',code=>{clearTimeout(stop);running--;if(idle(j))waiting--;if(timed(j))slow--;if(file==='plans')finding.delete(j.args[1]);if(alone===j)alone=null;let r={};try{r=JSON.parse(fs.readFileSync(note,'utf8'));fs.unlinkSync(note)}catch(e){}Object.assign(j,{status:code?'failed':'ok',ms:Date.now()-t0,clock:r.clock,plans:r.plans,counts:r.counts,...(code?{fails:r.fails,stopped:r.stopped||(r.name?undefined:text.slice(-400)),again:r.repro?.length?[...new Set(r.repro)]:[`node tools/checks/${file}.js ${[origin,...rest].map(a=>/[^\w./:=,-]/.test(a)?JSON.stringify(a):a).join(' ')}`]}:{})});if(code&&timed(j)&&!j.alone&&(r.fails||[]).some(f=>/too busy to tell/.test(f))){text+='  once more at the end, by itself\n';j.alone=true;j.status='waiting';queue.push(j)}save();process.stdout.write(text);next()})}
    if(!running&&!queue.length)end()};next()});
  const ran=M.jobs.filter(j=>todo.includes(j)),bad=M.jobs.filter(j=>j.status!=='ok'),sum={};for(const j of ran){const k=sum[j.args[0]]??={checks:0,s:0};k.checks++;k.s+=j.ms/1000}
  M.done=true;M.ms=Date.now()-start;save();console.log('  '+Object.entries(sum).map(([k,v])=>`${k} ${v.checks} in ${Math.round(v.s)} s`).join(', '));
  for(const j of bad)console.log(`  FAILED ${id(j.args)}\n    again: ${(j.again||[]).slice(0,2).join('\n    again: ')}`);if(before.length)console.log(`  ${before.length} had passed before`);
  console.log(`  written down in ${book}\n${ran.length} of ${todo.length} checks run in ${Math.round(M.ms/1000)} s, ${bad.length} failed`);process.exit(bad.length?1:0);
})();
