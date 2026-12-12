"""Ilustraciones del Módulo 0, "Lo básico" (docs/ideas/11 - Modulo 0.md, secciones 3 y 5).

  python3 modulo0.py lista                    escribe la tabla de prompts en prompts.md
  python3 modulo0.py generar <carpeta-crudo>  genera con Codex lo que falte (reanudable; gasta cupo)
  python3 modulo0.py procesar <carpeta-crudo> recorta y copia a apps/mobile/assets

Archivo aparte de biblioteca.py porque aquel regenera las 49 piezas si la carpeta cruda está vacía.
Las referencias salen de los WebP ya aprobados en apps/mobile/assets, no de los PNG crudos (no están en el repo).
"""
import subprocess, sys, pathlib
from concurrent.futures import ThreadPoolExecutor
from biblioteca import AQUI, ASSETS, ESTILO, TRAZO, FONDO, ESCENA

LADO_ESCENA = 1200  # van de fondo a todo el ancho del teléfono; 640 se vería blando a 3x
# Huecos de fondo encerrados por un brazo en la cadera, en coordenadas del PNG crudo de este intento
HUECOS = {'m0-necesidad-gusto': ['931,583'], 'm0-tus-numeros': ['295,599']}

GRUPO = ('Sin personas: solo Luca y objetos. Fondo blanco puro #FFFFFF liso y uniforme, sin piso, sin sombra, sin formas de fondo. '
         'Formato horizontal 3:2. Composición compacta: el grupo va junto en el centro y ocupa el 70 % del ancho, con márgenes '
         'amplios y vacíos, sin chispas ni elementos sueltos lejos del grupo, porque va detrás de un panel de texto. '
         'Sin texto, letras, números ni logos en ningún objeto.')

# (carpeta, nombre, refs, prompt). Refs: nombres de assets aprobados.
P = []
for n, d in [
    ('m0-flujo', 'El día de pago: sobre una mesa pequeña de madera vista de frente, un sobre de pago crema abierto con billetes '
                 'estilizados asomando y unas monedas regadas; Luca de pie junto a la mesa mira el sobre con alegría y una mano levantada.'),
    ('m0-necesidad-gusto', 'Un celular grande de pie con tres burbujas de notificación en la pantalla, cada una con el dibujo simple de una bolsa '
                           'de domicilio, y al lado una vitrina pequeña con un par de zapatos; Luca entre los dos, con una mano en el mentón, '
                           'mira de uno a otro.'),
    ('m0-crece', 'Un tarro de vidrio con tierra y unas monedas en el fondo, del que sale una matica con cuatro hojas; Luca de pie '
                 'al lado, un poco más alto que el tarro, la mira crecer con ternura. Luca tiene solo dos brazos: con una mano inclina '
                 'una regadera pequeña sobre la matica y la otra cuelga relajada. El tarro está separado de Luca y no tiene nada detrás.'),
    ('m0-cobra', 'La caja abierta de un celular nuevo con el celular adentro y una etiqueta de precio en blanco que cuelga de un hilo; '
                 'Luca la mira con cautela, con los brazos cruzados.'),
    ('m0-precios', 'Un corrientazo servido en una bandeja: plato de sopa, plato con arroz, carne y tajadas de plátano, y un vaso de jugo; '
                   'al lado una caja registradora antigua con el cajón abierto, sin números en las teclas; Luca mira la caja con sorpresa.'),
    ('m0-tus-numeros', 'Un desprendible de nómina genérico de papel, apoyado en un atril pequeño, con renglones abstractos lisos y sin datos; '
                       'Luca a un lado sostiene una lupa grande frente a él y mira hacia afuera del cuadro con una sonrisa, como invitando.'),
]:
    P.append(('escenas', n, ['luca/luca-saluda'], f'{ESTILO} {d} {GRUPO}'))

P.append(('portadas', '00-lo-basico', ['luca/luca-saluda', 'portadas/03-plan-del-mes'],
          f'{ESTILO} Escena de portada de módulo: Luca sentado en el piso junto a un sobre de pago abierto ordena unas monedas en dos '
          f'montones, uno grande y uno pequeño, con un tarro de vidrio vacío al lado, como quien empieza. {ESCENA} Mismo personaje que '
          f'la primera referencia; mismo formato, fondo y aire que la segunda, que es otra portada de la serie (no copies su escena).'))

P.append(('medallas', '00-lo-basico', ['medallas/01-desprendible'],
          f'{TRAZO} Medalla circular de logro con forma de sello de grabado, borde dentado como una estampilla, anillo exterior maíz tostado, '
          f'centro crema con un tarro de vidrio pequeño del que sale un brote de dos hojas estampado en tinta café y verde, sin texto. {FONDO} '
          f'Mismo formato de medalla que la referencia; solo cambia el dibujo del centro.'))


# Stickers de las tarjetas de clasificar: el nombre es el id de la tarjeta en packages/contenido (00-lo-basico.ts).
# El tarro y el sobre de pago no se generan: ya existen en objetos/.
for n, d in [
    ('arriendo', 'una casita de dos pisos con techo de teja y una puerta verde, vista de frente'),
    ('celular', 'un celular de pie con tres rayitas de señal en la pantalla verde'),
    ('transporte', 'un bus urbano visto de frente, con el vidrio verde y las luces encendidas'),
    ('mercado', 'una bolsa de tela llena, de la que asoman un plátano, una cebolla larga y un pan'),
    ('salidas', 'dos boletas de cine cruzadas delante de una caja de crispetas'),
    ('domicilios', 'una bolsa de domicilio de papel kraft cerrada, doblada arriba y sellada con una grapa'),
    ('tercer-domicilio', 'tres bolsas de domicilio de papel kraft iguales, en fila, una detrás de otra'),
    ('zapatos', 'un par de zapatos de cuero de trabajo, uno adelante del otro, en tres cuartos'),
    ('suscripcion', 'una pantalla pequeña de televisor con un triángulo de reproducir, cubierta de polvo y una telaraña en una esquina'),
]:
    P.append(('stickers', n, ['objetos/tarro', 'objetos/sobre-prima'],
              f'{TRAZO} Objeto solo, sin personaje: {d}. Mismo grosor de contorno, tintas y textura que las referencias, '
              f'que son otros objetos de la misma serie (no copies su dibujo). Sin texto, letras, números ni logos. {FONDO}'))


