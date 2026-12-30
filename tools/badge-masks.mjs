// Fekete-fehér maszkok a pecsétekhez (Chrome). node tools/badge-masks.mjs <mappa>
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(process.env.PW||import.meta.url)('playwright-core');
const out=process.argv[2],dir=new URL('.',import.meta.url),S=1600;fs.mkdirSync(out,{recursive:true});
const data=JSON.parse(fs.readFileSync(new URL('badges.json',dir)));
const font=n=>'data:font/woff2;base64,'+fs.readFileSync(new URL('../static/fonts/inter-tight-'+n+'.woff2',dir)).toString('base64');
const icon={
 flame:'<path d="M400 292c-44 0-66-30-66-64 0-46 42-66 48-122 40 22 54 54 50 82 12-6 18-18 18-30 14 20 20 44 20 66 0 42-28 68-70 68zm2-22c18 0 30-14 30-32 0-20-16-30-22-50-10 22-38 32-38 54 0 18 12 28 30 28z" fill-rule="evenodd"/>',
 tower:'<path d="M352 146c8-22 28-14 36-30l12-16 12 16c8 16 28 8 36 30zM344 152h112v13H344zM355 171h26v27h-26zM387 171h26v27h-26zM419 171h26v27h-26zM346 204h108v12H346zM352 222h26v52h-26zM422 222h26v52h-26zM384 274v-36a16 16 0 0 1 32 0v36zM340 280h120v13H340z"/>',
 stove:'<path d="M362 110h76v11h-76zM368 127h30v28h-30zM403 127h30v28h-30zM368 161h30v28h-30zM403 161h30v28h-30zM320 196h160v12H320zM326 214h36v26h-36zM326 245h36v27h-36zM438 214h36v26h-36zM438 245h36v27h-36zM368 214h64v58h-64zM312 278h176v14H312z" fill-rule="evenodd"/>'};
const petal='<path d="M12 12C40 10 66 32 70 70 32 66 10 40 12 12z"/>';
const corner=`${[[-33,.8],[0,1.12],[33,.8]].map(([r,s])=>`<g transform="translate(36 36) rotate(${r}) scale(${s})">${petal}</g>`).join('')}<circle cx="40" cy="40" r="8"/>`;
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:800,height:800},deviceScaleFactor:S/800});
for(const [lang,list] of Object.entries(data))for(const d of list){
 const n=d.big.length,fs1=n>2?206:272,layers={
  big:`<text x="400" y="${n>2?488:504}" font-size="${fs1}" font-weight="800" letter-spacing="${n>2?-9:-12}">${d.big}</text>`,
  small:`<text x="400" y="${n>2?566:580}" font-size="${d.small.length>14?46:54}" font-weight="700" letter-spacing="-.5">${d.small}</text><g transform="translate(400 ${n>2?232:222}) scale(.68) translate(-400 -200)">${icon[d.icon]}</g>`,
  ring:`<path id="t" d="M121 400a279 279 0 0 1 558 0" fill="none"/><path id="b" d="M93 400a307 307 0 0 0 614 0" fill="none"/><g font-size="37" font-weight="700" letter-spacing="3.5"><text><textPath href="#t" startOffset="50%">${d.top}</textPath></text><text><textPath href="#b" startOffset="50%">${d.bottom}</textPath></text></g>`,
  leaf:[0,90,180,270].map(r=>`<g transform="rotate(${r} 400 400)">${corner}</g>`).join('')};
 for(const [k,v] of Object.entries(layers)){
  await p.setContent(`<style>@font-face{font-family:IT;src:url(${font('latin')});font-weight:100 900}@font-face{font-family:IT;src:url(${font('latin-ext')});font-weight:100 900;unicode-range:U+100-130,U+132-151,U+154-2BA}body{margin:0;background:#000}svg{display:block}</style><svg width="800" height="800" viewBox="0 0 800 800" fill="#fff" font-family="IT" text-anchor="middle">${v}</svg>`);
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(80);
  await p.screenshot({path:`${out}/${lang}-${d.id}-${k}.png`});}}
await b.close();
