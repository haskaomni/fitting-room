# 女装模拟器演示视频

- `fitting-room-demo.mp4`：1920×1080、约 70 秒、H.264，中文说明字幕（无声）。
- `poster.jpg`：视频封面。
- `screens/`：演示用的应用截图。
- `build_video.py`：根据截图重新生成视频，需要 `ffmpeg` 和 `Pillow`。

重新生成：

```sh
python3 demo/build_video.py
```

视频中的试穿结果使用应用真实流程和图像接口生成；截图与视频不包含 API Key。
