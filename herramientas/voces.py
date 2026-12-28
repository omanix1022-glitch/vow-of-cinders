# Graba al narrador: de estos textos salen voz/<video>.ogg y js/voces.js (qué se oye y en qué segundo).
# Uso: python herramientas/voces.py CARPETA_DEL_MODELO [video ...]
#   pip install kokoro-onnx soundfile scipy   y en la carpeta del modelo: kokoro-v1.0.onnx y voices-v1.0.bin
#   (github.com/thewh1teagle/kokoro-onnx/releases). La voz es una mezcla propia de dos voces de Kokoro (Apache 2.0).
import os,sys,re,json
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
from kokoro_onnx import Kokoro
JUEGO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SR=24000

# Una línea por lámina. La barra | separa los subtítulos
T={
'intro':"""Three hundred years ago, | a king asked for a fire that would never go out.
His scribe wrote a vow to make one, | and signed it with a face.
To hold back the winter, | the king's knights chained the guardian of the forest under the ice.
Twelve knights at a time swore to look after the flame.
It worked for a long time. | Then the old ice began to melt into the wells, and people fell sick.
One night, somebody broke in and changed a line of the vow.
The fire left the altar, | and by morning the whole kingdom had burned.
Four of them are still walking around in the ashes.
A knight, who wants to know who did it. | A beast, who wants the fire out. | A scribe, who has one page left to write. | And a doctor, who would rather not talk about it.
The vow is still burning.""",
'kaelor':"""There were twelve knights guarding the fire on the night it left the altar. | In the morning, only Kaelor was alive.
He buried the other eleven himself. | Then he took their broken swords, and hammered them into a crown.
The vow will not let him die. | He burns inside his armor, and every winter it gets a little worse.
At night, he goes over the words he swore. | One line is different from the one the older knights taught him.
Somebody changed it, | and Kaelor is going to find out who.""",
'kaelor_fin':"""It was Astrid. | She was a doctor, and she had been trying to save her patients.
Kaelor raised his sword. | He had already dug eleven graves, | and he did not want to dig another one.
He went back to the altar, and told the fire that he was finished with it. | No knight had ever said that before.
The fire went out. | Kaelor started to shiver, | and it took him a minute to understand that he was cold.
He left the crown on the hill, with the eleven graves. | The snow melted in May that year, two months late.""",
'vornak':"""There was a forest here before there was a kingdom, | and Vornak looked after it.
In winter, he walked ahead of the herds, to break the snow for them. | The villagers left bread for him, at the edge of the trees.
The king wanted to control the winter, and for that he needed Vornak. | His knights chained him under the ice.
He lay there for three hundred years, | and listened to the cathedral bells.
When the kingdom burned, the ice broke, and he got out. | He can still smell one fire. | A knight with a crown of swords is carrying it.""",
'vornak_fin':"""Vornak put out the last fire with his hands. | It hissed, and that was all.
He had done it for the winter. | He stood in the snow, and waited to see what the winter would do.
With the vow gone, nothing held the cold in place. | The ice on the hills began to melt, and the rivers filled up.
In April, a green shoot came up between two dead trees. | Vornak stood next to it for most of a week, | so that the deer would not step on it.
A few years later, somebody left a loaf of bread at the edge of the forest.""",
'vaelen':"""One person wrote the whole vow. It was a scribe, called Vaelen.
The king wanted a fire that would never go out, | and Vaelen found a way to do it. | It needed a guardian chained under the ice, | and twelve knights to look after the flame.
It also needed a signature that could never be taken back. | Vaelen signed it with a face.
The king read it through to the end. | Then he locked the archive, with the scribe still inside.
Three hundred years later, the ink began to move. | Somebody had changed a line, and copied the scribe's handwriting to do it. | The last page was still empty.""",
'vaelen_fin':"""Vaelen found the false line, and then the doctor who had written it. | The letters were crooked, because her hand had been shaking.
Vaelen did not cross it out. | The rest of the vow had been written for a king. | She had written hers for her patients.
Then Vaelen turned to the last page, and wrote one sentence.
It said, let them all go.
Vaelen waited for the ink to dry, and looked up. | There was a face in the dark glass of the archive, | and it took Vaelen some time to recognize it.""",
'astrid':"""In Astrid's city, they ran out of graves, and people were still falling sick.
It came from old ice, that had melted into the wells. | She tried every medicine she had. | In the end, all she could offer her patients was a bullet.
She had read about a fire that never went out. | So she broke into the Sealed Archive, and found the vow that controlled it.
She changed one line, so that the fire would burn the sickness away. | It burned down the kingdom.
Astrid is sick too, and she will be for as long as the vow lasts. | She has three bullets left. | One is for the knight, one is for the beast, and one is for the scribe.""",
'astrid_fin':"""Her fever broke on the night the vow ended. | Astrid slept for two days.
When she woke up, she could have left. | Nobody would have come looking for her.
She went to every town that was still standing, and told them what she had done. | Some people threw stones. | An old woman gave her a cup of water from the well, and the water was clean.
She buried the gun at the edge of the square, and put a lamp in her window.
In the morning, there were people waiting at the door.""",
'lobo':"""The Sunless Wood is so thick that it is dark at noon. | A wolf has been searching it for three hundred years.
His name is Fenric, and he was one of Vornak's pack. | He ran next to him when they moved the herds through the snow.
When the king's knights took Vornak away in chains, | the pack went after them. | Fenric was the only one who came back.
He took the armor off a dead knight, | and the two swords that had killed his brothers. | Then he practiced, until he could stand like a man.
After the kingdom burned, the ice melted. | One morning the wind changed, and he could smell Vornak.""",
'lobo_fin':"""The fire went out, | and Fenric had nobody left to hunt.
Vornak did not know the armor, so he took a long look at the face. | Then he held his hand out, low to the ground, and waited.
Fenric had not let go of those swords in three hundred years. | His hands were stiff, and it took him a while.
He left them in front of the old stone wolf. | The moss has covered them by now.
People who go there for firewood say they have seen the keeper, on foggy mornings, | with a wolf in armor walking next to him.""",
'lynk':"""The last gate in the kingdom is on a mountain road, above the clouds. | Lynk was the sentry there.
His orders were to keep the watch until the relief came. | The relief was due at dawn.
That night, the sky over the kingdom turned red. | He lit the beacon, as he had been told to. | Nobody lit theirs.
The other guards left one by one, to look for their families. | Lynk stayed, and rang the bell every morning for seven winters.
By then, there was no officer left to give him orders. | So he wrote one out himself, and signed it. | It said, find the relief.""",
'lynk_fin':"""When the fire was out, Lynk walked back up to the gate. | Nobody had told him that he could stop.
He lit the beacon again. | He did not expect anybody to see it.
At dawn, a man came up the road. | He was walking slowly, and he had stopped twice to rest.
I am late, said the knight. | Seven years, said the sentry, | and he gave him the watchword.
Then Lynk put down his shield, and sat against the wall. | He was asleep before the sun came up, and he did not wake until noon.""",
'isolde':"""Isolde rang the bells at the cathedral. | She rang them for weddings, for funerals, and for the time of day.
Her husband was one of the twelve knights. | When he went down to guard the fire, | she told him that she would ring when it was time to come home.
That was the night of the fire. | She rang the bell each time a knight died. | She rang it eleven times.
There had been twelve of them. | One was still alive, | and she did not know which.
Then the tower fell, and the bell came down with it. | She put it on a chain, and the chain on her shoulder, | and went to ask the people who were left.""",
'isolde_fin':"""When the fire was out, Kaelor did as he had promised, | and walked with her to the hill.
There were eleven graves, and he stopped at one of them. | He never told us that he was married, said the knight. | He only said that somebody would ring for him.
She hung the bell over the stone, | and took the chain off her shoulder.
She rang it once, and stood in the rain, | until she could not hear it any more.
In the spring, she rang it again. | Two people in the valley were getting married.""",
'paula':"""The kingdom had one forge, with an iron star over the fire. | The smith had a daughter, called Paula.
The knights came to have their armor mended, | and while they waited, they taught her to dance. | She had to stand on their boots to reach. | They called her the Crusher of Toes.
The newest knight promised her a dance, at the midwinter feast. | That was the night the fire left the altar.
Her father sat her on a cart, with the biggest hammer he had ever made. | Then he went back in, to get the others out.
That was seven years ago, and the hammer is still bigger than she is. | When it swings, she has to spin with it, so she uses the steps the knights taught her. | She has come back for her dance.""",
'paula_fin':"""The fire was out, and the hall was cold. | There was no food, and nobody to play any music.
Kaelor was on his knees, and he was very tired. | Paula told him that he still owed her a dance.
So he got up, and she stood on his boots, | and they went around the hall once, slowly. | She stepped on his toes, and he did not mention it.
Afterwards, he sat down on the floor, and closed his eyes. | She put the hammer down next to him, | and stayed there until the morning.
There is a new forge in the valley, with a star over the door. | They hold a dance there every midwinter.""",
'maia':"""On a mountain across the sea, there is a ring of drums. | A woman beat them every spring, to call the thunder.
The rain came after the thunder, | and then the cherry trees flowered. | A stray called Maia used to sleep under the drums, and the woman took her in.
One year, the thunder went west, and stayed there. | Her teacher took one of her two swords, | and went to bring it back.
She had told Maia to count the seconds after the lightning. | Maia did it for seven years. Then she crossed the sea, | and found the sword, standing in the ashes.
She fights with both of them now. | She still counts when she sees the lightning, | and the number is getting smaller.""",
'maia_fin':"""The fire went out, and Maia counted. | One second. | Two.
Then it thundered.
It rained on the ashes all night. | She stood out in it, and got soaked. | Her teacher used to do the same.
In the morning, she put her teacher's sword back where she had found it. | She bowed, | and told her about the thunder.
She stayed, and built a ring of drums on the hill. | She planted cherry trees, too, | and a few springs later, they flowered.""",
'emma':"""The light people live up in the mountains, with the moths. | They go to whatever is brightest, | and for three hundred years, that was the fire in the cathedral.
Every midwinter, they flew down and danced on the roof. | Emma was the smallest. Her grandmother gave her a staff, | and asked her to hold it for a minute.
On the way down, she saw a beacon on the mountain road. | She had never seen it lit before, so she went to look at that first.
By the time she looked at the cathedral, it was on fire, | and everybody she knew had been on the roof.
That was seven years ago. | She looks behind every light she finds, in case they are there. | So far, it has mostly been kitchens.""",
'emma_fin':"""The fire went out, and it got very dark. | Emma had never been in the dark before. | She did not think much of it.
So she climbed up to what was left of the roof, | and held up the staff.
It was the only light in the kingdom. | They could see it from the sea.
The first one arrived a little before dawn. | Then there were three, | and then the whole sky was full of them.
Her grandmother came last, and asked for her staff back. | That was a long minute, said Emma.""",
'juramento':"""A king asked for a fire that would never go out, | and his scribe wrote down how it should behave.
It could not see, and it could not move. | It had one page of instructions, and it followed them.
It kept the winter out for three hundred years. | Nobody ever came to the altar to thank it.
Then, one night, a line on the page had changed. | The new line said to burn, | so it burned the kingdom.
Now there is nobody left to keep warm, and the page does not say what to do next. | So the vow got up from the altar, | and went to find somebody to ask.""",
'juramento_fin':"""The scribe fell, and the fire leaned over the table. | It was careful not to burn the page.
You never wrote down when to stop, said the vow. | Vaelen read the page again, and it was true.
So Vaelen picked up the pen, | and wrote two words at the bottom of the last page. | Until morning.
The vow sat down in the ashes, | and watched the sky until it got light. | It had spent three hundred years looking at a door.
Then the sun came up, and the fire went out. | It snowed a little that day, | and by the afternoon, the snow had melted.""",
'voto':"""That was the last of the three, and the fire is still burning.
It has got up from the altar. | It has made itself a body, out of the armor of the knights who swore to it, | and it will not go out until somebody makes it.""",
}

