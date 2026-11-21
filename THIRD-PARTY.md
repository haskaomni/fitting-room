# 第三方素材与代码说明

本项目在原「试衣间 · 虚拟衣橱」基础上，移植了 [PoseWear](https://github.com/atuizz/posewear) 的部分能力。

## 代码

- PoseWear：MIT License。移植内容包括姿势描述、试穿提示词合成、减少误拦截的文本改写、OpenAI / Gemini / 豆包 Seedream / 自定义中转的请求适配。移植后按本项目的静态页面结构做了裁剪和改写。
- 原「试衣间 · 虚拟衣橱」：沿用其原有代码与预设素材。

## 姿势图片

- 来源：PoseWear 接入的 [AI Pose Gallery](https://ai-pose-gallery.pages.dev/)，作者 [@giaaibusi](https://x.com/giaaibusi)。
- 本包只导入 PoseWear 默认公开的非成人向姿势：98 组、每组 5 个角度，共 490 张。成人向、双人互动类姿势未导入。
- 图片版权归原作者所有，**不在 MIT 许可范围内**。如需转载、商用或二次分发，请先联系原作者并以原站说明为准。
- 重新导入方式（需要 Python 3 和 Pillow）：

  ```sh
  pip install pillow
  python3 scripts/import-poses.py /path/to/posewear
  ```

  脚本会读取 PoseWear `dist/assets/poses.*.json` 和 `dist/p/i`、`dist/p/t`，重新生成 `dist/poses/`。

## 人像图片

- 来源：PoseWear 接入的 [AI Portrait Gallery](https://ai-portrait-gallery.pages.dev/)，作者 [@agi_aibusi](https://x.com/agi_aibusi)，CC0 1.0。
- 本包导入 37 张预设人像，缩放为 720×900 WebP，放在 `dist/portraits/`，由 `dist/portraits.js` 引用。
- 人像均为 AI 生成的虚构人物，不要用来冒充真人；原作者希望不要原样批量转载。
- 重新导入方式（需要 Python 3 和 Pillow）：

  ```sh
  python3 scripts/import-portraits.py /path/to/posewear-partial/portrait
  ```

## lightGallery

- 版本 2.7.2，仓库 [sachinchoolur/lightGallery](https://github.com/sachinchoolur/lightGallery)，GPLv3。
- 本项目只启用核心浏览、缩放、关闭和左右切换；未启用下载、分享、全屏、缩略图、旋转等扩展功能。鼠标滚轮缩放由本项目监听滚轮并触发 zoom 插件的放大/缩小按钮实现。
- 文件位于 `dist/vendor/lightgallery/`，许可证见同目录 `LICENSE`。
- GPLv3 是 copyleft 许可；分发或商用前请确认与本项目许可的兼容性。

## 其他

- 原试衣间的预设单品图、白模和预生成示例图沿用原项目素材。
- 本项目不包含任何 API Key。用户在「生成设置」中填写的密钥默认保存在浏览器 localStorage，可在设置里随时清除；取消勾选「在本机保存密钥」则只在本次页面会话中使用。
