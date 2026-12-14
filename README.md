# 大樹教練製作網頁的綜合指令集

給 TAVA AI 與 MUSE 共用的一份入口指令（2026-11-21 教練交辦，整合 TAVA 三份 playbook 與 MUSE 總指令）。

- 教練用的頁面：https://coach1973.github.io/bigtree-web-guide/
- AI 入口：go.txt → 種類模組（a-brand / b-course / c-assoc）→ effects.txt → deliver-tava / deliver-muse
- 選配 SOP（教練明講才讀）：opt-official-site.txt、opt-online-course.txt
- 起因：教練要一行指令讓 TAVA、MUSE 自己判斷「我是誰、做哪一種網頁」；不確定是 MUSE 一律當 TAVA（不生圖），避免誤扣點。圖片網頁用一律 300KB 以下。

## 唯一正式版（2026-11-30 教練拍板）
做網頁的規則只改這個倉庫。舊的 MUSE 一行指令（tava-to-claude/muse.html、muse.txt）、網頁一鍵導入（tava-brand-web-playbook）已改成只指路到這裡，裡面沒有規則可改。教練有新規則 → 寫進這裡的 go.txt／a-brand／b-course／c-assoc／deliver-*。

## Muse 專用貼文版（2026-11-30 教練交辦；2026-12-10 改成零連結單一全文）
muse-paste.txt＝Muse 專用、整份純文字、**不含任何網路連結**（Muse 平台限制：只吃完整、不帶連結的檔）。
內容＝go＋a/b/c＋deliver-muse（教練第一人稱）＋特效庫 51 招全文（每頁至少用 20 項）＋反向技能書的拆解流程與經驗＋官方網站 SOP＋線上課程 SOP＋兩支小程式；沒有任何 TAVA 內容。
所有必須寫進網頁的網址，集中放在檔案開頭的「網址還原表」，用中文字寫（冒號／斜線／點），文中用【網址N】記號。
教練開 muse-paste.html 按「一鍵複製全文」貼給 Muse。改了 muse-paste.txt 之後跑 python3 tools/build_muse_paste.py（含零連結守門，有 http／網域／TAVA 就擋下）。
🔴 改 go.txt／a-brand／b-course／c-assoc／deliver-muse／effects／opt-* 任何一條，同一輪也要改 muse-paste.txt。
