/* Do names, drawings, dots, lines or buttons touch? Every place is brought to the middle, and what can be seen is measured on the page: of a name its letters, without the empty space over and under them.
   From LEVEL (3,500) on, the place in the middle must also have its name up, and its drawing wherever the screen is 360 wide or more.
     node labels.js http://localhost:8801 390x844 9600 [part/of] */
const {size,mine}=require('./lib.js'),of2=p=>p.split('/').map(Number);
const check=module.exports={asks:'look',
  name:([wh,Rs='9600',part='0/1'])=>`labels ${wh} R ${Rs} part ${part}`,
  views:([,Rs='9600',part='0/1'],all)=>Rs.split(',').map(Number).flatMap(R=>mine(all,...of2(part),p=>p[0]).map(([,[name,v]])=>({R,name,v,at:name}))),
  judge:([wh,Rs='9600'],fail,record)=>{const [w]=size(wh),T={views:0,names:0,drawings:0,touching:0,nameless:0,undrawn:0};return {T,
    one({R,name},r){
      record([R,name,r.seen.map(m=>[m.id,m.x,m.y,m.box&&[m.box.a,m.box.b,m.box.t,m.box.u],m.drawn?1:0,m.line])]);
      T.views++;T.names+=r.names;T.drawings+=r.drawings;
      if(r.bad.length){T.touching++;fail(`R ${R}, ${name} in the middle: ${r.bad.slice(0,4).join(' | ')}`,name)}
      if(R>=3500&&!r.named){T.nameless++;fail(`R ${R}: ${name} has no name`,name)}
      if(R>=3500&&r.named&&!r.drawn){T.undrawn++;if(w>=360)fail(`R ${R}: ${name} has no drawing`,name)}},
    end(){},line:()=>`  ${wh} R ${Rs} ${JSON.stringify(T)}`}}};
if(require.main===module){const {run,args:[origin,...args]}=require('./lib.js'),{alone}=require('./views.js');alone.origin=origin;run(check.name(args),alone(check,args))}
