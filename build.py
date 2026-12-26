#!/usr/bin/env python3
"""Ghép mã nguồn trong src/ thành 1 file HTML chạy offline: TroLyGiayTo.html

Cách dùng:  python build.py
- src/index.html   : khung trang
- src/style.css    : giao diện (font trong src/fonts được nhúng base64)
- src/app.js       : lõi: dữ liệu, mẫu, quy tắc nhắc, giao diện; phiên bản lấy từ APP_VER
- src/modules/*.js : chức năng tách riêng (đọc/ghi Excel, danh sách GPLX, tự cập nhật)
- src/start.js     : khởi động (chạy sau cùng)
- src/templates/   : mẫu Word (.docx) — sửa bằng Word rồi build lại
- src/vendor/      : thư viện JSZip
Đồng thời ghi version.json (để tool kiểm tra bản mới trên GitHub).
"""
import base64, json, re, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
rd = lambda p, m='r': open(os.path.join(SRC, p), m, **({} if 'b' in m else {'encoding': 'utf-8'})).read()

def build():
    css = re.sub(r'url\((fonts/[^)]+\.woff2)\)',
                 lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(rd(m.group(1), 'rb')).decode() + ')', rd('style.css'))
    order = json.loads(rd('templates/order.json'))
    extra = sorted(f[:-5] for f in os.listdir(os.path.join(SRC, 'templates')) if f.endswith('.docx') and f[:-5] not in order)
    tpl = {k: base64.b64encode(rd(f'templates/{k}.docx', 'rb')).decode() for k in order + extra}
    mods = sorted(f for f in os.listdir(os.path.join(SRC, 'modules')) if f.endswith('.js'))
    app = '\n'.join([rd('app.js')] + [f'/* ===== modules/{f} ===== */\n' + rd('modules/' + f) for f in mods] + [rd('start.js')])
    app = app.replace('/*@TEMPLATES@*/', json.dumps(tpl), 1)
    ver = re.search(r"const APP_VER='([^']+)',APP_DATE='([^']+)'", app)
    if not ver: sys.exit('Không thấy APP_VER trong src/app.js')
    log = re.search(r"const CHANGELOG=\[\n \['[^']+','[^']+','([^']*)'\]", app)
    html = (rd('index.html').replace('{{VER}}', ver.group(1)).replace('/*@CSS@*/', css, 1)
            .replace('/*@JSZIP@*/', rd('vendor/jszip.min.js'), 1).replace('/*@APP@*/', app, 1))
    out = os.path.join(ROOT, 'TroLyGiayTo.html')
    open(out, 'w', encoding='utf-8').write(html)
    json.dump({'version': ver.group(1), 'date': ver.group(2), 'notes': log.group(1) if log else '',
               'file': 'TroLyGiayTo.html'}, open(os.path.join(ROOT, 'version.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    # nhật ký thay đổi cho GitHub
    blk = app[app.find('const CHANGELOG=['):]
    blk = blk[:blk.find('];') + 2]
    items = re.findall(r"\['([^']+)','([^']+)','((?:[^'\\]|\\.)*)'\]", blk)
    md = '# Nhật ký thay đổi\n\nTự sinh từ `CHANGELOG` trong `src/app.js` mỗi lần chạy `python build.py`.\n\n'
    md += ''.join(f'## {v} — {d}\n{t}\n\n' for v, d, t in items)
    open(os.path.join(ROOT, 'CHANGELOG.md'), 'w', encoding='utf-8').write(md)
    print(f'Đã build v{ver.group(1)} -> {out} ({len(html)//1024} KB)')

if __name__ == '__main__':
    build()
