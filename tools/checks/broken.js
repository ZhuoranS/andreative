/* Do the checks notice when something is wrong? And does all.js notice when a check itself is broken off? The site is served once more with one thing spoiled on the way, and the check that is there for it has to say so, in the right words; with nothing spoiled the same
   checks have to pass. To be run when the checks themselves are changed. An older copy of them can be run beside these, to see that both notice the same.
     node broken.js http://localhost:8801 [name,name] [--old=/folder/of/older/checks] */
const http=require('http'),path=require('path'),fs=require('fs'),os=require('os'),{spawn}=require('child_process'),kept=require('./kept.js'),{open,places,args,opt}=require('./lib.js'),{CHECKS:STAY}=require('./shared.js'),{everything}=require('./manifest.js'),[origin,only]=args;
const J=/\/journal-\d+\.js$/,N=/\/names-\d+\.js$/,S=/\/sketches-\d+\.js$/,G=/\/place-\d+\.js$/,css=t=>`\n;document.head.append(Object.assign(document.createElement('style'),{textContent:${JSON.stringify(t)}}));\n`;
const swap=(a,b)=>t=>{if(t.split(a).length!==2)throw Error(`what was to be spoiled is not there once: ${a}`);return t.replace(a,()=>b)},add=b=>t=>t+b;
const hide=name=>add(css(`.mark[aria-label^="${name}"]>span{visibility:hidden!important}`));
/* name, the file and what is done to it, the check (KOBE, BIARRITZ…: the part with just that place), what it has to say, and whether the checks of before the clock can see it at all */
const fixtures=at=>[
  ['names a little too low',J,add(css('.mark:nth-child(2n)>span{translate:0 14px}')),['labels','1440x900','3560',at('Kyoto')],/ x | on the dot of | the line of /],
  ['no heed of what is in the way',G,t=>swap('const meets=(taken,n,b,s,W,low)=>{','const meets=(taken,n,b,s,W,low)=>{return false;')(swap('const bumps=(taken,n,b,s,W,low)=>{','const bumps=(taken,n,b,s,W,low)=>{return 0;')(t)),['labels','1440x900','1300,2000,2900',at('Ferrara')],/ x | on the dot of | the line of /],
  ['a place without a name',J,hide('Kobe'),['labels','390x844','4200',at('Kobe')],/Kobe has no name/],
  ['a place without its drawing',S,t=>{if(!/Kobe/.test(t))throw Error('no Kobe');return t.replace(/Kobe/g,'Kobé')},['labels','390x844','5200',at('Kobe')],/Kobe has no drawing/],
  ['a region short of a drawing',S,t=>t.replace(/Kobe/g,'Kobé'),['regions','390x844'],/drawn, of/],
  ['touch squares six pixels short',J,swap('X<c.box.b&&','X<c.box.b-6&&'),['taps','320x640','5200',at('Kobe')],/of 81 presses lost/],
  ['a mouse on a name means another',J,swap('if(own)best=own.el;else if(on&&','if(own)best=own.el;else if(0&&'),['taps','1440x900','3560',at('Kyoto')],/its name answers with another/],
  ['names that tremble',J,add(css('@keyframes j{50%{translate:3px 0}}.mark>span{animation:j .8s steps(1) infinite}')),['still','390x844','Kansai'],/still: .*px at/],
  ['names that leap',J,add(css('@keyframes j{50%{translate:14px 0}}.mark>span{animation:j .8s steps(1) infinite}')),['pinch','390x844','Peru'],/Peru: .* at \d+(,| \|)/],
  ['names that tremble by our own clock',J,add(css('@keyframes j{50%{translate:3px 0}}.mark>span{animation:j .8s steps(1) infinite}')),['still','320x640','Kansai'],/still: .*px at/,'new only'],
  ['a name that hops while nothing moves',J,add(`;{const f=()=>{const N=window.__night;if(N)for(const n of N.nodes)if(n.named&&/Kobe|Lima/.test(n.name)){n.el.firstElementChild.style.translate=performance.now()%600<300?'0 2px':'';}requestAnimationFrame(f)};f()}`),['still','1440x900','Kansai'],/still: Kobe .*px at/,'new only'],
  ['names that change sides without fading',J,add(css('.mark,.mark *{transition:none!important}')),['pinch','390x844','Côte d’Azur'],/Azur: .* at \d+(,| \|)/,'new only'],
  ['names that leap by a reader’s clock',J,add(css('@keyframes j{50%{translate:14px 0}}.mark>span{animation:j .8s steps(1) infinite}')),['pinch','390x844','Kansai'],/Kansai: .* at \d+(,| \|)/,'new only'],
  ['a place opened without its name',J,hide('Lima'),['zoom','1440x900','soft','light',at('Lima','zoom')],/no name for .*Lima/],
  ['no name on the front page when painted',J,add(`;setInterval(()=>{for(const e of document.querySelectorAll('.pins .pin>span:first-child'))if(/^Doha/.test(e.textContent))e.style.visibility='hidden'},50);`),['front','390x844','live','1'],/Doha has no name/,'new only'],
  ['names that take far too long to come',J,add(css('.mark span{transition-duration:30s!important}')),['zoom','390x844','live','light','0/4'],/no name/,'new only'],
  ['no name on the front page',J,add(`;setInterval(()=>{for(const e of document.querySelectorAll('.pins .pin>span:first-child'))if(/^Doha/.test(e.textContent))e.style.visibility='hidden'},50);`),['front','390x844','soft','1'],/Doha has no name/],
  ['a story’s towns out of reach',J,add(css('#pins .pin span{pointer-events:none}#pins .pin::before,#pins .pin::after{display:none!important}')),['story','390x844'],/stop \d+: /],
  ['a crowd with no end to the thinking',G,swap('const EXACT=7,','const EXACT=30,'),['fans','1440x900','13'],/a frame of \d+ ms/,'new only'],
  ['a place of Florida without its name',J,hide('Tampa'),['known','320x640','florida'],/gone: Tampa /,'new only'],
  ['a neighbour of Saint-Émilion without its name',J,hide('Sarlat'),['known','2560x1300','emilion'],/gone: .*Sarlat /,'new only'],
  ['a plan that never lets go of a name',G,swap('||P.leaving){','||0){'),['place'],/the plan is given up: up is null/,'new only'],
  ['a name that comes and goes for ever',J,swap('if(back)spots=spots.filter(','if(0)spots=spots.filter('),['labels','1440x900','2900','1/4','--case=Espelette','--lead=3'],/did not come to rest/,'new only'],
];
/* all.js, with a stand-in for one of its checks: only one that went through to its end may count as passed. */
const DONE=`require('fs').writeFileSync(process.env.CHECKS_REPORT,JSON.stringify({name:'x',ok:true}));`,runner=[
  ['a check that is killed',`setTimeout(()=>process.kill(process.pid,'SIGKILL'),50);`,/stopped: killed \(SIGKILL\)/],
  ['a check that is killed after it said ok',`${DONE}console.log('ok  x');setTimeout(()=>process.kill(process.pid,'SIGTERM'),50);`,/stopped: killed \(SIGTERM\)/],
  ['a check that ends without a word',``,/never said that it was done/],
  ['a check that says ok and wrote nothing down',`console.log('ok  x');`,/never said that it was done/],
  ['a check that wrote it down and never said ok',DONE,/did not say "ok"/],
  ['a check that fails with 0',`${DONE}console.log('FAILED  x');`,/did not say "ok"/],
  ['a check that passes',`${DONE}console.log('ok  x');`,null],
  /* The same for the browsers that stay (shared.js): here it is what goes to the views that is stood in for. */
  ['a browser that stays, and is killed',`module.exports={visit:async()=>{process.kill(process.pid,'SIGKILL');await new Promise(()=>{})},alone:()=>async()=>{}};`,/by itself it passes; in a browser that stays it did not: killed \(SIGKILL\)/,'views'],
  ['a check in a browser that stays, and looks at nothing',`module.exports={visit:async()=>{},alone:()=>async()=>{}};`,/by itself it passes; in a browser that stays it did not: it looked at nothing/,'views'],
  ['a check that fails in a browser that stays, and not by itself',`module.exports={visit:async(p,V,a,w,one)=>{for(const v of V)one(v,{bad:['a x b'],seen:[],names:0,drawings:0,named:true,drawn:true,n:1,edge:0,twins:0,own1:[],out:['a x b']})},alone:()=>async()=>{}};`,/by itself it passes; in a browser that stays it did not: .*a x b/,'views']];
