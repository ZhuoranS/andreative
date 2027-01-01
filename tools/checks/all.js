/* Every check, four at a time, in about an hour. Start a server first: python3 tools/checks/serve.py
     node tools/checks/all.js [http://localhost:8801] [front|zoom|labels|taps|still|pinch|regions|story]... */
const {spawn}=require('child_process'),path=require('path'),[origin='http://localhost:8801',...only]=process.argv.slice(2);
const jobs=[],add=(file,...args)=>{if(!only.length||only.includes(file))jobs.push([file,origin,...args])};
const WIDE='1440x900',PHONE='390x844',SMALL='320x640',parts=n=>[...Array(n).keys()].map(i=>`${i}/${n}`),FAMED=['Côte d’Azur','Kansai','Peru'];
for(const s of [PHONE,SMALL,WIDE]){
  for(const p of parts(2))for(const R of [9600,7300,5200,4200,3560])add('labels',s,R,p);for(const p of parts(4))add('labels',s,'700,1300,2000,2900',p);
  for(const p of parts(4))for(const R of [9600,5200,3560,'visit'])add('taps',s,R,p);for(const p of parts(8))add('taps',s,'far',p);
  for(const how of ['live','soft','still','plain'])add('front',s,how);for(const [i,c] of ['light','dark','forced','dark'].entries())add('zoom',s,'soft',c,`${i}/4`);add('zoom',s,'still','dark');add('zoom',s,'live','light','0/4');add('regions',s);for(const r of FAMED)add('still',s,r);
}
for(const s of [PHONE,SMALL]){add('story',s);for(const r of FAMED)add('pinch',s,r)}
let failed=0,done=0;const all=jobs.length,start=Date.now();
/* Those that watch every frame go last and two at a time: on a busy machine the frames are too far apart to see much. */
const timed=j=>['still','pinch'].includes(j[0]),queue=[...jobs.filter(j=>!timed(j)),...jobs.filter(timed)];let running=0;
const next=()=>{while(queue.length&&running<(timed(queue[0])?2:4)){const [file,...args]=queue.shift();running++;let text='';const p=spawn(process.execPath,[path.join(__dirname,file+'.js'),...args.map(String)]);
    p.stdout.on('data',d=>text+=d);p.stderr.on('data',d=>text+=d);p.on('close',code=>{running--;done++;if(code)failed++;process.stdout.write(text);next()})}
  if(!running&&!queue.length){console.log(`${done} of ${all} checks run in ${Math.round((Date.now()-start)/1000)} s, ${failed} failed`);process.exit(failed?1:0)}};
next();
