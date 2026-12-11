"""Comprueba que todas las posiciones de story.js (NPCs, gato, objetos, destinos, rutas) caen fuera de paredes y cajas,
y que una partida guardada de la v1.0.0 (índice antiguo) continúa en la misión correcta. Uso: python tests/positions.py"""
from pathlib import Path
import threading, http.server, functools, json
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
H = functools.partial(type('Q', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=str(ROOT / 'app/src/main/assets'))
http.server.SimpleHTTPRequestHandler.extensions_map['.js'] = 'application/javascript'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = """async () => {
  const { MISSIONS } = await import('./story.js'); const bad = []; const c = window.__cookie;
  const OK = ['prologo: cat (-40, 50)', 'banco: npc lucia (-30, -49.2)', 'bufanda: npc lucia (-30, -49.2)']; // caja de Cookie y banco de Lucía: a propósito
  const chk = (m, what, x, z) => { if (!c.isFree(x, z) && !OK.includes(`${m.id}: ${what} (${x}, ${z})`)) bad.push(`${m.id}: ${what} (${x}, ${z})`); };
  for (const m of MISSIONS) for (const s of m.steps) {
    if (s.type === 'place') for (const [k, p] of Object.entries(s.npcs)) chk(m, 'npc ' + k, p[0], p[1]);
    if (s.type === 'cat') chk(m, 'cat', ...s.pos);
    if (s.type === 'goto') chk(m, 'goto', ...s.pos);
    if (s.type === 'escort') chk(m, 'escort', ...s.to);
    if (s.type === 'follow') s.path.forEach(p => chk(m, 'path', ...p));
    if (s.type === 'collect') s.items.forEach(p => { if (!p[2]) chk(m, 'item ' + s.kind, p[0], p[1]); });
  }
  return { n: MISSIONS.length, bad };
}"""
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 915, 'height': 412})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    # partida guardada antigua: índice 5 = 'bufanda' en v1.0.0
    pg.add_init_script("localStorage.setItem('cookie.save.v1', JSON.stringify({mi: 5, fish: [1,2], star: false, bell: false, done: false, pos: null, sound: false}))")
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_function('!!window.__cookie', timeout=30000)
    r = pg.evaluate(JS); print(json.dumps(r, ensure_ascii=False, indent=1))
    pg.click('#btnCont'); pg.wait_for_timeout(500)
    mid = pg.evaluate('window.__cookie.state.mid'); print('continuar v1.0.0 mi=5 ->', mid)
    b.close()
print('ERRORS', errors)
assert not r['bad'] and not errors and mid == 'bufanda', 'FALLO'
print('OK')
