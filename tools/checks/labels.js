/* Do names, drawings, dots, lines or buttons touch? Every place is brought to the middle, and what can be seen is measured on the page: of a name its letters, without the empty space over and under them.
   From LEVEL (3,500) on, the place in the middle must also have its name up, and its drawing wherever the screen is 360 wide or more.
     node labels.js http://localhost:8801 390x844 9600 [part/of] */
const {size,open,places,goTo,settle,wait,run,args,mine,record,count,now}=require('./lib.js'),[origin,wh,Rs='9600',part='0/1']=args,[i0,of]=part.split('/').map(Number);
run(`labels ${wh} R ${Rs} part ${part}`,async fail=>{
  const [w,h]=size(wh),page=await open(origin,'/travel/',[w,h],{still:true}),all=await places(page),T={views:0,names:0,drawings:0,touching:0,nameless:0,undrawn:0};
  for(const R of Rs.split(',').map(Number))for(const [,[name,v]] of mine(all,i0,of,p=>p[0])){now.at=name;
    await goTo(page,v,R);
    const look=()=>page.evaluate(name=>{
      const pen=document.createElement('canvas').getContext('2d'),N=__night,end=(s,d)=>{const a=+/rotate\(([-\d.]+)rad/.exec(s.transform)[1],l=parseFloat(s.width);return [d.left+Math.cos(a)*l,d.top+Math.sin(a)*l]},round=(a,b,t,u)=>({a,b,t,u}),seen=N.nodes.filter(n=>n.o>.3&&n.el.classList.contains('up')).map(n=>{
        const s=n.tag||n.el.firstElementChild,d=n.el.getBoundingClientRect(),shown=n.named&&s&&eff(s)>.3;let box=null;
        if(shown){const q=[...s.childNodes].filter(c=>!c.matches?.('svg')||s.k).map(c=>{if(c.nodeType!==3)return (c.firstChild?.getBoundingClientRect&&c.matches('svg')?c.firstChild:c).getBoundingClientRect();const g=document.createRange();g.selectNodeContents(c);const q=g.getBoundingClientRect(),f=getComputedStyle(s);pen.font=`${f.fontStyle} ${f.fontWeight} ${f.fontSize} ${f.fontFamily}`;const k=pen.measureText(c.data),y=q.top+k.fontBoundingBoxAscent;return {left:q.left,right:q.right,width:q.width,top:y-k.actualBoundingBoxAscent,bottom:y+k.actualBoundingBoxDescent}}).filter(q=>q.width);
          box=round(Math.min(...q.map(q=>q.left)),Math.max(...q.map(q=>q.right)),Math.min(...q.map(q=>q.top)),Math.max(...q.map(q=>q.bottom)))}
        return {id:n.kids.length?`(${n.n}) ${n.name||''}`:n.name,x:d.left,y:d.top,box,drawn:!!(shown&&s.k),g:n.kids.length?14:3,line:shown&&n.line&&n.el.classList.contains('out')?end(n.line.style,d):null,leaf:!n.kids.length}});
      const hit=(p,q)=>p.a<q.b-1&&q.a<p.b-1&&p.t<q.u-1&&q.t<p.u-1,bad=[],ui=[...document.querySelectorAll('#home,#key,.lens button')].map(e=>e.getBoundingClientRect()).filter(q=>q.width).map(q=>round(q.left,q.right,q.top,q.bottom));
      const crosses=(m,o)=>{for(let i=0;i<=20;i++){const x=m.x+(o[0]-m.x)*i/20,y=m.y+(o[1]-m.y)*i/20;if(x>o.b.a&&x<o.b.b&&y>o.b.t&&y<o.b.u)return true}return false};
      seen.forEach((m,i)=>{if(!m.box)return;const b=m.box;
        if(b.a<0||b.b>innerWidth)bad.push(m.id+' over the edge');if(ui.some(u=>hit(b,u)))bad.push(m.id+' on a button');
        seen.forEach((q,j)=>{if(i===j)return;if(j>i&&q.box&&hit(b,q.box))bad.push(`${m.id} x ${q.id} by ${Math.round(Math.min(b.b,q.box.b)-Math.max(b.a,q.box.a))} by ${Math.round(Math.min(b.u,q.box.u)-Math.max(b.t,q.box.t))}`);
          if(q.x+q.g>b.a&&q.x-q.g<b.b&&q.y+q.g>b.t+1&&q.y-q.g<b.u-1)bad.push(m.id+' on the dot of '+q.id);
          if(q.line&&crosses(q,Object.assign([...q.line],{b})))bad.push('the line of '+q.id+' over '+m.id)})});
      const me=seen.find(m=>m.id===name);return {bad,names:seen.filter(m=>m.box).length,drawings:seen.filter(m=>m.leaf&&m.drawn).length,named:!!me?.box,drawn:!!me?.drawn,seen}},name);let r=await look();
    if(r.bad.length||R>=3500&&!(r.named&&r.drawn)){await wait(page,1800);await settle(page);r=await look()} // a cluster may set its rows out anew a second after the earth has stopped: what counts is how they come to rest
    record([R,name,r.seen.map(m=>[m.id,m.x,m.y,m.box&&[m.box.a,m.box.b,m.box.t,m.box.u],m.drawn?1:0,m.line])]);
    T.views++;T.names+=r.names;T.drawings+=r.drawings;
    if(r.bad.length){T.touching++;fail(`R ${R}, ${name} in the middle: ${r.bad.slice(0,4).join(' | ')}`,name)}
    if(R>=3500&&!r.named){T.nameless++;fail(`R ${R}: ${name} has no name`,name)}
    if(R>=3500&&r.named&&!r.drawn){T.undrawn++;if(w>=360)fail(`R ${R}: ${name} has no drawing`,name)}}
  count(T);console.log(`  ${wh} R ${Rs}`,JSON.stringify(T));for(const e of page.errs)fail('error on the page: '+e);
});
