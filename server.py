#!/usr/bin/env python3
"""试衣间本地服务器：静态文件 + /api/proxy 透传。

用法：
    python3 server.py --bind 0.0.0.0 --port 8200

代理只转发到官方图像接口或用户明确选择的自定义中转，并拒绝内网地址。
生产环境可把同样的逻辑部署为 Cloudflare Pages Function（functions/api/proxy.js）。
"""
import argparse
import http.server
import json
import os
import re
import socket
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from ipaddress import ip_address

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, 'dist')

OFFICIAL = [
    re.compile(r'^api\.openai\.com$'),
    re.compile(r'^generativelanguage\.googleapis\.com$'),
    re.compile(r'^ark\.[a-z0-9-]+\.volces\.com$'),
    re.compile(r'^ark\.[a-z0-9-]+\.bytepluses\.com$'),
]
IMG_HOSTS = [
    re.compile(r'^oaidalleapiprodscus\.blob\.core\.windows\.net$'),
    re.compile(r'(^|\.)volces\.com$'),
    re.compile(r'(^|\.)bytepluses\.com$'),
    re.compile(r'(^|\.)googleusercontent\.com$'),
]
API_PATH = re.compile(r'/(?:images/(?:edits|generations)|models(?:/[^/]+(?::generateContent)?)?)$')
DROP = {
    'host', 'x-target-url', 'x-proxy-kind', 'x-proxy-custom', 'cookie', 'origin', 'referer',
    'x-forwarded-for', 'x-forwarded-proto', 'x-real-ip', 'content-length', 'connection',
    'proxy-connection', 'keep-alive', 'transfer-encoding', 'upgrade', 'accept-encoding',
    'sec-fetch-site', 'sec-fetch-mode', 'sec-fetch-dest', 'sec-fetch-user',
}
RL = {}
WIN = 60.0
ALLOW_HOSTS = set()
ALLOW_FILE = os.path.join(ROOT, 'proxy-allow.txt')


def limited(ip, kind):
    now = time.time()
    key = (kind, ip)
    t, n = RL.get(key, (now, 0))
    if now - t > WIN:
        t, n = now, 0
    n += 1
    RL[key] = (t, n)
    if len(RL) > 5000:
        for k, (ts, _) in list(RL.items()):
            if now - ts > WIN:
                RL.pop(k, None)
    return n > (40 if kind == 'img' else 20)


