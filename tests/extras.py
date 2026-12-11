"""Contenido secundario 1.2.0: vecinos, 10 encargos, 7 rescates, ropa, poderes, caza, armario
y la cadena de capítulos nuevos para quien ya terminó. Uso: python tests/extras.py"""
from pathlib import Path
import threading, http.server, functools, json, math, time
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Q.extensions_map['.js'] = 'application/javascript'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT / 'app/src/main/assets')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
OUT = ROOT / 'build/test-results'; OUT.mkdir(parents=True, exist_ok=True)
errors = []; fails = []
def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: fails.append(msg)
J = lambda pg, js: pg.evaluate(js)
st = lambda pg: J(pg, 'window.__cookie.state')
xs = lambda pg: J(pg, 'window.__cookie.extras.state()')
tp = lambda pg, x, z, y=0: J(pg, f'window.__cookie.teleport({x},{z},{y})')

def wait_for(pg, js, ms=6000):
    try: pg.wait_for_function(js, timeout=ms); return True
    except Exception: return False

def clear_dialogs(pg, n=60):
    wait_for(pg, "window.__cookie.state.state === 'dialog'", 3000)
    for _ in range(n):
        if st(pg)['state'] != 'dialog': return
        pg.click('#dialog'); pg.wait_for_timeout(50)

