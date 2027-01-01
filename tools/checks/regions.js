/* Each region is pressed, as a reader would: are all of its places named, and drawn where the screen is 360 wide or more?
     node regions.js http://localhost:8801 390x844 */
const {size,open,settle,run}=require('./lib.js'),[origin,wh]=process.argv.slice(2);
run(`regions ${wh}`,async fail=>{
  const [w,h]=size(wh),page=await open(origin,'/travel/',[w,h]),names=await page.evaluate(()=>__night.nodes.filter(n=>n.whole).map(n=>n.name)),line=[];
  for(const name of names){
    await page.evaluate(()=>document.querySelector('#home').click());await page.waitForTimeout(600);
    await page.evaluate(name=>{__night.visit(__night.nodes.find(n=>n.whole&&n.name===name))},name);await page.waitForTimeout(700);await settle(page);
    const r=await page.evaluate(name=>{const N=__night,all=n=>n.kids.length?n.kids.flatMap(all):[n],L=all(N.nodes.find(n=>n.whole&&n.name===name)),up=L.filter(n=>n.named&&n.o>.9);return {R:Math.round(N.cam.R),of:L.length,named:up.length,drawn:up.filter(n=>n.el.firstElementChild.k).length}},name);
    line.push(`${name} ${r.named}/${r.of} at ${r.R}`);if(r.named<r.of||w>=360&&r.drawn<r.of)fail(`${name}: ${r.named} named and ${r.drawn} drawn, of ${r.of}`)}
  console.log(`  ${wh}: ${line.join('; ')}`);for(const e of page.errs)fail('error on the page: '+e);
});
