#!/usr/bin/env python3
"""把 muse-paste.txt 全文直接平鋪成 muse-paste.html（純文字、不用點、不用 JS）。
改了 muse-paste.txt 之後跑一次：python3 tools/build_muse_paste.py
"""
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / "muse-paste.txt").read_text(encoding="utf-8")
lines = src.rstrip("\n").split("\n")
BAR = re.compile(r"^═{5,}$")

# 切段：「═══／標題／═══」為一個段落標題
blocks = []  # (title or None, [lines])
cur_title, cur = None, []
i = 0
while i < len(lines):
    if BAR.match(lines[i]) and i + 2 < len(lines) and BAR.match(lines[i + 2]):
        blocks.append((cur_title, cur))
        cur_title, cur = lines[i + 1].strip(), []
        i += 3
        continue
    cur.append(lines[i])
    i += 1
blocks.append((cur_title, cur))

out = []
for title, body in blocks:
    text = "\n".join(body).strip("\n")
    if title:
        out.append(f"<h2>{html.escape(title)}</h2>")
    if not text:
        continue
    cls = "code" if title and title.startswith("附錄") else "t"
    tag = "pre" if cls == "code" else "div"
    body_html = html.escape(text)
    if cls == "t":  # 網址做成可點的連結
        body_html = re.sub(r'https?://[^\s<>（）「」，、。]+',
                           lambda m: m[0] if '&lt;' in m[0] else f'<a href="{m[0]}">{m[0]}</a>', body_html)
    out.append(f'<{tag} class="{cls}">{body_html}</{tag}>')

page = f"""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>給 Muse 的網頁製作交辦（大樹教練親自交辦）全文</title>
<meta name="description" content="大樹教練交給 Muse 的網頁製作規則全文，整頁就是全文，直接閱讀即可。">
<style>
body{{font:20px/1.8 "Noto Sans TC",system-ui,sans-serif;margin:0;background:#faf7f0;color:#2b2b2b}}
main{{max-width:900px;margin:0 auto;padding:40px 24px 80px}}
h1{{font-size:32px;line-height:1.4;margin:0 0 24px}}
h2{{font-size:26px;line-height:1.4;margin:48px 0 16px;padding-top:16px;border-top:3px solid #2f6b3a;color:#2f6b3a}}
a{{color:#1f5fa8}}
.t{{white-space:pre-wrap;overflow-wrap:anywhere}}
.code{{white-space:pre-wrap;overflow-wrap:anywhere;font:16px/1.6 ui-monospace,Menlo,monospace;background:#fff;border:1px solid #ddd;border-radius:8px;padding:16px;margin:0}}
</style></head><body><main>
<h1>給 Muse 的網頁製作交辦（全文）</h1>
{chr(10).join(out)}
</main></body></html>
"""
(ROOT / "muse-paste.html").write_text(page, encoding="utf-8")
print(f"OK muse-paste.html  原文 {len(src):,} 字元  {len(blocks)-1} 個段落標題")