def refs_png(crudo):
    """Las referencias aprobadas, en PNG sobre blanco (así se generó la biblioteca)."""
    from PIL import Image
    d = crudo / 'refs'; d.mkdir(parents=True, exist_ok=True)
    for ref in {r for p in P for r in p[2]}:
        out = d / f'{ref.replace("/", "_")}.png'
        if out.exists(): continue
        im = Image.open(ASSETS / f'{ref}.webp').convert('RGBA')
        fondo = Image.new('RGBA', im.size, (255, 255, 255, 255)); fondo.alpha_composite(im)
        fondo.convert('RGB').save(out)
    return d


def generar(crudo, solo=None, paralelo=3):
    d = refs_png(crudo)
    def uno(p):
        carpeta, nombre, refs, prompt = p
        out = crudo / carpeta / f'{nombre}.png'
        if out.exists(): return f'ya estaba {carpeta}/{nombre}'
        out.parent.mkdir(parents=True, exist_ok=True)
        imgs = [f'--image={d / (r.replace("/", "_") + ".png")}' for r in refs]
        orden = (f'Usa tu herramienta de generación de imágenes para crear UNA sola imagen y cópiala con el nombre exacto {out} (png). '
                 f'Las imágenes adjuntas son la referencia de estilo y personaje: mantén idéntico el diseño, proporciones, colores y trazo; '
                 f'solo cambia lo que se pide. Imagen: {prompt} Sin texto, sin letras, sin números, sin marcas de agua. Responde solo con la ruta.')
        res = subprocess.run(['codex', 'exec', '--skip-git-repo-check', '-s', 'workspace-write', '-C', str(crudo), *imgs, orden],
                             stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=600)
        if 'usage limit' in (res.stdout + res.stderr): return f'LIMITE {nombre}'
        return ('ok ' if out.exists() else 'FALLO ') + f'{carpeta}/{nombre}'
    piezas = [p for p in P if not solo or f'{p[0]}/{p[1]}' in solo]
    with ThreadPoolExecutor(paralelo) as ex:
        for r in ex.map(uno, piezas): print(r, flush=True)


def procesar(crudo):
    from PIL import Image
    hechos = 0
    for carpeta, nombre, _, _ in P:
        src = crudo / carpeta / f'{nombre}.png'
        if not src.exists(): continue
        dst = ASSETS / carpeta / f'{nombre}.webp'
        if carpeta == 'portadas':
            im = Image.open(src).convert('RGB'); im.thumbnail((1200, 1200)); im.save(dst, 'WEBP', quality=84, method=6)
        else:
            # Los stickers se ven a 64 pt (192 px a 3x)
            lado = {'escenas': LADO_ESCENA, 'stickers': 256}.get(carpeta, 640)
            subprocess.run([sys.executable, str(AQUI / 'recortar.py'), str(src), str(dst), str(lado), *HUECOS.get(nombre, [])], check=True, capture_output=True)
        hechos += 1
    print(f'{hechos} de {len(P)} piezas procesadas')


def lista():
    """Escribe la sección del Módulo 0 en prompts.md, antes de la lista de la biblioteca (que biblioteca.py reescribe)."""
    t = ['## Módulo 0, Lo básico', '',
         f'{len(P)} piezas, con `modulo0.py`. Referencias: los WebP aprobados de `apps/mobile/assets`, puestos sobre blanco. '
         'Estilo común (`TRAZO`, `ESTILO`, `ESCENA`, `FONDO`) de `biblioteca.py`; `GRUPO` (escena compacta sin personas, '
         'fondo blanco para recortar) de `modulo0.py`. Las escenas salen a 1200 px porque van de fondo a todo el ancho.', '',
         '| Archivo | Ref. | Prompt (parte propia) |', '|---|---|---|']
    for carpeta, nombre, refs, prompt in P:
        propio = prompt
        for comun in (ESTILO, TRAZO, FONDO, ESCENA, GRUPO, 'Escena de portada de módulo:'):
            propio = propio.replace(comun, '')
        t.append(f'| `{carpeta}/{nombre}.webp` | {", ".join(refs)} | {" ".join(propio.split())} |')
    md = (AQUI / 'prompts.md').read_text()
    antes, despues = md.split('## Biblioteca del paso 2')
    antes = antes.split('## Módulo 0, Lo básico')[0].rstrip()
    (AQUI / 'prompts.md').write_text(antes + '\n\n' + '\n'.join(t) + '\n\n## Biblioteca del paso 2' + despues)
    print(len(P), 'piezas del Módulo 0 en prompts.md')


if __name__ == '__main__':
    if sys.argv[1] == 'lista': lista()
    else:
        accion, crudo = sys.argv[1], pathlib.Path(sys.argv[2]).resolve()
        if accion == 'generar': generar(crudo, solo=sys.argv[3:] or None)
        else: procesar(crudo)
