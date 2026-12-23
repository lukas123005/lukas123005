const {chromium}=require('playwright');const [,,h,o]=process.argv;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:582,height:816},deviceScaleFactor:3});
await p.goto('file://'+h+'/fletushka.html');await p.evaluate(()=>document.fonts.ready);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.p')].map(e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])));
await p.pdf({path:o+'/fletushka-print-A5.pdf',width:'154mm',height:'216mm',printBackground:true});
const mm=96/25.4;for(const [i,n] of [[0,'para'],[1,'prapa']]){await p.screenshot({path:`${o}/fletushka-${n}.png`,fullPage:true,clip:{x:3*mm,y:(i*216+3)*mm,width:148*mm,height:210*mm}})}
await b.close()})()
