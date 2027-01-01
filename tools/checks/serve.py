"""Serves a checkout as Cloudflare does, so that /travel/ is travel/ and / is andreative/.  python3 tools/checks/serve.py [port] [folder]"""
import http.server, os, socketserver, sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8801
ROOT = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '../..'))


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2'}
    protocol_version = 'HTTP/1.1'

    def translate_path(self, path):
        path = path.split('?')[0].split('#')[0]
        path = os.path.normpath('/' + path.lstrip('/')).rstrip('/') + ('/' if path.endswith('/') else '')
        path = ROOT + (path if path.startswith('/travel/') else '/andreative' + path)
        return path + 'index.html' if path.endswith('/') else path

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *a):
        pass


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    request_queue_size = 64


Server(('127.0.0.1', PORT), Handler).serve_forever()
