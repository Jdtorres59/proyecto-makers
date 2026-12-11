// Escenas provisionales del Módulo 1, armadas con piezas ya aprobadas de apps/mobile/assets.
//   node componer_m1.cjs <carpeta-salida>
// Escribe un PNG transparente por escena (1500x1000). modulo1.py los recorta y los pasa a WebP.
// Cada pieza: [archivo dentro de assets, x del centro, y de la base, alto] sobre un lienzo de 1500x1000.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ASSETS = path.resolve(__dirname, '../../../../apps/mobile/assets');
const W = 1500, H = 1000, PISO = 900;

// Gráfico del neto con el escalón del auxilio, en el trazo de grabado: barras maíz con contorno de tinta y gubia crema.
function escalon() {
  const alturas = [150, 205, 260, 315, 175, 230, 285];
  const tinta = '#2A2219', maiz = '#D99A2B', crema = '#FFFBF0', verde = '#3F6E40';
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 420">`;
  alturas.forEach((h, i) => {
    const x = 30 + i * 68, y = 380 - h;
    s += `<rect x="${x}" y="${y}" width="52" height="${h}" rx="5" fill="${i === 4 ? '#9DBB8F' : maiz}" stroke="${tinta}" stroke-width="7"/>`;
    s += `<path d="M${x + 12} ${y + 22}l0 ${Math.min(46, h - 40)}" stroke="${crema}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M${x + 24} ${y + 18}l0 18" stroke="${crema}" stroke-width="4" stroke-linecap="round"/>`;
  });
  // Flecha de la caída entre la barra 4 y la 5
  s += `<path d="M262 50q46 -18 64 60" fill="none" stroke="${verde}" stroke-width="8" stroke-linecap="round"/>`;
  s += `<path d="M308 98l20 18 8 -28" fill="none" stroke="${verde}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Piso
  s += `<path d="M8 382h504" stroke="${tinta}" stroke-width="8" stroke-linecap="round"/></svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
}

const img = (f) => 'data:' + (f.endsWith('.svg') ? 'image/svg+xml' : 'image/webp') + ';base64,' + fs.readFileSync(path.join(ASSETS, f)).toString('base64');

const ESCENAS = {
  // L1: el sueldo en el sobre y dos gotas (salud y pensión) que se van; Luca se sorprende.
  'm1-cuanto-llega': [
    ['luca/luca-sorprendido.webp', 480, PISO, 560],
    ['objetos/sobre-prima.webp', 930, PISO - 230, 370],
    ['grabado/gota-cae-2.svg', 880, PISO - 80, 110],
    ['grabado/gota-cae-2.svg', 1000, PISO - 120, 110],
  ],
  // L2: Luca explica a dónde va la plata: el tarro del ahorro de pensión recibe gotas.
  'm1-a-donde-van': [
    ['luca/luca-explica.webp', 520, PISO, 560],
    ['objetos/tarro.webp', 980, PISO, 400],
    ['grabado/gota-cae-2.svg', 930, PISO - 430, 100],
    ['grabado/gota-cae-2.svg', 1050, PISO - 500, 100],
  ],
  // L3: Luca piensa frente al escalón del neto al pasar el tope del auxilio.
  'm1-excepciones': [
    ['luca/luca-piensa.webp', 460, PISO, 560],
    ['@escalon', 960, PISO, 440],
  ],
  // L4: Luca lee el desprendible; la lupa al lado.
  'm1-linea-por-linea': [
    ['objetos/desprendible.webp', 940, PISO, 500],
    ['luca/luca-lee.webp', 520, PISO, 560],
    ['objetos/lupa.webp', 1200, PISO, 300],
  ],
  // L5: tu neto es tu punto de partida: el sobre y el calendario del plan del mes, Luca aprueba.
  'm1-tu-neto': [
    ['luca/luca-pulgar.webp', 470, PISO, 560],
    ['objetos/calendario.webp', 870, PISO, 380],
    ['objetos/sobre-prima.webp', 1150, PISO, 280],
  ],
};

(async () => {
  const out = path.resolve(process.argv[2] || '.');
  fs.mkdirSync(out, { recursive: true });
  const nav = await chromium.launch();
  const pag = await nav.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const [nombre, piezas] of Object.entries(ESCENAS)) {
    const html = piezas.map(([f, x, y, alto]) => {
      const src = f === '@escalon' ? escalon() : img(f);
      return `<img src="${src}" style="position:absolute;height:${alto}px;left:${x}px;top:${y - alto}px;transform:translateX(-50%)">`;
    }).join('');
    await pag.setContent(`<html><body style="margin:0;background:transparent">${html}</body></html>`);
    await pag.waitForFunction(() => [...document.images].every((i) => i.complete));
    await pag.screenshot({ path: path.join(out, `${nombre}.png`), omitBackground: true });
    console.log('ok', nombre);
  }
  await nav.close();
})();
