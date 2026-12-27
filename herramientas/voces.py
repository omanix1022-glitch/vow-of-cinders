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
'intro':"""Three hundred years ago, | a king asked for a fire that would never die.
A scribe wrote it a vow, | and signed the page with a face.
To hold back the winter, they chained the guardian of the forest beneath the ice.
And twelve by twelve, the knights swore to feed the flame.
The fire kept its word. So did the winter. | But out of the old ice, something else came up through the wells.
Then, one night, someone changed a single line.
The fire left the altar. | By dawn, there was no kingdom left to keep warm.
Now, four are left standing in the ashes.
One wants a name. | One wants the last fire. | One wants an ending. | And one wants to keep a secret.
And the vow still burns.""",
'kaelor':"""There were twelve of them when the fire left the altar. | By morning, there was one.
Kaelor buried eleven brothers with his own hands. | He made a crown from their broken swords, so that none of them would be left behind.
He cannot die. Not while the vow holds. | He only burns, a little more each winter.
And at night, he remembers the words he swore. | They were not the words his brothers had taught him.
Someone changed the vow. | Kaelor wants a name.""",
'kaelor_fin':"""The name was Astrid. | A doctor, who had only wanted to save the dying.
Kaelor raised his sword. | Then he thought of eleven graves, and of how many more the anger would need.
He went back to the altar, and for the first time in three hundred years, a knight of the vow said no.
The fire went out. | It was only then that he felt the cold, and knew that he was alive.
He set the crown down among the graves. | Spring came late that year. But it came.""",
'vornak':"""Before the kingdom, there was the forest. | And the forest had a keeper.
Vornak led the herds through the snow. | The villages left bread for him where the trees began.
But the king wanted a winter that would obey. | So his knights chained Vornak beneath the ice, alive.
For three hundred years, he listened to their bells.
Then the kingdom burned, and the ice let go. | There is one warm thing left in the world, and it wears a crown of swords.""",
'vornak_fin':"""The last fire went out under his hands. | It made no more noise than a candle.
Vornak waited for the winter to thank him. | The winter does not thank anyone.
But without the vow, the cold had no master either. | It loosened. It began to run, down the hills, into the rivers.
In the spring, something green came up between the dead trees. | He stood over it for a long time, so that nothing would step on it.
Years later, somebody left a piece of bread where the forest begins.""",
'vaelen':"""Every word of the vow was written by one hand.
The king asked for a fire that would never die. | Vaelen found the words, and the price: | a guardian under the ice, and twelve knights to feed the flame.
A vow like that is signed with something that cannot be replaced. | Vaelen signed with a face.
The king read the price, sealed the archive, and left the scribe inside.
Three centuries later, the ink moved. | One line had been changed, in the scribe's own handwriting. | And the last page was still blank.""",
'vaelen_fin':"""Vaelen found the false line at last, and the hand that wrote it. | It had been shaking.
The scribe did not cross it out. | It was the only line in the vow that had been written to save someone.
On the last page, Vaelen wrote an ending. It was very short.
It said: let them all go.
The ink dried. | And in the dark glass of the archive, for the first time in three hundred years, somebody looked back.""",
'astrid':"""In Astrid's city, they ran out of graves before they ran out of sick.
The plague came up through the wells, out of very old ice. | No medicine could touch it. | In the end, a bullet was the only mercy she had left.
She had heard of a fire that never dies. | So she broke into the Sealed Archive, and found the vow.
She changed one line, so that the fire would burn the plague away. | It burned everything else.
What is left of the plague lives in her blood. It will die when the vow does. | She carries three bullets: | one for the knight, one for the beast, and one for the scribe.""",
'astrid_fin':"""When the vow broke, the fever broke with it. | Astrid slept for two days.
She could have walked away. | Nobody living knew what she had done.
Instead, she went to every town that was left, and told them. | Some threw stones. | One old woman gave her water, clean, from the well.
She buried the gun at the edge of the square, and lit a lamp in the window.
By morning, there was a line at the door.""",
'lobo':"""There is a wood so deep that the daylight never reaches the ground. | Something in it has been searching for three hundred years.
Fenric was a wolf of the keeper's pack. | When Vornak led the herds through the snow, he ran at his side.
Then the king's knights came with their chains. | The pack followed the keeper's scent into the snow. | One wolf came back.
He took the armor off a dead knight, and the two swords that had killed his brothers. | And he learned to stand the way they stood.
Then the kingdom burned, and the ice let go. | And one morning, the wind carried a scent he knew.""",
'lobo_fin':"""The fire went out. | There was nobody left to hunt.
Vornak looked for a long time at the knight with the face of a wolf. | Then he held out his hand, low, the way he used to.
Fenric had carried two swords for three hundred years. | It took him a moment to remember how to put them down.
He left them at the feet of the old stone wolf. | The rain and the moss did the rest.
On misty mornings, they say, the keeper still walks the wood. | And something walks beside him.""",
'lynk':"""Above the clouds, where the road leaves the kingdom, there is one last gate. | And at the gate, there was a sentry.
Lynk swore to keep the watch until the relief came. | The relief was due at dawn.
That night, the sky turned red behind the mountains. | He lit the beacon, as he had been told. | No other fire answered.
One by one, the others went down the road to look for their families. | Lynk rang the bell every morning, and counted the winters.
After the seventh, there was nobody left to give him an order. | So he gave himself one. | Find the relief.""",
'lynk_fin':"""The fire went out, and the road was quiet. | Lynk climbed back to the gate, because nobody had told him to stop.
He lit the beacon again. | This time, he did not expect an answer.
At dawn, somebody came up the road, slowly, | the way a man walks when he has only just remembered how to be tired.
I am late, said the knight. | Yes, said the sentry. And he gave him the watchword.
Then Lynk put down his shield, and sat with his back against the wall. | For the first time in seven winters, he slept through the dawn.""",
'isolde':"""Isolde rang the bells of the cathedral. | She rang them for weddings, and she rang them for the dead.
Her husband was one of the twelve. | When he went down to the altar, she promised to ring him home.
That night, the fire took them, one by one. | She rang once for every knight that fell. | She counted eleven.
There were twelve knights, and eleven bells. | So one of them was still alive, | and nobody could tell her which.
The tower broke, and the great bell came down. | She put a chain on her shoulder, and went to ask the living.""",
'isolde_fin':"""The fire went out, and the last knight kept his word. | He walked in front of her, all the way to the hill.
There were eleven graves. He stopped at one of them. | He never told us his name, said the knight. | He only told us that somebody would ring.
She hung the bell above the stone, | and she put down the chain.
Then she rang once, and let it fade, | until there was nothing left of it but the rain.
In spring, she rang again. | Somebody in the valley was getting married.""",
'paula':"""The kingdom had one forge, with a star above the fire. | The smith had one daughter, and her name was Paula.
The twelve knights brought him their armor, | and while they waited, they taught her to dance. | She was so small that she stood on their boots. | They called her the Crusher of Toes.
The last of them promised her a dance, at the midwinter feast. | That was the night the fire left the altar.
Her father put her on a cart, with the biggest hammer he had ever made. | Then he went back, to open the other doors.
Seven winters passed. The hammer is still bigger than she is. | So she learned to turn with it, the way the knights had taught her, | and she came back for her dance.""",
'paula_fin':"""The fire went out, and the hall was very quiet. | There was no feast, and there was no music.
The last knight was on his knees, under his crown of swords. | He was very tired. | But he had given his word.
So she stood on his boots, as she always had, | and they went round once, slowly. | He did not say anything about his toes.
When it was over, he sat down on the floor, and closed his eyes. | She put the hammer beside him, | and stayed until the morning.
There is a forge in the valley now, with a star above the door. | And at midwinter, everybody dances.""",
'juramento':"""In the beginning, it was only a sentence. | A king asked for a fire that would never die.
It had no eyes, and no hands. | It had one page of words, and it meant to keep every one of them.
For three hundred winters, it stood between the cold and the door. | Nobody thanked it. It was only a vow.
Then, one night, a line of the page was different, | and it did what the new line said. | It had never learned to do anything else.
Now the winter is still at the door, and there is nobody left to keep warm. | So the vow stood up from the altar, | and went to ask if it could stop.""",
'juramento_fin':"""The scribe fell, and the fire leaned over the table. | It could have burned the page. | It waited.
Nobody ever told me when, said the vow. | It was not angry. It only wanted to know the word.
So Vaelen picked up the pen, | and at the bottom of the last page, wrote: | until morning.
The vow sat down among the ashes, and watched the sky. | It had never seen one. | It had always been looking at the door.
Then the sun came up, and the fire went out by itself. | And the snow that fell that morning | was only snow.""",
'voto':"""Three have fallen, and still the fire burns.
A vow cannot be killed. But it can be answered. | So it rose from the altar, | with a body made of every promise it was ever fed.""",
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
