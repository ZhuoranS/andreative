/* A browser that stays. labels, taps and known are a hundred and thirty checks, and to start a browser for each took as long as many of them did. This runs beside all.js, one for each of its lanes, and does one check after the
   other in the browser it has. Each still has a page of its own, opened anew, and goes to its own views in its own order, as it does by itself: nothing a page remembers, or that went wrong on it, goes on to the next check.
   What comes back is what the check would have said and written down by itself. */
const fs=require('fs'),CHECKS={labels:require('./labels.js'),taps:require('./taps.js'),known:require('./known.js')};
module.exports={CHECKS};
if(require.main===module){const {open,places,size,now,again,args:[origin]}=require('./lib.js'),{visit}=require('./views.js');let work=Promise.resolve();
  const check=async([file,...args],to)=>{const t0=Date.now(),c=CHECKS[file],name=c.name(args),fails=[],repro=[],views=[];let text='',page,J,why;const fail=(s,at)=>{fails.push(s);if(at)repro.push(again(at,file,[origin,...args]));if(fails.length<=12)text+='  '+s+'\n'};
    try{page=await open(origin,'/travel/',size(args[0]),{still:true});J=c.judge(args,fail,v=>views.push(v),page.context().browser().version());await visit(page,c.views(args,await places(page),fail),c.asks,args[0],J.one);J.end();text+=J.line()+'\n';for(const e of page.errs)fail('error on the page: '+e);if(!J.T.views)throw Error('it looked at nothing')}
    catch(e){why=e.message.slice(0,300);text+=`  stopped: ${why}\n`;if(now.at)repro.push(again(now.at,file,[origin,...args]))}
    const {fresh=0,kept=0,keys=[]}=page?.plans||{};await page?.context().close().catch(()=>{});now.at=null;if(to)fs.writeFileSync(to,JSON.stringify({name,views}));const n=why?-1:fails.length;
    return {code:n?1:0,text:`${text}${n?'FAILED':'ok'}  ${name}${n>0?`: ${n}`:''}\n`,r:{name,ok:!n,ms:Date.now()-t0,clock:'own',plans:{fresh,kept,keys:keys.map(k=>k.slice(0,12))},counts:J?.T||{},fails,repro,...(why?{stopped:why}:{})}}};
  process.on('message',({args,to})=>{work=work.then(()=>check(args,to)).then(r=>process.send(r),e=>{console.error(e.stack);process.exit(1)})});process.on('disconnect',()=>process.exit())}