k=Kokoro(os.path.join(sys.argv[1],'kokoro-v1.0.onnx'),os.path.join(sys.argv[1],'voices-v1.0.bin'))
VOZ=k.get_voice_style('bm_lewis')*.6+k.get_voice_style('bm_george')*.4
def di(t):
    a,_=k.create(t,voice=VOZ,speed=.84,lang='en-gb');a=np.asarray(a,np.float64)
    e=np.abs(a)>.012;i=np.flatnonzero(e);return a[max(0,i[0]-480):i[-1]+1800] # sin el silencio de las orillas
rng=np.random.default_rng(3);n=int(SR*1.9);IR=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*3.6)
IR=sosfilt(butter(2,[180,3200],'band',fs=SR,output='sos'),IR);IR[:int(.022*SR)]=0;IR/=np.sqrt((IR**2).sum())
def sala(a): # más cuerpo, sin retumbe, volumen parejo y una nave de piedra detrás
    a=sosfilt(butter(2,65,'high',fs=SR,output='sos'),a);a=a+.45*sosfilt(butter(1,190,'low',fs=SR,output='sos'),a)
    e=np.sqrt(sosfilt(butter(1,6,'low',fs=SR,output='sos'),a*a).clip(1e-9));g=np.where(e>.07,(e/.07)**-.45,1);a=a*g;a/=np.abs(a).max()
    r=np.zeros(len(a)+n);r[:len(a)]=a;h=fftconvolve(a,IR);r[:len(h)]+=h*.13;return r/np.abs(r).max()*.89

