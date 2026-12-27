"""Syntakssjekk av all JavaScript (egne .js-filer og <script> i .html). Kjør: python3 tools/check.py"""
import glob, os, re, subprocess, sys, tempfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bad = 0; n = 0
files = [f for f in glob.glob(root + '/**/*', recursive=True) if f.endswith(('.html', '.js')) and '/node_modules/' not in f and '/.git/' not in f]
for f in sorted(files):
    src = open(f, encoding='utf-8', errors='replace').read()
    chunks = [src] if f.endswith('.js') else [c for c in re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', src, re.S) if c.strip() and 'application/json' not in c[:0]]
    for i, c in enumerate(chunks):
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as t: t.write(c); name = t.name
        r = subprocess.run(['node', '--check', name], capture_output=True, text=True); os.unlink(name); n += 1
        if r.returncode: bad += 1; print('FEIL', os.path.relpath(f, root), '(skript %d)' % (i + 1)); print(r.stderr.strip()[:600])
print('%d skript sjekket, %d med feil' % (n, bad)); sys.exit(1 if bad else 0)
