"""Partida completa automatizada (Chrome headless + Playwright).
Recorre las 13 misiones del Acto 1 y las 12 del Acto 2 (guaridas resueltas con el gancho) usando el gancho window.__cookie, comprueba que no hay errores JS
y guarda capturas en build/test-results/. Uso: python tests/playthrough.py"""
from pathlib import Path
import threading, http.server, functools, json, sys, time
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'app/src/main/assets'
OUT = ROOT / 'build/test-results'; OUT.mkdir(parents=True, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = functools.partial(Q, directory=str(ASSETS))
http.server.SimpleHTTPRequestHandler.extensions_map['.js'] = 'application/javascript'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
errors = []
def st(page): return page.evaluate('window.__cookie.state')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 915, 'height': 412}, device_scale_factor=1, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append('console: ' + m.text))
    page.goto(f'http://127.0.0.1:{port}/index.html')
    for _ in range(100):
        if page.evaluate('!!window.__cookie'): break
        page.wait_for_timeout(200)
    assert page.evaluate('!!window.__cookie'), errors
    page.wait_for_timeout(1500); page.screenshot(path=str(OUT / '00-title.png'))
    page.click('#btnNew')
    shots = set(); t0 = time.time(); last = None; stuck = 0; phase = 1
    while time.time() - t0 < 3000:
        s = st(page)
        key = (s['mi'], s['si'], s['state'])
        tag = f"{s['mi']:02d}-{s['si']:02d}-{s['state']}-{s['step']}"
        if key != last: print(tag, [round(v, 1) for v in s['cat']], flush=True); last = key; stuck = 0
        else: stuck += 1
        if stuck > (600 if s['step'] in ('follow', 'escort') else 120): raise SystemExit('ATASCADO en ' + tag + ' ' + json.dumps(s))
        if phase == 1 and s['state'] == 'end':
            page.wait_for_timeout(800); page.screenshot(path=str(OUT / 'zz-end.png')); end1 = True
            print('ACTO 1 FIN', json.dumps({k: s[k] for k in ('state', 'mi', 'fish', 'fps')}))
            page.click('#endFree'); page.wait_for_timeout(500); phase = 2; continue
        if phase == 2 and s['state'] == 'play' and page.evaluate('window.__cookie.save().mid') == 'hub':
            page.wait_for_timeout(800); page.screenshot(path=str(OUT / 'zz-hub.png')); break
        if s['state'] == 'dialog':
            if ('d', s['mi'], s['si']) not in shots:
                shots.add(('d', s['mi'], s['si'])); page.wait_for_timeout(900); page.screenshot(path=str(OUT / f'{tag}.png'))
            page.click('#dialog'); page.wait_for_timeout(60); continue
        if s['state'] in ('card', 'fade'):
            if ('c', s['mi'], s['si']) not in shots and s['step'] in ('chapter', 'effect'):
                shots.add(('c', s['mi'], s['si'])); page.wait_for_timeout(1200); page.screenshot(path=str(OUT / f'{tag}.png'))
            page.wait_for_timeout(250); continue
        if s['state'] == 'play':
            if ('p', s['mi'], s['si']) not in shots:
                shots.add(('p', s['mi'], s['si'])); page.wait_for_timeout(700); page.screenshot(path=str(OUT / f'{tag}.png'))
            stp = s['step']; tg = s['target']
            if stp == 'lair' and page.evaluate('window.__cookie.act2.lair()'):
                page.evaluate('window.__cookie.act2.solveLair()')
            elif stp == 'collect':
                q = next(q for q in s['quest'] if not q[3]); page.evaluate(f'window.__cookie.teleport({q[0]},{q[1]},{q[2]})')
            elif stp == 'escort':
                if s['npcs'][s['escortNpc']]['mode'] != 'follow': page.evaluate(f"window.__cookie.teleport({tg[0]+1.5},{tg[1]})")
                else:
                    page.evaluate(f"window.__cookie.teleport({tg[0]+1},{tg[1]+1})")
            elif tg:
                page.evaluate(f"window.__cookie.teleport({tg[0]+1.2},{tg[1]+0.5})")
            page.wait_for_timeout(300); continue
        page.wait_for_timeout(200)
    s = st(page); hub = page.evaluate('window.__cookie.save().mid') == 'hub'
    print('FINAL', json.dumps({k: s[k] for k in ('state', 'mi', 'fish', 'fps')}), 'hub', hub, 'pct', page.evaluate('window.__cookie.act2.pct()'))
    # plaza + movimiento real con el joystick táctil
    before = st(page)['cat']
    page.mouse.move(150, 300); page.mouse.down(); page.mouse.move(150, 240, steps=5); page.wait_for_timeout(1500); page.mouse.up()
    after = st(page)['cat']
    moved = ((after[0]-before[0])**2 + (after[2]-before[2])**2) ** 0.5
    print('joystick moved', round(moved, 2)); page.screenshot(path=str(OUT / 'zz-free.png'))
    b.close()
print('ERRORS', errors)
assert phase == 2 and hub and not errors and moved > 0.5, 'FALLO'
print('OK')
