"""Render homepage thumbnails.

Each thumbs/src/<slug>.html is a self-contained 960x540 scene. This screenshots it
with headless Chrome and saves thumbs/<slug>.jpg at 640x360.

    python thumbs/render.py            # every source
    python thumbs/render.py drive umpire
"""
import os, subprocess, sys, tempfile, shutil
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
CHROME = [p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe',
                      r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe') if os.path.exists(p)][0]

def render(slug):
    src = os.path.join(SRC, slug + '.html')
    tmp = tempfile.mkdtemp(prefix='thumb_')
    png = os.path.join(tmp, 'shot.png')
    try:
        subprocess.run([CHROME, '--headless=new', '--hide-scrollbars', '--disable-gpu-sandbox',
                        '--user-data-dir=' + os.path.join(tmp, 'profile'),
                        '--force-device-scale-factor=1', '--window-size=960,540',
                        '--virtual-time-budget=4000', '--screenshot=' + png,
                        'file:///' + src.replace('\\', '/')],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
        img = Image.open(png).convert('RGB').resize((640, 360), Image.LANCZOS)
        out = os.path.join(HERE, slug + '.jpg')
        img.save(out, quality=86, optimize=True, progressive=True)
        print('ok', slug, os.path.getsize(out) // 1024, 'KB')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

slugs = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith('.html'))
for s in slugs:
    render(s)