def is_private(host):
    try:
        infos = socket.getaddrinfo(host, 443, proto=socket.IPPROTO_TCP)
    except OSError:
        return True
    for info in infos:
        try:
            ip = ip_address(info[4][0])
        except ValueError:
            return True
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast or ip.is_unspecified:
            return True
    return False


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def __init__(self, *args, directory=None, **kwargs):
        super().__init__(*args, directory=directory or DIST, **kwargs)

    def log_message(self, fmt, *args):
        sys.stderr.write('%s - %s\n' % (self.address_string(), fmt % args))

    def same_site(self):
        host = self.headers.get('Host', '')
        for header in ('Origin', 'Referer'):
            value = self.headers.get(header)
            if value:
                try:
                    return urllib.parse.urlsplit(value).netloc == host
                except ValueError:
                    return False
        return self.headers.get('Sec-Fetch-Site') == 'same-origin'

    def j(self, status, message):
        data = json.dumps({'error': {'message': message}}, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self):
        if self.path.startswith('/api/proxy'):
            self.send_response(204)
            self.send_header('Allow', 'GET, POST, OPTIONS')
            self.send_header('Content-Length', '0')
            self.end_headers()
        else:
            self.send_error(404)

    def do_GET(self):
        if self.path.startswith('/api/proxy'):
            return self.proxy('GET')
        return super().do_GET()

    def do_POST(self):
        if self.path.startswith('/api/proxy'):
            return self.proxy('POST')
        self.send_error(405)

    def proxy(self, method):
        if not self.same_site():
            return self.j(403, '只接受本站页面发起的请求')

        target = self.headers.get('x-target-url', '')
        try:
            url = urllib.parse.urlsplit(target)
        except ValueError:
            return self.j(400, '缺少或无效的 x-target-url')
        host = (url.hostname or '').lower()
        port = url.port or (443 if url.scheme == 'https' else 80)
        allowed = host in ALLOW_HOSTS or ('%s:%d' % (host, port)) in ALLOW_HOSTS
        if url.scheme not in ('https', 'http') or not host or url.username or url.password:
            return self.j(400, '目标地址必须是标准 http(s) 地址')
        if url.scheme == 'http' and not allowed:
            return self.j(400, '目标地址必须是 https；本地测试可用 --allow-host 放行指定 host:port')
        if url.scheme == 'https' and url.port and url.port != 443 and not allowed:
            return self.j(400, '目标地址必须是标准 https 地址')

        kind = self.headers.get('x-proxy-kind', '')
        custom = self.headers.get('x-proxy-custom') == '1'

        if kind == 'image':
            if method != 'GET':
                return self.j(405, '图片下载只支持 GET')
            if not custom and not any(r.search(host) for r in IMG_HOSTS):
                return self.j(403, '该图片地址不在允许范围内')
            if custom and is_private(host) and not allowed:
                return self.j(403, '不能转发到内网地址')
            if limited(self.client_address[0], 'img'):
                return self.j(429, '请求过于频繁，请稍后再试')
        else:
            official = any(r.search(host) for r in OFFICIAL)
            if not official and not custom:
                return self.j(403, '该地址不是官方接口；自定义中转需在设置中选择「自定义」')
            if not API_PATH.search(url.path.rstrip('/')):
                return self.j(403, '该路径不允许通过代理转发')
            if custom and is_private(host) and not allowed:
                return self.j(403, '不能转发到内网地址')
            if limited(self.client_address[0], 'api'):
                return self.j(429, '请求过于频繁，请稍后再试')

        headers = {}
        for key, value in self.headers.items():
            if key.lower() not in DROP:
                headers[key] = value

        body = None
        if method == 'POST':
            try:
                length = int(self.headers.get('Content-Length', '0'))
            except ValueError:
                length = 0
            body = self.rfile.read(length) if length else None

        req = urllib.request.Request(target, data=body, headers=headers, method=method)
        ctx = ssl.create_default_context()
        opener = urllib.request.build_opener(NoRedirect, urllib.request.HTTPSHandler(context=ctx))
        try:
            with opener.open(req, timeout=300) as resp:
                data = resp.read()
                self.send_response(resp.status)
                self.send_header('Content-Type', resp.headers.get('Content-Type', 'application/octet-stream'))
                self.send_header('Cache-Control', 'no-store')
                self.send_header('Content-Length', str(len(data)))
                self.end_headers()
                self.wfile.write(data)
        except urllib.error.HTTPError as exc:
            data = exc.read()
            self.send_response(exc.code)
            self.send_header('Content-Type', exc.headers.get('Content-Type', 'application/json; charset=utf-8'))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except Exception:
            self.j(502, '代理无法连接目标服务')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--bind', default='0.0.0.0')
    parser.add_argument('--port', type=int, default=8200)
    parser.add_argument('--dir', default=DIST)
    parser.add_argument('--allow-host', action='append', default=[], help='允许 HTTP/非 443 的自定义中转 host[:port]，可重复')
    args = parser.parse_args()
    global ALLOW_HOSTS
    ALLOW_HOSTS = set()
    if os.path.exists(ALLOW_FILE):
        with open(ALLOW_FILE, encoding='utf-8') as f:
            for line in f:
                line = line.split('#', 1)[0].strip()
                if line:
                    ALLOW_HOSTS.add(line.lower())
    ALLOW_HOSTS.update(h.lower() for h in args.allow_host)

    server = http.server.ThreadingHTTPServer(
        (args.bind, args.port),
        lambda *a, **kw: Handler(*a, directory=args.dir, **kw),
    )
    server.daemon_threads = True
    print('serving %s at http://%s:%d  (proxy: /api/proxy)' % (args.dir, args.bind, args.port))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
