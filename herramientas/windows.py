# Crea VowOfCinders.exe, el juego entero en un solo archivo para Windows 10 y 11.
# Uso: python herramientas/windows.py   (solo la primera vez baja WebView2 de Microsoft, 10 MB)
import os,sys,shutil,subprocess,tempfile,zipfile,hashlib,urllib.request
AQUI=os.path.dirname(os.path.abspath(__file__));JUEGO=os.path.dirname(AQUI);FUENTE=os.path.join(AQUI,'windows');SALIDA=os.path.join(JUEGO,'VowOfCinders.exe')
CSC=os.path.join(os.environ['WINDIR'],'Microsoft.NET','Framework64','v4.0.30319','csc.exe')
V='1.0.4402.50';HUELLA='ce932a5fc2e49a050839434eec3d31f8ff0b7cb8e2ffcc79cb541b256f4b1f2b';PAQUETE=os.path.join(FUENTE,f'webview2-{V}.nupkg')
if not os.path.exists(PAQUETE):urllib.request.urlretrieve(f'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/{V}/microsoft.web.webview2.{V}.nupkg',PAQUETE)
if hashlib.sha256(open(PAQUETE,'rb').read()).hexdigest()!=HUELLA:os.remove(PAQUETE);sys.exit('El paquete de WebView2 llegó dañado: vuelve a intentarlo')
with tempfile.TemporaryDirectory() as T:
    t=lambda n:os.path.join(T,n);DLL={'Microsoft.Web.WebView2.Core.dll':'lib/net462/','Microsoft.Web.WebView2.WinForms.dll':'lib/net462/','WebView2Loader.dll':'runtimes/win-x64/native/'}
    with zipfile.ZipFile(PAQUETE) as z:
        for n,d in DLL.items():open(t(n),'wb').write(z.read(d+n))
    with zipfile.ZipFile(t('juego.zip'),'w',zipfile.ZIP_DEFLATED) as z:
        for f in('jugar.html','CREDITS.txt'):z.write(os.path.join(JUEGO,f),f)
        for d in('js','fonts','musica','voz','laminas'):
            for r,_,l in os.walk(os.path.join(JUEGO,d)):
                for f in l:p=os.path.join(r,f);z.write(p,os.path.relpath(p,JUEGO).replace(os.sep,'/'))
    r=subprocess.run([CSC,'/nologo','/target:winexe','/platform:x64','/optimize','/utf8output','/codepage:65001','/out:'+t('j.exe'),'/win32icon:'+os.path.join(FUENTE,'icono.ico'),'/win32manifest:'+os.path.join(FUENTE,'app.manifest'),
        *['/r:'+(t(n) if n in DLL else n) for n in('System.Windows.Forms.dll','System.Drawing.dll','System.IO.Compression.dll','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll')],
        *['/res:'+t(n)+','+n for n in('juego.zip',*DLL)],os.path.join(FUENTE,'Juego.cs')],capture_output=True,text=True,encoding='utf8',errors='replace')
    if r.returncode:sys.exit('Falló la compilación:\n'+r.stdout+r.stderr)
    shutil.copy(t('j.exe'),SALIDA)
print('Listo:',SALIDA,round(os.path.getsize(SALIDA)/1e6,1),'MB')
