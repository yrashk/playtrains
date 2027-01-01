"""Turns recordings (folder given as argument) into voices/<land>.bin and voices/index.json. Uses afconvert on macOS, otherwise ffmpeg.
A sentence that is not in the folder keeps the recording it already has in voices/, so only new or changed ones are needed."""
import hashlib, json, os, shutil, subprocess, sys, tempfile
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voices'); os.makedirs(OUT, exist_ok=True)
recipe, index, packs, absent = json.load(open(os.path.join(SRC, 'recipe.json'))), {}, {}, []
old, MAC = {}, '/usr/bin/afconvert'
if os.path.exists(os.path.join(OUT, 'index.json')):
    was = json.load(open(os.path.join(OUT, 'index.json'))); had = {k[5:]: open(os.path.join(OUT, k[5:] + '.bin'), 'rb').read() for k in was if k.startswith('pack:')}
    for l in recipe:
        if l['file'] in was and l['pack'] in had: a, n = was[l['file']]; old[l['file']] = had[l['pack']][a:a + n]
def encode(wav, m4a):
    subprocess.run([MAC, '-f', 'm4af', '-d', 'aac', '-b', '48000', '-q', '127', wav, m4a] if os.path.exists(MAC) else [shutil.which('ffmpeg') or 'ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '48k', '-movflags', '+faststart', m4a], check=True)
    return open(m4a, 'rb').read()
with tempfile.TemporaryDirectory() as tmp:
    for l in recipe:
        wav, m4a = os.path.join(SRC, l['file'] + '.wav'), os.path.join(tmp, l['file'] + '.m4a')
        if l['file'] in index: continue
        if not os.path.exists(wav) and l['file'] not in old: absent.append(l['id']); continue
        data, p = encode(wav, m4a) if os.path.exists(wav) else old[l['file']], packs.setdefault(l['pack'], bytearray()); index[l['file']] = [len(p), len(data)]; p += data
for name, p in packs.items():
    open(os.path.join(OUT, name + '.bin'), 'wb').write(p); index['pack:' + name] = hashlib.sha256(p).hexdigest()[:10]
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
print({k: len(v) for k, v in packs.items()}, 'not recorded yet:', absent)