const stood=async([name,text,says,file='regions'],dir)=>{const own=fs.mkdtempSync(path.join(os.tmpdir(),'runner-'));for(const f of fs.readdirSync(dir).filter(f=>/\.js(on)?$/.test(f)))fs.copyFileSync(path.join(dir,f),path.join(own,f));fs.writeFileSync(path.join(own,file+'.js'),text);
  const {code,out}=await new Promise(done=>{let out='';const p=spawn(process.execPath,[path.join(own,'all.js'),origin,'--smoke',file==='views'?'labels':file,`--out=${own}/last.json`]);p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('close',code=>done({code,out}))});
  const jobs=JSON.parse(fs.readFileSync(own+'/last.json','utf8')).jobs;fs.rmSync(own,{recursive:true});const fine=says?code===1&&says.test(out)&&jobs.every(j=>j.status==='failed'):code===0&&jobs.every(j=>j.status==='ok');return [fine,`all.js, ${name}: ${code?'fails':'passes'}`,out]};
/* A worker is known by all it brings in: two that differ only there are not the same. */
const brought=async()=>{const site=g=>async u=>({'http://x/a.js':`importScripts('/g.js');1`,'http://x/g.js':`importScripts("/h.js")`,'http://x/h.js':g})[u],key=async g=>kept.keyOf(await kept.whole('http://x/a.js',site(g)),'{}','v');let odd='';try{await kept.whole('http://x/a.js',async()=>'importScripts(more)')}catch(e){odd=e.message}
  const named=(n,g)=>kept.whole(`http://x/names-${n}.js`,async u=>u.includes('place')?g:`importScripts('/place-${n}.js');1`).then(t=>kept.keyOf(t,'{}','v'));
  return [await key('2')!==await key('3')&&await key('2')===await key('2')&&/cannot tell/.test(odd)&&await named(4,'a')===await named(5,'a')&&await named(4,'a')!==await named(4,'b'),'kept plans, a file the worker brings in is changed: they are found anew, and not if it is only numbered anew','']};
