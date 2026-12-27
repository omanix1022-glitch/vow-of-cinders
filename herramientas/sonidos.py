"""Recorta, iguala y empaqueta los sonidos y la música.
Uso: python -I sonidos.py <carpeta con los audios bajados> <ffmpeg> [solo-efectos | cobalt]
Con 'cobalt' solo prepara js/vfxsonidos.js con los del paquete Cobalt VFX, que no se pueden publicar sueltos.
Escribe js/sonidos.js (efectos en base64, para que funcionen con doble clic) y musica/*.ogg."""
import sys,os,glob,subprocess,base64,json,site
sys.path.append(site.getusersitepackages())
import numpy as np
A,FF=sys.argv[1],sys.argv[2];P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=44100

def busca(n):
    r=[f for f in glob.glob(glob.escape(A)+'/**/'+glob.escape(n),recursive=True) if os.path.isfile(f)]
    if not r:raise SystemExit('Falta '+n)
    return r[0]
def lee(f,ch=1):
    a=np.frombuffer(subprocess.run([FF,'-v','error','-i',f,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).copy()
    return a if ch==1 else a.reshape(-1,ch)
def oido(a):
    """Volumen percibido: pico de la energía en ventanas de 60 ms, pesando las frecuencias como el oído."""
    s=np.fft.rfft(a);f=np.fft.rfftfreq(len(a),1/SR);f2=f*f+1e-9
    w=12194**2*f2*f2/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2));w=np.maximum(w*1.26,.12)
    b=np.fft.irfft(s*w,len(a));n=int(SR*.06);c=np.cumsum(np.concatenate([[0],b*b]));return np.sqrt(np.max(c[n:]-c[:-n])/n) if len(b)>n else np.sqrt((b*b).mean())
