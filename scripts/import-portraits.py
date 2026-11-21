#!/usr/bin/env python3
"""从 PoseWear 的 portrait 素材目录导入预设人像。

用法:
    python3 scripts/import-portraits.py [PORTRAIT_ROOT]

默认读取 ../posewear-partial/portrait。图片会缩放为 720×900 WebP，
并生成 dist/portraits.js，供前端作为「人像」槽位的预设数据。
"""
import glob
import json
import os
import re
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'posewear-partial', 'portrait'))
OUT = os.path.join(ROOT, 'dist', 'portraits')
MAX = (720, 900)
QUALITY = 82


def ranking_ids(path):
    if not os.path.exists(path):
        return []
    text = open(path, encoding='utf-8').read()
    try:
        data = json.loads(text[text.index('=') + 1:].strip().rstrip(';'))
        return data.get('top', {}).get('総合', [])
    except Exception:
        return []


def main():
    thumb_dir = os.path.join(SRC, 'img', 'thumb')
    full_dir = os.path.join(SRC, 'img', 'full')
    ids = [os.path.splitext(os.path.basename(p))[0] for p in glob.glob(os.path.join(thumb_dir, '*.webp'))]
    if not ids:
        sys.exit('找不到人像图片：%s' % thumb_dir)

    ranked = [i for i in ranking_ids(os.path.join(SRC, 'ranking.js')) if i in ids]
    order = ranked + sorted(set(ids) - set(ranked))
    os.makedirs(OUT, exist_ok=True)

    items = []
    for n, image_id in enumerate(order, 1):
        full = os.path.join(full_dir, image_id + '.png')
        if not os.path.exists(full):
            matches = glob.glob(os.path.join(full_dir, image_id + '.*'))
            if not matches:
                print('跳过缺失原图：' + image_id)
                continue
            full = matches[0]
        im = Image.open(full).convert('RGB')
        im.thumbnail(MAX)
        dst = os.path.join(OUT, image_id + '.webp')
        im.save(dst, 'WEBP', quality=QUALITY, method=6)
        items.append({
            'id': image_id,
            'name': '人像 %02d' % n,
            'slot': 'portrait',
            'kind': 'portrait',
            'photo': 'portraits/' + image_id + '.webp',
            'origin': '预设',
        })

    with open(os.path.join(ROOT, 'dist', 'portraits.js'), 'w', encoding='utf-8') as f:
        f.write('window.PORTRAIT_ITEMS = ')
        json.dump(items, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    print('导入 %d 张人像 -> %s' % (len(items), OUT))


if __name__ == '__main__':
    main()
