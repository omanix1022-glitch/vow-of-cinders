# Crea VowOfCinders.apk, la app para Android con el juego entero dentro.
# Uso: python herramientas/android.py            (necesita Android Studio instalado)
#      python herramientas/android.py instalar   (además la instala en el teléfono conectado por USB)
#      con "depurar" se puede inspeccionar desde chrome://inspect
import os,sys,shutil,subprocess,tempfile,time,zipfile,glob
AQUI=os.path.dirname(os.path.abspath(__file__));JUEGO=os.path.dirname(AQUI);FUENTE=os.path.join(AQUI,'android');SALIDA=os.path.join(JUEGO,'VowOfCinders.apk')
SDK=os.environ.get('ANDROID_HOME') or os.path.join(os.environ['LOCALAPPDATA'],'Android','Sdk')
JDK=os.environ.get('JAVA_HOME') or r'C:\Program Files\Android\Android Studio\jbr'
def ultimo(patron):
    l=sorted(glob.glob(os.path.join(SDK,patron)))
    if not l:sys.exit('Falta en el SDK de Android: '+patron)
    return l[-1]
BT=os.path.dirname(os.path.dirname(ultimo('build-tools/*/lib/d8.jar')));LIB=ultimo('platforms/android-3[5-9]*/android.jar');java=os.path.join(JDK,'bin','java.exe')
def corre(*a):
    r=subprocess.run(a,capture_output=True,text=True,errors='replace')
    if r.returncode:sys.exit(f'Falló {os.path.basename(a[0])}:\n{r.stdout}{r.stderr}')
    return r.stdout
with tempfile.TemporaryDirectory() as T:
    t=lambda *p:os.path.join(T,*p)
    for d in('js','fonts','musica','voz','laminas'):shutil.copytree(os.path.join(JUEGO,d),t('assets',d))
    for f in('jugar.html','CREDITS.txt'):shutil.copy(os.path.join(JUEGO,f),t('assets',f))
    aapt=os.path.join(BT,'aapt2.exe');corre(aapt,'compile','--dir',os.path.join(FUENTE,'res'),'-o',t('res.zip'))
    corre(aapt,'link','-I',LIB,'--manifest',os.path.join(FUENTE,'AndroidManifest.xml'),'-A',t('assets'),'-0','.ogg','-0','.woff2','--min-sdk-version','26','--target-sdk-version','35',
        '--version-code',str(int(time.time())//600),'--version-name',time.strftime('%Y.%m.%d'),'-o',t('a.apk'),t('res.zip'),*(['--debug-mode'] if 'depurar' in sys.argv[1:] else []))
    os.mkdir(t('clases'));corre(os.path.join(JDK,'bin','javac.exe'),'--release','11','-encoding','utf8','-Xlint:-options','-cp',LIB,'-d',t('clases'),os.path.join(FUENTE,'Juego.java'))
    corre(java,'-cp',os.path.join(BT,'lib','d8.jar'),'com.android.tools.r8.D8','--release','--min-api','26','--lib',LIB,'--output',T,*glob.glob(t('clases','**','*.class'),recursive=True))
    with zipfile.ZipFile(t('a.apk'),'a',zipfile.ZIP_DEFLATED) as z:z.write(t('classes.dex'),'classes.dex')
    corre(os.path.join(BT,'zipalign.exe'),'-f','-p','4',t('a.apk'),t('b.apk'))
    # Siempre la misma firma: así una versión nueva se instala encima de la anterior
    llave=os.path.join(os.path.expanduser('~'),'.android','debug.keystore')
    if not os.path.exists(llave):
        os.makedirs(os.path.dirname(llave),exist_ok=True);corre(os.path.join(JDK,'bin','keytool.exe'),'-genkeypair','-keystore',llave,'-storepass','android','-keypass','android','-alias','androiddebugkey','-keyalg','RSA','-keysize','2048','-validity','10000','-dname','CN=Android Debug,O=Android,C=US')
    corre(java,'-jar',os.path.join(BT,'lib','apksigner.jar'),'sign','--ks',llave,'--ks-pass','pass:android','--out',t('c.apk'),t('b.apk'));shutil.copy(t('c.apk'),SALIDA)
print('Listo:',SALIDA,round(os.path.getsize(SALIDA)/1e6,1),'MB')
if 'instalar' in sys.argv[1:]:print(corre(os.path.join(SDK,'platform-tools','adb.exe'),'install','-r',SALIDA))
