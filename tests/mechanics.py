"""Mecánicas reales (sin teletransporte al objetivo): subir saltando por las cajas hasta el tejado
del almacén y coger la bufanda; y que Bruto persiga y 'pille' al gato. Uso: python tests/mechanics.py"""
from pathlib import Path
import threading, http.server, functools, math, time
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Q.extensions_map['.js'] = 'application/javascript'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT / 'app/src/main/assets')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
OUT = ROOT / 'build/test-results'; OUT.mkdir(parents=True, exist_ok=True)
errors = []
def st(pg): return pg.evaluate('window.__cookie.state')
def skip_to(pg, step):
    for _ in range(400):
        s = st(pg)
        if s['state'] == 'play' and s['step'] == step: return s
        if s['state'] == 'dialog': pg.click('#dialog')
        pg.wait_for_timeout(120)
    raise SystemExit('no llega a ' + step + ' ' + str(st(pg)))
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 915, 'height': 412})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/index.html')
    pg.wait_for_function('!!window.__cookie'); pg.click('#btnNew'); pg.wait_for_timeout(500)
    pg.evaluate('window.__cookie.startMission(window.__cookie.missionIndex("bufanda"))'); skip_to(pg, 'collect')
    # 1) escalada con física real
    pg.evaluate('window.__cookie.teleport(42.5,-54.5)')
    route = [(46.2, -54.5, 1.1), (48.3, -54.5, 2.2), (50.75, -54.5, 3.3), (54, -54.5, 4.4), (58, -58, 4.4)]
    pg.keyboard.down('w')
    for (x, z, top) in route:
        t0 = time.time(); ok = False
        while time.time() - t0 < 12:
            s = st(pg); cx, cy, cz = s['cat']
            if s['step'] != 'collect': ok = True; break
            pg.evaluate(f'window.__cookie.setYaw({math.atan2(x - cx, z - cz)})')
            d = math.hypot(x - cx, z - cz)
            if cy >= top - 0.05 and d < 0.7: ok = True; break
            if d < 3.2 and cy < top - 0.1: pg.keyboard.press('Space')
            pg.wait_for_timeout(60)
        print('paso', (x, z, top), 'ok' if ok else 'FALLO', [round(v, 2) for v in st(pg)['cat']], flush=True)
        assert ok, 'no consigue subir'
        if st(pg)['step'] != 'collect': break
    pg.keyboard.up('w')
    s = st(pg); print('tras escalar:', s['state'], s['step'], [round(v, 2) for v in s['cat']])
    assert s['step'] != 'collect', 'no ha cogido la bufanda'
    pg.screenshot(path=str(OUT / 'mech-roof.png'))
    # 2) Bruto persigue y pilla
    pg.evaluate('window.__cookie.teleport(0,40)'); pg.evaluate('window.__cookie.startMission(window.__cookie.missionIndex("bufanda"))'); skip_to(pg, 'collect')
    pg.evaluate('window.__cookie.teleport(33,-26)')
    caught = False
    for _ in range(80):
        c = st(pg)['cat']
        if abs(c[0] - 36) < 0.1 and abs(c[2] + 9) < 0.1: caught = True; break
        pg.wait_for_timeout(100)
    print('Bruto pilla:', caught); assert caught
    b.close()
print('ERRORS', errors); assert not errors; print('OK')
