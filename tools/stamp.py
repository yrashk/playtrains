"""Run before every commit. Gives each file of the game an address with its fingerprint (src/kit.js?v=1a2b3c4d), so that
no browser or network in between can mix old and new files. Writes the import map and the links in index.html."""
import hashlib, json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
v = lambda p: p + '?v=' + hashlib.sha256(open(p, 'rb').read()).hexdigest()[:8]
s = open('index.html').read()
imports = json.loads(re.search(r'<script type="importmap">(.*?)</script>', s, re.S)[1])['imports']
imports = {k: u for k, u in imports.items() if not k.startswith('./')} | {'./src/' + f: './' + v('src/' + f) for f in sorted(os.listdir('src')) if f.endswith('.js') and not f.endswith('-worker.js')}
HELPERS = [f for f in sorted(os.listdir('src')) if re.search(r'-(worker|worklet|detector|pose)\.js$', f)] # the import map does not reach into workers
helpers = '?v=' + hashlib.sha256(b''.join(open('src/' + f, 'rb').read() for f in HELPERS)).hexdigest()[:8]
rows = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(u)}' for k, u in imports.items())
for pattern, new in [(r'<script type="importmap">.*?</script>', '<script type="importmap">{ "imports": {\n' + rows + '\n} }</script>'),
                     (r'href="style\.css[^"]*"', f'href="{v("style.css")}"'), (r"s\.src = 'src/main\.js[^']*'", f"s.src = '{v('src/main.js')}'"),
                     (r'<html[^>]*>', f'<html lang="en" data-voices="{v("voices/index.json")}" data-helpers="{helpers}">')]:
    s, n = re.subn(pattern, lambda _: new, s, flags=re.S); assert n == 1, pattern
open('index.html', 'w').write(s)
