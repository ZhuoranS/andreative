/* Where names go, asked without a browser: place-*.js is given a mark and its surroundings, and its answers are compared with what they should be. It also has to leave what it is given as it was.
     node place.js http://localhost:8801 */
const vm=require('vm');
const rules=(P,fail)=>{let n=0;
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
  /* shared out: a cluster of N, all of it frozen, on a clock that is ours */
  {const cluster=N=>Array.from({length:N},(_,i)=>({name:'p'+i,x:500+(i*37%50),y:300+(i*23%40),w:60,kind:'saved',s:1,o:1,named:false,kids:[],fanned:{}})),
      ask=(f,more={},F={past:{}})=>{let asked=0;const pace=more.pace||0,V={lead:null,W:1440,H:900,touch:false,wide:true,top:62,low:true,R:3000,now:5000,at:'here',quiet:true,afresh:()=>true,rethink:1200,retry:400,taken:f.map(n=>({a:n.x-3,b:n.x+3,t:n.y-3,u:n.y+3,n})),out:f,
          art:()=>null,drawn:false,big:1.28,row:9,index:n=>f.indexOf(n),searched:false,...more,clock:()=>pace*asked++};const before=JSON.stringify([F.past,F.shift]);still(F.past);const q=P.shared(still(Object.assign([...f],F)),still(f),still(V));if(JSON.stringify([F.past,F.shift])!==before)fail('shared out: the cluster was written to');return q},
      most=q=>Math.max(...q.seats.flatMap(a=>q.seats.map(b=>a===b||!P.over(a.box,b.box)?0:Math.min(a.box.u-b.box.t,b.box.u-a.box.t)))),lone=q=>most(q)<=1; // a pixel is let pass, as on the page
    const few=cluster(5),q=ask(few);is('five places',{up:q.seats.length,thought:q.thought,wait:q.wait,lone:lone(q),both:new Set(q.seats.map(s=>s.l)).size,left:few.every(n=>n.fanned.side===undefined)},{up:5,thought:true,wait:false,lone:true,both:2,left:true});
    const held=few.map(n=>({...n,named:true,fanned:{side:q.sides.get(n)}})),as=F=>({...F,order:F.order.map(n=>held[few.indexOf(n)]),past:{...F.past}}),turn=ask(held,{quiet:false,at:'there',now:5100,afresh:()=>false},as(q.memory));
    is('the same while the earth is turned',{up:turn.seats.length,thought:turn.thought,wait:turn.wait,same:held.every(n=>turn.sides.get(n)===n.fanned.side)},{up:5,thought:false,wait:true,same:true});
    const many=cluster(24),all=ask(many),slow=ask(many,{pace:5});is('twenty-four: no more than there are seats',{seats:all.memory.who.length<=18,tries:all.memory.past.tries>7&&all.memory.past.tries<=64,lone:lone(all)},{seats:true,tries:true,lone:true});
    is('and when time runs out',{fewer:slow.memory.past.tries<all.memory.past.tries&&slow.memory.past.tries<=4,some:slow.seats.length>0,lone:lone(slow)},{fewer:true,some:true,lone:true});is('the same question, the same answer',{same:JSON.stringify(ask(many).seats)===JSON.stringify(all.seats)},{same:true});
    const lead=few[2];is('the place in hand is always named',{has:ask(few,{lead,taken:[{a:0,b:1440,t:0,u:900,m:{}}]}).seats.map(s=>s.n.name)},{has:['p2']})}
  /* mended: who does not keep to the plan, and where he goes */
  {const mark=(name,x,y,more)=>({name,x,y,w:60,kind:'saved',...more}),at=(l,x=0,y=0)=>({id:[l,x,y].join(),l,x,y,a:l?-74:10,b:l?-10:74,t:-9,u:9,line:false,art:false}),edge=(n,c)=>Math.min(n.x+c.a,n.y+c.t,400-n.x-c.b,400-n.y-c.u)>=1?1:0,
      got=(L,more)=>{const q=P.mended(still(L),{W:400,H:400,seen:edge,art:()=>null,walls:still([]),row:0,cut:false,bare:60,...more});return Object.fromEntries([...q].map(([n,c])=>[n.name,c&&{l:c.l,at:{a:n.x+c.a,b:n.x+c.b,t:n.y+c.t,u:n.y+c.u}}]))},
      A=mark('A',200,200),B=mark('B',232,213),C=mark('C',60,60),E=mark('E',380,100),near=mark('D',240,202);
    is('two far apart keep to the plan',{n:Object.keys(got([{n:A,x:200,y:200,c:at(0)},{n:C,x:60,y:60,c:at(0)}])).length},{n:0});
    {const q=got([{n:A,x:200,y:200,c:at(0)},{n:B,x:232,y:213,c:at(0)}]);is('of two that touch the later one moves, and touches no more',{who:Object.keys(q),free:!P.over(q.B.at,{a:210,b:274,t:191,u:209}),dot:!(200>q.B.at.a&&200<q.B.at.b&&200>q.B.at.t&&200<q.B.at.u)},{who:['B'],free:true,dot:true})}
    {const q=got([{n:A,x:200,y:200,c:at(0)},{n:near,x:240,y:202,c:at(1)}]);is('a name on a dot moves off it',{some:Object.keys(q).length>0},{some:true})}
    {const q=got([{n:A,x:200,y:200,c:null}]);is('a place without a spot gets the nearest',{l:q.A?.l},{l:0})}
    is('unless it is to keep to what it has',got([{n:A,x:200,y:200,c:null,keep:true}]),{});
    is('cut off by the edge, where that is not to be mended',got([{n:E,x:380,y:100,c:at(0)}]),{});is('and where it is',{l:got([{n:E,x:380,y:100,c:at(0)}],{cut:true}).E?.l},{l:1});
    is('nothing but walls: it does without',got([{n:A,x:200,y:200,c:at(0)},{n:B,x:202,y:200,c:at(0)}],{walls:still([{a:0,b:400,t:0,u:400}])}),{B:null});
    {const many=Array.from({length:9},(_,i)=>({n:mark('m'+i,130+i*16,190+i%3*14),x:130+i*16,y:190+i%3*14,c:null})),q=Object.values(got(many)).filter(Boolean).map(c=>c.at);is('nine in a heap: nobody on anybody',{up:q.length,lone:q.every((a,i)=>q.every((b,k)=>k===i||!P.over(a,b)))},{up:9,lone:true})}}
  return n};
module.exports={rules}; // replay.js asks them too, each time a file is saved
if(require.main===module){const {run,args:[origin],count}=require('./lib.js');run('place',async fail=>{
  const get=async u=>{const r=await fetch(new URL(u,origin));if(!r.ok)throw Error(`${u}: ${r.status}`);return r.text()},file=/\/travel\/assets\/place-\d+\.js/.exec(await get('/travel/'))?.[0];if(!file)throw Error('the page brings no place-*.js');
  const self={};vm.runInNewContext(await get(file),{self,Math,Object});count({answers:rules(self.Place,fail)})})}
