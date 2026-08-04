import http.server
import socketserver
import sys

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8934


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


with socketserver.TCPServer(("", port), NoCacheHandler) as httpd:
    httpd.allow_reuse_address = True
    print(f"Servindo sem cache em http://localhost:{port}")
    httpd.serve_forever()
