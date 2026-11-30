// 用法：node audit1919.js <網址或 index.html 路徑…>
// 在 1919／1440／390 三種寬度各跑一次 pagecheck.js（同資料夾），全部 0 筆才算過，結束碼 0。
const fs=require('fs'),path=require('path');
const {chromium}=(()=>{for(const m of ['playwright','playwright-core',process.env.HOME+'/.openclaw/workspace/scripts/node_modules/playwright-core']){try{return require(m)}catch(e){}}throw new Error('請先 npm i playwright')})();
const CHROME=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(x=>fs.existsSync(x));
const code=fs.readFileSync(path.join(__dirname,'pagecheck.js'),'utf8');
(async()=>{
 const b=await chromium.launch(CHROME?{executablePath:CHROME,headless:true}:{headless:true});let bad=0;
 for(let u of process.argv.slice(2)){
  if(!/^https?:|^file:/.test(u))u='file://'+path.resolve(u);
  console.log('\n■ '+u);
  for(const w of [1919,1440,390]){
   const p=await b.newPage({viewport:{width:w,height:w<600?844:1000}});
   try{await p.goto(u,{waitUntil:'networkidle',timeout:60000})}catch(e){}
   await p.waitForTimeout(1200);
   const r=await p.evaluate(code);
   if(!r.ok)bad++;
   console.log(`  ${w}px ${r.ok?'✅ 0 筆':'🔴 '+r.問題數+' 筆'}`);
   for(const[k,v]of Object.entries(r.明細))console.log(`    ・${k}：${v.n}　例：${v.ex.join('｜')}`);
   await p.close();
  }
 }
 await b.close();process.exit(bad?1:0);
})();
