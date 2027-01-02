#!/usr/bin/env python3
"""Local preview server for VANTERA's clean static routes.

Usage: python3 dev-server.py [port]
Vercel serves /about -> /about/index.html via cleanUrls and /projects/:slug via
vercel.json rewrites; this script mirrors that behaviour locally.
"""
import posixpath
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = posixpath.normpath(path.split("?", 1)[0].split("#", 1)[0])
        if p.startswith("/projects/") and p not in ("/projects", "/projects/"):
            return str(ROOT / "projects/project-slug/index.html")
        candidate = ROOT / p.lstrip("/")
        if candidate.is_dir():
            candidate = candidate / "index.html"
        return str(candidate)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()
