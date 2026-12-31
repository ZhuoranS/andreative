/* Writes the parts of travel/index.html that have to be there before any script runs: the atlas as real links and names, and the markers on the still
   picture of the globe. Both are read off the page itself, so they cannot disagree with it. Run it after adding a story or a place:
     (cd into the repository) python3 -m http.server is not enough, because the page asks for /travel/...: serve the repository so that /travel/ is travel/
     node tools/atlas.js http://localhost:8801
   It needs Playwright with Chromium. */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),file=path.join(__dirname,'../travel/index.html');
(async()=>{
  const b=await chromium.launch({args:['--disable-3d-apis']}),p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  await p.goto((process.argv[2]||'http://localhost:8801')+'/travel/?globe=live',{waitUntil:'load'});await p.waitForTimeout(2500);
  const [atlas,marks]=await p.evaluate(()=>{
    const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),N=window.__night,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],put=v=>`left:${(50+dot(N.cam.E,v)*100/2.3).toFixed(2)}%;top:${(50-dot(N.cam.N,v)*100/2.3).toFixed(2)}%`,sec=document.querySelector('#places').cloneNode(true);
    for(const x of sec.querySelectorAll('button')){const s=document.createElement('span');s.textContent=x.textContent.replace(/,\s*$/,'');const r=x.closest('.reg'),one=r&&!r.querySelector('span');x.replaceWith(one?'(':'',s,x.nextElementSibling?', ':r?')':'')}
    for(const r of sec.querySelectorAll('.reg'))if(r.nextElementSibling)r.after(', ');
    for(const e of sec.querySelectorAll('*'))for(const a of [...e.attributes])if(!['class','href','id'].includes(a.name))e.removeAttribute(a.name);
    const out=[];for(const r of N.reels)if(dot(N.cam.F,r.v)>.2){const url=r.url||r.box.querySelector('a[href]').getAttribute('href').split('#')[0];out.push(`<a class="pin on tale-pin" href="${esc(url)}" style="${put(r.v)}"><span>${esc(r.pin.firstElementChild.firstChild.textContent)}<small>Published<b>: ${esc(r.title)}</b></small></span></a>`)}
    for(const n of N.nodes)if(!n.kids.length&&n.mark==='Upcoming'&&dot(N.cam.F,n.v)>.2)out.push(`<span class="pin mark upcoming" style="${put(n.v)}"><span>${esc(n.name)} <em>Upcoming</em></span></span>`);
    return [sec.innerHTML.replace(/ class=""/g,'').replace(/(<div class="kind-of">|<\/dl>)/g,'\n$1'),out.join('')]});
  await b.close();
  let h=fs.readFileSync(file,'utf8');const put=(k,s)=>{const re=new RegExp(`(<!-- ${k}: [^>]*-->)[\\s\\S]*?(<!-- /${k} -->)`);if(!re.test(h))throw Error('no place for '+k);h=h.replace(re,(m,a,z)=>a+'\n'+s+'\n'+z)};
  put('atlas',`<section class="places" id="places" aria-labelledby="placesh">${atlas}</section>`);put('markers',`<div class="pins show prints" role="group" aria-label="Stories on the globe">${marks}</div>`);fs.writeFileSync(file,h);
  console.log((atlas.match(/<a /g)||[]).length,'links,',(atlas.match(/<span>/g)||[]).length,'names;',(marks.match(/class="pin/g)||[]).length,'markers');
})();
