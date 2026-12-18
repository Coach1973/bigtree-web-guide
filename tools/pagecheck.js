/* 大樹網頁第一版自檢（2026-11-30 軍師）
   把 11/16～11/30 Muse 頁被退件修版的原因，全部變成程式量測。0 筆才交件。
   用法一（任何能在網頁裡執行 JS 的瀏覽器工具／主控台），在要檢查的頁面上執行：
     await fetch('https://coach1973.github.io/bigtree-web-guide/tools/pagecheck.js').then(r=>r.text()).then(eval)
   會回傳一份結果（ok＝true 才算過），同時印在主控台。請在 1919、1440、390 三種寬度各跑一次。
   用法二（有 node＋playwright）：node audit1919.js <網址或本機 index.html>，自動跑三種寬度。
   注意：先不要捲動就跑一次（量「打開就看得到」），本程式會自己捲到底再量其他項。 */
(async () => {
  const W = innerWidth, R = {}, add = (k, ex) => { (R[k] = R[k] || { n: 0, ex: [] }).n++; if (ex && R[k].ex.length < 5) R[k].ex.push(String(ex).slice(0, 40)); };
  const vis = el => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && !el.closest('script,style,noscript,template,[aria-hidden="true"]'); };
  const label = el => (el.innerText || el.getAttribute('alt') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 24);

  // ① 打開就看得到：還沒捲動時，畫面內的字不能是透明的、數字不能停在 0
  for (const el of document.querySelectorAll('main *, section *, header *')) {
    const r = el.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0 || !r.width) continue;
    if (!vis(el) || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    let o = 1; for (let p = el; p && p !== document.body; p = p.parentElement) o *= +getComputedStyle(p).opacity;
    if (o < 0.15) add('首屏文字透明（要捲動或動畫才出現）', label(el));
  }
  for (const el of document.querySelectorAll('[data-count],[data-to],[data-target],[data-num],[data-value]')) {
    const want = el.dataset.count || el.dataset.to || el.dataset.target || el.dataset.num || el.dataset.value;
    if (/^[\d,.]+$/.test(want || '') && el.textContent.replace(/[^\d]/g, '') !== want.replace(/[^\d]/g, '')) add('數字沒有預設最終值', want);
  }

  // 捲到底讓延遲載入的東西出來，再量其他項
  for (let y = 0; y < document.body.scrollHeight; y += Math.round(innerHeight * .8)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); }
  await new Promise(r => setTimeout(r, 900)); scrollTo(0, 0); await new Promise(r => setTimeout(r, 300));

  // ② 中文斷詞、行首標點、孤字：以電腦寬（1000 以上）為準；手機窄欄允許正常斷行，只量左右超出與字級
  const DESK = W >= 1000;
  const seg = new Intl.Segmenter('zh-Hant', { granularity: 'word' });
  const blocks = new Set(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), rg = document.createRange();
  for (let n; (n = tw.nextNode());) {
    const t = n.textContent; if (!t.trim() || !vis(n.parentElement)) continue;
    const tops = []; for (let i = 0; i < t.length; i++) { rg.setStart(n, i); rg.setEnd(n, i + 1); const rr = rg.getClientRects(); tops.push(rr.length ? Math.round(rr[0].top) : null); }
    let pos = 0;
    for (const s of seg.segment(t)) {
      const L = s.segment.length;
      if (DESK && L >= 2 && s.isWordLike && /[一-鿿]{2}|[A-Za-z0-9]{2}/.test(s.segment) && new Set(tops.slice(pos, pos + L).filter(x => x !== null)).size > 1) add('雙字詞被行尾切開（斷詞）', s.segment);
      pos += L;
    }
    for (let i = 1; i < t.length; i++) if (tops[i] !== null && tops[i - 1] !== null && tops[i] > tops[i - 1] + 2 && /[，。、；：！？）」』]/.test(t[i])) add('標點跑到行首', t.slice(Math.max(0, i - 6), i + 1));
    const b = n.parentElement.closest('p,li,h1,h2,h3,h4,h5,dd,dt,figcaption,blockquote,td'); if (b) blocks.add(b);
  }
  // ③ 孤字：段落最後一行不到兩個字寬
  // 2026-12-18 教練抓到：數字大字「1,600+ 場」的「場」單獨掉行（大字在 div/b/span 裡、字數少於 8，原本漏掉）。
  // 補：沒有子元素的葉節點（div/b/strong/span/a/button/em/small）也納入，字數門檻降到 3。
  if (DESK) for (const el of document.querySelectorAll('div,b,strong,span,a,button,em,small')) {
    if (el.children.length || el.closest('.reel,script,style') || el.innerText.trim().length < 3) continue; blocks.add(el);
  }
  for (const b of DESK ? blocks : []) {
    if (b.innerText.trim().length < 3 || b.querySelector('.reel')) continue;   // 滾輪數字（藏在畫面外的 0～9）不算行
    rg.selectNodeContents(b); const rs = [...rg.getClientRects()].filter(r => r.width > 1);
    const lines = [...new Set(rs.map(r => Math.round(r.bottom)))].sort((a, c) => a - c); if (lines.length < 2) continue;
    const w = rs.filter(r => Math.round(r.bottom) === lines[lines.length - 1]).reduce((a, r) => a + r.width, 0);
    if (w < parseFloat(getComputedStyle(b).fontSize) * 2.2) add('孤字（最後一行只剩一兩個字）', b.innerText.trim().slice(-8));
  }

  // ④ 版面
  if (document.documentElement.scrollWidth > innerWidth + 1) add('畫面左右超出', document.documentElement.scrollWidth + 'px');
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el) || el.closest('[data-pf-small-ok],[class^="dsc-"],[class*=" dsc-"]') || !el.offsetParent) continue;
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 19.5 && !/^(SUP|SUB)$/.test(el.tagName)) add('字小於 20px', label(el) + ' ' + fs + 'px');
  }
  // 半空卡片：同一排卡片，某張下面空一大塊
  for (const g of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(g); if (!/grid|flex/.test(cs.display) || g.children.length < 2) continue;
    const kids = [...g.children].filter(k => vis(k) && k.getBoundingClientRect().height > 180); if (kids.length < 2) continue;
    const tops = new Set(kids.map(k => Math.round(k.getBoundingClientRect().top))); if (tops.size === kids.length) continue; // 不在同一排
    for (const k of kids) {
      const kr = k.getBoundingClientRect(); let bottom = kr.top;
      for (const d of k.querySelectorAll('*')) { if (!vis(d) || d.children.length) continue; const r = d.getBoundingClientRect(); if (r.height) bottom = Math.max(bottom, r.bottom); }
      const gap = kr.bottom - bottom; if (gap > 140 && gap > kr.height * .35) add('卡片下半部空一大塊', label(k));
    }
  }
  // 手機表頭：連結太多要有漢堡
  if (W < 600) { const h = document.querySelector('header,nav'); if (h && h.getBoundingClientRect().height > 100 && h.getBoundingClientRect().height < 600) add('手機表頭超過一行（要漢堡選單）', Math.round(h.getBoundingClientRect().height) + 'px'); }

  // ⑤ 圖片
  const seen = new Map();
  for (const im of document.images) {
    if (!vis(im)) continue;
    if (im.getAttribute('src') && im.complete && !im.naturalWidth) add('破圖', im.getAttribute('src'));
    if (im.naturalWidth && im.naturalHeight && !/^(cover|contain|scale-down)$/.test(getComputedStyle(im).objectFit)) { // 圖片比例被拉變形（寫了 height 屬性卻沒設 height:auto 最常見）
      const r = im.getBoundingClientRect(), k = (r.width / r.height) / (im.naturalWidth / im.naturalHeight);
      if (r.width > 20 && r.height > 20 && Math.abs(k - 1) > .03) add('圖片被拉扁或拉長', (im.getAttribute('alt') || im.getAttribute('src') || '').slice(0, 30) + ' 比例走樣 ×' + k.toFixed(2));
    }
    const u = im.currentSrc || im.src, key = u.length + ':' + u.slice(-120); if (im.closest('.marquee,[class*="marquee"],[class*="ticker"]')) continue;
    const o = seen.get(key) || { c: 0, name: im.getAttribute('alt') || u.split('/').pop().slice(0, 30) }; o.c++; seen.set(key, o);
  }
  for (const [, o] of seen) if (o.c > 1) add('同一張照片出現多次', o.name + ' ×' + o.c);
  for (const e of performance.getEntriesByType('resource')) if (e.initiatorType === 'img' && (e.encodedBodySize || e.transferSize) > 307200) add('單張圖超過 300KB', e.name.split('/').pop());

  // ⑥ 字眼與頁尾
  const all = document.body.innerText + ' ' + [...document.querySelectorAll('[alt],[title],[aria-label]')].map(e => e.getAttribute('alt') + e.getAttribute('title') + e.getAttribute('aria-label')).join(' ') + document.title;
  for (const w of ['待確認', '未確認', '尚未確認', '待本人', '待補', '待提供', '尚待', '本人提供', '教練提供', '證件照', '請先透過教練', '請本人', 'TODO', 'Lorem', 'XXX', '○○']) if (all.includes(w)) add('佔位／推諉字眼', w);
  const hrefs = [...document.querySelectorAll('footer a, a')].map(a => a.href);
  if (!/AI\s*製作/.test(all)) add('頁尾缺「本網頁由 ○○ AI 製作」');
  for (const [k, u] of [['出品人 大樹教練', 'bymyway.com'], ['友善連結 榮樹下', '/curated/rongtree'], ['顧問師天團', '/curated/skyteam']]) if (!hrefs.some(h => h.includes(u))) add('頁尾缺連結：' + k);
  if (!document.querySelector('a#brandTop, a.brand[href="#"]')) add('表頭名字不能點回最上面');

  const out = { 寬度: W, ok: !Object.keys(R).length, 問題數: Object.values(R).reduce((a, r) => a + r.n, 0), 明細: R };
  console.log('【大樹網頁自檢】', JSON.stringify(out, null, 1));
  return out;
})()