/* The books of eight machines, and what can go wrong with them: each has to be a failure, and for its own reason. */
const counted=()=>{const {deal,id}=require('./manifest.js'),{tally}=require('./tally.js'),{PIN}=require('./browser.js'),n=8,parts=deal(n),books=()=>parts.map((p,k)=>({shard:`${k+1}/${n}`,done:true,commit:'c',of:'s',pass:'',browser:{version:PIN.chrome,letters:'as they are'},jobs:p.map(args=>({args,status:'ok',ms:9}))}));
  const same=JSON.stringify(parts)===JSON.stringify(deal(n)),whole=[1,2,5,8,12].every(n=>{const L=deal(n).flat().map(id);return L.length===everything().length&&new Set(L).size===L.length});
  return [[same&&whole,'the parts, for 1 to 12 machines: every check is in one of them, and only one',''],...[
    ['nothing wrong',()=>{},null],['a check is missing',B=>{B[2].jobs.pop()},/^missing, 1: /],['a check was done by two',B=>{B[3].jobs.push(B[4].jobs[0])},/^done more than once, 1: .*\(4\/8, 5\/8\)/],['a check was done twice by one',B=>{B[3].jobs.push(B[3].jobs[0])},/^done more than once, 1: /],
    ['a check nobody knows',B=>{B[0].jobs.push({args:['labels','1x1'],status:'ok',ms:9})},/^not on the list, 1: labels 1x1/],['a check failed',B=>{B[5].jobs[1].status='failed'},/^failed, 1: /],['a check was never begun',B=>{B[5].jobs[1].status='waiting'},/^missing, 1: /],['two checks changed places',B=>{[B[0].jobs[0],B[1].jobs[0]]=[B[1].jobs[0],B[0].jobs[0]]},/whose it is not/],
    ['no book of one machine',B=>{B.splice(6,1)},/^no book of 7\/8/],['two books of one machine',B=>{B.push(B[6])},/^2 books of 7\/8/],['a book that was broken off',B=>{B[1].done=false},/did not go through to its end/],['no books at all',B=>{B.length=0},/^missing, \d+: /],
    ['another browser',B=>{B[1].browser.version='153.0.8010.12'},/^2\/8: Chrome 153/],['letters rounded to pixels',B=>{B[1].browser.letters='rounded'},/^2\/8: its letters are rounded/],['another commit',B=>{B[1].commit='d'},/^2\/8: looked at d/],['another site',B=>{B[1].of='t'},/^2\/8: not the same site/],['a machine that failed',B=>'failure',/^the machines did not all end well/]
  ].map(([name,spoil,says])=>{const B=books(),result=spoil(B),r=tally(B,{of:n,commit:'c',...(result==='failure'?{result}:{})});return [says?!r.good&&r.bad.some(b=>says.test(b)):r.good&&!r.bad.length,`the tally, ${name}: ${r.good?'passes':'fails'}${r.bad[0]?` “${r.bad[0].slice(0,80)}”`:''}`,r.bad.join(' | ')]})]};
