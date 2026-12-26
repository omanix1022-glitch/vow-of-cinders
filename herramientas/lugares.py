# Encuentra un archivo o carpeta de referencias/ por su nombre, esté en la subcarpeta que esté.
import os
RAIZ=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'referencias')
def busca(nombre):
    for d,carpetas,archivos in os.walk(RAIZ):
        if nombre in carpetas or nombre in archivos:return os.path.join(d,nombre).replace(os.sep,'/')
    raise FileNotFoundError('No está en referencias/: '+nombre)
