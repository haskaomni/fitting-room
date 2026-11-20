// /api/proxy：只转发、不记录、不存储任何请求内容或密钥。
// 限制：① 只接受本站页面发起的请求；② 只转发到官方接口或用户明确选择的自定义中转；
// ③ 自定义地址拒绝内网；④ 结果图片只从允许的图片 CDN（或自定义中转）下载；⑤ 每 IP 频率限制。
const API_PATH = /\/(?:images\/(?:edits|generations)|models(?:\/[^/]+(?::generateContent)?)?)$/;
const OFFICIAL = [
  /^api\.openai\.com$/,
  /^generativelanguage\.googleapis\.com$/,
  /^ark\.[a-z0-9-]+\.volces\.com$/,
  /^ark\.[a-z0-9-]+\.bytepluses\.com$/,
];
const IMG_HOSTS = [
  /^oaidalleapiprodscus\.blob\.core\.windows\.net$/,
  /(^|\.)volces\.com$/,
  /(^|\.)bytepluses\.com$/,
  /(^|\.)googleusercontent\.com$/,
];
const DROP = [
  'host', 'x-target-url', 'x-proxy-kind', 'x-proxy-custom', 'cookie', 'origin', 'referer',
  'x-forwarded-for', 'x-forwarded-proto', 'x-real-ip', 'content-length', 'sec-fetch-site',
  'sec-fetch-mode', 'sec-fetch-dest', 'sec-fetch-user', 'connection', 'accept-encoding',
];
const RL = new Map(), WIN = 60e3, MAX_API = 20, MAX_IMG = 40;

function limited(ip, kind) {
  const now = Date.now(), key = kind + '|' + ip;
  let entry = RL.get(key);
  if (!entry || now - entry.t > WIN) {
    entry = { t: now, n: 0 };
    RL.set(key, entry);
  }
  entry.n++;
  if (RL.size > 5000) {
    for (const [k, v] of RL) if (now - v.t > WIN) RL.delete(k);
  }
  return entry.n > (kind === 'img' ? MAX_IMG : MAX_API);
}

function sameSite(req) {
  const self = new URL(req.url).host;
  for (const header of ['origin', 'referer']) {
    const value = req.headers.get(header);
    if (value) {
      try {
        return new URL(value).host === self;
      } catch (e) {
        return false;
      }
    }
  }
  return req.headers.get('sec-fetch-site') === 'same-origin';
}

function privateHost(host) {
  return /^(localhost|127\.|10\.|192\.168\.|169\.254\.|\[?::1\]?)/.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host);
}

function json(status, message) {
  return new Response(JSON.stringify({ error: { message } }), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export async function onRequest(context) {
  const { request } = context;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (!['GET', 'POST'].includes(request.method)) return json(405, '只支持 GET / POST');
  if (!sameSite(request)) return json(403, '只接受本站页面发起的请求');

  let target;
  try {
    target = new URL(request.headers.get('x-target-url') || '');
  } catch (e) {
    return json(400, '缺少或无效的 x-target-url');
  }
  if (target.protocol !== 'https:' || target.username || target.password || (target.port && target.port !== '443')) {
    return json(400, '目标地址必须是标准 https 地址');
  }

  const ip = request.headers.get('cf-connecting-ip') || '0';
  const custom = request.headers.get('x-proxy-custom') === '1';
  const image = request.headers.get('x-proxy-kind') === 'image';

  if (image) {
    if (request.method !== 'GET') return json(405, '图片下载只支持 GET');
    if (!custom && !IMG_HOSTS.some(r => r.test(target.hostname))) return json(403, '该图片地址不在允许范围内');
    if (custom && privateHost(target.hostname)) return json(403, '不能转发到内网地址');
    if (limited(ip, 'img')) return json(429, '请求过于频繁，请稍后再试');
    const response = await fetch(target.toString(), { redirect: 'manual' }).catch(() => null);
    const type = (response && response.headers.get('content-type')) || '';
    if (!response || !response.ok || !/^image\//.test(type)) return json(502, '结果图片下载失败');
    return new Response(response.body, {
      headers: { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
    });
  }

  const official = OFFICIAL.some(r => r.test(target.hostname));
  if (!official && !custom) return json(403, '该地址不是官方接口；自定义中转需在设置中选择「自定义」');
  if (!API_PATH.test(target.pathname.replace(/\/+$/, ''))) return json(403, '该路径不允许通过代理转发');
  if (custom && privateHost(target.hostname)) return json(403, '不能转发到内网地址');
  if (limited(ip, 'api')) return json(429, '请求过于频繁，请稍后再试');

  const headers = new Headers();
  for (const [key, value] of request.headers) {
    const lower = key.toLowerCase();
    if (!DROP.includes(lower) && !lower.startsWith('cf-')) headers.set(key, value);
  }

  try {
    const response = await fetch(target.toString(), {
      method: request.method,
      headers,
      body: request.method === 'POST' ? request.body : undefined,
      redirect: 'manual',
    });
    const out = new Headers();
    const type = response.headers.get('content-type');
    if (type) out.set('content-type', type);
    out.set('cache-control', 'no-store');
    return new Response(response.body, { status: response.status, headers: out });
  } catch (e) {
    return json(502, '代理无法连接目标服务');
  }
}
