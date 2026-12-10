#!/usr/bin/env python3
"""把 muse-paste.txt（Muse 專用、零連結、單一純文字全文）做成 muse-paste.html：
整頁就是全文＋一顆「一鍵複製全文」按鈕。頁面裡不放任何超連結。
改了 muse-paste.txt 之後跑一次：python3 tools/build_muse_paste.py
"""
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / "muse-paste.txt").read_text(encoding="utf-8")

# 守門：全文不得出現任何網路連結或網域（Muse 平台限制）
bad = re.findall(r"https?:|www\.|[A-Za-z0-9-]+\.(?:com|tw|io|org|net|app|dev)\b(?!\w)", src)
if bad:
    raise SystemExit("❌ muse-paste.txt 還有網址／網域：" + ", ".join(sorted(set(bad))))
if re.search(r"TAVA|tava", src):
    raise SystemExit("❌ muse-paste.txt 不該出現 TAVA")

body = html.escape(src)
n = len(src)
page = f"""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>給 Muse 的網頁製作交辦（純文字全文・零連結）</title>
<meta name="description" content="Muse 專用：整份純文字、不含任何網路連結的網頁製作交辦全文，含特效庫 47 招、官網與線上課程做法，一鍵複製貼給 Muse。">
<style>
body{{font:20px/1.8 "Noto Sans TC",system-ui,sans-serif;margin:0;background:#faf7f0;color:#2b2b2b}}
main{{max-width:900px;margin:0 auto;padding:32px 24px 80px}}
h1{{font-size:30px;line-height:1.4;margin:0 0 12px}}
.bar{{position:sticky;top:0;background:#faf7f0;padding:12px 0;border-bottom:3px solid #2f6b3a;display:flex;gap:16px;align-items:center;flex-wrap:wrap}}
button{{font:700 24px "Noto Sans TC",system-ui,sans-serif;background:#2f6b3a;color:#fff;border:0;border-radius:12px;padding:14px 28px;cursor:pointer}}
button.ok{{background:#b4560c}}
.note{{font-size:20px;color:#555}}
pre{{white-space:pre-wrap;overflow-wrap:anywhere;font:20px/1.7 ui-monospace,Menlo,"Noto Sans TC",monospace;background:#fff;border:1px solid #ddd;border-radius:8px;padding:20px;margin-top:20px}}
</style></head><body><main>
<h1>給 Muse 的網頁製作交辦（全文）</h1>
<div class="bar"><button id="cp">一鍵複製全文</button><span class="note">共 {n:,} 字，全文沒有任何網路連結。按一下，直接貼給 Muse。</span></div>
<pre id="t">{body}</pre>
</main>
<script>
document.getElementById('cp').addEventListener('click',async function(){{
  var b=this,t=document.getElementById('t').textContent;
  try{{await navigator.clipboard.writeText(t)}}catch(e){{
    var r=document.createRange();r.selectNodeContents(document.getElementById('t'));var s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('copy');s.removeAllRanges();
  }}
  b.textContent='已複製 ✔';b.className='ok';setTimeout(function(){{b.textContent='一鍵複製全文';b.className=''}},2500);
}});
</script>
</body></html>
"""
(ROOT / "muse-paste.html").write_text(page, encoding="utf-8")
print(f"OK muse-paste.html  全文 {n:,} 字  零連結檢查通過")
