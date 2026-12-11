"""Publish reviewed Cookie sources plus a signed APK release to GitHub. Never keys or build output."""
from pathlib import Path
import subprocess, json, base64, hashlib, sys, re
GH = Path.home()/'.aki/tmp/mishi-toolchain/gh/bin/gh.exe'
ROOT = Path(__file__).resolve().parents[1]
OWNER, NAME = 'flavio26', 'cookie-cat'
REPO = f'{OWNER}/{NAME}'
def gh(*args, data=None, ok=False):
    p = subprocess.run([str(GH), *args], input=json.dumps(data) if data is not None else None,
                       text=True, encoding='utf-8', capture_output=True)
    if p.returncode and not ok: raise RuntimeError(p.stderr)
    return p.stdout if not p.returncode else None
def api(path, data=None, method=None):
    args = ['api', path]
    if method: args += ['--method', method]
    if data is not None: args += ['--input', '-']
    return json.loads(gh(*args, data=data))
if api('user')['login'].lower() != OWNER: sys.exit('STOP: authenticated GitHub user is not ' + OWNER)
VERSION = re.search(r'versionName="([^"]+)"', (ROOT/'app/src/main/AndroidManifest.xml').read_text(encoding='utf-8')).group(1)
TAG = 'v' + VERSION
apk = ROOT/f'dist/Cookie-{VERSION}.apk'
sums = ROOT/'dist/SHA256SUMS.txt'
assert hashlib.sha256(apk.read_bytes()).hexdigest() == sums.read_text().split()[0]
paths = [ROOT/'README.md', ROOT/'.gitignore'] + sorted((ROOT/'app/src/main').rglob('*'))
paths += sorted((ROOT/'scripts').glob('*.py')) + sorted((ROOT/'tests').rglob('*.py')) + sorted((ROOT/'tests').rglob('*.java'))
paths = [p for p in paths if p.is_file()]
for p in paths:
    assert p.suffix.lower() not in ('.jks', '.key', '.pem', '.keystore', '.png', '.log'), p
    assert p.stat().st_size < 2_000_000, p
print('Publishing files:', *[p.relative_to(ROOT).as_posix() for p in paths], sep='\n', flush=True)
existing = gh('api', f'repos/{REPO}', ok=True)
repo = json.loads(existing) if existing else api('user/repos', {'name': NAME,
    'description': 'Cookie: juego 3D de mundo abierto para Android. Un gato naranja busca familia.',
    'private': False, 'auto_init': True})
branch = repo['default_branch']
parent = api(f'repos/{REPO}/git/ref/heads/{branch}')['object']['sha']
base = api(f'repos/{REPO}/git/commits/{parent}')['tree']['sha']
tree = []
for p in paths:
    blob = api(f'repos/{REPO}/git/blobs', {'content': base64.b64encode(p.read_bytes()).decode(), 'encoding': 'base64'})
    tree.append({'path': p.relative_to(ROOT).as_posix(), 'mode': '100644', 'type': 'blob', 'sha': blob['sha']})
newtree = api(f'repos/{REPO}/git/trees', {'base_tree': base, 'tree': tree})
commit = api(f'repos/{REPO}/git/commits', {'message': f'Cookie {VERSION}: juego 3D de mundo abierto para Android',
    'tree': newtree['sha'], 'parents': [parent]})
api(f'repos/{REPO}/git/refs/heads/{branch}', {'sha': commit['sha'], 'force': False}, method='PATCH')
notes = (f'Cookie {VERSION}. Android 8.0 o superior. Sin anuncios; solo usa Internet para buscar actualizaciones.\n\n'
         'Novedades:\n'
         '- 7 vecinos nuevos por la ciudad. Si llevan un 🎁 encima tienen un regalo para Cookie; si llevan un ! tienen un encargo.\n'
         '- Armario (botón 👕): 14 prendas para Cookie (gorras, gafas, lazos, capa, corona...). Algunas se compran con golosinas 🍣.\n'
         '- 10 encargos de los vecinos: buscar, repartir, carreras con tiempo y hasta atrapar un hámster.\n'
         '- Rescates que aparecen solos: gatitos en árboles, en cajas o en el estanque, un pollito caído del nido y perritos perdidos.\n'
         '- Poderes que se ganan con la historia: doble salto, cazar ratones y mariposas, turbo, olfato y un maullido que asusta a Bruto.\n'
         '- Si ya terminaste la historia, en el menú sale "Capítulos nuevos" para jugar solo los 4 capítulos que añadimos, sin repetir el resto.\n'
         '- Tu partida anterior se conserva.\n\n'
         'APK firmada; puedes comprobarla con SHA256SUMS.txt.')
if gh('api', f'repos/{REPO}/releases/tags/{TAG}', ok=True): sys.exit(f'STOP: release {TAG} already exists; bump versionName')
api(f'repos/{REPO}/releases', {'tag_name': TAG, 'target_commitish': commit['sha'], 'name': f'Cookie {VERSION}',
    'body': notes, 'draft': False, 'prerelease': False})
print(gh('release', 'upload', TAG, str(apk), str(sums), '--repo', REPO), flush=True)
release = api(f'repos/{REPO}/releases/tags/{TAG}')
(ROOT/'dist/publication.json').write_text(json.dumps(release, indent=2), encoding='utf-8')
print(json.dumps({'repo': repo['html_url'], 'release': release['html_url'],
    'assets': [(a['name'], a['browser_download_url']) for a in release['assets']]}, indent=2))
