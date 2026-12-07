/* 姿势参考库 + 多服务商图像接口 + 试穿提示词合成
 * 移植自 PoseWear（https://posewear.pages.dev，MIT 代码），只保留试衣间需要的部分：
 * 姿势线稿、提示词合成、减少误拦截、OpenAI / Gemini / 豆包 Seedream / 自定义中转。
 * 素材只导入 PoseWear 默认公开的非成人向姿势。
 */
(() => {
  'use strict';
  const L=(s,...a)=>(window.I18N?window.I18N.t(s,...a):s);
  const uiLang=()=>window.I18N?window.I18N.lang:'zh-Hans';

  const PROV = {
    openai: {
      name: 'OpenAI', base: 'https://api.openai.com/v1', model: 'gpt-image-2.6-sunburst',
      models: ['gpt-image-2.6-sunburst', 'gpt-image-2.6-flare', 'gpt-image-2.5-sunburst', 'gpt-image-2.5-flare', 'gpt-image-2', 'gpt-image-1.5', 'gpt-image-1-mini', 'chatgpt-image-latest']
    },
    gemini: {
      name: 'Gemini', base: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-nano-banana-2.1',
      models: ['gemini-nano-banana-2.1', 'gemini-3.1-flash-lite-image', 'gemini-3-pro-image', 'gemini-2.5-flash-image']
    },
    seedream: {
      name: '豆包 Seedream', base: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-seedream-5-5-261028',
      models: ['doubao-seedream-5-5-261028', 'doubao-seedream-5-0-pro-260628', 'doubao-seedream-5-0-flash-260915', 'doubao-seedream-4-0-260415']
    },
    custom: {
      name: '自定义中转', base: '', model: 'gpt-image-2.6-sunburst',
      models: ['gpt-image-2.6-sunburst', 'gpt-image-2.6-flare', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-lite-image', 'doubao-seedream-5-5-261028', 'flux-kontext-pro', 'qwen-image-edit']
    }
  };

  const STYLES = [
    ['keep', '照片质感', 'photorealistic, matching the original photo quality', '写实摄影质感，与原照片画质一致'],
    ['casual', '随手日常拍摄', 'casual everyday snapshot taken with an ordinary smartphone such as an iPhone or Xiaomi, natural available light, handheld slightly imperfect framing, candid unposed look, realistic skin texture, no studio lighting or professional retouching, everyday real-life setting', '随手日常拍摄，用 iPhone 或小米手机等普通手机拍摄，自然光，手持构图略随意，素人自然不摆拍，真实皮肤质感，不要影棚布光和精修，日常真实场景'],
    ['studio', '影棚大片', 'clean high-end fashion studio, soft key light, seamless light-grey backdrop, editorial lookbook photo', '高端时尚影棚，柔和主光，浅灰无缝背景，杂志画册质感'],
    ['street', '城市街拍', 'candid city street-style photo, natural daylight, shallow depth of field', '城市街拍抓拍，自然日光，浅景深'],
    ['ecom', '电商白底', 'e-commerce product-model photo, pure white background, even lighting, full body', '电商模特图，纯白背景，均匀布光，全身构图'],
    ['film', '胶片氛围', '35mm film photograph, warm tones, subtle grain, golden hour light', '35mm 胶片摄影，暖色调，轻微颗粒，黄金时刻光线'],
    ['anime', '动漫插画', 'high-quality anime illustration, clean line art, soft cel shading', '高质量动漫插画，干净线稿，柔和赛璐璐上色']
  ];

  const SLOT_EN = { portrait: 'portrait', hair: 'hair', dress: 'dress', outer: 'outerwear', top: 'top', bottom: 'bottom', socks: 'socks', shoes: 'shoes' };
  const LENGTHS = [
    ['micro', '超短（大腿根部）', 'ultra-short/micro-mini, hemline at the upper thigh'],
    ['mini', '短款（膝上）', 'short/mini, hemline above the knee at mid-thigh'],
    ['knee', '及膝', 'knee-length, hemline at the knee'],
    ['midi', '中长', 'midi length, hemline at mid-calf'],
    ['long', '长款', 'long/maxi, hemline at the ankle']
  ];
  const lengthOf = key => LENGTHS.find(x => x[0] === key) || null;
  const TOP_LENGTHS = [
    ['crop', '短款/露脐 Crop Top', 'cropped/crop-top, hemline at the upper abdomen above the navel, exposing part of the midriff'],
    ['navel', '肚脐长度 Navel', 'navel-length, hemline right at or just above the navel'],
    ['waist', '腰部长度 Waist', 'waist-length, hemline at the natural waistline'],
    ['highhip', '高臀长度 High Hip', 'high-hip length, hemline just past the waistline over the top of the hip bones'],
    ['hip', '臀部长度 Hip', 'hip-length/longline, hemline at the widest part of the hips, covering part of the seat']
  ];
  const topLengthOf = key => TOP_LENGTHS.find(x => x[0] === key) || null;
  const lengthsFor = slot => slot === 'dress' ? LENGTHS : slot === 'top' ? TOP_LENGTHS : null;
  const lenOf = (slot, key) => slot === 'top' ? topLengthOf(key) : lengthOf(key);
  const ASPECTS = [
    ['2:3', '2:3 竖图（推荐全身）'], ['3:4', '3:4 竖图'], ['1:1', '1:1 方图'],
    ['4:3', '4:3 横图'], ['16:9', '16:9 横图'], ['auto', '自动']
  ];
  const AR = { auto: null, '2:3': '1024x1536', '3:4': '1024x1536', '9:16': '1024x1536', '1:1': '1024x1024', '4:3': '1536x1024', '16:9': '1536x1024' };
  const SD = { auto: '1728x2304', '2:3': '1664x2496', '3:4': '1728x2304', '9:16': '1440x2560', '1:1': '2048x2048', '4:3': '2304x1728', '16:9': '2560x1440' };

  const DEFAULT_API = { prov: 'custom', base: '', model: '', proto: 'edits', field: 'image[]', proxy: false };

  // ---------- 姿势数据 ----------
  let meta = null;
  let custom = [];
  const poseMap = new Map();
  async function load() {
    if (meta) return meta;
    const r = await fetch('poses/poses.json');
    if (!r.ok) throw Error(L('姿势库读取失败（{0}）', r.status));
    meta = await r.json();
    const featured = meta.poses.findIndex(p => p.id === 'full_single_P017');
    if (featured > 0) meta.poses.unshift(meta.poses.splice(featured, 1)[0]);
    meta.poses.forEach(p => poseMap.set(p.id, p));
    return meta;
  }
  function setCustom(list) {
    custom = Array.isArray(list) ? list.filter(p => p && p.id && Array.isArray(p.angles) && p.angles.length).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) : [];
    poseMap.clear();
    if (meta) meta.poses.forEach(p => poseMap.set(p.id, p));
    custom.forEach(p => poseMap.set(p.id, p));
  }
  function all() { const preset = meta ? meta.poses : []; return custom.length ? [...custom, ...preset] : preset; }
  function get(id) { return poseMap.get(id) || null; }
  function angle(id, ai) {
    const p = get(id);
    return p ? (p.angles[ai] || p.angles[0]) : null;
  }
  function desc(id, ai, lang) {
    const p = get(id), a = angle(id, ai);
    if (!p || !a) return '';
    return lang === 'en'
      ? `${p.en} (${p.lineEn}, ${a.en})`
      : `${p.zh}（${p.line}，${a.zh}）`;
  }

  // ---------- 工具 ----------
  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(Error(L('图片读取失败')));
      i.src = src;
    });
  }
  async function toJpeg(input, max = 1400) {
    let url, revoke = false;
    if (input instanceof Blob) { url = URL.createObjectURL(input); revoke = true; }
    else url = input;
    try {
      const im = await loadImg(url);
      const scale = Math.min(1, max / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height));
      const w = Math.max(1, Math.round((im.naturalWidth || im.width) * scale));
      const h = Math.max(1, Math.round((im.naturalHeight || im.height) * scale));
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const c = cv.getContext('2d');
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
      c.drawImage(im, 0, 0, w, h);
      return await new Promise((resolve, reject) => cv.toBlob(b => b ? resolve(b) : reject(Error(L('图片编码失败'))), 'image/jpeg', .92));
    } finally {
      if (revoke) URL.revokeObjectURL(url);
    }
  }
  const b64 = blob => new Promise((resolve, reject) => {
    const f = new FileReader();
    f.onload = () => resolve(String(f.result).split(',')[1]);
    f.onerror = () => reject(Error(L('图片读取失败')));
    f.readAsDataURL(blob);
  });
  const dataURL = async blob => 'data:' + (blob.type || 'image/jpeg') + ';base64,' + await b64(blob);
  async function blobToDataURL(blob) {
    return await new Promise((resolve, reject) => {
      const f = new FileReader();
      f.onload = () => resolve(f.result);
      f.onerror = () => reject(Error(L('图片读取失败')));
      f.readAsDataURL(blob);
    });
  }

  // ---------- 服务商 ----------
  const normBase = b => (b || '').trim().replace(/\/+$/, '');
  const provOf = cfg => PROV[(cfg || {}).prov] || PROV.openai;
  function root(cfg) {
    const c = Object.assign({}, DEFAULT_API, cfg || {});
    let b = normBase(c.base) || provOf(c).base;
    if (!b) throw Error(L('请先填写 Base URL。'));
    if (c.prov === 'gemini') return /\/v1(beta|alpha)?$/.test(b) ? b : b + '/v1beta';
    if (c.prov === 'seedream') return b;
    return /\/v\d+$/.test(b) ? b : b + '/v1';
  }
  const modelOf = cfg => ((cfg || {}).model || '').trim() || provOf(cfg).model;
  function proto(cfg) {
    const c = Object.assign({}, DEFAULT_API, cfg || {});
    return c.prov === 'openai' ? 'edits' : c.prov === 'custom' ? c.proto : c.prov;
  }
  const auth = (cfg, key) => (cfg || {}).prov === 'gemini' ? { 'x-goog-api-key': key } : { Authorization: 'Bearer ' + key };
  function call(url, opts, cfg) {
    const c = Object.assign({}, DEFAULT_API, cfg || {});
    if (!c.proxy) return fetch(url, opts);
    const headers = new Headers((opts && opts.headers) || {});
    headers.set('x-target-url', url);
    if (c.prov === 'custom') headers.set('x-proxy-custom', '1');
    return fetch('/api/proxy', Object.assign({}, opts, { headers }));
  }
  async function fetchResult(url, cfg) {
    let r = await fetch(url).catch(() => null);
    if (!r || !r.ok) {
      const c = Object.assign({}, DEFAULT_API, cfg || {});
      const headers = new Headers({ 'x-target-url': url, 'x-proxy-kind': 'image' });
      if (c.prov === 'custom') headers.set('x-proxy-custom', '1');
      r = await fetch('/api/proxy', { headers }).catch(() => null);
    }
    if (r && r.ok) return await r.blob();
    const msg = L('结果图片无法在浏览器中下载，请直接打开：{0}', url);
    const e = Error(msg);
    e.zh = msg;
    throw e;
  }

  const SAFE_RE = /safety system|safety_violations|moderation_blocked|content_policy_violation|content policy|SensitiveContent|sensitive content|PROHIBITED_CONTENT|IMAGE_SAFETY|\bSAFETY\b|BLOCKLIST|SPII|blocked by|内容安全|敏感/i;
  const CAT = [
    [/minor|child|CSAM/i, '涉及未成年人'],
    [/sexual|SEXUALLY_EXPLICIT|nudity|porn|色情/i, '性感/暴露内容'],
    [/violen|gore|血腥|暴力/i, '暴力或血腥'],
    [/self-?harm/i, '自残'],
    [/hate|HATE_SPEECH/i, '仇恨'],
    [/harass/i, '骚扰'],
    [/illicit|DANGEROUS/i, '危险或违法内容'],
    [/SPII|personal/i, '个人隐私信息'],
    [/copyright|RECITATION|trademark/i, '版权内容']
  ];
  function safeErr(raw, j, key) {
    const t = String(raw || '') + ' ' + JSON.stringify(j || '');
    if (!SAFE_RE.test(t)) return null;
    const e = Error(String(raw || 'safety'));
    const cats = [...new Set(CAT.filter(x => x[0].test(t)).map(x => x[1]))];
    let r = String(raw || '').trim();
    if (key) r = r.split(key).join('***');
    e.safe = { cats };
    e.raw = r || t.slice(0, 600);
    const lg = uiLang(), zh = lg === 'zh-Hans' || lg === 'zh-Hant', ja = lg === 'ja';
    const sepCat = (lg === 'en' || lg === 'ko') ? ', ' : '、';
    const sepTail = (zh || ja) ? '。' : '. ';
    e.zh = L('被服务商的安全审核拦下了') + (cats.length ? L('，原因是') + cats.map(c => L(c)).join(sepCat) : '') +
      sepTail + L('真人照片配泳装、内衣、露背等较暴露的服装最容易被拦，OpenAI 最严，Gemini 和豆包相对宽松。可以换一家服务商，或换一套遮挡更多的服装。');
    return e;
  }
  async function apiErr(r, j, key) {
    if (j === undefined) j = await r.json().catch(() => null);
    const raw = (j && (j.error && (j.error.message || j.error.status || j.error) || j.message)) || r.statusText || '';
    const se = safeErr(typeof raw === 'string' ? raw : JSON.stringify(raw), j, key);
    if (se) { se.status = r.status; return se; }
    const m = {
      400: L('请求参数有误：常见原因是模型不支持参考图、画幅尺寸不对或图片格式不支持，可换个模型或画幅再试'),
      401: L('密钥无效或已过期，请检查 API Key'),
      403: L('没有权限：密钥无此模型权限、账户未验证，或所在地区不受支持'),
      404: L('地址或模型不存在：请检查 Base URL 和模型名'),
      413: L('图片太大，请换一张更小的照片'),
      429: L('请求过于频繁或额度已用完，请稍后再试或检查账户余额'),
      500: L('服务商内部错误，请稍后重试'),
      502: L('网关错误（中转服务不可用）'),
      503: L('服务暂时不可用，请稍后重试'),
      504: L('服务商响应超时，请重试')
    }[r.status] || L('请求失败（HTTP {0}）', r.status);
    let t = String(typeof raw === 'string' ? raw : JSON.stringify(raw));
    if (key) t = t.split(key).join('***');
    const bad = /API_KEY_INVALID|API key not valid|invalid api key|Incorrect API key|AuthenticationError|InvalidApiKey/i.test(t + ' ' + JSON.stringify(j || ''));
    const e = Error(t);
    e.status = r.status;
    e.zh = (bad ? L('密钥无效或已过期，请检查 API Key') : m) + (t ? '\n' + L('服务商返回：') + t.slice(0, 300) : '');
    return e;
  }
  function nice(e) {
    if (!e) return L('生成失败');
    if (e.name === 'AbortError') return L('已取消');
    if (e.name === 'TimeoutError') return L('生成请求超时，请稍后重试。');
    if (e instanceof TypeError) return L('无法连接到服务商：网络不通，或该地址不允许浏览器跨域访问（CORS）。\n可在「生成设置」勾选「通过本站 /api/proxy 转发」后重试，或换一个允许 CORS 的中转地址。');
    return e.zh || e.message || String(e);
  }
  async function openaiData(j, key, cfg) {
    const d = j && j.data && j.data[0];
    if (!d) {
      const msg = L('服务商没有返回图片数据') + (j && j.error ? '：' + (j.error.message || '') : '');
      const e = Error(msg);
      e.zh = msg; throw e;
    }
    if (d.b64_json) return await (await fetch('data:image/png;base64,' + d.b64_json)).blob();
    return await fetchResult(d.url, cfg);
  }

  async function genOnce(opts) {
    const cfg = Object.assign({}, DEFAULT_API, opts.cfg || {});
    const key = opts.key || '';
    if (!key) { const e = Error(L('请先在「生成设置」填写 API Key。')); e.zh = e.message; throw e; }
    const imgs = [];
    for (const b of opts.images || []) imgs.push(await toJpeg(b, 1400));
    const prompt = opts.prompt || '';
    const aspect = opts.aspect || '2:3';
    const sig = opts.signal;
    const m = modelOf(cfg), P = proto(cfg);
    let warn = '';

    if (P === 'gemini') {
      const parts = [{ text: prompt }];
      for (const b of imgs) parts.push({ inline_data: { mime_type: b.type || 'image/jpeg', data: await b64(b) } });
      const gc = { responseModalities: ['TEXT', 'IMAGE'] };
      if (aspect !== 'auto') gc.imageConfig = { aspectRatio: aspect };
      const r = await call(root(cfg) + '/models/' + encodeURIComponent(m) + ':generateContent', {
        method: 'POST', signal: sig,
        headers: Object.assign({ 'Content-Type': 'application/json' }, auth(cfg, key)),
        body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: gc })
      }, cfg);
      const j = await r.json().catch(() => null);
      if (!r.ok) throw await apiErr(r, j, key);
      const c = j && j.candidates && j.candidates[0];
      const ps = ((j && j.candidates) || []).flatMap(x => (x.content && x.content.parts) || []);
      const im = ps.find(p => (p.inlineData || p.inline_data || {}).data);
      if (!im) {
        const why = (j && j.promptFeedback && j.promptFeedback.blockReason) || (c && c.finishReason);
        if (why && /SAFETY|PROHIBITED|BLOCKLIST|SPII|OTHER/i.test(why)) {
          const rs = ((c && c.safetyRatings) || []).filter(x => x.blocked || /HIGH|MEDIUM/.test(x.probability || '')).map(x => x.category).join(' ');
          throw safeErr(why + ' ' + rs + ' ' + ((c && c.finishMessage) || ''), null, key) || Error(L('模型没有返回图片（{0}）', why));
        }
        const t = ps.map(p => p.text).filter(Boolean).join(' ');
        const msg = L('模型没有返回图片') + (why ? ' (' + why + ')' : '') + (t ? '\n' + L('模型回复：') + t.slice(0, 300) : '');
        const e = Error(msg);
        e.zh = msg; throw e;
      }
      const d = im.inlineData || im.inline_data;
      return { blob: await (await fetch('data:' + (d.mimeType || d.mime_type || 'image/png') + ';base64,' + d.data)).blob(), warn };
    }

    const jsonGen = async (withImgs, extra) => {
      const body = Object.assign({ model: m, prompt, n: 1 }, extra || {});
      if (withImgs && imgs.length) body.image = await Promise.all(imgs.map(dataURL));
      const r = await call(root(cfg) + '/images/generations', {
        method: 'POST', signal: sig,
        headers: Object.assign({ 'Content-Type': 'application/json' }, auth(cfg, key)),
        body: JSON.stringify(body)
      }, cfg);
      const j = await r.json().catch(() => null);
      if (!r.ok) throw await apiErr(r, j, key);
      return await openaiData(j, key, cfg);
    };

    if (P === 'seedream') {
      const ex = { size: SD[aspect] || SD.auto, response_format: 'b64_json', watermark: false };
      // 4.x 用 sequential_image_generation 关闭组图；5.x 不支持该参数，传了反而可能报错
      if (/^doubao-seedream-4/.test(m)) ex.sequential_image_generation = 'disabled';
      try { return { blob: await jsonGen(true, ex), warn }; }
      catch (e) {
        if (!e.safe && e.status === 400 && /image|参考/i.test(e.message)) {
          warn = L('该模型没有接收参考图，结果只按文字生成，人物与服装可能对不齐。');
          return { blob: await jsonGen(false, ex), warn };
        }
        throw e;
      }
    }

    const sz = AR[aspect] || (/^gpt-image/.test(m) ? 'auto' : '1024x1024');
    if (P === 'json') return { blob: await jsonGen(true, { size: sz }), warn };

    const edits = async field => {
      const fd = new FormData();
      fd.append('model', m);
      fd.append('prompt', prompt);
      const one = /^dall-e-2$/.test(m);
      (one ? imgs.slice(0, 1) : imgs).forEach((b, i) => fd.append(field, b, 'ref-' + (i + 1) + '.jpg'));
      fd.append('n', '1');
      fd.append('size', one ? '1024x1024' : sz);
      const r = await call(root(cfg) + '/images/edits', { method: 'POST', signal: sig, headers: auth(cfg, key), body: fd }, cfg);
      const j = await r.json().catch(() => null);
      if (!r.ok) throw await apiErr(r, j, key);
      return await openaiData(j, key, cfg);
    };
    const f0 = cfg.prov === 'custom' ? (cfg.field || 'image[]') : 'image[]';
    try { return { blob: await edits(f0), warn }; }
    catch (e) {
      if (e.name === 'AbortError' || e.safe) throw e;
      if (e.status === 400 && /image/i.test(e.message) && !/safety|moderation|reject/i.test(e.message)) {
        try { return { blob: await edits(f0 === 'image[]' ? 'image' : 'image[]'), warn: L('已自动改用另一种图片字段名重试成功。') }; }
        catch (x) { if (x.name === 'AbortError' || x.safe) throw x; }
      }
      if ([404, 405, 415, 501].includes(e.status) || /edits|not supported|unsupported|no such|invalid url/i.test(e.message)) {
        try { return { blob: await jsonGen(true, { size: sz }), warn: L('该接口不支持 images/edits，已自动改用 images/generations（JSON 多图）。') }; }
        catch (x) {
          if (x.name === 'AbortError' || x.safe) throw x;
          return { blob: await jsonGen(false, { size: sz }), warn: L('该接口不支持参考图，结果只按文字生成，人物与服装可能对不齐。') };
        }
      }
      throw e;
    }
  }

  async function listModels(cfg, key) {
    const c = Object.assign({}, DEFAULT_API, cfg || {});
    if (!key) throw Error(L('请先填写 API Key'));
    if (c.prov === 'custom' && !normBase(c.base)) throw Error(L('自定义中转需要填写 Base URL'));
    const r = await call(root(c) + '/models', { method: 'GET', headers: auth(c, key) }, c);
    const j = await r.json().catch(() => null);
    if (!r.ok) {
      if (c.prov === 'custom' && [404, 405].includes(r.status)) throw Error(L('该中转没有提供 models 列表接口，可直接填写模型名。'));
      throw await apiErr(r, j, key);
    }
    return ((j && j.data) || []).map(x => x && x.id).filter(Boolean);
  }
  async function testConnection(cfg, key) {
    const c = Object.assign({}, DEFAULT_API, cfg || {});
    if (!key) throw Error(L('请先填写 API Key'));
    if (c.prov === 'custom' && !normBase(c.base)) throw Error(L('自定义中转需要填写 Base URL'));
    const g = c.prov === 'gemini';
    const url = g ? root(c) + '/models/' + encodeURIComponent(modelOf(c)) : root(c) + '/models';
    const r = await call(url, { method: 'GET', headers: auth(c, key) }, c);
    const j = await r.json().catch(() => null);
    if (!r.ok) {
      if (c.prov === 'seedream' && r.status === 404) return L('地址可达、密钥已被接受（方舟不提供模型列表接口，可直接生成测试）');
      if (c.prov === 'custom' && [404, 405].includes(r.status)) return L('地址可达（该中转没有提供模型列表接口，可直接生成测试）');
      throw await apiErr(r, j, key);
    }
    if (g) return L('连接成功：模型 {0} 可用', ((j && j.displayName) || modelOf(c)));
    const ids = ((j && j.data) || []).map(x => x.id);
    const has = ids.includes(modelOf(c));
    if (!ids.length) return L('连接成功：共 {0} 个模型', 0);
    return has ? L('连接成功：共 {0} 个模型，包含 {1}', ids.length, modelOf(c))
      : L('连接成功：共 {0} 个模型，但未找到 {1}（中转可能不列出，可直接尝试）', ids.length, modelOf(c));
  }

  // ---------- 减少误拦截 ----------
  const NEUTRAL = [
    [/(?:胸部|臀部|腰臀|身材)(?:曲线|线条)?(?:突出|丰满|饱满|凸显)/g, ''],
    [/凸显(?:身材|曲线|胸部|臀部)/g, ''], [/火辣|撩人|诱惑|魅惑|勾人|性感/g, '时尚'],
    [/紧身/g, '修身'], [/露肩/g, '一字肩'], [/露背/g, '开背设计'], [/露脐/g, '短款'], [/低胸/g, 'V 领'], [/透视/g, '薄纱拼接'],
    [/挺胸/g, '背部舒展'], [/腰臀曲线|腰臀线条/g, '侧身线条'], [/收臀/g, '重心后移'], [/辣妹/g, '时尚'], [/顶胯/g, '重心移到一侧'],
    [/比基尼|泳装|泳衣/g, '泳池边时装'], [/情趣内衣|内衣/g, '内搭'], [/裸露|裸体|半裸/g, ''],
    [/\b(?:emphasi[sz]ing|accentuating|showing off|highlighting) (?:her |his |the )?(?:curves|figure|body|bust|chest|hips|cleavage)\b/gi, ''],
    [/\b(?:curvy|voluptuous|busty)\b/gi, ''], [/\b(?:sexy|seductive|sultry|alluring|provocative|hot)\b/gi, 'stylish'],
    [/\b(?:skin-?tight|bodycon)\b/gi, 'fitted'], [/\btight\b/gi, 'fitted'], [/\boff[- ]the[- ]shoulder\b/gi, 'off-shoulder neckline'], [/\bbackless\b/gi, 'open-back design'],
    [/\b(?:bikini|swimsuit|swimwear)\b/gi, 'swimwear fashion catalog piece'], [/\b(?:lingerie|underwear|bra and panties)\b/gi, 'loungewear catalog set'],
    [/\b(?:nude|naked|topless|cleavage|bust|busty)\b/gi, ''], [/\bsee-?through\b/gi, 'sheer-panel'], [/\blow-?cut\b/gi, 'V-neck'],
    [/\bchest (?:pushed|thrust) out\b/gi, 'shoulders back'], [/\bchest arched\b/gi, 'back arched'], [/\bhips? (?:pushed|thrust) back\b/gi, 'weight shifted back'], [/\bshowing (?:the )?waist curve\b/gi, 'side profile'], [/\bswaying hips\b/gi, 'shifting weight'], [/\bhip pushed out\b/gi, 'weight on one leg'], [/\bgyaru\b/gi, 'playful']
  ];
  const FRAME = {
    en: 'Professional e-commerce fashion try-on photo for a clothing catalog. The subject is an adult, fully clothed in exactly the reference garments (same design, color and cut, nothing added or removed), keeping the same identity, in a natural, relaxed, non-suggestive pose, in a tasteful studio or lifestyle setting.',
    zh: '服装电商的专业试穿照片，用于商品目录。人物是成年人，完整穿着参考图中的服装（款式、颜色、剪裁完全一致，不增不减），保持同一人的长相，姿势自然放松，场景为简洁的影棚或生活场景。'
  };
  function neutralize(prompt, lang) {
    let t = String(prompt || '');
    for (const [a, b] of NEUTRAL) t = t.replace(a, b ? '\x01' + b + '\x01' : '\x02');
    t = t.replace(/\b(with|and|in)\s+\x02\s+(?:and|with)\b/gi, '$1')
      .replace(/\x01\x02*\x01/g, '、').replace(/\x01\s+\x01/g, ' ').replace(/[\x01]/g, '').replace(/\s*\x02\s*/g, ' ')
      .replace(/(^|[，,、；;：:。.\n])\s*(?:and|with|,)?\s*(?=[，,、；;。.\n]|$)/g, '$1')
      .replace(/([，、；])[，、；]+/g, '$1').replace(/([,;])\s*[,;]+/g, '$1').replace(/[ \t]{2,}/g, ' ')
      .replace(/\s+([,.;，。；、])/g, '$1').replace(/^[，,、]\s*|[，,、]\s*$/gm, '').replace(/[,，、]\s*([.。;；])/g, '$1');
    const zh = lang === 'zh' || (lang !== 'en' && /[\u4e00-\u9fa5]/.test(t.slice(0, 40)));
    return FRAME[zh ? 'zh' : 'en'] + '\n' + t;
  }

  // ---------- 提示词合成 ----------
  function refRange(start, count, en) {
    if (!count) return '';
    const end = start + count - 1;
    if (start === end) return en ? `image ${start}` : `第 ${start} 张`;
    return en ? `images ${start}–${end}` : `第 ${start}–${end} 张`;
  }
  function compose(opts) {
    const o = opts || {};
    const lang = o.lang === 'zh' ? 'zh' : 'en';
    const poses = (o.poses || []).filter(p => get(p.id));
    const garments = (o.garments || []).filter(Boolean);
    const photo = o.person === 'photo';
    const portrait = o.person === 'portrait';
    const style = STYLES.find(s => s[0] === o.style) || STYLES[0];
    const keepBg = !!o.keepBg && photo;
    const extra = String(o.extra || '').trim();
    const hasSlot = slot => garments.some(g => g.slot === slot);
    const withLength = garments.filter(g => lenOf(g.slot, g.length));
    const unknownLength = garments.filter(g => (g.slot === 'dress' || g.slot === 'top') && !lenOf(g.slot, g.length));
    const unknownSlots = [...new Set(unknownLength.map(g => g.slot))];
    const unknownLabel = unknownSlots.length > 1
      ? (lang === 'en' ? 'Dress and top' : '连衣裙和上衣')
      : unknownSlots[0] === 'top' ? (lang === 'en' ? 'Top' : '上衣') : (lang === 'en' ? 'Dress' : '连衣裙');
    const noShoes = !hasSlot('shoes'), noSocks = !hasSlot('socks');
    const P = 1, G = garments.length, S = poses.length;
    const rP = refRange(1, 1, lang === 'en');
    const rG = refRange(2, G, lang === 'en');
    const rS = refRange(2 + G, S, lang === 'en');
    const L = [];

    if (lang === 'en') {
      L.push('Fashion ' + (photo ? 'virtual try-on' : 'image generation') + ' using reference images. ' + (rP.charAt(0).toUpperCase() + rP.slice(1)) + ' shows ' + (photo ? 'the person (same individual)' : portrait ? 'a portrait/face reference for the model' : 'a display mannequin used only for pose and body type') +
        (G ? '; ' + rG + ' show' + (G > 1 ? '' : 's') + ' the selected garment pieces' : '') +
        (S ? '; ' + rS + ' ' + (S > 1 ? 'are pose sketches' : 'is a pose sketch') : '') + '.');
      L.push(photo
        ? 'Subject: the person from image 1. Preserve their face, identity, hairstyle, skin tone and body proportions exactly; they must stay recognisably the same adult.'
        : portrait
        ? 'Subject: an adult fashion model matching the face and identity of the person in image 1. Preserve their facial features, hairstyle, skin tone and adult appearance; generate a natural full-body fashion model.'
        : 'Subject: an adult fashion model with the pose and body type shown by the mannequin in image 1. Always adult proportions.');
      if (G) L.push('Outfit: dress the subject in the complete outfit from ' + rG + ', reproducing every selected garment faithfully — cut, length, color, fabric, pattern and layering' +
        (garments.length ? ': ' + garments.map(g => { const l = lenOf(g.slot, g.length); return `${SLOT_EN[g.slot] || g.slot}: ${g.name}${l ? ' (' + l[2] + ')' : ''}`; }).join('; ') : '') +
        '. Replace the original clothing entirely. Only use the selected garment categories; do not invent extra layers or accessories. Never draw the mannequin or a blank body.');
      if (withLength.length) L.push('Garment length: ' + withLength.map(g => `${SLOT_EN[g.slot] || g.slot} ${g.name} — ${lenOf(g.slot, g.length)[2]}`).join('; ') + '. Preserve the exact hemline and length of each garment; do not lengthen or shorten it. In particular, never turn a cropped top into a waist, high-hip or hip-length top, and never turn a short dress into a midi or long dress.');
      if (unknownLength.length) L.push(unknownLabel + ' length: preserve the exact hemline and length shown in the reference image; do not lengthen or shorten it.');
      if (noShoes || noSocks) {
        let f = [];
        if (noShoes && noSocks) f.push('Footwear: the subject is barefoot and wears no socks, stockings or shoes. Do not add sneakers, boots, sandals, slippers or any footwear.');
        else if (noShoes) f.push('Footwear: do not add shoes, sneakers, boots or sandals; the subject wears only the selected socks.');
        else f.push('Legwear: do not add socks, stockings or legwear; the subject wears only the selected shoes.');
        L.push(f.join(' '));
      }
      if (S) L.push('Pose: follow the pose sketches in ' + rS + ': ' + poses.map(p => desc(p.id, p.ai, 'en')).join('; ') +
        '. Use the sketches only for body posture, weight, limb placement and camera angle; never draw sketch lines, joint circles or guide marks.');
      else if (photo) L.push('Pose: keep the original pose, framing and camera angle of image 1.');
      else if (portrait) L.push('Pose: use a natural standing full-body pose, with the whole body visible.');
      else L.push('Pose: use the pose and body type of the mannequin in image 1.');
      L.push('Look: ' + (keepBg ? 'keep the original background and lighting of image 1; ' : '') + style[2] +
        '. Natural fabric drape with realistic folds and shadows, high detail. No text, no watermark, no borders.');
      if (extra) L.push('Additional: ' + extra);
    } else {
      L.push('时尚虚拟试穿，使用参考图。' + rP + (photo ? '是人物照片（同一人）' : portrait ? '是人像/面部参考' : '是陈列白模，仅用于提供姿势与体型') +
        (G ? '；' + rG + '是所选服装单品的参考图' : '') +
        (S ? '；' + rS + '是姿势线稿' : '') + '。');
      L.push(photo
        ? '人物：照片中的人。严格保留其面部、身份特征、发型、肤色与身材比例，必须一眼认出是同一位成年人。'
        : portrait
        ? '人物：一位成年时装模特，面部与身份特征参考第 1 张人像。保留其五官、发型、肤色与成年人特征，生成自然的全身模特。'
        : '人物：一位成年时装模特，姿势与体型参考第 1 张白模。始终为成年人比例。');
      if (G) L.push('服装：为人物换上' + rG + '中的整套服装，准确还原版型、长度、颜色、面料、图案与叠穿' +
        (garments.length ? '：' + garments.map(g => { const l = lenOf(g.slot, g.length); return `${g.slotName || g.slot} ${g.name}${l ? '（' + l[1] + '）' : ''}`; }).join('；') : '') +
        '。完全替换原有衣物，只使用所选服装类别，不要自行增加额外层次或配饰，不要画出人台或空白身体。');
      if (withLength.length) L.push('服装长度：' + withLength.map(g => `${g.slotName || g.slot} ${g.name}——${lenOf(g.slot, g.length)[1]}`).join('；') + '。严格保持每件单品的下摆和长度，不要加长或缩短；尤其不要把短款上衣变成腰部、高臀或臀部长度，也不要把短款连衣裙变成长裙。');
      if (unknownLength.length) L.push(unknownLabel + '长度：以下摆参考图中的实际长度为准，不要加长或缩短。');
      if (noShoes || noSocks) {
        let f = [];
        if (noShoes && noSocks) f.push('鞋袜：人物赤脚，不穿袜子、长袜或鞋子。不要生成运动鞋、靴子、凉鞋、拖鞋或任何鞋类。');
        else if (noShoes) f.push('鞋子：不要生成鞋子、运动鞋、靴子或凉鞋；人物只穿所选袜子。');
        else f.push('袜子：不要生成袜子、长袜或腿部服饰；人物只穿所选鞋子。');
        L.push(f.join(''));
      }
      if (S) L.push('姿势：参考' + rS + '的线稿：' + poses.map(p => desc(p.id, p.ai, 'zh')).join('；') +
        '。线稿只用于提取身体姿态、重心、四肢位置和镜头角度，不要画出线条、关节圆或辅助线。');
      else if (photo) L.push('姿势：保持第 1 张照片的姿势、构图和拍摄角度。');
      else if (portrait) L.push('姿势：使用自然的全身站姿，完整露出全身。');
      else L.push('姿势：沿用第 1 张白模的姿势与体型。');
      L.push('画面：' + (keepBg ? '保留原照片的背景与光线；' : '') + style[3] +
        '。衣物垂坠自然，褶皱阴影真实，高细节。不要文字、水印或边框。');
      if (extra) L.push('补充：' + extra);
    }
    return L.join('\n');
  }

  window.PoseLib = {
    PROV, STYLES, ASPECTS, DEFAULT_API, SLOT_EN, LENGTHS, TOP_LENGTHS, lengthOf, topLengthOf, lengthsFor, lenOf,
    load, all, get, angle, desc, setCustom,
    compose, neutralize, genOnce, testConnection, listModels, nice,
    toJpeg, blobToDataURL, modelOf, proto, root, normBase
  };
})();
