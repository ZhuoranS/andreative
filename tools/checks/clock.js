/* One clock that only moves when told to, for a page with the globe on it (this function runs in the page). Frames come 16 ms apart, and every seventh 33, as on a busy machine; what the page
   has asked for with a timer, or for the next frame, is called when its time has come and in that order. Nothing fades or slides: a name is up or it is not. Used by same.js, and by the checks that only look at
   how things come to rest: what would be seconds of waiting is then a moment's work. Checks that are about the frames themselves (still.js, pinch.js) keep the real one. */
module.exports=async function clock(){
  const frame=requestAnimationFrame.bind(window),real=performance.now.bind(performance);
  const style=document.createElement('style');style.textContent='*{transition:none!important;animation:none!important}';document.head.append(style);Element.prototype.animate=function(){this.hopped=(this.hopped||0)+1;return {}};
  let now=Math.ceil(real()/1e6)*1e6,due=[],id=1e6,n=0;performance.now=()=>now;const day=Date.UTC(2027,0,1,12);Date.now=()=>day+now;Object.defineProperty(Event.prototype,'timeStamp',{get:()=>now});
  const later=(f,t,args=[])=>{due.push({id:++id,at:now+Math.max(0,t||0),f:()=>f(...args)});return id};
  window.setTimeout=(f,t,...a)=>later(f,t,a);window.clearTimeout=window.cancelAnimationFrame=k=>{due=due.filter(d=>d.id!==k)};
  window.requestAnimationFrame=f=>{due.push({id:++id,frame:true,f:()=>f(now)});return id};window.requestIdleCallback=f=>later(f,1);
  for(let i=0;i<3;i++)await new Promise(frame); // whatever was still waiting for the real clock
  const tick=async i=>{now+=i%7===3?33:16;const go=due.filter(d=>d.frame||d.at<=now);due=due.filter(d=>!go.includes(d));for(const d of go)d.f();await null};
  const run=async ms=>{const end=now+ms;while(now<end)await tick(n++)};
  /* Until two looks in a row find the same and nothing is moving. False if that has not come about in "most" milliseconds. */
  const settle=async(most=7000)=>{const N=__night,t=now;let was='';for(;;){const is=(innerWidth<900||!N.marks?N.claims():N.marks()).sig;if(is===was&&!N.busy)return true;if(now-t>most)return false;was=is;await run(N.cam.R<7000?450:200)}};
  return {tick,run,settle,get now(){return now}};
};
