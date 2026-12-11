"""1.2.1: "Nueva partida" borra todo y empieza de cero (con confirmación propia, sin confirm() del navegador),
la historia va seguida (sin botón de capítulos nuevos) y la música compuesta suena y cambia por escena.
Uso: python tests/v121.py"""
from pathlib import Path
import threading, http.server, functools
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Q.extensions_map['.js'] = 'application/javascript'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT / 'app/src/main/assets')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
errors, fails, native = [], [], []
def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: fails.append(msg)
J = lambda pg, js: pg.evaluate(js)
st = lambda pg: J(pg, 'window.__cookie.state')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 915, 'height': 412})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errors.append('console: ' + m.text))
    pg.on('dialog', lambda d: (native.append(d.message), d.dismiss()))  # en la app un confirm() siempre da "No"
    url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
    pg.goto(url); pg.wait_for_function('!!window.__cookie')
    check(pg.locator('#btnExtra, #endExtra').count() == 0, 'ya no existe el botón de capítulos nuevos')
    from importlib import import_module
    ids = J(pg, "import('./story.js').then(m => m.MISSIONS.map(x => x.id))")
    check(ids.index('carmen') < ids.index('ladron') < ids.index('bruto_hogar') < ids.index('estrella') == len(ids) - 1 and ids[0] == 'prologo', f'historia seguida: {ids}')
    # partida sin progreso: empieza sin preguntar
    pg.click('#btnNew'); pg.wait_for_timeout(500)
    check(st(pg)['state'] in ('play', 'card', 'dialog') and st(pg)['mid'] == 'prologo' and not pg.is_visible('#ask'), 'primera partida empieza directamente')
    # música
    pg.wait_for_timeout(2500); d = J(pg, 'window.__cookie.sound.debug')
    check(d['ctx'] == 'running' and d['step'] > 4 and d['ahead'] > 0, f'la música suena y avanza {d}')
    check(d['song'] == 'sad', f"el prólogo usa la canción triste ({d['song']})")
    for m in ('joy', 'tense', 'title', 'joy'):
        J(pg, f"window.__cookie.sound.mood('{m}')"); pg.wait_for_timeout(1800); d2 = J(pg, 'window.__cookie.sound.debug')
        check(d2['song'] == m and d2['step'] > 2, f'cambia a la canción {m} {d2}')
    # simular una partida avanzada con de todo
    J(pg, """(() => { const c = window.__cookie, s = c.save(); s.done = true; s.fish = ['f1','f2','f3']; s.star = true; s.bell = true;
      c.extras.addTreats(25); c.extras.give('gorra'); c.extras.give('capa'); c.extras.equip('gorra'); s.x.rescues = 5; c.startMission(c.missionIndex('luna')); })()""")
    pg.wait_for_timeout(400); J(pg, 'window.__cookie.extras.spawnRescue(0)'); pg.wait_for_timeout(300)
    check(J(pg, 'window.__cookie.extras.active()') is not None, 'rescate en marcha antes de reiniciar')
    pg.click('#btnPause'); pg.click('#pTitle'); pg.wait_for_timeout(300)
    # cancelar
    pg.click('#btnNew'); pg.wait_for_timeout(300)
    check(pg.is_visible('#ask'), 'pide confirmación dentro del juego'); pg.screenshot(path=str(ROOT / 'build/test-results/v121-ask.png'))
    pg.click('#askNo'); pg.wait_for_timeout(300)
    check(not pg.is_visible('#ask') and st(pg)['state'] == 'title' and J(pg, 'window.__cookie.save().done') is True, 'cancelar no borra nada')
    # aceptar
    pg.click('#btnNew'); pg.wait_for_timeout(300); pg.click('#askYes'); pg.wait_for_timeout(600)
    s = st(pg); x = J(pg, 'window.__cookie.extras.state()')
    check(s['mid'] == 'prologo' and s['mi'] == 0 and s['fish'] == 0, f"vuelve al prólogo con 0 pescaditos ({s['mid']}, {s['fish']})")
    sv = J(pg, 'window.__cookie.save()')
    check(not sv['done'] and not sv['star'] and not sv['bell'], 'historia, estrella y cascabel borrados')
    check(x['x']['treats'] == 0 and x['x']['owned'] == [] and x['x']['equip'] == {} and x['x']['rescues'] == 0, f"golosinas/ropa/rescates a cero {x['x']}")
    check(x['active'] is None, 'el rescate en marcha se ha quitado')
    check(not J(pg, "window.__cookie.extras.has('doble')"), 'poderes bloqueados otra vez')
    check(J(pg, "document.getElementById('treatN').textContent") == '0', 'contador de golosinas a 0')
    # se guarda: al recargar sigue empezada desde cero
    pg.wait_for_timeout(300); pg.reload(); pg.wait_for_function('!!window.__cookie')
    sv = J(pg, 'window.__cookie.save()')
    check(sv['mid'] == 'prologo' and not sv['done'] and len(sv['fish']) == 0 and (sv.get('x') or {}).get('treats', 0) == 0, 'el borrado queda guardado')
    # desde la pantalla FIN también funciona
    J(pg, "(() => { const s = window.__cookie.save(); s.done = true; s.mi = 12; })()")
    check(pg.is_visible('#btnCont'), 'Continuar visible aunque vayas por el prólogo'); pg.click('#btnCont'); pg.wait_for_timeout(300)
    J(pg, "(() => { document.getElementById('end').classList.add('on'); window.__cookie.setState('end'); })()")
    pg.click('#endNew'); pg.wait_for_timeout(300); check(pg.is_visible('#ask'), 'FIN > Jugar otra vez pide confirmación')
    pg.click('#askNo'); pg.wait_for_timeout(200); check(pg.is_visible('#end'), 'cancelar vuelve a la pantalla FIN')
    pg.click('#endNew'); pg.wait_for_timeout(200); pg.click('#askYes'); pg.wait_for_timeout(500)
    check(st(pg)['mid'] == 'prologo' and not pg.is_visible('#end'), 'FIN > Jugar otra vez empieza de cero')
    check(not native, f'sin cuadros nativos del navegador {native}')
    b.close()
print('ERRORS', errors); print('FAILS', fails)
assert not errors and not fails; print('OK')
