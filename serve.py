"""Serve the game on this computer: python3 serve.py [port]
The two extra headers let the speech models use several processor cores."""
import functools, http.server, os, sys
class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # the browser asks for many files at once
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
Server(('127.0.0.1', port), functools.partial(Handler, directory=os.path.dirname(os.path.abspath(__file__)))).serve_forever()
