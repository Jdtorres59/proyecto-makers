"""Ilustraciones del Módulo 1, "Tu desprendible" (issue #4). Una escena por lección.

  python3 modulo1.py componer                 arma las escenas provisionales con piezas aprobadas (sin gastar cupo)
  python3 modulo1.py lista                    escribe la tabla de prompts en prompts.md
  python3 modulo1.py generar <carpeta-crudo>  genera con Codex lo que falte (reanudable; gasta cupo)
  python3 modulo1.py procesar <carpeta-crudo> recorta y copia a apps/mobile/assets (reemplaza las provisionales)
  python3 modulo1.py hoja                     hoja de contacto en claro y oscuro (modulo1-hoja.webp)

Las escenas que hay hoy en apps/mobile/assets salen de `componer`: Luca y objetos ya aprobados, más las gotas
y el gráfico del escalón en vector (componer_m1.cjs). Cuando alguien con Codex corra `generar` y `procesar`,
las escenas generadas reemplazan a las provisionales con el mismo nombre y la app no cambia.
Las gotas y la primera hoja son vectores: vectores_m1.py.
"""
import subprocess, sys, pathlib, tempfile
from modulo0 import GRUPO, LADO_ESCENA, generar as _generar
import modulo0
from biblioteca import AQUI, ASSETS, ESTILO

P = []
for n, d in [
    ('m1-cuanto-llega', 'Un sobre de pago crema abierto con billetes estilizados asomando, del que caen dos gotas de agua verde salvia; '
                        'Luca al lado lo mira sorprendido, con los ojos muy abiertos.'),
    ('m1-a-donde-van', 'Un tarro de vidrio con monedas, como alcancía de ahorro para el futuro, y al lado una pequeña cajita de primeros '
                       'auxilios con una cruz simple; dos gotas de agua caen hacia el tarro. Luca señala el tarro y explica con calma.'),
    ('m1-excepciones', 'Un gráfico de barras grande hecho de bloques de madera maíz, que suben como escalera y en un punto bajan un escalón '
                       'antes de volver a subir, con una flecha curva verde marcando la caída; Luca al lado, con la mano en el mentón, piensa.'),
    ('m1-linea-por-linea', 'Un desprendible de nómina genérico de papel, apoyado de pie, con cuatro bloques de renglones abstractos lisos sin '
                           'datos ni letras; Luca lo lee con atención sosteniendo una hoja y una lupa grande reposa al lado.'),
    ('m1-tu-neto', 'Una hoja de calendario con un día marcado y un sobre de pago abierto con billetes estilizados, ordenados como punto '
                   'de partida; Luca al lado levanta el pulgar, satisfecho.'),
]:
    P.append(('escenas', n, ['luca/luca-saluda'], f'{ESTILO} {d} {GRUPO}'))


def _con_p(fn, *a, **k):
    """Reusa generar/refs de modulo0 con la lista de este módulo."""
    viejo = modulo0.P; modulo0.P = P
    try: return fn(*a, **k)
    finally: modulo0.P = viejo


def componer():
    from PIL import Image
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['node', str(AQUI / 'componer_m1.cjs'), tmp], check=True)
        for _, nombre, _, _ in P:
            im = Image.open(pathlib.Path(tmp) / f'{nombre}.png').convert('RGBA')
            im = im.crop(im.getbbox()); im.thumbnail((LADO_ESCENA, LADO_ESCENA), Image.LANCZOS)
            im.save(ASSETS / 'escenas' / f'{nombre}.webp', 'WEBP', quality=86, method=6)
            print(nombre, im.size)


def procesar(crudo):
    hechos = 0
    for carpeta, nombre, _, _ in P:
        src = crudo / carpeta / f'{nombre}.png'
        if not src.exists(): continue
        subprocess.run([sys.executable, str(AQUI / 'recortar.py'), str(src), str(ASSETS / carpeta / f'{nombre}.webp'), str(LADO_ESCENA)],
                       check=True, capture_output=True)
        hechos += 1
    print(f'{hechos} de {len(P)} escenas procesadas')


def lista():
    """Escribe la sección del Módulo 1 en prompts.md, antes de la lista de la biblioteca."""
    t = ['## Módulo 1, Tu desprendible', '',
         f'{len(P)} escenas, con `modulo1.py`. Hoy en la app van las provisionales de `modulo1.py componer` (piezas aprobadas más '
         'vectores); estos prompts son para regenerarlas con Codex con el mismo proceso del Módulo 0 (`ESTILO` y `GRUPO`).', '',
         '| Archivo | Ref. | Prompt (parte propia) |', '|---|---|---|']
    for carpeta, nombre, refs, prompt in P:
        propio = prompt.replace(ESTILO, '').replace(GRUPO, '')
        t.append(f'| `{carpeta}/{nombre}.webp` | {", ".join(refs)} | {" ".join(propio.split())} |')
    md = (AQUI / 'prompts.md').read_text()
    antes, despues = md.split('## Biblioteca del paso 2')
    antes = antes.split('## Módulo 1, Tu desprendible')[0].rstrip()
    (AQUI / 'prompts.md').write_text(antes + '\n\n' + '\n'.join(t) + '\n\n## Biblioteca del paso 2' + despues)
    print(len(P), 'escenas del Módulo 1 en prompts.md')


def hoja():
    from PIL import Image
    subprocess.run(['node', str(AQUI / 'hoja_m1.cjs')], check=True)
    for n in ('modulo1-hoja', 'desprendible-ejemplo'):
        png = AQUI.parent / f'{n}.png'
        Image.open(png).convert('RGB').save(AQUI.parent / f'{n}.webp', 'WEBP', quality=84, method=6)
        png.unlink()
        print(f'{n}.webp')


if __name__ == '__main__':
    accion = sys.argv[1]
    if accion == 'componer': componer()
    elif accion == 'lista': lista()
    elif accion == 'hoja': hoja()
    else:
        crudo = pathlib.Path(sys.argv[2]).resolve()
        if accion == 'generar': _con_p(_generar, crudo, solo=sys.argv[3:] or None)
        else: procesar(crudo)