(async()=>{
  if(only==='tally'){const L=counted();for(const [ok,what,out] of L)console.log(`  ${ok?'':'WRONG: '}${what}${ok?'':'\n'+out.slice(0,600)}`);const n=L.filter(l=>!l[0]).length;console.log(`${n?'FAILED':'ok'}  broken tally`);process.exit(n?1:0)}
  const page=await open(origin,'/travel/',[1440,900]),all=await places(page),order=await page.evaluate(()=>__night.nodes.flatMap(n=>!n.kids.length||n.whole?[n.name]:[]));await page.context().browser().close();
  const at=(name,how)=>{const L=how?order:all.map(a=>a[0]),i=L.indexOf(name);if(i<0)throw Error('no '+name);return `${i}/${L.length}`};
  const proxy=(file,spoil)=>new Promise(done=>{const s=http.createServer(async(q,r)=>{try{const a=await fetch(origin+q.url),type=a.headers.get('content-type')||'';let body=Buffer.from(await a.arrayBuffer());if(spoil&&a.ok&&file.test(q.url.split('?')[0])){body=Buffer.from(spoil(body.toString()));s.spoiled=true}r.writeHead(a.status,{'content-type':type,'cache-control':'no-store'});r.end(body)}catch(e){s.why=e.message;r.writeHead(500);r.end()}}).listen(0,'127.0.0.1',()=>done(s))});
  /* labels, taps and known are done by all.js in a browser that stays, and then by themselves: the fault has to be seen both times. */
  const twice=async(base,job,says)=>{const own=fs.mkdtempSync(path.join(os.tmpdir(),'twice-')),{code,out}=await new Promise(done=>{let out='';const p=spawn(process.execPath,[path.join(__dirname,'all.js'),base,'--these='+JSON.stringify([job]),`--out=${own}/last.json`]);p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('close',code=>done({code,out}))}),[j]=JSON.parse(fs.readFileSync(own+'/last.json','utf8')).jobs,all=q=>[q?.stopped,...(q?.fails||[])].filter(Boolean).join('\n');
    fs.rmSync(own,{recursive:true});return {code:code&&(!says||says.test(all(j.shared))&&says.test(all(j))&&!j.onlyThere)?1:code?2:0,out}};
  const check=(dir,base,[file,...rest])=>new Promise(done=>{let out='';const p=spawn(process.execPath,[path.join(dir,file+'.js'),base,...rest]);p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('close',code=>done({code,out}))});
  const list=fixtures(at).filter(f=>!only||only.split(',').includes(f[0])),jobs=[],sets=[['these',__dirname],...(opt.old?[['the older',path.resolve(opt.old)]]:[])];let wrong=0;
  for(const [who,dir] of sets)for(const f of list){if(who!=='these'&&f[5])continue;jobs.push([who,dir,f,true]);if(!jobs.some(j=>!j[3]&&j[0]===who&&String(j[2][3])===String(f[3])))jobs.push([who,dir,f,false])}
  const work=async()=>{for(let j;j=jobs.shift();){const [who,dir,[name,file,spoil,job,says],bad]=j,s=await proxy(file,bad&&spoil),at1=`http://127.0.0.1:${s.address().port}`,{code,out}=await(dir===__dirname&&STAY[job[0]]&&!job.some(a=>a.startsWith('--'))?twice(at1,job,bad&&says):check(dir,at1,job));s.close();
    const fine=!s.why&&(bad?s.spoiled&&code===1&&says.test(out):code===0),line=out.split('\n').find(l=>bad?says.test(l):/stopped|FAILED/.test(l))||'';if(!fine)wrong++;
    console.log(`  ${fine?'':'WRONG: '}${who} checks, ${bad?name:'nothing spoiled'}: ${job.slice(0,3).join(' ')} ${code?'fails':'passes'}${s.why?' ('+s.why+')':''}${line?' “'+line.trim().slice(0,110)+'”':''}${fine?'':'\n'+out.slice(0,500)}`)}};
  await Promise.all([1,2,3,4].map(work));const more=only?[]:[await brought(),...counted(),...await Promise.all(runner.map(r=>stood(r,__dirname)))];if(opt.old&&!only)for(const r of runner){const [ok,what,out]=await stood(r,path.resolve(opt.old));console.log(`  the older ${what}${ok?'':', and should not'}`)}
  for(const [ok,what,out] of more){if(!ok)wrong++;console.log(`  ${ok?'':'WRONG: '}${what}${ok?'':'\n'+out.slice(0,600)}`)}console.log(`${wrong?'FAILED':'ok'}  broken: ${list.length+more.filter(m=>!/that passes|nothing wrong|^the parts/.test(m[1])).length} things spoiled${wrong?': '+wrong:''}`);process.exit(wrong?1:0);
})().catch(e=>{console.log('  stopped: '+e.message+'\nFAILED  broken');process.exit(1)});
