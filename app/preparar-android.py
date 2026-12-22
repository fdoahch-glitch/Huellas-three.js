"""Ajusta el proyecto Android recién generado: pantalla completa, rotación, versión e ícono."""
import re, shutil, sys, glob
from PIL import Image

n = int(sys.argv[1])
shutil.copy('native/MainActivity.java', 'android/app/src/main/java/cl/atrapacuentos/huellasvr/MainActivity.java')

def cambiar(ruta, viejo, nuevo):
    s = open(ruta, encoding='utf-8').read()
    assert viejo in s, f'No encontré {viejo!r} en {ruta}'
    open(ruta, 'w', encoding='utf-8').write(s.replace(viejo, nuevo, 1))

cambiar('android/app/src/main/AndroidManifest.xml', 'android:name=".MainActivity"',
        'android:name=".MainActivity"\n            android:screenOrientation="fullSensor"')
cambiar('android/app/build.gradle', 'versionCode 1', f'versionCode {n}')
cambiar('android/app/build.gradle', 'versionName "1.0"', f'versionName "1.0.{n}"')

# Ícono: el logo centrado sobre verde. Se quita el ícono adaptable de Capacitor.
shutil.rmtree('android/app/src/main/res/mipmap-anydpi-v26', ignore_errors=True)
logo = Image.open('../img/logo.png').convert('RGBA')
logo.thumbnail((460, 460))
base = Image.new('RGBA', (512, 512), (27, 61, 47, 255))
base.alpha_composite(logo, ((512 - logo.width) // 2, (512 - logo.height) // 2))
for f in glob.glob('android/app/src/main/res/mipmap-*/ic_launcher*.png'):
    base.resize(Image.open(f).size).save(f)
