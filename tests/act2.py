"""1.3.0 Acto 2: puertas, trepar, nadar, oscuridad, guarida resuelta de verdad (cajas, llave, jefe), vidas,
tablón, eventos, diario, % completado y la plaza (hub). Uso: python tests/act2.py"""
from pathlib import Path
import threading, http.server, functools, math
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Q.extensions_map['.js'] = 'application/javascript'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT / 'app/src/main/assets')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
(ROOT / 'build/test-results').mkdir(parents=True, exist_ok=True)
errors, fails = [], []
def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: fails.append(msg)
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 915, 'height': 412})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errors.append('console: ' + m.text))
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/index.html'); pg.wait_for_function('!!window.__cookie')
    J = lambda js: pg.evaluate(js)
    st = lambda: J('window.__cookie.state')
    a2 = lambda: J('window.__cookie.act2.state()')
    def advance(until=None, n=80):
        for _ in range(n):
            s = st()
            if until and until(s): return s
            if s['state'] == 'dialog': J('window.__cookie.next(); window.__cookie.next()')
            pg.wait_for_timeout(120 if s['state'] != 'card' else 400)
        return st()
    def walk(yaw, ms, until=None):
        J(f'window.__cookie.setYaw({yaw}); window.__cookie.input.y = -1')
        t = 0
        while t < ms:
            pg.wait_for_timeout(100); t += 100
            if J('window.__cookie.state.state') == 'dialog': J('window.__cookie.next(); window.__cookie.next()'); J(f'window.__cookie.setYaw({yaw}); window.__cookie.input.y = -1')
            J(f'window.__cookie.setYaw({yaw})')
            if until and J(until): break
        J('window.__cookie.input.y = 0'); pg.wait_for_timeout(150)
    def go(mid):
        J(f"window.__cookie.startMission(window.__cookie.missionIndex('{mid}'))")
    pg.click('#btnNew'); pg.wait_for_timeout(500)
    print('fps', st()['fps'])
    ids = J("window.__cookie.missions()"); check(ids == 13 + 12 or ids >= 24, f'misiones totales {ids}')
    # ---- Acto 2 empieza ----
    go('a2_inicio'); s = advance(lambda s: s['step'] == 'talk')
    check(s['mid'] == 'a2_inicio' and s['step'] == 'talk', f"acto 2 arranca y llega a hablar con el pescadero ({s['step']})")
    check(pg.is_visible('#btnDiary') and pg.is_visible('#lives'), 'botón Diario y vidas visibles')
    J('window.__cookie.teleport(44, 17.5)'); s = advance(lambda s: s['step'] == 'goto')
    check('n' in a2()['x2']['gates'], 'la historia abre la puerta norte')
    # puerta abierta: se pasa; puerta cerrada (oeste): no
    J('window.__cookie.teleport(0, 124)'); walk(0, 9000, 'window.__cookie.state.cat[2] > 131'); c = st()['cat']
    check(c[2] > 130, f'cruza la puerta norte abierta (z={c[2]:.1f})')
    J('window.__cookie.teleport(-122, 0)'); walk(-math.pi / 2, 1500); c = st()['cat']
    check(c[0] > -128, f'la puerta oeste cerrada bloquea (x={c[0]:.1f})')
    # trepar
    J('window.__cookie.teleport(14, -17)'); walk(0, 1800); c = st()['cat']
    check(c[1] < 1, f'sin trepar no sube la hiedra (y={c[1]:.1f})')
    J("window.__cookie.act2.grant('trepar')"); J('window.__cookie.teleport(14, -17)'); walk(0, 12000, 'window.__cookie.state.cat[1] > 5.9'); pg.wait_for_timeout(300); c = st()['cat']
    check(c[1] > 5.5, f'con trepar sube a lo alto del poste de hiedra (y={c[1]:.1f})')
    # nadar
    for g in ('s', 'e', 'w'): J(f"window.__cookie.act2.openGate('{g}')")
    J('window.__cookie.teleport(0, -134)'); walk(math.pi, 2000); c = st()['cat']
    check(c[2] > -138.5, f'sin nadar el canal te devuelve a la orilla (z={c[2]:.1f})')
    J("window.__cookie.act2.grant('nadar')"); J('window.__cookie.teleport(0, -134)'); walk(math.pi, 9000, 'window.__cookie.act2.state().swimming'); sw = a2()['swimming']; walk(math.pi, 12000, 'window.__cookie.state.cat[2] < -146.5'); c = st()['cat']
    check(sw and c[2] < -146, f'con nadar cruza el canal nadando (nadando={sw}, z={c[2]:.1f})')
    # oscuridad
    pg.wait_for_timeout(1500); fog = J('(() => { const f = window.__cookie.act2; return f.dark(); })()')
    far = J("document.querySelector('canvas') && 0") ; d1 = a2()['dark']
    check(d1 > 0.8, f'las alcantarillas están a oscuras ({d1:.2f})')
    pg.screenshot(path=str(ROOT / 'build/test-results/act2-dark.png'))
    J("window.__cookie.act2.grant('luz')"); pg.wait_for_timeout(800); pg.screenshot(path=str(ROOT / 'build/test-results/act2-luz.png'))
    # planear
    J("window.__cookie.act2.grant('planear')"); J('window.__cookie.teleport(0, 20, 12); window.__cookie.input.jumpHeld = true'); pg.wait_for_timeout(900)
    g = a2()['gliding']; J('window.__cookie.input.jumpHeld = false')
    check(g, 'con planear y SALTAR pulsado, Cookie planea')
    # ---- guarida real: el palomar ----
    go('a2_palomar'); s = advance(lambda s: a2()['lair'] is not None)
    L = a2()['lair']; check(L and L['id'] == 'palomar' and L['phase'] == 'plates', f'empieza la guarida del palomar {L and L["phase"]}')
    lives0 = a2()['x2']['lives']
    # empujar caja 1: (28,154) -> placa (24,157); caja 2: (36,154) -> (40,157)
    for bi, (px, pz) in enumerate([(24, 157), (40, 157)]):
        bx, bz = a2()['lair']['boxes'][bi]
        sx = 1 if px < bx else -1
        J(f'window.__cookie.teleport({bx + sx * 1.3}, {bz})'); walk(-math.pi / 2 if sx > 0 else math.pi / 2, 3000, f"Math.abs(window.__cookie.act2.lair().boxes[{bi}][0] - {px}) < 0.25 || {'' if sx>0 else '-'}(window.__cookie.act2.lair().boxes[{bi}][0] - {px}) < 0")
        bx, bz = a2()['lair']['boxes'][bi]
        J(f'window.__cookie.teleport({bx}, {bz - 1.3})'); walk(0, 3000, f"window.__cookie.act2.lair().boxes[{bi}][1] > {pz} - 0.2")
    L = a2()['lair']; check(L['phase'] == 'key', f"cajas empujadas sobre los botones → puerta abierta ({L['phase']}, cajas {L['boxes']}, placas {L['plates']})")
    if L['phase'] != 'key': J("window.__cookie.act2.lairPhase('key')")
    k = a2()['lair']['key']; J(f'window.__cookie.teleport({k[0]}, {k[1]}, {k[2]})'); pg.wait_for_timeout(500)
    check(a2()['lair']['phase'] == 'lock', 'coge la llave de la repisa')
    lk = a2()['lair']['lock']; J(f'window.__cookie.teleport({lk[0]}, {lk[1] - 1})'); pg.wait_for_timeout(500)
    check(a2()['lair']['phase'] == 'boss', 'abre la cerradura')
    # peligro: palomas guardianas quitan una vida y te devuelven al punto de control
    hz = a2()['lair']['haz'][1]; J(f'window.__cookie.teleport({hz[0]}, {hz[1]})'); pg.wait_for_timeout(300)
    check(a2()['x2']['lives'] == lives0 - 1, f"una paloma guardiana quita una vida ({lives0} → {a2()['x2']['lives']})")
    for i in range(5):
        if not a2()['lair']: break
        for _ in range(60):
            if not a2()['lair'] or not a2()['lair']['hop']: break
            pg.wait_for_timeout(100)
        if not a2()['lair']: break
        L = a2()['lair']; pp = L['perches'][L['perch']]; J(f'window.__cookie.teleport({pp[0]}, {pp[1]}, {pp[2]})'); pg.wait_for_timeout(600)
    check(a2()['lair'] is None and 'palomar' in a2()['x2']['lairs'], 'atrapa 3 veces al Palomo Jefe en sus postes → guarida superada')
    s = advance(lambda s: s['mid'] != 'a2_palomar', 120)
    x2 = a2()['x2']; check(x2['maxLives'] == 4 and x2['lives'] == 4, f"+1 vida de gato al ganar ({x2['lives']}/{x2['maxLives']})")
    check(s['mid'] == 'a2_puerto', f"sigue la historia en el puerto ({s['mid']})")
    # vidas: perder todas no acaba la partida
    for _ in range(5): J('window.__cookie.act2.loseLife()')
    x2 = a2()['x2']; check(0 < x2['lives'] <= x2['maxLives'], f"sin vidas se rellenan, nunca game over ({x2['lives']})")
    # guarida de persecución (cloaca) con el gancho rápido
    go('a2_cloaca'); advance(lambda s: a2()['lair'] is not None)
    J("window.__cookie.act2.lairPhase('boss')"); pg.wait_for_timeout(300)
    for i in range(5):
        if not a2()['lair']: break
        for _ in range(60):
            if not a2()['lair'] or a2()['lair']['inv'] <= 0: break
            pg.wait_for_timeout(100)
        if not a2()['lair']: break
        bp = a2()['lair']['boss']; J(f'window.__cookie.teleport({bp[0]}, {bp[1]})'); pg.wait_for_timeout(600)
    check(a2()['lair'] is None and 'cloaca' in a2()['x2']['lairs'], 'atrapa 3 veces al Rey Rata que huye')
    # ---- plaza (hub) ----
    J("window.__cookie.startMission(window.__cookie.missions())"); pg.wait_for_timeout(1200)
    s = st(); check(s['mid'] is None and J('window.__cookie.save().mid') == 'hub', 'la historia terminada lleva a la plaza (no modo libre)')
    t = s['target']; check(t is not None, f'en la plaza la flecha siempre apunta a algo {t}')
    check('%' in pg.inner_text('#mObj'), f"texto de la plaza con %: {pg.inner_text('#mObj')}")
    # tablón
    J('window.__cookie.teleport(-14, -8.6)'); pg.wait_for_timeout(500); bq = a2()['board']
    check(bq is not None, f"el tablón da un encargo ({bq and bq['kind']})")
    check(pg.is_visible('#side2'), 'HUD verde del tablón visible')
    for _ in range(12):
        bq = a2()['board']
        if not bq: break
        tg = bq['target']; J(f'window.__cookie.teleport({tg[0]}, {tg[1]}, {tg[2] if len(tg) > 2 else 0})'); pg.wait_for_timeout(500)
        if a2()['board'] and a2()['board']['target'] == tg: J(f'window.__cookie.teleport({tg[0]}+0.3, {tg[1]}+1.6)'); pg.wait_for_timeout(300); J(f'window.__cookie.teleport({tg[0]}, {tg[1]}, {tg[2] if len(tg) > 2 else 0})'); pg.wait_for_timeout(400)
    check(a2()['board'] is None and a2()['x2']['board'] == 1, f"encargo del tablón completado ({a2()['x2']['board']})")
    # eventos
    J("window.__cookie.act2.startEvent('storm')"); pg.wait_for_timeout(300)
    for _ in range(4):
        e = a2()['event']
        if not e: break
        tg = e['target']; J(f'window.__cookie.teleport({tg[0]}, {tg[1]})'); pg.wait_for_timeout(400)
    check(a2()['event'] is None and a2()['x2']['events']['storm'] == 1, f"noche de tormenta: 3 gatitos rescatados ({st()['state']}, {a2()['event']}, {a2()['x2']['events']})")
    J("window.__cookie.act2.startEvent('race')"); pg.wait_for_timeout(200)
    for _ in range(6):
        e = a2()['event']
        if not e: break
        tg = e['target']; J(f'window.__cookie.teleport({tg[0]}, {tg[1]})'); pg.wait_for_timeout(250)
    check(a2()['x2']['events']['race'] == 1, 'carrera contra Garra ganada')
    J("window.__cookie.act2.startEvent('market')"); pg.wait_for_timeout(200)
    for _ in range(8):
        e = a2()['event']
        if not e: break
        tg = e['target']; J(f'window.__cookie.teleport({tg[0]}, {tg[1]})'); pg.wait_for_timeout(250)
    check(a2()['x2']['events']['market'] == 1, 'mercado: 6 peces atrapados')
    # amistad
    for _ in range(5): J("window.__cookie.act2.addHeart('rosa', true)")
    x2 = a2()['x2']; check(x2['hearts']['rosa'] == 5 and 'rosa' in x2['gifts'], 'amistad 5 corazones → regalo único')
    # huellas y fotos
    hu = J('window.__cookie.act2.huellas'); hi = next(i for i in range(len(hu)) if i not in a2()['x2']['huellas']); h0 = hu[hi]; n0 = len(a2()['x2']['huellas'])
    J(f'window.__cookie.teleport({h0[0]}, {h0[1]}, {h0[2]})'); pg.wait_for_timeout(600)
    check(len(a2()['x2']['huellas']) == n0 + 1 and hi in a2()['x2']['huellas'], f"recoge una huella dorada ({st()['state']}, cat {st()['cat']}, {a2()['x2']['huellas']})")
    fo = J('window.__cookie.act2.fotos')
    for fi, f in enumerate(fo):
        for _ in range(3):
            if fi in a2()['x2']['fotos']: break
            if st()['state'] == 'dialog': J('window.__cookie.next(); window.__cookie.next()')
            J(f'window.__cookie.teleport({f[0]}, {f[1]}, {f[2]})'); pg.wait_for_timeout(350)
        if fi not in a2()['x2']['fotos']: print('  foto no recogida', fi, f, st()['cat'], st()['state'])
    check(len(a2()['x2']['fotos']) == 12, f"álbum de Bigotes completo ({len(a2()['x2']['fotos'])}/12)")
    s = advance(lambda s: s['state'] == 'dialog', 40); check(s['state'] == 'dialog', 'final secreto de Bigotes')
    advance(lambda s: s['state'] == 'play'); pg.wait_for_timeout(400)
    check(a2()['x2']['secret'] and 'secret' in a2()['x2']['got'], 'final secreto da +1 vida')
    # diario
    pg.click('#btnDiary'); pg.wait_for_timeout(400)
    check(st()['state'] == 'ward' and 'Diario de Cookie' in pg.inner_text('#ward'), 'el Diario se abre')
    pg.screenshot(path=str(ROOT / 'build/test-results/act2-diario.png')); pg.click('#wClose'); pg.wait_for_timeout(200)
    check(st()['state'] == 'play', 'el Diario se cierra')
    pct = a2()['pct']; check(0 < pct < 100, f'porcentaje completado {pct}%')
    pg.screenshot(path=str(ROOT / 'build/test-results/act2-hub.png'))
    # menú: contador
    pg.click('#btnPause'); pg.click('#pTitle'); pg.wait_for_timeout(1500)
    check(pg.is_visible('#pct') and pg.inner_text('#pct').split(':')[-1].strip() == f'{pct}%', f"contador en el menú: {pg.inner_text('#pct')}")
    # partida vieja en "modo libre" → Acto 2
    J("(() => { const s = window.__cookie.save(); s.mid = 'free'; s.done = true; delete s.x2; })()"); pg.click('#btnCont'); pg.wait_for_timeout(600)
    check(st()['mid'] == 'a2_inicio', f"una partida vieja en modo libre continúa en el Acto 2 ({st()['mid']})")
    check(not errors, f'sin errores JS {errors[:5]}')
    b.close()
print('\nRESULT:', 'ALL OK' if not fails else f'{len(fails)} FAIL: {fails}')
