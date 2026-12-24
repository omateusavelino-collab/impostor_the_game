"""Monta e assina o APK (esquemas v1 e v2) sem precisar do Android SDK.
Requisitos: Python 3 com 'cryptography', e 'jarsigner' (vem com o JDK) no PATH.
Uso:
  IMPOSTOR_KS_PASS='sua-senha' python tools/build_apk.py
Variáveis: IMPOSTOR_KEYSTORE (padrão: keystore/impostor.p12), IMPOSTOR_KS_PASS (obrigatória)."""
import glob, hashlib, json, os, shutil, struct, subprocess, sys, tempfile, zlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from apksign import readzip, writezip, v2_sign
from cryptography.hazmat.primitives.serialization import pkcs12, Encoding

ver = json.load(open(os.path.join(ROOT, 'version.json')))
pw = os.environ.get('IMPOSTOR_KS_PASS')
ks = os.environ.get('IMPOSTOR_KEYSTORE', os.path.join(ROOT, 'keystore', 'impostor.p12'))
if not pw: sys.exit('Defina IMPOSTOR_KS_PASS com a senha da chave.')
if not os.path.exists(ks): sys.exit('Chave não encontrada em %s. Rode tools/make_keystore.py ou aponte IMPOSTOR_KEYSTORE.' % ks)
if len(ver['name']) != 5: sys.exit('O nome da versão precisa ter 5 caracteres (ex.: 1.1.0), por causa do manifesto binário.')

BASE = os.path.join(ROOT, 'android', 'base'); SRC = os.path.join(ROOT, 'src')
DIST = os.path.join(ROOT, 'dist'); os.makedirs(DIST, exist_ok=True)
tmp = tempfile.mkdtemp()

# manifesto: versionName e versionCode
man = bytearray(open(os.path.join(BASE, 'AndroidManifest.xml'), 'rb').read())
i = man.find('1.0.1'.encode('utf-16le')); assert i > 0
man[i:i + 10] = ver['name'].encode('utf-16le')
struct.pack_into('<i', man, 1196, ver['code'])
# dex: cor da barra de status e de navegação (#14120F) + checksums
dex = bytearray(open(os.path.join(BASE, 'classes.dex'), 'rb').read())
old = bytes.fromhex('26120fff')
if dex.count(old) == 1:
    dex = bytearray(bytes(dex).replace(old, bytes.fromhex('0f1214ff')))
    dex[12:32] = hashlib.sha1(bytes(dex[32:])).digest()
    struct.pack_into('<I', dex, 8, zlib.adler32(bytes(dex[12:])) & 0xffffffff)

E = [('AndroidManifest.xml', bytes(man), 8)]
for f in sorted(glob.glob(BASE + '/mipmap-anydpi-v26/*.xml')):
    E.append(('res/mipmap-anydpi-v26/' + os.path.basename(f), open(f, 'rb').read(), 8))
for f in sorted(glob.glob(os.path.join(ROOT, 'android', 'icons', 'mipmap-*', '*.png'))):
    E.append(('res/' + f.split(os.sep + 'icons' + os.sep)[1].replace(os.sep, '/'), open(f, 'rb').read(), 0))
E.append(('resources.arsc', open(os.path.join(BASE, 'resources.arsc'), 'rb').read(), 0))
for f in ('index.html', 'style.css', 'app.js', 'data.js'):
    E.append(('assets/' + f, open(os.path.join(SRC, f), 'rb').read(), 8))
for f in sorted(glob.glob(SRC + '/fonts/*.woff2')):
    E.append(('assets/fonts/' + os.path.basename(f), open(f, 'rb').read(), 0))
E.append(('classes.dex', bytes(dex), 8))
writezip(E, tmp + '/unsigned.apk')

# assinatura v1 (jarsigner) e depois v2
if not shutil.which('jarsigner'): sys.exit('jarsigner não encontrado. Instale um JDK.')
shutil.copy(tmp + '/unsigned.apk', tmp + '/v1.apk')
subprocess.run(['jarsigner', '-keystore', ks, '-storetype', 'PKCS12', '-storepass', pw, '-keypass', pw,
                '-sigfile', 'IMPOSTOR', '-digestalg', 'SHA-256', '-sigalg', 'SHA256withRSA', tmp + '/v1.apk', 'impostor'],
               check=True, capture_output=True)
ents = [(n, d, 0 if n == 'resources.arsc' or n.endswith(('.png', '.woff2')) else 8) for n, d, _ in readzip(tmp + '/v1.apk')]
writezip(ents, tmp + '/v1aligned.apk')
p = pkcs12.load_key_and_certificates(open(ks, 'rb').read(), pw.encode())
out = os.path.join(DIST, 'Impostor-v%s.apk' % ver['name'])
v2_sign(tmp + '/v1aligned.apk', out, p[1].public_bytes(Encoding.DER), p[0])
shutil.rmtree(tmp)
print('APK gerado:', out, os.path.getsize(out), 'bytes')
