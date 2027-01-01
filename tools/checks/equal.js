/* Did two runs of the same checks measure the same? Each is a file, or a folder of files, written with --record. View by view: the same views in the same order; the same names up, with the same drawings; every box, dot
   and line within a pixel; on phones the same 44 by 44 for each mark and as many of its 81 presses answered.
     node equal.js before after [pixels] */
const fs=require('fs'),path=require('path'),[a,b,px='1']=process.argv.slice(2).filter(s=>!s.startsWith('--')),P=+px;
const files=d=>fs.statSync(d).isDirectory()?fs.readdirSync(d).filter(f=>f.endsWith('.json')).sort():[null],get=(d,f)=>JSON.parse(fs.readFileSync(f?path.join(d,f):d,'utf8'));
const A=files(a),B=files(b);let views=0,things=0,most=0,odd=0;const say=s=>{if(++odd<=(+process.env.SAY||20))console.log('  '+s)};
const flat=x=>Array.isArray(x)?x.flatMap(flat):[x],key=s=>String(s).replace(/ @-?\d+,-?\d+$/,''),all=m=>[...(/ @(-?\d+),(-?\d+)$/.exec(m[0])||[]).slice(1).map(Number),...flat(m.slice(1))],far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
if(A.join()!==B.join())say(`not the same checks: ${A.filter(f=>!B.includes(f)).concat(B.filter(f=>!A.includes(f))).join(', ')}`);
for(const f of A.filter(f=>B.includes(f))){const x=get(a,f),y=get(b,f);if(x.views.length!==y.views.length)say(`${x.name}: ${x.views.length} views and ${y.views.length}`);
  for(let i=0;i<Math.min(x.views.length,y.views.length);i++){const [R,name,L]=x.views[i],[R2,name2,M]=y.views[i],at=`${x.name}, ${name} at ${R}`;views++;if(R!==R2||name!==name2){say(`${at}: it is ${name2} at ${R2} in the other`);break}
    if(!Array.isArray(L[0])){things++;if(JSON.stringify(L)!==JSON.stringify(M))say(`${at}: ${L} and ${M}`);continue}
    const left=M.map(m=>[key(m[0]),all(m),m]),none=[]; // many circles say the same ("3 places"): each goes with the nearest that does
    for(const l of L){const p=all(l),same=left.filter(m=>m[0]===key(l[0])).sort((a,b)=>far(a[1],p)-far(b[1],p))[0];if(!same){none.push(l[0]);continue}left.splice(left.indexOf(same),1);things++;const q=same[1];
      const d=p.length!==q.length?99:Math.max(0,...p.map((v,j)=>typeof v==='number'&&typeof q[j]==='number'?Math.abs(v-q[j]):v===q[j]?0:99));most=Math.max(most,d);if(d>P)say(`${at}: ${l[0]} is ${d.toFixed(1)} off: ${JSON.stringify(l.slice(1))} and ${JSON.stringify(same[2].slice(1))}`)}
    if(none.length||left.length)say(`${at}: only in the first ${none.join(', ')||'none'}; only in the second ${left.map(m=>m[2][0]).join(', ')||'none'}`)}}
console.log(`${odd?'FAILED':'ok'}  equal: ${A.length} checks, ${views} views, ${things} marks compared, at most ${most.toFixed(2)} pixels apart${odd?`, ${odd} differences`:''}`);process.exit(odd?1:0);
