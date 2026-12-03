/* 大樹網頁「不斷詞＋不留孤字」小程式（2026-11-30 軍師）
   直接整段貼進 index.html 最後的 <script> 裡（不要外連）。CSS 另外要有：
   .nw{white-space:nowrap}
   做的事：網頁打開時，把「數字＋單位、括號來源、書名、引號短語、英文詞組」包成不換行，
   再用瀏覽器中文斷詞把兩字以上的詞包成不換行（詞語不拆），再把每段文字的最後 4 個字（結尾是標點就 5 個）黏在一起，避免最後一行只剩一兩個字。 */
(function () {
  var PAT = /\d{4}\/\d{1,2}(?:\/\d{1,2})?|(?:全球|全台|全國|亞洲|亞太)?第\s?\d+\s?(?:名|屆|期|位|次|梯)|(?:\d+\s?(?:金|銀|銅|佳作|優選|入選)\s?){2,}|\d[\d,.]*\s?(?:年代|年|月|日|位|名|家|張|間|屆|號|歲|萬|億|元|分鐘|小時|天|週|%|％|公里|公尺|個|項|場|次|人|件|本|部|座|所|期|堂|梯|席|樓|段|巷|弄)|[（(][^（）()]{1,12}[）)]|《[^《》]{1,16}》|「[^「」]{1,10}」|[A-Za-z][A-Za-z0-9.&'’\-]*(?:\s[A-Za-z0-9][A-Za-z0-9.&'’\-]*){0,3}/g;
  var SKIP = 'script,style,noscript,textarea,input,select,code,pre,.nw,[data-no-nw]';
  function wrapText(node) {
    var t = node.nodeValue; PAT.lastIndex = 0; if (!PAT.test(t)) return; PAT.lastIndex = 0;
    var f = document.createDocumentFragment(), last = 0, m;
    while ((m = PAT.exec(t))) {
      if (m[0].length < 2) continue;
      f.appendChild(document.createTextNode(t.slice(last, m.index)));
      var s = document.createElement('span'); s.className = 'nw'; s.textContent = m[0]; f.appendChild(s);
      last = m.index + m[0].length;
    }
    f.appendChild(document.createTextNode(t.slice(last)));
    node.parentNode.replaceChild(f, node);
  }
  var root = document.querySelector('main') || document.body;
  // 前置：flex／grid 的容器裡，每一段文字本來就是「一個項目」；後面會把文字切成很多小塊，會變成很多項目、中間多出間距。
  // 所以先把這種容器底下的每段文字各包一層 span，保持原本「一段文字＝一個項目」。
  root.querySelectorAll('*').forEach(function (el) {
    if (el.closest(SKIP) || !/flex|grid/.test(getComputedStyle(el).display)) return;
    [].slice.call(el.childNodes).forEach(function (c) {
      if (c.nodeType === 3 && c.nodeValue.trim()) { var w0 = document.createElement('span'); c.parentNode.replaceChild(w0, c); w0.appendChild(c); }
    });
  });
  var list = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
  while ((n = w.nextNode())) if (n.nodeValue.trim() && !n.parentElement.closest(SKIP)) list.push(n);
  list.forEach(wrapText);
  // 段尾防孤字：p、li、h1～h4、figcaption、dd、blockquote 的最後一個文字節點
  root.querySelectorAll('p,li,h1,h2,h3,h4,figcaption,dd,blockquote').forEach(function (el) {
    if (el.closest(SKIP) || el.textContent.trim().length < 10) return;
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), lastNode = null, x;
    while ((x = tw.nextNode())) if (x.nodeValue.trim() && !x.parentElement.closest('.nw')) lastNode = x;
    if (!lastNode) return;
    var v = lastNode.nodeValue.replace(/\s+$/, ''), k = /[，。、；：！？」』）]$/.test(v) ? 5 : 4;
    if (v.length <= k) return;
    var s = document.createElement('span'); s.className = 'nw'; s.textContent = v.slice(-k);
    lastNode.nodeValue = v.slice(0, -k); lastNode.parentNode.insertBefore(s, lastNode.nextSibling);
  });
  // 詞語不拆（2026-12-03 加）：用瀏覽器內建中文斷詞，在「詞與詞之間」放可換行位置（<wbr>），
  // 並對該段文字開 word-break:keep-all（只在詞與詞之間換行），所以「音樂會」「協會」不會被行尾切成兩半。
  // 不用包成不換行的 span（實測相鄰 span 會黏成一長串、手機畫面被撐破）。瀏覽器沒有 Intl.Segmenter 時自動略過。
  if (window.Intl && Intl.Segmenter) {
    var st = document.createElement('style'); st.textContent = '.kz{word-break:keep-all;overflow-wrap:anywhere}'; document.head.appendChild(st);
    var sg = new Intl.Segmenter('zh-Hant', { granularity: 'word' }), CJK = /[\u4e00-\u9fff]/;
    var tw2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L2 = [], q;
    while ((q = tw2.nextNode())) if (CJK.test(q.nodeValue) && !q.parentElement.closest(SKIP + ',[aria-hidden="true"]')) L2.push(q);
    L2.forEach(function (node) {
      var f = document.createDocumentFragment(), prevWord = false, any = false;
      for (var it of sg.segment(node.nodeValue)) {
        var isW = it.isWordLike && CJK.test(it.segment);
        if (isW && prevWord) { f.appendChild(document.createElement('wbr')); any = true; }
        f.appendChild(document.createTextNode(it.segment)); prevWord = isW;
      }
      if (any) { var par = node.parentNode; par.replaceChild(f, node); par.classList.add('kz'); }
    });
  }
})();
