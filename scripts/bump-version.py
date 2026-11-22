#!/usr/bin/env python3
"""给 dist/index.html 里的本地静态资源 URL 更新 ?v= 版本号。

修改 CSS/JS 后运行一次，浏览器普通刷新即可加载新文件，不需要强制刷新。
"""
import re
import time
from pathlib import Path

p = Path(__file__).resolve().parent.parent / 'dist' / 'index.html'
s = p.read_text(encoding='utf-8')
v = time.strftime('%Y%m%d%H%M%S')
s, n = re.subn(r'\?v=[^"\']+', '?v=' + v, s)
p.write_text(s, encoding='utf-8')
print('updated %d asset URLs to ?v=%s' % (n, v))
