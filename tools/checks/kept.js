/* The spots for the names at the closest take a worker 10 to 25 seconds to find, and come out the same for the same input. So they are found once and kept, in the folder for temporary files, and handed to the
   next page that asks for just the same: same worker script with every file it brings in (what is in them, not the number in their names: a file that was only numbered anew is the same file), same screen, places and widths of names, to the last digit, and same browser. What is kept is where names go, never whether a check passed: every
   check looks at its page afresh. Anything about a kept file that is not as it was written, and it is worked out anew. plans.js finds them for real, for every size, in every run, and compares. */
const fs=require('fs'),path=require('path'),os=require('os'),{createHash}=require('crypto');
const dir=process.env.CHECKS_KEEP||path.join(os.tmpdir(),'andreative-checks','plans'),sha=s=>createHash('sha256').update(s).digest('hex');
const file=(key,d=dir)=>path.join(d,key+'.json'),plain=t=>t.replace(/\b(journal|names|sketches|place)-\d+(?=\.js\b)/g,'$1-N'),keyOf=(script,input,browser)=>sha([plain(script),input,browser,process.arch].join('\0'));
function read(key,input,from){try{const {sum,data,of}=JSON.parse(fs.readFileSync(file(key,from),'utf8')),d=JSON.parse(data),q=JSON.parse(input);return sum===sha(key+data)&&of===sha(input)&&d.fit===q.fit&&d.sets.length===2&&d.sets.every(S=>S.length===q.L.length)?data:null}catch(e){return null}}
function write(key,input,data){fs.mkdirSync(dir,{recursive:true});const t=file(key)+'.'+process.pid;fs.writeFileSync(t,JSON.stringify({sum:sha(key+data),of:sha(input),data}));fs.renameSync(t,file(key))}
/* The text of a worker, and of whatever it brings in with importScripts, and they in turn: a change in any of them is a change of the worker. */
async function whole(url,get,seen=new Set()){if(seen.has(url))return '';seen.add(url);const text=await get(url),out=[text];
  for(const [,list] of text.matchAll(/\bimportScripts\(([^)]*)\)/g)){const files=[...list.matchAll(/(['"`])(.+?)\1/g)].map(m=>m[2]);if(!files.length)throw Error(`cannot tell what ${url} brings in: importScripts(${list})`);for(const f of files){const u=new URL(f,url).href;out.push(u.replace(/^\w+:\/\/[^/]*/,''),await whole(u,get,seen))}}
  return out.join('\0')}
/* how: 'keep' uses what is kept, or keeps what it finds; 'fresh' always finds it, and keeps it; 'off' leaves the page alone */
async function install(page,how,version,log={}){
  if(how==='off')return log;const scripts=new Map();log.fresh=log.kept=0;log.keys=[];
  const script=async url=>{if(!scripts.has(url))scripts.set(url,await whole(url,async u=>{const r=await page.context().request.get(u);if(!r.ok())throw Error(`${u}: ${r.status()}`);return r.text()}));return scripts.get(url)};
  await page.exposeFunction('__plans',async(url,input,data)=>{const key=keyOf(await script(url),input,version);
    if(data){log.fresh++;if(!log.keys.includes(key))log.keys.push(key);log.before=read(key,input);log.input=input;write(key,input,data);return null}
    const got=how==='keep'?read(key,input):null;if(got){log.kept++;if(!log.keys.includes(key))log.keys.push(key);log.input=input}return got});
  await page.addInitScript(()=>{const Real=window.Worker,same=(a,b)=>Object.is(a,b)||a&&b&&typeof a==='object'&&typeof b==='object'&&[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>same(a[k],b[k]));
    window.Worker=class extends Real{constructor(url,...a){super(url,...a);this.src=new URL(url,location.href).href;super.addEventListener('message',e=>{const s=JSON.stringify(e.data);if(same(JSON.parse(s),e.data))__plans(this.src,this.asked,s)})}
      postMessage(m,...a){const input=this.asked=JSON.stringify(m);__plans(this.src,input).then(s=>{if(this.asked!==input)return;if(s)this.onmessage?.({data:JSON.parse(s)});else super.postMessage(m,...a)})}}});
  return log}
module.exports={install,whole,read,write,keyOf,plain,dir};