def solve_active(pg, label, limit=70):
    t0 = time.time()
    while time.time() - t0 < limit:
        s = st(pg)
        if s['state'] == 'dialog': pg.click('#dialog'); pg.wait_for_timeout(50); continue
        a = J(pg, 'window.__cookie.extras.active()')
        if not a: return True
        tg = a['target']
        if s['state'] != 'play' or not tg: pg.wait_for_timeout(150); continue
        y = tg[2] if len(tg) > 2 and tg[2] else 0
        if a['kind'] == 'quest':
            if a['step'] == 'return':
                tp(pg, tg[0] + 15, tg[1]); pg.wait_for_timeout(250); tp(pg, tg[0] + 1.3, tg[1]); pg.wait_for_timeout(900); continue
            tp(pg, tg[0], tg[1], y)
        else:
            ph = a['phase']
            if ph == 'reach' and a['id'] in ('box', 'pond'):
                tp(pg, tg[0] + (0.8 if a['id'] == 'box' else 0), tg[1]); pg.wait_for_timeout(150); pg.keyboard.press('e'); pg.wait_for_timeout(250); continue
            if ph in ('reach', 'carry'): tp(pg, tg[0], tg[1], y)
            else: tp(pg, tg[0] + 1.2, tg[1])
        pg.wait_for_timeout(300)
    print('  atascado', label, json.dumps(J(pg, 'window.__cookie.extras.active()')), st(pg)['cat'])
    return False

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 915, 'height': 412})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errors.append('console: ' + m.text))
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/index.html')
    pg.wait_for_function('!!window.__cookie')
    D = J(pg, "import('./side.js').then(m => JSON.parse(JSON.stringify({C: m.COSMETICS, P: m.POWERS, N: m.NEIGHBORS, Q: m.QUESTS, R: m.RESCUES})))")
    free = lambda x, z: J(pg, f'window.__cookie.isFree({x},{z})')
    # 1) posiciones libres
    for n in D['N']: check(free(*n['pos']), f"vecino {n['id']} en sitio libre {n['pos']}")
    for qid, q in D['Q'].items():
        for s in q['steps']:
            pts = s.get('items') or s.get('points') or ([s['pos']] if 'pos' in s else []) + ([s['from']] if 'from' in s else [])
            for it in pts:
                if len(it) > 2 and it[2]: continue
                check(free(it[0], it[1]), f'encargo {qid} {s["type"]} punto {it[:2]} libre')
    for i, r in enumerate(D['R']):
        for k in ('at', 'home', 'shore'):
            if r.get(k) and not (r['kind'] == 'pond' and k == 'at'): check(free(*r[k]), f"rescate {i} {r['kind']} {k} {r[k]} libre")
    # 2) partida terminada -> modo libre con todo desbloqueado
    pg.click('#btnNew'); pg.wait_for_timeout(400)
    J(pg, 'window.__cookie.save().done = true; window.__cookie.startMission(99)')
    wait_for(pg, 'window.__cookie.extras.state().critters.length === 14', 15000)
    J(pg, 'window.__cookie.extras.setRescueTimer(1e9)')
    x = xs(pg); check(all(v['vis'] for v in x['neighbors'].values()), 'vecinos visibles en modo libre')
    check(len(x['critters']) == 14, f"14 bichos para cazar (hay {len(x['critters'])})")
    check(sorted(x['x']['powers']) == sorted(p_['id'] for p_ in D['P']), f"poderes anunciados {x['x']['powers']}")
    check(J(pg, "getComputedStyle(document.getElementById('btnTurbo')).display") != 'none', 'botón turbo visible')
    # 3) regalos
    for n in D['N']:
        if not n.get('gift'): continue
        tp(pg, n['pos'][0] + 12, n['pos'][1]); pg.wait_for_timeout(250); tp(pg, n['pos'][0] + 1.3, n['pos'][1]); pg.wait_for_timeout(500)
        clear_dialogs(pg); pg.wait_for_timeout(200)
        x = xs(pg)['x']; g = n['gift']
        check((g['item'] in x['owned']) if g.get('item') else x['treats'] >= g['treats'], f"regalo de {n['id']}")
    # 4) diálogo real de encargo (Hans -> mapa)
    tp(pg, 30, 30); pg.wait_for_timeout(600); J(pg, 'window.__cookie.extras.neighbors.hans.cool = 0')
    hn = next(n for n in D['N'] if n['id'] == 'hans'); tp(pg, hn['pos'][0] + 1.3, hn['pos'][1]); pg.wait_for_timeout(500); clear_dialogs(pg); pg.wait_for_timeout(300)
    a = J(pg, 'window.__cookie.extras.active()'); check(bool(a) and a['id'] == 'mapa', f'Hans da el encargo del mapa ({a})')
    check(solve_active(pg, 'mapa'), 'encargo mapa resuelto hablando')
    # 5) los 10 encargos
    for qid in D['Q']:
        if xs(pg)['x']['quests'].get(qid): continue
        J(pg, f"window.__cookie.extras.startQuest('{qid}')"); pg.wait_for_timeout(200)
        ok = solve_active(pg, qid); pg.wait_for_timeout(300)
        check(ok and xs(pg)['x']['quests'].get(qid) == 1, f'encargo {qid} completado')
    x = xs(pg)['x']; check('pirata' in x['owned'] and 'aureola' in x['owned'] and 'mochila' in x['owned'], 'premios de encargos en el armario')
    # 6) los 7 rescates
    for i in range(len(D['R'])):
        J(pg, f'window.__cookie.extras.spawnRescue({i})'); pg.wait_for_timeout(300)
        before = xs(pg)['x']['rescues']; ok = solve_active(pg, f'rescate {i}'); pg.wait_for_timeout(300)
        check(ok and xs(pg)['x']['rescues'] == before + 1, f"rescate {i} {D['R'][i]['kind']}")
    check('capa' in xs(pg)['x']['owned'], 'capa tras 3 rescates')
    # 7) poderes
    tp(pg, 30, 30); pg.wait_for_timeout(500)
    pg.keyboard.press('Space'); wait_for(pg, 'window.__cookie.state.cat[1] > 1.2', 3000); pg.keyboard.press('Space'); top = 0
    for _ in range(40): top = max(top, st(pg)['cat'][1]); pg.wait_for_timeout(40)
    check(top > 2.2, f'doble salto altura {top:.2f}')
    check(J(pg, 'window.__cookie.extras.turbo()') and J(pg, 'window.__cookie.extras.speedMul()') > 1.5, 'turbo')
    check(J(pg, 'window.__cookie.extras.sniff()'), 'olfato')
    # 8) caza
    pg.wait_for_timeout(500); h0 = xs(pg)['x']['hunted']
    for _ in range(30):
        m = next((c for c in xs(pg)['critters'] if not c[3]), None)
        if not m: break
        tp(pg, m[0], m[1]); pg.wait_for_timeout(120)
        if xs(pg)['x']['hunted'] > h0: break
    check(xs(pg)['x']['hunted'] > h0, 'cazar ratón')
    # 9) ropa + armario
    for c in D['C']: J(pg, f"window.__cookie.extras.give('{c['id']}')")
    for c in D['C']: J(pg, f"window.__cookie.extras.equip('{c['id']}')")
    pg.keyboard.press('r'); pg.wait_for_timeout(300)
    check(J(pg, "document.getElementById('ward').classList.contains('on')") and st(pg)['state'] == 'ward', 'armario abierto')
    pg.screenshot(path=str(OUT / 'x-ward.png'))
    pg.click('.wItem[data-id="mago"]'); pg.wait_for_timeout(100)
    check(xs(pg)['x']['equip'].get('head') == 'mago', 'equipar desde el armario')
    pg.click('#wClose'); pg.wait_for_timeout(200); check(st(pg)['state'] == 'play', 'armario cerrado')
    J(pg, "(() => { const e = window.__cookie.save().x.equip; e.head='corona'; e.face='gafas'; e.neck='bufanda'; e.back='capa'; window.__cookie.extras.refresh(); })()")
    tp(pg, 0, 30); J(pg, 'window.__cookie.setYaw(Math.PI)'); pg.wait_for_timeout(1500); pg.screenshot(path=str(OUT / 'x-cosmetics.png'))
    # 10) capítulos nuevos para quien ya terminó
    J(pg, "window.__cookie.save().extraDone = false"); pg.click('#btnPause'); pg.click('#pTitle'); pg.wait_for_timeout(300)
    pg.reload(); pg.wait_for_function('!!window.__cookie')
    check(pg.is_visible('#btnExtra'), 'botón Capítulos nuevos en el título')
    pg.click('#btnExtra'); pg.wait_for_timeout(300); seen = []
    t0 = time.time()
    while time.time() - t0 < 900:
        s = st(pg)
        if s['mid'] and (not seen or seen[-1] != s['mid']): seen.append(s['mid']); print('  capítulo', s['mid'], flush=True)
        if s['state'] == 'end': break
        if s['state'] == 'dialog': pg.click('#dialog'); pg.wait_for_timeout(50); continue
        if s['state'] == 'play':
            if J(pg, 'window.__cookie.extras.active()'): J(pg, 'window.__cookie.extras.cancel()')
            tg = s['target']
            if s['step'] == 'collect':
                q = next(q for q in s['quest'] if not q[3]); tp(pg, q[0], q[1], q[2])
            elif s['step'] == 'escort':
                if s['npcs'][s['escortNpc']]['mode'] != 'follow': tp(pg, tg[0] + 1.5, tg[1])
                else: tp(pg, tg[0] + 1, tg[1] + 1)
            elif tg: tp(pg, tg[0] + 1.2, tg[1] + 0.5)
            pg.wait_for_timeout(300); continue
        pg.wait_for_timeout(200)
    check(seen == ['carmen', 'ladron', 'bruto_hogar', 'estrella'] and st(pg)['state'] == 'end', f'cadena de capítulos nuevos {seen}')
    check(J(pg, 'window.__cookie.save().extraDone === true') and not pg.is_visible('#endExtra'), 'cadena marcada como vista')
    b.close()
print('ERRORS', errors); print('FAILS', fails)
assert not errors and not fails; print('OK')
