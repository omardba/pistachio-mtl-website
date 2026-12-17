#!/usr/bin/env python3
"""Launch a private local preview, selecting an unused port automatically."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import threading, re
import webbrowser

ROOT = Path(__file__).resolve().parent
if not (ROOT / 'index.html').is_file():
    raise SystemExit('index.html introuvable. Décompressez tout le ZIP.')
class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        self.remaining = None
        path = Path(self.translate_path(self.path))
        header = self.headers.get("Range", "")
        if path.suffix.lower() not in (".mp4", ".pdf") or not path.is_file():
            return super().send_head()
        size = path.stat().st_size
        match = re.fullmatch(r"bytes=(\d*)-(\d*)", header.strip())
        if not match or not any(match.groups()):
            return super().send_head()
        first, last = match.groups()
        start = int(first) if first else max(0, size-int(last))
        end = min(size-1, int(last)) if first and last else size-1
        if start > end:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return None
        stream = path.open("rb")
        stream.seek(start)
        self.remaining = end-start+1
        self.send_response(206)
        self.send_header("Content-Type",self.guess_type(str(path)))
        self.send_header("Content-Range",f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length",str(self.remaining))
        self.end_headers()
        return stream

    def copyfile(self, source, outputfile):
        try:
            if self.remaining is None:
                return super().copyfile(source,outputfile)
            while self.remaining:
                data = source.read(min(65536,self.remaining))
                if not data: break
                outputfile.write(data)
                self.remaining -= len(data)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def end_headers(self):
        if self.path.split("?")[0].endswith((".mp4",".pdf")):
            self.send_header("Accept-Ranges","bytes")
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

for port in (8080, 8081, 8082, 0):
    try:
        server = ThreadingHTTPServer(('127.0.0.1', port), partial(Handler, directory=str(ROOT)))
        break
    except OSError:
        continue
else:
    raise SystemExit('Impossible de démarrer le serveur.')
url = f'http://127.0.0.1:{server.server_port}/index.html'
print('Pistachio — Aperçu local :', url, flush=True)
print('Gardez Terminal ouvert. Ctrl+C pour arrêter.', flush=True)
threading.Timer(0.5, lambda: webbrowser.open(url)).start()
try:
    server.serve_forever()
except KeyboardInterrupt:
    print('\nServeur arrêté.')
finally:
    server.server_close()
