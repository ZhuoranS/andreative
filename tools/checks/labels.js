/* Do names, drawings, dots, lines or buttons touch? Every place is brought to the middle, and what can be seen is measured on the page: of a name its letters, without the empty space over and under them.
   From LEVEL (3,500) on, the place in the middle must also have its name up, and its drawing wherever the screen is 360 wide or more.
     node labels.js http://localhost:8801 390x844 9600 [part/of] */
const {size,open,places,goTo,settle,wait,run,args,mine,record,count,now}=require('./lib.js'),look1=require('./look.js'),[origin,wh,Rs='9600',part='0/1']=args,[i0,of]=part.split('/').map(Number);
run(`labels ${wh} R ${Rs} part ${part}`,async fail=>{
  const [w,h]=size(wh),page=await open(origin,'/travel/',[w,h],{still:true}),all=await places(page),T={views:0,names:0,drawings:0,touching:0,nameless:0,undrawn:0};
  for(const R of Rs.split(',').map(Number))for(const [,[name,v]] of mine(all,i0,of,p=>p[0])){now.at=name;
    await goTo(page,v,R);
    const look=()=>page.evaluate(look1,name);let r=await look();
    if(r.bad.length||R>=3500&&!(r.named&&r.drawn)){await wait(page,1800);await settle(page);r=await look()} // a cluster may set its rows out anew a second after the earth has stopped: what counts is how they come to rest
    record([R,name,r.seen.map(m=>[m.id,m.x,m.y,m.box&&[m.box.a,m.box.b,m.box.t,m.box.u],m.drawn?1:0,m.line])]);
    T.views++;T.names+=r.names;T.drawings+=r.drawings;
    if(r.bad.length){T.touching++;fail(`R ${R}, ${name} in the middle: ${r.bad.slice(0,4).join(' | ')}`,name)}
    if(R>=3500&&!r.named){T.nameless++;fail(`R ${R}: ${name} has no name`,name)}
    if(R>=3500&&r.named&&!r.drawn){T.undrawn++;if(w>=360)fail(`R ${R}: ${name} has no drawing`,name)}}
  count(T);console.log(`  ${wh} R ${Rs}`,JSON.stringify(T));for(const e of page.errs)fail('error on the page: '+e);
});