ruta=os.path.join(JUEGO,'js','voces.js');sal={}
if os.path.exists(ruta):sal=json.loads(open(ruta,encoding='utf8').read().split('VOCES=',1)[1].rstrip(';\n'))
os.makedirs(os.path.join(JUEGO,'voz'),exist_ok=True)
for v in sys.argv[2:] or T:
    t=1.1;tr=[];L=[] # arranca con un respiro de música
    for linea in T[v].split('\n'):
        ini=t;S=[]
        for f in linea.split('|'):
            f=f.strip();a=di(f);tr.append((t,a));S.append([round(t,2),round(t+len(a)/SR,2),f]);t+=len(a)/SR+(.5 if f[-1] in'.!?' else .22)
        t+=.85;L.append({'t':round(ini-.45,2),'s':S})
    L[0]['t']=0;b=np.zeros(int((t+.3)*SR))
    for i,a in tr:i=int(i*SR);b[i:i+len(a)]+=a
    b=sala(b);f=os.path.join(JUEGO,'voz',v+'.ogg')
    with sf.SoundFile(f,'w',SR,1,format='OGG',subtype='VORBIS',compression_level=.55) as o:
        for i in range(0,len(b),SR):o.write(b[i:i+SR])
    sal[v]={'d':round(len(b)/SR,2),'l':L};print(v,sal[v]['d'],'s',os.path.getsize(f)//1024,'KB',[q['t'] for q in L])
sal={v:sal[v] for v in T}
open(ruta,'w',encoding='utf8',newline='\n').write('// Lo que dice el narrador. Lo escribe herramientas/voces.py: d = duración; l = láminas {t: segundo en que entra, s: subtítulos [desde, hasta, texto]}\nconst VOCES='+json.dumps(sal,ensure_ascii=False,separators=(',',':'))+';\n')
