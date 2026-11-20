#!/usr/bin/env python3
"""从 PoseWear 的构建产物中导入非成人向姿势库。

用法:
    python3 scripts/import-poses.py [POSEWEAR_ROOT]

默认读取 ../posewear（与项目根同级）。只导入没有 `a` 标记的姿势，
即 PoseWear 默认公开的安全姿势；成人向 / 双人互动类不进入试衣间素材。
"""
import glob
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'posewear'))
OUT = os.path.join(ROOT, 'dist', 'poses')
FULL_MAX = (720, 960)
THUMB_MAX = (300, 400)
QUALITY = 78


def main():
    data_path = glob.glob(os.path.join(SRC, 'dist', 'assets', 'poses.*.json'))
    if not data_path:
        sys.exit('找不到 PoseWear 的 poses.*.json：%s' % SRC)
    raw = json.load(open(data_path[0], encoding='utf-8'))
    poses = [p for p in raw if not p.get('a')]

    for sub in ('i', 't'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)

    def convert(src, dst, box):
        im = Image.open(src).convert('RGB')
        im.thumbnail(box)
        im.save(dst, 'WEBP', quality=QUALITY, method=6)

    out = []
    for p in poses:
        angles = []
        for a in p['angles']:
            name = os.path.basename(a['i'])
            convert(os.path.join(SRC, 'dist', a['i']), os.path.join(OUT, 'i', name), FULL_MAX)
            convert(os.path.join(SRC, 'dist', a['t']), os.path.join(OUT, 't', name), THUMB_MAX)
            angles.append({'zh': a['zh'], 'en': a['en'], 'src': 'poses/i/' + name, 'thumb': 'poses/t/' + name})
        out.append({
            'id': p['id'], 'no': p['no'], 'line': p['line'], 'lineEn': p['lineEn'],
            'cat': p['cat'], 'zh': p['zh'], 'en': p['en'], 'angles': angles,
        })

    meta = {'source': 'PoseWear (posewear.pages.dev)', 'note': '仅包含非成人向姿势', 'count': len(out), 'poses': out}
    with open(os.path.join(OUT, 'poses.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, separators=(',', ':'))
    print('导入 %d 组姿势 / %d 张图 -> %s' % (len(out), sum(len(p['angles']) for p in out), OUT))


if __name__ == '__main__':
    main()
