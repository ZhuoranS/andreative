/* Which browser the checks are made with, and how it is started.
   Where a name goes depends on how wide it is, to a fraction of a pixel. Without a screen Chrome rounds every letter to whole pixels, as no reader's browser does, and eleven checks then find the names elsewhere: so letters are never fitted to the
   pixels (--font-render-hinting=none). And known.json holds what was found with one version; where the checks are to say the same as here, it is that one (browser.json), and nothing else will do.
     node browser.js --get=folder     fetches that version, sees that it is the very file, unpacks it and says where it is: give that to the checks as CHECKS_CHROME
     node browser.js --playwright     the version of Playwright that goes with it */
const fs=require('fs'),path=require('path'),PIN=require('./browser.json'),LETTERS='--font-render-hinting=none';
const launch=({args=[]}={})=>require('playwright').chromium.launch({args:[...args,LETTERS],...(process.env.CHECKS_CHROME?{executablePath:process.env.CHECKS_CHROME}:{})});
/* Seen, not believed: the version the browser gives itself, and whether letters come out at parts of a pixel. */
const probe=async()=>{const b=await launch();try{const p=await b.newPage(),w=await p.evaluate(()=>{const c=document.createElement('canvas').getContext('2d');c.font='15px serif';return ['Tampa','Miami','Rocamadour','Espelette','Kyoto'].map(s=>c.measureText(s).width)});return {version:b.version(),letters:w.some(x=>Math.abs(x-Math.round(x))>.01)?'as they are':'rounded'}}finally{await b.close()}};
const wrong=b=>!b?'no browser was written down':b.version!==PIN.chrome?`Chrome ${b.version}, and it should be ${PIN.chrome}`:b.letters!=='as they are'?'its letters are rounded to whole pixels':'';
module.exports={PIN,launch,probe,wrong};
if(require.main===module)(async()=>{const a=process.argv[2]||'';if(a==='--playwright')return console.log(PIN.playwright);if(!a.startsWith('--get='))throw Error('--get=folder, or --playwright');
  const to=path.resolve(a.slice(6)),r=await fetch(PIN.from);if(!r.ok)throw Error(`${PIN.from}: ${r.status}`);const zip=Buffer.from(await r.arrayBuffer()),sum=require('crypto').createHash('sha256').update(zip).digest('hex');if(sum!==PIN.sha256)throw Error(`this is not the browser that was meant: ${sum}, and not ${PIN.sha256}`);
  fs.mkdirSync(to,{recursive:true});fs.writeFileSync(to+'/chrome.zip',zip);require('child_process').execFileSync('unzip',['-q','-o',to+'/chrome.zip','-d',to]);fs.unlinkSync(to+'/chrome.zip');console.log(path.join(to,'chrome-headless-shell-linux64/chrome-headless-shell'))})().catch(e=>{console.error('  '+e.message);process.exit(1)});
