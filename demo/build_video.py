#!/usr/bin/env python3
"""Build the demo video from the screenshots in demo/screens."""
import os, subprocess, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(ROOT, 'screens')
NARR = os.path.join(ROOT, 'narration')
BUILD = os.path.join(ROOT, 'build')
OUT = os.path.join(ROOT, 'fitting-room-demo.mp4')
W, H = 1920, 1080
FPS = 30
TRANS = 0.55
SANS = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
SANS_R = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
SERIF = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
ACCENT = (217, 160, 173)
WHITE = (248, 244, 241)
MUTED = (185, 170, 164)
DARK = (36, 29, 28)
DARK2 = (20, 16, 15)

os.makedirs(BUILD, exist_ok=True)

def font(path, size):
    return ImageFont.truetype(path, size, index=2)

def gradient(w, h, top, bottom):
    im = Image.new('RGB', (w, h), top)
    d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / max(1, h - 1)
        c = tuple(round(top[i] * (1 - t) + bottom[i] * t) for i in range(3))
        d.line([(0, y), (w, y)], fill=c)
    return im

def glow(im, xy, radius, color, alpha):
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([xy[0] - radius, xy[1] - radius, xy[0] + radius, xy[1] + radius], fill=color + (alpha,))
    layer = layer.filter(ImageFilter.GaussianBlur(radius // 3))
    im.alpha_composite(layer)

def center_text(d, y, text, f, fill, anchor='mm', x=W // 2):
    d.text((x, y), text, font=f, fill=fill, anchor=anchor)

def make_title():
    im = gradient(W, H, DARK, DARK2).convert('RGBA')
    glow(im, (1520, 260), 380, ACCENT, 26)
    glow(im, (300, 900), 420, (120, 90, 100), 30)
    d = ImageDraw.Draw(im)
    # top kicker
    center_text(d, 300, 'A I   V I R T U A L   F I T T I N G   R O O M', font(SANS, 22), ACCENT)
    # accent line
    d.rounded_rectangle([W//2 - 45, 340, W//2 + 45, 344], radius=2, fill=ACCENT)
    center_text(d, 430, '女装模拟器', font(SERIF, 118), WHITE)
    center_text(d, 560, '选姿势 · 换单品 · 一键试穿', font(SANS_R, 40), (232, 217, 212))
    center_text(d, 660, '100+ 预设单品     98 组姿势参考     AI 真人试穿', font(SANS_R, 26), MUTED)
    # small corner marks
    d.line([(80, 80), (150, 80)], fill=(255,255,255,40), width=2)
    d.line([(80, 80), (80, 150)], fill=(255,255,255,40), width=2)
    d.line([(W-80, H-80), (W-150, H-80)], fill=(255,255,255,40), width=2)
    d.line([(W-80, H-80), (W-80, H-150)], fill=(255,255,255,40), width=2)
    p = os.path.join(BUILD, 'title.png'); im.convert('RGB').save(p); return p

def make_outro():
    im = gradient(W, H, DARK, DARK2).convert('RGBA')
    glow(im, (1500, 780), 420, ACCENT, 22)
    d = ImageDraw.Draw(im)
    center_text(d, 300, '女装模拟器', font(SERIF, 96), WHITE)
    center_text(d, 410, 'AI 虚拟试衣间', font(SANS_R, 32), MUTED)
    # URL pill
    text = 'nz.ai-game.com'
    f = font(SANS, 54)
    bb = d.textbbox((0, 0), text, font=f)
    tw = bb[2] - bb[0]
    pw, ph = tw + 120, 112
    x0, y0 = W//2 - pw//2, 500
    pill = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pill)
    pd.rounded_rectangle([0, 0, pw, ph], radius=56, fill=(255,255,255,18), outline=ACCENT + (180,), width=2)
    im.alpha_composite(pill, (x0, y0))
    d = ImageDraw.Draw(im)
    center_text(d, y0 + ph//2 + 2, text, f, WHITE)
    center_text(d, 690, '立即体验 · 100+ 单品 · 98 组姿势', font(SANS_R, 26), MUTED)
    d.rounded_rectangle([W//2 - 40, 760, W//2 + 40, 764], radius=2, fill=ACCENT)
    center_text(d, 820, '所有数据保存在本地浏览器', font(SANS_R, 22), (150, 132, 126))
    p = os.path.join(BUILD, 'outro.png'); im.convert('RGB').save(p); return p

def make_caption(text):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f = font(SANS_R, 30)
    bb = d.textbbox((0, 0), text, font=f)
    tw = bb[2] - bb[0]
    bw = tw + 100
    bh = 64
    x0 = (W - bw) // 2
    y0 = 26
    # shadow
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle([x0+2, y0+8, x0+bw+2, y0+bh+8], radius=32, fill=(0, 0, 0, 110))
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    im.alpha_composite(sh)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([x0, y0, x0+bw, y0+bh], radius=32, fill=(31, 26, 25, 236), outline=(255, 255, 255, 26), width=1)
    d.rounded_rectangle([x0+28, y0+18, x0+32, y0+bh-18], radius=2, fill=ACCENT)
    d.text((x0+52, y0+16), text, font=f, fill=WHITE)
    return im

def make_mobile_combo():
    bg = gradient(W, H, DARK, DARK2).convert('RGBA')
    glow(bg, (400, 500), 420, (120, 90, 100), 24)
    glow(bg, (1500, 500), 420, ACCENT, 18)
    d = ImageDraw.Draw(bg)
    phones = [('主页面', os.path.join(SHOTS, '09-mobile.png')), ('衣橱二级页面', os.path.join(SHOTS, '10-mobile-closet.png'))]
    ph_w, ph_h = 360, 780
    positions = [(W//2 - ph_w - 70, 200), (W//2 + 70, 200)]
    for (label, path), (x, y) in zip(phones, positions):
        # shadow
        sh = Image.new('RGBA', bg.size, (0,0,0,0))
        sd = ImageDraw.Draw(sh)
        sd.rounded_rectangle([x+6, y+16, x+ph_w+6, y+ph_h+16], radius=42, fill=(0,0,0,150))
        sh = sh.filter(ImageFilter.GaussianBlur(18))
        bg.alpha_composite(sh)
        # frame
        d = ImageDraw.Draw(bg)
        d.rounded_rectangle([x-8, y-8, x+ph_w+8, y+ph_h+8], radius=46, fill=(17,14,13), outline=(255,255,255,30), width=2)
        im = Image.open(path).convert('RGB').resize((ph_w, ph_h), Image.LANCZOS)
        mask = Image.new('L', (ph_w, ph_h), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0,0,ph_w,ph_h], radius=38, fill=255)
        bg.paste(im, (x, y), mask)
        # label
        d = ImageDraw.Draw(bg)
        d.text((x + ph_w//2, y - 36), label, font=font(SANS_R, 24), fill=MUTED, anchor='mm')
    p = os.path.join(BUILD, 'mobile.png'); bg.convert('RGB').save(p); return p

SCENES = [
    ('title.png', '00-title', None, 1.015),
    ('01-overview.png', '01-overview', '选姿势 · 换单品，实时预览整套搭配', 1.035),
    ('02-pose.png', '02-pose', '98 组姿势参考，每组 5 个角度', 1.035),
    ('03-items.png', '03-items', '100+ 预设单品，也可以上传自己的衣服', 1.04),
    ('04-tryon.png', '04-tryon', '自动合成试穿提示词，可追加要求', 1.035),
    ('05-generating.png', '05-generating', '加入队列，AI 生成真人试穿图', 1.03),
    ('06-result-user.png', '06-result', '生成完成，自动保存到试穿记录', 1.035),
    ('07-gallery-user.png', '07-gallery', '大图查看、缩放、下载，保留当时搭配', 1.045),
    ('08-gallery2-user.png', '08-gallery2', '每一套搭配的详情都会完整保留', 1.045),
    ('08-settings.png', '09-settings', '本地存储，支持导出备份与清除数据', 1.035),
    ('mobile.png', '10-mobile', '手机端同样可用，衣橱以二级页面展开', 1.025),
    ('outro.png', '11-outro', None, 1.015),
]

def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)

def audio_duration(name):
    p = os.path.join(NARR, name + '.mp3')
    if not os.path.exists(p):
        raise SystemExit('missing narration: ' + p)
    out = subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',p], text=True)
    return float(out.strip())

def build_scene(name, audio_name, cap, zoom_end, idx):
    src = os.path.join(BUILD, name)
    if not os.path.exists(src): src = os.path.join(SHOTS, name)
    out = os.path.join(BUILD, f'scene{idx:02d}.mp4')
    adur = audio_duration(audio_name)
    dur = max(4.0, adur + 1.2)
    frames = max(2, int(round(dur * FPS)))
    zexpr = f"min(zoom+{(zoom_end-1)/frames:.8f},{zoom_end})"
    vf = (
        f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
        f"zoompan=z='{zexpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS}"
    )
    if idx == 0:
        vf += ",fade=t=in:st=0:d=0.6"
    if idx == len(SCENES) - 1:
        vf += f",fade=t=out:st={dur-0.8:.3f}:d=0.8"
    af = f"adelay=600|600,apad=pad_dur=0.6"
    if idx == len(SCENES) - 1:
        af += f",afade=t=out:st={dur-0.8:.3f}:d=0.8"
    if cap:
        cpath = os.path.join(BUILD, f'cap{idx:02d}.png')
        make_caption(cap).save(cpath)
        cmd = [
            'ffmpeg','-y','-loop','1','-i',src,'-i',cpath,'-i',os.path.join(NARR, audio_name + '.mp3'),
            '-filter_complex', f"[0:v]{vf}[bg];[bg][1:v]overlay=0:0:format=auto,format=yuv420p[v];[2:a]{af}[a]",
            '-map','[v]','-map','[a]','-t',str(dur),'-r',str(FPS),
            '-c:v','libx264','-preset','medium','-crf','18','-c:a','aac','-b:a','192k','-ar','44100','-ac','2','-movflags','+faststart',out
        ]
    else:
        cmd = [
            'ffmpeg','-y','-loop','1','-i',src,'-i',os.path.join(NARR, audio_name + '.mp3'),
            '-filter_complex', f"[0:v]{vf},format=yuv420p[v];[1:a]{af}[a]",
            '-map','[v]','-map','[a]','-t',str(dur),'-r',str(FPS),
            '-c:v','libx264','-preset','medium','-crf','18','-c:a','aac','-b:a','192k','-ar','44100','-ac','2','-movflags','+faststart',out
        ]
    run(cmd)
    return out, dur

def main():
    make_title(); make_outro(); make_mobile_combo()
    clips = []
    for i, (name, audio_name, cap, z) in enumerate(SCENES):
        print('scene', i, name, audio_name, flush=True)
        clips.append(build_scene(name, audio_name, cap, z, i))
    # concat demuxer, hard cuts keep narration aligned
    lst = os.path.join(BUILD, 'concat.txt')
    with open(lst, 'w') as f:
        for c,_ in clips:
            f.write("file '" + c.replace("'", "'\\''") + "'\n")
    print('concat...', flush=True)
    run(['ffmpeg','-y','-f','concat','-safe','0','-i',lst,'-c','copy','-movflags','+faststart',OUT])
    total = sum(d for _,d in clips)
    print('done', OUT, round(total,2), 's')

if __name__ == '__main__':
    main()
