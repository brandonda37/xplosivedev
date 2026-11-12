"""Static preview with byte ranges, needed for Safari/video random access.
Run: python3 scripts/preview.py (serves dist on 127.0.0.1:4173).
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import lru_cache
from email.utils import parsedate_to_datetime
import gzip
import io
import re

ROOT = Path(__file__).resolve().parent / 'web'
COMPRESSIBLE = {'.html', '.css', '.js', '.svg', '.json', '.txt'}


def accepts_gzip(header):
    encodings = {}
    for item in header.lower().split(','):
        encoding, *parameters = item.strip().split(';')
        quality = 1.0
        for parameter in parameters:
            if parameter.strip().startswith('q='):
                try:
                    quality = float(parameter.strip()[2:])
                except ValueError:
                    quality = 0.0
        encodings[encoding] = quality
    return encodings.get('gzip', encodings.get('*', 0)) > 0


@lru_cache(maxsize=64)
def compressed_file(path, modified_ns, size):
    # Stat values invalidate the cached representation after a source edit.
    return gzip.compress(Path(path).read_bytes(), compresslevel=6, mtime=0)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        self.byte_range = None
        self.representation_headers = {'Cache-Control': 'no-cache'}
        path = Path(self.translate_path(self.path))
        if path.is_dir() and self.path.split('?', 1)[0].endswith('/'):
            path = next((path / name for name in ('index.html', 'index.htm')
                         if (path / name).is_file()), path)
        if not path.is_file():
            return super().send_head()
        stat = path.stat()
        size = stat.st_size
        header = self.headers.get('Range')
        identity_tag = f'"{stat.st_mtime_ns:x}-{size:x}"'
        if header and self.headers.get('If-Range'):
            validator = self.headers['If-Range']
            valid = validator == identity_tag
            if not validator.startswith(('"', 'W/')):
                try:
                    valid = int(stat.st_mtime) <= parsedate_to_datetime(validator).timestamp()
                except (ValueError, TypeError, OverflowError):
                    valid = False
            if not valid:
                header = None
        compressible = path.suffix in COMPRESSIBLE
        use_gzip = not header and compressible and accepts_gzip(self.headers.get('Accept-Encoding', ''))
        etag = identity_tag[:-1] + '-gzip"' if use_gzip else identity_tag
        self.representation_headers = {
            'ETag': etag,
            'Last-Modified': self.date_time_string(stat.st_mtime),
            'Cache-Control': 'public, max-age=31536000, immutable' if path.suffix == '.woff2' else 'no-cache',
        }
        if compressible:
            self.representation_headers['Vary'] = 'Accept-Encoding'
        if use_gzip:
            self.representation_headers['Content-Encoding'] = 'gzip'
        if_none_match = self.headers.get('If-None-Match')
        unchanged = False
        if if_none_match is not None:
            unchanged = any(tag.strip().removeprefix('W/') in (etag, '*') for tag in if_none_match.split(','))
        elif self.headers.get('If-Modified-Since'):
            try:
                unchanged = int(stat.st_mtime) <= parsedate_to_datetime(self.headers['If-Modified-Since']).timestamp()
            except (ValueError, TypeError, OverflowError):
                pass
        if unchanged:
            self.send_response(304)
            self.end_headers()
            return None
        if not header:
            if use_gzip:
                body = compressed_file(str(path), stat.st_mtime_ns, size)
                file = io.BytesIO(body)
                length = len(body)
            else:
                file = path.open('rb')
                length = size
            self.send_response(200)
            self.send_header('Content-Type', self.guess_type(str(path)))
            self.send_header('Content-Length', str(length))
            self.end_headers()
            return file
        match = re.fullmatch(r'bytes=(\d*)-(\d*)', header)
        if not match or not any(match.groups()):
            self.send_error(416)
            return None
        first, last = match.groups()
        start = int(first) if first else max(0, size - int(last))
        end = min(size - 1, int(last)) if first and last else size - 1
        if start > end or start >= size:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        file = path.open('rb')
        file.seek(start)
        self.byte_range = (start, end)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(str(path)))
        self.send_header('Content-Length', str(end - start + 1))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.end_headers()
        return file

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        for name, value in getattr(self, 'representation_headers', {'Cache-Control': 'no-cache'}).items():
            self.send_header(name, value)
        super().end_headers()

    def copyfile(self, source, outputfile):
        if self.byte_range is None:
            return super().copyfile(source, outputfile)
        remaining = self.byte_range[1] - self.byte_range[0] + 1
        try:
            while remaining:
                chunk = source.read(min(65536, remaining))
                if not chunk:
                    break
                outputfile.write(chunk)
                remaining -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass

if __name__ == '__main__':
    print('Local: http://127.0.0.1:4173', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 4173), Handler).serve_forever()
