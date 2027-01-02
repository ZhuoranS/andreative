/* Where names go, asked without a browser: place-*.js is given a mark and its surroundings, and its answers are compared with what they should be. It also has to leave what it is given as it was.
     node place.js http://localhost:8801 */
const vm=require('vm'),{run,args,count}=require('./lib.js'),[origin]=args;
run('place',async fail=>{
  const get=async u=>{const r=await fetch(new URL(u,origin));if(!r.ok)throw Error(`${u}: ${r.status}`);return r.text()},file=/\/travel\/assets\/place-\d+\.js/.exec(await get('/travel/'))?.[0];if(!file)throw Error('the page brings no place-*.js');
  const self={};vm.runInNewContext(await get(file),{self,Math,Object});const P=self.Place;let n=0;
  const still=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);Object.values(o).forEach(still)}return o},plain=o=>JSON.parse(JSON.stringify(o)),
    is=(what,got,want)=>{n++;const a=plain(got),off=Object.keys(want).filter(k=>JSON.stringify(a[k])!==JSON.stringify(want[k]));if(off.length)fail(`${what}: ${off.map(k=>`${k} is ${JSON.stringify(a[k])}, not ${JSON.stringify(want[k])}`).join(', ')}`)};
  /* planned */
  {const c=still({id:3,l:0,a:10,b:90,t:-9,u:12}),at=(m,c,p)=>P.planned(still({x:100,y:50,o:1,s:1,named:true,spot:3,swap:null,...m}),c,still({now:1000,swap:300,leaving:false,stays:()=>false,seen:()=>1,...p}));
    is('a name in its place',at({},c),{spot:3,settle:false,up:null,wait:false});is('what it fills',at({},c).box,{a:110,b:190,t:41,u:62});
    is('up in another place',at({spot:1},c),{spot:1,swap:{at:1000},up:false,settle:false,wait:true});is('out of sight, not yet long enough',at({spot:1,named:false,swap:{at:701}},c),{spot:1,up:null,settle:false,wait:true});
    is('and then long enough',at({spot:1,named:false,swap:{at:700}},c),{spot:3,swap:null,up:true,settle:true,wait:false});is('not up before',at({spot:null,named:false},c),{spot:3,up:true,settle:true});
    is('half off the screen, up',at({},c,{seen:()=>.5}),{up:false});is('just over half, up',at({},c,{seen:()=>.51}),{up:null});is('just over half, down',at({named:false},c,{seen:()=>.9}),{up:null});
    is('on the far side',at({o:0},c),{spot:null,up:null});is('no place for it',at({},undefined),{spot:3,up:false});is('the plan is given up',at({},c,{leaving:true}),{up:false});is('and it stays',at({},c,{leaving:true,stays:()=>true}),{up:null,settle:false})}
  /* anchored: the first spot with nothing in its way */
  {const m=still({x:200,y:200,w:60,kind:'saved'}),by=still({kids:[]}),R=(...taken)=>still({taken,W:400,low:false}),sides=still([{l:0,need:6},{l:1,need:6},{l:2,need:6}]),right={a:212,b:280,t:190,u:210},
      got=(spots,r,mark=m)=>{const q=P.anchored(mark,spots,r);return {l:q?q.spot.l:null,y:q?q.spot.y:undefined,art:q?!!q.spot.art:undefined,own:q?q.box.m===mark:undefined}};
    is('nothing near',got(sides,R()),{l:0,own:true});is('a name on the right',got(sides,R({...right,m:by})),{l:1});is('its own name there',got(sides,R({...right,m})),{l:0});
    is('a dot is let nearer than a name',got(sides,R({a:276,b:284,t:196,u:204,n:by})),{l:0});is('a name as near as that',got(sides,R({a:276,b:284,t:196,u:204,m:by})),{l:1});
    is('no room at all',got(sides,R({a:100,b:300,t:100,u:300,m:by})),{l:null});is('at the edge of the screen',got(sides,R(),still({...m,x:350})),{l:1});is('no spots',got([],R()),{l:null});
    const all=still([...P.furtherOff([null],1)]);is('further off',{n:all.length,first:[all[0].l,all[0].x,all[0].y]},{n:104,first:[0,8,0]});if(all.some((q,i)=>i&&Math.hypot(q.x,q.y)<Math.hypot(all[i-1].x,all[i-1].y)))fail('further off: not the nearest first');
    is('with a line, past a name',got(P.furtherOff([null],1),R({...right,m:by})),{l:1,y:0});is('a line may not run through a name',got(still([{l:0,x:40,y:0,ex:49,ey:0,need:1},{l:0,x:8,y:54,ex:17,ey:54,need:1}]),R({a:222,b:232,t:196,u:204,m:by})),{l:0,y:54});
    is('but what is there already stays',got(still([{l:0,x:40,y:0,need:1}]),R({a:222,b:232,t:196,u:204,m:by})),{l:0,y:0});is('with its drawing first',got(P.furtherOff([{p:30,h:20},null],1),R()),{art:true});is('without, if that is all there is room for',got(still([{l:0,art:{p:30,h:20},need:0},{l:0,art:null,need:0}]),R({a:275,b:300,t:190,u:210,m:by})),{l:0,art:false})}
  /* anchored, and it has to stand somewhere */
  {const m=still({x:200,y:200,w:60,kids:[1,2]}),by=still({kids:[]}),R=(...taken)=>still({taken,W:400,low:false}),block=(l,k)=>{const b=P.fills(m,{l,art:null},400);return Array.from({length:k},()=>({a:b.a+4,b:b.b-4,t:b.t+2,u:b.u-2,m:by}))},
      spots=still([{l:0,art:null,own:true},...[0,1,2,3].map(l=>({l,art:null,more:.5}))]),got=(r,stay)=>{let asked=null;const q=P.anchored(m,spots,r,(own,best)=>{asked=[own,best];return stay});return {l:q.spot.l,cost:q.cost,asked}};
    is('its own spot is free',got(R(),false),{l:0,cost:0,asked:[0,0]});is('its own is taken, and it may move',got(R(...block(0,2)),false),{l:1,cost:.5,asked:[2,.5]});is('its own is taken, and it stays',got(R(...block(0,2)),true),{l:0,cost:2,asked:[2,.5]});
    is('all are taken, and one the least',got(R(...block(0,3),...block(1,2),...block(2,1),...block(3,2)),false),{l:2,cost:1.5});is('a region is moved along to stay on the screen',P.fills(still({x:20,y:200,w:100,kids:[1]}),{l:2,art:null},400),{a:5,b:111})}
  /* the name of a story: asked about in its own way */
  {const m=still({kind:'story',x:100,y:100,w:80,top:-9,tall:30}),got=ok=>P.anchored(m,still([{l:0},{l:1}]),{clear:q=>ok.includes(q.l)})?.spot.l??null;is('a story, and what it fills',{one:got([0,1]),other:got([1]),none:got([]),...P.fills(m,{l:1})},{one:0,other:1,none:null,a:4,b:84,t:91,u:121})}
  count({answers:n});
});
