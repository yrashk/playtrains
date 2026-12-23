"""Turns recordings (folder given as argument) into voices/<land>.bin and voices/index.json. macOS: uses afconvert."""
import hashlib, json, os, subprocess, sys, tempfile
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voices'); os.makedirs(OUT, exist_ok=True)
recipe, index, packs, absent = json.load(open(os.path.join(SRC, 'recipe.json'))), {}, {}, []
with tempfile.TemporaryDirectory() as tmp:
    for l in recipe:
        wav, m4a = os.path.join(SRC, l['file'] + '.wav'), os.path.join(tmp, l['file'] + '.m4a')
        if not os.path.exists(wav): absent.append(l['id']); continue
        if l['file'] in index: continue
        subprocess.run(['/usr/bin/afconvert', '-f', 'm4af', '-d', 'aac', '-b', '48000', '-q', '127', wav, m4a], check=True)
        data, p = open(m4a, 'rb').read(), packs.setdefault(l['pack'], bytearray()); index[l['file']] = [len(p), len(data)]; p += data
for name, p in packs.items():
    open(os.path.join(OUT, name + '.bin'), 'wb').write(p); index['pack:' + name] = hashlib.sha256(p).hexdigest()[:10]
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
print({k: len(v) for k, v in packs.items()}, 'not recorded yet:', absent)
