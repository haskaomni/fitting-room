#!/usr/bin/env python3
"""Generate demo narration with OpenRouter Qwen Audio 3.0 TTS Plus.

Requires OPENROUTER_API_KEY in the environment.
"""
import json, os, subprocess, urllib.request

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration')
KEY = os.environ.get('OPENROUTER_API_KEY', '')
MODEL = 'qwen/qwen-audio-3.0-tts-plus'
VOICE = 'longanlingxin'
URL = 'https://openrouter.ai/api/v1/audio/speech'
TEXTS = [
    ('00-title', '女装模拟器，你的 AI 虚拟试衣间。选姿势、换单品，一键生成真人试穿效果。'),
    ('01-overview', '左侧是搭配工作台。选择人像、单品和姿势，随时预览整套造型。'),
    ('02-pose', '内置九十八组姿势参考，每组五个角度，也可以添加自己的姿势。'),
    ('03-items', '一百多件预设单品，覆盖连衣裙、外套、上衣、下装和鞋履，也支持上传自己的衣服。'),
    ('04-tryon', '试穿配置会自动合成提示词，还可以补充发型、妆容或画面要求。'),
    ('05-generating', '加入队列后，AI 会在后台生成真人试穿图。'),
    ('06-result', '生成完成后自动保存到试穿记录，可以继续回看和比较。'),
    ('07-gallery', '点击记录打开大图，支持缩放、下载，并保留当时的单品、姿势和提示词。'),
    ('08-gallery2', '不同单品和姿势的搭配都能回看，细节一目了然。'),
    ('09-settings', '所有数据保存在本地浏览器，支持导出备份和清除数据。'),
    ('10-mobile', '手机端同样可用，衣橱会以二级页面展开，点槽位就能快速换装。'),
    ('11-outro', '打开 nz.ai-game.com，开始你的虚拟试衣。'),
]

def duration(path):
    try:
        out = subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',path], text=True)
        return float(out.strip())
    except Exception:
        return 0.0

def main():
    if not KEY:
        raise SystemExit('OPENROUTER_API_KEY is required')
    os.makedirs(OUT, exist_ok=True)
    for name, text in TEXTS:
        path = os.path.join(OUT, name + '.mp3')
        body = {
            'model': MODEL,
            'input': text,
            'voice': VOICE,
            'response_format': 'mp3',
            'instructions': '温柔自然的女声，语速稍慢，清晰的产品介绍口吻。',
        }
        req = urllib.request.Request(URL, data=json.dumps(body).encode(), headers={
            'Authorization': 'Bearer ' + KEY,
            'Content-Type': 'application/json',
        }, method='POST')
        with urllib.request.urlopen(req, timeout=180) as r:
            data = r.read()
        if not data:
            raise RuntimeError('empty audio for ' + name)
        with open(path, 'wb') as f:
            f.write(data)
        print(name, round(duration(path), 2), 's', len(data), 'bytes', flush=True)

if __name__ == '__main__':
    main()