def recorta(a,ini=None,dur=None,nivel=.16):
    if ini is not None:a=a[int(max(0,ini)*SR):]
    if dur:a=a[:int(dur*SR)]
    p=np.abs(a).max();i=max(0,int(np.argmax(np.abs(a)>p*.05))-int(.004*SR));fin=len(a)-int(np.argmax(np.abs(a[::-1])>p*.012));a=a[i:min(len(a),fin+int(.03*SR))].copy()
    n=min(len(a)//3,int(.06*SR));a[-n:]*=np.linspace(1,0,n)**2;m=min(len(a),int(.002*SR));a[:m]*=np.linspace(0,1,m)
    a*=nivel/(oido(a)+1e-9);q=np.abs(a).max()
    if q>.97:a=np.tanh(a/q*min(q,1.6))/np.tanh(min(q,1.6))*.97 # aprieta los picos en vez de cortarlos
    return a
def filtra(a,fc,alto=False):
    """Quita los agudos por encima de fc (o los graves por debajo, si alto)."""
    f=np.fft.rfftfreq(len(a),1/SR)+1e-6;x=(fc/f if alto else f/fc)**4;return np.fft.irfft(np.fft.rfft(a)/np.sqrt(1+x),len(a)).astype(np.float32)
def tiro(a,cuerpo):
    """Disparo: el chasquido de una pistola de verdad con el golpe grave de un rifle debajo y la cola recortada."""
    def pega(x,d):p=np.abs(x).max();i=max(0,int(np.argmax(np.abs(x)>p*.2))-int(.002*SR));return np.pad(x[i:i+int(d*SR)],(0,max(0,int(d*SR)-len(x)+i)))/p
    a=pega(filtra(a,45,True),1.1);b=pega(filtra(filtra(cuerpo,35,True),320),1.1);t=np.arange(len(a))/SR
    def llena(x,d):n=int(.012*SR);e=np.sqrt(np.convolve(x*x,np.ones(n)/n,'same'))+.004;return np.tanh(1.5*x/e**.75)*np.exp(-t/d) # levanta la cola, que en campo abierto se pierde
    x=llena(a,.2)+.8*llena(b,.24);return x/np.abs(x).max()*.97
def ogg(a,q='3',ch=1,destino=None):
    d=destino or os.path.join(A,'_tmp.ogg');subprocess.run([FF,'-v','error','-y','-f','f32le','-ac',str(ch),'-ar',str(SR),'-i','-','-c:a','libvorbis','-q:a',q,'-map_metadata','-1',d],input=a.astype(np.float32).tobytes(),check=True)
    if not destino:return base64.b64encode(open(d,'rb').read()).decode()

if sys.argv[3:]==['cobalt']:
    # nombre: archivo, inicio, duración, corte de agudos (sin el siseo, que cansa)
    sal={}
    for g,(n,i,d,fc) in {'meteoro':('Fire_Impact_Meteor',0,1.7,1500),'explota':('Fire_Impact_Fiery',0,.9,1500),'roca':('Earth_Hit_Boulder_Impact',0,1.3,5000),'vacio':('Void_Field_Black_Hole',0,.8,1500)}.items():
        a=recorta(filtra(lee(busca('SFX_%s.wav'%n)),fc),i,d);sal[g]=[ogg(a)];print(g,'%.2f s'%(len(a)/SR),'pico %.2f'%np.abs(a).max())
    open(P+'/js/vfxsonidos.js','w',encoding='utf8',newline='\n').write('// Generado por herramientas/sonidos.py. Sonidos con licencia: no publicar sueltos\nObject.assign(MUESTRAS,'+json.dumps(sal)+');\n');sys.exit()

# grupo: [archivo | (archivo, inicio, duración)]
N='Norse Sword';G={
 'aire':['swish-%d.wav'%i for i in(1,3,4,6,7,9)],
 'airel':['swish-%d.wav'%i for i in(10,11,12,13)],
 'filo':['sword.%d.ogg'%i for i in(1,2,3,4,7,10)],
 'desenvaina':['sword-unsheathe.wav','sword-unsheathe3.wav'],
 'puno':['hit%02d.mp3.flac'%i for i in(6,10,12,17,22,28,31,32)],
 'fuerte':['hit%02d.mp3.flac'%i for i in(2,7,11,18,24,35)],
 'grave':['qubodupPunch%02d.flac'%i for i in(1,2,4,5)],
 'carne':['qubodupImpactMeat01.flac','qubodupImpactMeat02.flac','hit13.mp3.flac','hit16.mp3.flac'],
 'acero':[('Sabre Katana Blade on Blade.wav',.44,.75),('Sabre Katana Blade on Blade.wav',1.23,.55),('Sabre Katana Blade on Blade.wav',12.26,.8),('Dagger '+N+' Blade on Blade.wav',.08,.38),('Axe Sabre Blade on Blade.wav',.96,.44),('Spear Spear Blade on Blade.wav',1.27,.9)],
 'acerof':[('Mace '+N+' Blade.wav',.58,.5),('Mace '+N+' Blade.wav',3.64,.9),('Mace '+N+' Blade.wav',5.30,.44),('Axe '+N+' Blade on Blade.wav',2.07,.68),('Spear Spear Blade on Blade.wav',3.59,1.2),('Seax '+N+' Blade on Blade.wav',6.02,1.0)],
 'cuerno':[('Axe Spear Haft on Haft.wav',.68,.6),('Axe Spear Haft on Haft.wav',1.37,.38),('Spear Spear Haft on Haft.wav',1.56,.6),('Mace Spear Haft.wav',2.98,.8),('Axe Spear Blade on haft.wav',2.12,.8)],
 'fuego':['spell_fire_07.ogg','spell_fire_05.ogg','flame.ogg'],
 'llamarada':[('ignition.flac',.28,.8),('spell_fire_05.ogg',.16,.8)],
 'prende':['flame.ogg','spell_fire_07.ogg'],
 'hielo':['LedasLuzta.ogg','LedasLuzta2.ogg','sfx100v2_glass_05.ogg','sfx100v2_glass_06.ogg'],
 'hielof':['LedasLuzta33.ogg','LedasLuzta4.ogg','LedasLuzta5.ogg'],
 'escarcha':['freeze.wav','coldsnap.wav'],
 'piedra':['stones_01.ogg','stones_02.ogg','stones_03.ogg','sfx100v2_stones_03.ogg'],
 'trueno':[('sfx100v2_thunder_01.ogg',0,3)],
 'cuerpo':['wet_towel_on_floor-%02d.flac'%i for i in(1,4,6,9)],
 'pisada':['stomp_01.ogg','qubodupImpactStone.flac'],
 'malla':['chainmail1.wav','chainmail2.wav'],
 'kataque':['3yell3.wav','3yell4.wav','3grunt1.wav','3grunt4.wav'],'kesfuerzo':['3yell5.wav','3yell8.wav','3yell7.wav'],'kgrito':['3yell9.wav'],'kduele':['3grunt2.wav','3grunt3.wav','3grunt5.wav'],'kmuere':['3yell14.wav'],
 'vataque':['grunt_06.ogg','grunt_09.ogg','roar_01.ogg','monster_09.ogg'],'vesfuerzo':['roar_04.ogg','roar_05.ogg','roar_06.ogg'],'vgrito':[('roar.wav',.2,2.6)],'vgrito2':[('Beast Growl 1.wav',0,1.3)],'vduele':['troll_02.ogg','troll_03.ogg','hurt_05.ogg'],'vmuere':['Dieing Beast.wav'],
 'aataque':['Type 3/attack%d.wav'%i for i in(1,2,3)],'aesfuerzo':['Type 3/attack3.wav','Type 3/jump2.wav',('female_hurt_grunts_groans_1.ogg',4.96,.5)],'agrito':[('female_hurt_grunts_groans_1.ogg',7.36,.72)],'aduele':['Type 3/damaged%d.wav'%i for i in(1,2,3)]+[('female_hurt_grunts_groans_1.ogg',3.72,.36)],'amuere':[('female_hurt_grunts_groans_1.ogg',9.38,.9),('female_hurt_grunts_groans_1.ogg',11.68,.85)],
 'eataque':[('output (1).wav',2.0,.6),('output (5).wav',.9,.6),('output (8).wav',2.7,.65)],'eesfuerzo':[('output (8).wav',.6,.95),('output (5).wav',2.4,1)],'egrito':[('output (4).wav',.5,2.6)],'eduele':[('output (1).wav',.06,.36),('output (12).wav',.06,.34),('output (3).wav',.06,.4)],'emuere':[('output (13).wav',.08,2.4)],
 'disparo':['B_16P.wav','V_22P.wav','S_14P.wav','F_47P.wav'],'gatillo':['shotguncock_0.wav'],'seco':['lock_01.ogg'],'vidrio':['sfx100v2_glass_0%d.ogg'%i for i in(1,2,3,4)],'pagina':['book_0%d.ogg'%i for i in(1,2,3,4)],'oscuro':['fout-02.flac','fout-01.flac',('fout-03.flac',0,1.9)],
 'tambor':['01_Shaman_Low_Drum_Hit.wav'],'tambor2':['03_Shaman_Kettle_Drum.wav'],'tambor3':['08_Shaman_Double_Strike.wav'],'toque':['10_Shaman_High_Skin_Accent.wav'],
 'viento':['whoosh.ogg'],
}
def bucle(a,s):
    """Funde el final con el principio para que la repetición no se note."""
    n=int(s*SR);t=np.linspace(0,1,n,dtype=np.float32);t=t[:,None] if a.ndim>1 else t;b=a[n:].copy();b[-n:]=a[-n:]*np.cos(t*np.pi/2)+a[:n]*np.sin(t*np.pi/2);return b
sal={}
for g,l in G.items():
    sal[g]=[]
    for x in l:
        n,i,d=x if isinstance(x,tuple) else (x,None,None);a=lee(busca(n))
        if g=='viento':a=bucle(a,.6);a*=.1/(oido(a)+1e-9);a=np.clip(a,-.97,.97)
        elif g=='disparo':a=tiro(a,lee(busca('I_17P.wav')))
        elif g in('fuego','llamarada','prende'):a=recorta(filtra(a,1300),i,.8,.11) # sin el siseo, que cansa
        else:a=recorta(a,i,d)
        sal[g].append(ogg(a));print(g,n,'%.2f s'%(len(a)/SR),'pico %.2f'%np.abs(a).max())
open(P+'/js/sonidos.js','w',encoding='utf8',newline='\n').write('// Generado por herramientas/sonidos.py. Autores y licencias en CREDITS.txt\nconst MUESTRAS='+json.dumps(sal,separators=(',',':'))+';\n')
print('js/sonidos.js',os.path.getsize(P+'/js/sonidos.js')//1024,'KB')
if len(sys.argv)>3:sys.exit()

def sonoro(a):
    m=a.mean(1);n=int(SR*3);e=np.array([(m[i:i+n]**2).mean() for i in range(0,len(m)-n,n)]);return np.sqrt(np.mean(np.sort(e)[len(e)//2:]))
def pareja(a):
    """Acerca los pasajes suaves a los fuertes: en plena pelea lo muy bajo no se oye."""
    n=int(SR*.5);e=np.array([(a[i:i+n]**2).mean() for i in range(0,len(a),n)]);v=np.ones(9)/9;e=np.sqrt(np.convolve(np.pad(e,4,'edge'),v,'valid'));g=np.clip(np.sqrt(np.percentile(e,80)/(e+1e-6)),.7,2)
    return a*np.interp(np.arange(len(a)),np.arange(len(g))*n+n/2,g)[:,None].astype(np.float32)
os.makedirs(P+'/musica',exist_ok=True)
# nombre, archivo, trozos que se tocan seguidos (de, a), segundos de fundido (negativos: la cola del acorde final suena encima del principio). Los cortes caen donde la música se parece más.
for n,f,trozos,cruce in(('titulo','sb_fateandfortune.mp3',[(.9,79)],-2.5),('catedral','sb_thesummoning.mp3',[(43.82,100.91),(156.5,199.96)],2.5),('bosque','HourOfTheWitch.mp3',[(73.93,192.94)],1),('archivo','EyesInTheVoid.mp3',[(48.18,223.66)],1),('plaza','Balefire.mp3',[(185.16,291.16)],1),('desierto','march-of-midnight.mp3',[(16.64,119.56)],1),('final','cate.wav',[(0,71)],3)):
    m=lee(busca(f),2);a=None;k=int(abs(cruce)*SR);t=np.linspace(0,np.pi/2,k,dtype=np.float32)[:,None]
    for i,j in trozos:b=m[int(i*SR):int(j*SR)];a=b if a is None else np.concatenate([a[:-k],a[-k:]*np.cos(t)+b[:k]*np.sin(t),b[k:]])
    if cruce<0:a[:k]+=a[-k:];a=a[:-k]
    else:a=bucle(a,cruce)
    if n in('catedral','bosque','archivo','plaza','desierto'):a=pareja(a)
    a=a*(.13/sonoro(a));q=np.abs(a).max()
    if q>.98:a=np.where(np.abs(a)>.8,np.sign(a)*(.8+.18*np.tanh((np.abs(a)-.8)/.18)),a)
    ogg(a,'4',2,P+'/musica/%s.ogg'%n);print(n,'%.1f s'%(len(a)/SR),'pico %.2f'%q,os.path.getsize(P+'/musica/%s.ogg'%n)//1024,'KB')
