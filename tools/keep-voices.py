"""Receives recordings from tools/record-voices.js (this computer only) into the folder given as argument."""
import http.server, json, os, re, sys
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
class H(http.server.BaseHTTPRequestHandler):
    def reply(self, body=b''):
        self.send_response(200); self.send_header('Access-Control-Allow-Origin', 'http://localhost:8765'); self.end_headers(); self.wfile.write(body)
    def do_GET(self): self.reply(json.dumps([f[:-4] for f in os.listdir(OUT) if f.endswith('.wav')]).encode())
    def do_POST(self):
        name, n = self.path[1:], int(self.headers['Content-Length'])
        if name == 'recipe' and self.headers.get('Origin') == 'http://localhost:8765' and n < 1_000_000:
            with open(os.path.join(OUT, 'recipe.json'), 'wb') as f: f.write(self.rfile.read(n))
            self.reply(); return
        if not re.fullmatch(r'[0-9a-f]{12}', name) or n > 20_000_000 or self.headers.get('Origin') != 'http://localhost:8765': self.send_error(400); return
        with open(os.path.join(OUT, name + '.wav'), 'wb') as f: f.write(self.rfile.read(n))
        self.reply()
    def log_message(self, *a): pass
http.server.HTTPServer(('127.0.0.1', 8766), H).serve_forever()
