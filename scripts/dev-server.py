"""Local dev server: python's http.server, but telling the browser never to cache.

Without this, browsers (Firefox especially) keep stale copies of the ES modules,
so a changed .js file can silently keep running its old version.

Requests to /api/<name> run the matching Vercel function from api/ through
scripts/dev-api.mjs, so panels that need the proxy (e.g. today's humor) work locally too.
"""

import functools
import http.server
import json
import os
import subprocess
import sys
from urllib.parse import urlsplit

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8088
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEV_API = os.path.join(ROOT, 'scripts', 'dev-api.mjs')
API_TIMEOUT_SECONDS = 30
# Only answer requests addressed to this machine, so a web page cannot reach the dev server
# through DNS rebinding (a hostile domain pointed at 127.0.0.1) and read the repo or run /api.
ALLOWED_HOSTS = {f'localhost:{PORT}', f'127.0.0.1:{PORT}'}


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Expires', '0')
        super().end_headers()

    def host_allowed(self):
        if self.headers.get('Host', '').lower() in ALLOWED_HOSTS:
            return True
        self.send_error(403, 'unexpected Host header')
        return False

    def do_HEAD(self):
        if self.host_allowed():
            super().do_HEAD()

    def do_GET(self):
        if not self.host_allowed():
            return
        url = urlsplit(self.path)
        if url.path.startswith('/api/'):
            self.serve_api(url.path[len('/api/'):].strip('/'), url.query)
            return
        super().do_GET()

    def serve_api(self, name, query):
        try:
            completed = subprocess.run(
                ['node', DEV_API, name, query],
                cwd=ROOT, capture_output=True, text=True, timeout=API_TIMEOUT_SECONDS, check=False,
            )
            if completed.stderr:
                sys.stderr.write(completed.stderr)
            result = json.loads(completed.stdout)
        except (subprocess.TimeoutExpired, json.JSONDecodeError, OSError) as error:
            sys.stderr.write(f'dev api {name!r} failed: {error}\n')
            result = {'status': 502, 'headers': {}, 'body': json.dumps({'error': 'dev api failed'})}

        body = result.get('body', '').encode('utf-8')
        self.send_response(int(result.get('status', 500)))
        headers = result.get('headers', {})
        headers.setdefault('Content-Type', 'application/json; charset=utf-8')
        for key, value in headers.items():
            # The dev server never caches; the function's Cache-Control is for Vercel's edge.
            if key.lower() != 'cache-control':
                self.send_header(key, value)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == '__main__':
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    with http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler) as server:
        server.serve_forever()
