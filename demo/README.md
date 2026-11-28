# 女装模拟器演示视频

- `fitting-room-demo.mp4`：1920×1080、约 86 秒、H.264，中文配音 + 说明字幕。
- `poster.jpg`：视频封面。
- `screens/`：演示用的应用截图，其中试穿记录和详情使用用户提供的截图。
- `narration/`：分场景中文配音，由 OpenRouter `qwen/qwen-audio-3.0-tts-plus` 生成。
- `make_narration.py`：重新生成配音，需要环境变量 `OPENROUTER_API_KEY`。
- `build_video.py`：根据截图和配音重新生成视频，需要 `ffmpeg` 和 `Pillow`。

重新生成：

```sh
OPENROUTER_API_KEY=... python3 demo/make_narration.py
python3 demo/build_video.py
```

视频中的试穿结果使用应用真实流程和图像接口生成；截图、配音和视频不包含 API Key。
