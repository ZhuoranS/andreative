/* Can every mark be pressed? Each is pressed, for real, and what answers is noted.
   Touch (narrower than 900): every mark on the screen must have 44 by 44 pixels that are its alone, and all of them must answer with it.
   Mouse: its dot must answer with it, and so must the middle of its name. Two dots less than 4 pixels apart look like one and are only counted (twins): there it is the names that must answer.
     node taps.js http://localhost:8801 390x844 R [part/of]     R: a radius, "far" for a spread of them from 260 to 3,600, or "visit": each place as its own button opens it */
const {mine}=require('./lib.js'),angle=(a,b)=>Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])),AFAR=[260,360,500,700,950,1300,1700,2200,2800,3300,3600];
const check=module.exports={asks:'press',
  name:([wh,how='9600',part='0/1'])=>`taps ${wh} ${how} part ${part}`,
  views:([,how='9600',part='0/1'],all)=>{const L=[];
    if(how==='far'){for(const R of AFAR)for(const [n,v] of all)if(!L.some(j=>j[0]===R&&angle(j[2],v)*R<70))L.push([R,n,v])}
    else for(const [n,v] of all)L.push([how==='visit'?0:+how,n,v]);
    const at=j=>j[1]+(how==='far'?'@'+j[0]:'');return mine(L,...part.split('/').map(Number),at).map(([,j])=>({R:j[0],name:j[1],v:j[2],at:at(j)}))},
  judge:([wh,how='9600'],fail,record)=>{const T={views:0,marks:0,atTheEdge:0,twins:0,again:0,short:0};return {T,
    one({R,name,at},r){record([R,name,r.own1]);if(r.again)T.again++;
      T.views++;T.marks+=r.n;T.atTheEdge+=r.edge;T.twins+=r.twins;T.short+=r.out.length;for(const x of r.out)fail(`R ${R||'visit'}, ${name} in the middle: ${x}`,at)},
    end(){},line:()=>`  ${wh} ${how} ${JSON.stringify(T)}`}}};
if(require.main===module){const {run,args:[origin,...args]}=require('./lib.js'),{alone}=require('./views.js');alone.origin=origin;run(check.name(args),alone(check,args))}
