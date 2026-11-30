// 1919 驗收量測：node audit1919.js <網址…>（需 playwright；斷詞=雙字詞被拆兩行、孤字=最後一行不到兩字、ph=佔位字、foot=頁尾三行命中數）。0 筆才交。
const {chromium}=(()=>{for(const m of ['playwright','playwright-core']){try{return require(m)}catch(e){}}throw new Error('請先 npm i playwright')})();
(async()=>{
 const b=await chromium.launch({headless:true});
 for(const url of process.argv.slice(2)){
  const p=await b.newPage({viewport:{width:1919,height:1000}});
  try{await p.goto(url,{waitUntil:'networkidle',timeout:60000})}catch(e){}
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,80))}scrollTo(0,0)});
  await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{
   const seg=new Intl.Segmenter('zh-Hant',{granularity:'word'});
   let split=0,orph=0,punct=0,ex=[];
   const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
   const blocks=new Set();
   for(let n;n=w.nextNode();){
    const t=n.textContent; if(!t.trim())continue;
    const el=n.parentElement; const cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden'||el.closest('script,style,noscript,[aria-hidden="true"]'))continue;
    const tops=[];const rg=document.createRange();
    for(let i=0;i<t.length;i++){rg.setStart(n,i);rg.setEnd(n,i+1);const rr=rg.getClientRects();tops.push(rr.length?Math.round(rr[0].top):null)}
    let pos=0;
    for(const s of seg.segment(t)){
      const L=s.segment.length;
      if(L>=2&&s.isWordLike&&/[一-鿿]{2}|[A-Za-z0-9]{2}/.test(s.segment)){
        const ts=tops.slice(pos,pos+L).filter(x=>x!==null);
        if(new Set(ts).size>1){split++;if(ex.length<6)ex.push(s.segment)}
      }
      pos+=L;
    }
    for(let i=1;i<t.length;i++){if(tops[i]!==null&&tops[i-1]!==null&&tops[i]>tops[i-1]+2&&/[，。、；：！？）」』]/.test(t[i]))punct++}
    const blk=el.closest('p,li,h1,h2,h3,h4,dd,figcaption,blockquote,div'); if(blk)blocks.add(blk);
   }
   for(const blk of blocks){const tx=blk.innerText.trim();if(tx.length<12||blk.children.length>3)continue;
     const rg=document.createRange();rg.selectNodeContents(blk);const rs=[...rg.getClientRects()].filter(r=>r.width>0);
     const lines=[...new Set(rs.map(r=>Math.round(r.bottom)))].sort((a,b)=>a-b); if(lines.length<2)continue;
     const last=rs.filter(r=>Math.round(r.bottom)===lines[lines.length-1]);const fs=parseFloat(getComputedStyle(blk).fontSize);
     const wsum=last.reduce((a,r)=>a+r.width,0); if(wsum<fs*2.2)orph++}
   const body=document.body.innerText;
   const ph=(body.match(/待本人|待補|待確認|TBD|XXX|Lorem|佔位|placeholder/gi)||[]).length;
   const foot=['製作','出品人','榮樹下'].filter(k=>body.slice(-600).includes(k)).length;
   return {split,orph,punct,overflow:document.documentElement.scrollWidth>innerWidth,ph,foot,ex};
  });
  console.log(url.replace('https://event.bymyway.com/curated/',''),JSON.stringify(r));
  await p.close();
 }
 await b.close();
})();
