"""Røyktest: åpner demoene og feiler ved JavaScript-feil. Kjør: python3 tools/smoke.py (krever playwright)"""
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); port = '8899'
srv = subprocess.Popen([sys.executable, '-m', 'http.server', port], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
SIDER = ['vakt/index.html?demo=1', 'vakt/index.html?demo=1&som=ansatt', 'app/?arbeid=1&direkte=1', 'automat/index.html', 'ikmat/demo.html']
bad = 0
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for s in SIDER:
            pg = b.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script("localStorage.setItem('sb-gate','1')")
            try: pg.goto('http://localhost:%s/%s' % (port, s), wait_until='domcontentloaded'); pg.wait_for_timeout(2500)
            except Exception as e: errs.append('kunne ikke åpne: %s' % e)
            print(('FEIL ' if errs else 'ok   ') + s); [print('   ', x[:300]) for x in errs]; bad += bool(errs); pg.close()
        b.close()
finally: srv.terminate()
sys.exit(1 if bad else 0)
