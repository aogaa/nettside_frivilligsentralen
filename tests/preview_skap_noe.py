"""Isolated preview: never forwards form requests to the real service.
Run: python tests/preview_skap_noe.py (http://127.0.0.1:8766/skap-noe.html?test=success)
Modes: success, rejected, network, malformed. No personal data is stored.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import os
os.chdir(Path(__file__).resolve().parents[1])
class Preview(SimpleHTTPRequestHandler):
    def do_GET(self):
        url=urlparse(self.path)
        if url.path == '/skap-noe.html' and 'test' in parse_qs(url.query):
            mode=parse_qs(url.query)['test'][0]
            scripts={
                'success': "return new Response(JSON.stringify({ok:true,status:'registered',submissionId:'isolated-test'}),{status:201});",
                'rejected': "return new Response(JSON.stringify({ok:false}),{status:503});",
                'network': "throw new TypeError('Isolert nettverksfeil');",
                'malformed': "return new Response(JSON.stringify({ok:true}),{status:200});"
            }
            script="<script>window.fetch=async function(){"+scripts.get(mode,scripts['rejected'])+"};</script>"
            html=Path('skap-noe.html').read_text(encoding='utf-8').replace('data-ready="false"','data-ready="true"').replace('<script src="js/skjema-client.js"',script+'<script src="js/skjema-client.js"')
            data=html.encode('utf-8')
            self.send_response(200); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(data))); self.end_headers(); self.wfile.write(data)
        else: super().do_GET()
ThreadingHTTPServer(('127.0.0.1',8766),Preview).serve_forever()
