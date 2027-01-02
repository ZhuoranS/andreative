/* What is known to be less than it should be, and a few places that are easily upset, held to exactly what they were at known.at in known.json. It is no licence: nothing may join these lists, and nothing may leave
   them unnoticed either; whoever mends one writes the lists anew (--write), and the change shows in the commit.
     wide       on very wide screens names used to touch, and at one height Saint-Émilion went without. Since journal-46.js they are given another spot (Place.mended), and these lists are empty: whatever turns up in them is new
     dots       on the narrowest phones a place among others can be a dot without a name until it is brought to the middle, where there is no room for the name anywhere on the screen: which, view by view
     florida    Tampa and the four places of the Florida Gulf Coast, from afar and near to: every mark there is to see, to the pixel
     emilion    Saint-Émilion and its neighbours, the same
     node known.js http://localhost:8801 2560x1300 wide [part/of] [--write=file]     --write puts what is found in a file (one for all: known.json) in place of what was there */
const fs=require('fs'),path=require('path'),{size,opt,mine}=require('./lib.js');
const SETS={wide:[3560,4200],dots:[5200,6500],florida:[1500,3450,6500],emilion:[1500,3450,3560,4200,9000]},ONLY={florida:['Tampa','Clearwater Beach','St. Petersburg','Siesta Key','Silver Springs','Miami'],emilion:['Saint-Émilion','Bordeaux','Sarlat','Rocamadour','Espelette']};
const file=path.join(__dirname,'known.json'),px=Math.round;
const check=module.exports={asks:'look',
  name:([wh,what='wide',part='0/1'])=>`known ${wh} ${what} ${part}`,
  views:([,what='wide',part='0/1'],every,fail)=>{const all=every.filter(p=>!ONLY[what]||ONLY[what].includes(p[0]));if(ONLY[what]&&all.length!==ONLY[what].length)fail(`there are ${all.length} of ${ONLY[what].join(', ')}`);
    return SETS[what].flatMap(R=>mine(all,...part.split('/').map(Number),p=>p[0]).map(([,[name,v]])=>({R,name,v,at:name})))},
  judge:([wh,what='wide',part='0/1'],fail,record,version)=>{const [w,h]=size(wh),id=[wh,what,part].join(' '),found={},T={views:0,listed:0,touching:0,nameless:0,dots:0};return {T,
    one({R,name},r){
      const on=r.seen.filter(m=>m.x>0&&m.x<w&&m.y>0&&m.y<h),L=[...r.bad];if(R>=3500&&!r.named){L.push(name+' has no name');T.nameless++}if(r.bad.length)T.touching++;
      if(what==='dots'){const d=on.filter(m=>m.leaf&&!m.box).map(m=>m.id).sort();T.dots+=d.length;if(d.length)L.push('dots: '+d.join(', '));if(r.named&&!r.drawn)L.push(name+' has no drawing')}
      if(ONLY[what])for(const m of on)L.push(`${m.id} ${px(m.x)},${px(m.y)} ${m.box?[m.box.a,m.box.b,m.box.t,m.box.u].map(px).join():'dot'}${m.drawn?' drawn':''}${m.line?' line '+m.line.map(px).join():''}`);
      T.views++;if(L.length){found[`${R} ${name}`]=L;T.listed++}},
    end(){
      const by=`${version} ${process.arch}`;
      if(opt.write){const to=opt.write==='1'?file:opt.write;let K={};try{K=JSON.parse(fs.readFileSync(to,'utf8'))}catch(e){}K.by=by;K[id]={views:T.views,...found};fs.writeFileSync(to,'{\n'+Object.entries(K).map(([k,v])=>JSON.stringify(k)+': '+(typeof v!=='object'?JSON.stringify(v):'{\n  '+Object.entries(v).map(([a,b])=>JSON.stringify(a)+': '+JSON.stringify(b)).join(',\n  ')+'\n }')).join(',\n')+'\n}\n')}
      else{const K=JSON.parse(fs.readFileSync(file,'utf8')),was=K[id];if(!was)fail(`nothing is known of ${id}`);else{
        if(K.by!==by)console.log(`  the lists were made with ${K.by}, and this is ${by}: letters may be of another width`);if(!opt.case&&!opt.near&&was.views!==T.views)fail(`${T.views} views, and there were ${was.views}`);
        for(const k of new Set([...Object.keys(was).filter(k=>k!=='views'&&!opt.case&&!opt.near),...Object.keys(found)])){const a=was[k]||[],b=found[k]||[],more=b.filter(x=>!a.includes(x)),gone=a.filter(x=>!b.includes(x));
          if(more.length||gone.length)fail(`R ${k} in the middle: ${[more.length&&'new: '+more.slice(0,3).join(' | '),gone.length&&'gone: '+gone.slice(0,3).join(' | ')].filter(Boolean).join('; ')}`,k.slice(k.indexOf(' ')+1))}}}},
    line:()=>`  ${id} ${JSON.stringify(T)}`}}};
if(require.main===module){const {run,args:[origin,...args]}=require('./lib.js'),{alone}=require('./views.js');alone.origin=origin;run(check.name(args),alone(check,args))}
