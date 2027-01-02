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
  count({answers:n});
});
