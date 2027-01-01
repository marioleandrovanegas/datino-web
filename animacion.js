// Animación «una sola base»: las fuentes sueltas se ordenan y de la base salen decisiones.
// Todo depende de un solo número, t (segundos). El HTML ya trae dibujado el final: sin JS o con
// «reducir movimiento» se ve esa imagen fija.
(() => {
  const fig = document.querySelector('.anima');
  if (!fig || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const FIN = 10, boton = fig.querySelector('button'), rotulo = boton.querySelector('span');
  const frases = [...fig.querySelectorAll('.dice span')];
  const tope = x => Math.min(1, Math.max(0, x));
  const paso = (t, a, d) => tope((t - a) / d);
  const suave = u => u < .5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2;
  const salta = u => u >= 1 ? 1 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
  const azar = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const num = s => s.split(',').map(Number);
  const curva = (a, b, c, d, u) => { const v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; };

  // Lee del propio dibujo dónde va cada pieza.
  const escenas = [...fig.querySelectorAll('svg.esce')].map(svg => {
    const [cx, y0, rx, ry, filas, cols, dy] = num(svg.dataset.base), alto = svg.dataset.v === '1';
    const fuentes = [...svg.querySelectorAll('.fu')].map(g => ({ g, fin: num(g.dataset.fin), caos: num(g.dataset.caos), ref: g.querySelector('.ref') }));
    const puntos = [], n = fuentes.length;
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
      const i = f * cols + c, k = (c - (cols - 1) / 2) / (cols / 2);
      puntos.push({
        x: cx + k * rx * .93, y: y0 + (filas - 1 - f) * dy + ry * Math.sqrt(1 - k * k * .86),
        s: Math.floor(azar(i) * n), a: 6.283 * azar(i + 300), r: .55 + .75 * azar(i + 600),
        sale: 3.5 + 2.1 * (i / (filas * cols)) + .35 * azar(i + 900)
      });
    }
    const q = s => svg.querySelector(s);
    return { svg, alto, fuentes, puntos, sueltos: q('.sueltos'), juntos: q('.juntos'), vacia: q('.vacia'), pulso: q('.pulso'), cx,
      lineas: q('.lineas'), decide: [...svg.querySelectorAll('.de')].map(g => ({ g, hilo: num(g.dataset.hilo), via: q('.via' + g.dataset.n) })) };
  });

  const dibuja = t => {
    frases.forEach((s, i) => { s.style.opacity = Math.min(i ? paso(t, [0, 3.25, 6.75][i], .3) : 1, i < 2 ? 1 - paso(t, [3, 6.5][i], .25) : 1); });
    const e = escenas.find(e => e.svg.getClientRects().length);
    if (!e) return;
    const ahora = e.fuentes.map((f, i) => {
      const u = suave(paso(t, 3.05 + i * .1, 1.15)), v = 1 - u, [x, y, giro] = f.caos;
      const p = [
        (x + 9 * Math.sin(t * 1.3 + i * 2)) * v + f.fin[0] * u,
        (y + 8 * Math.cos(t * 1.6 + i * 1.7)) * v + f.fin[1] * u];
      const z = salta(paso(t, i * .2 - .55, .45));
      f.g.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${((giro + 3 * Math.sin(t * 1.9 + i)) * v).toFixed(2)}) scale(${z.toFixed(3)})`);
      f.g.setAttribute('opacity', z > .01 ? 1 : 0);
      if (f.ref) f.ref.setAttribute('opacity', (1 - paso(t, 3.3, .4)).toFixed(2));
      return p;
    });
    let suelto = '', junto = '';
    e.puntos.forEach((p, i) => {
      const [fx, fy] = ahora[p.s], [rx, ry] = e.alto ? [84, 44] : [122, 74];
      const a = p.a + t * (.5 + .4 * p.r) * (i % 2 ? 1 : -1);
      if (t < p.s * .2 - .3) return;
      const x = fx + Math.cos(a) * rx * p.r, y = fy + Math.sin(a) * ry * p.r;
      const u = suave(paso(t, p.sale, 1));
      if (u >= 1) { junto += `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h0`; return; }
      const m = .55;
      const X = e.alto ? curva(x, x, p.x, p.x, u) : curva(x, x + (p.x - x) * m, x + (p.x - x) * m, p.x, u);
      const Y = e.alto ? curva(y, y + (p.y - y) * m, y + (p.y - y) * m, p.y, u) : curva(y, y, p.y, p.y, u);
      suelto += `M${X.toFixed(1)} ${Y.toFixed(1)}h0`;
    });
    e.sueltos.setAttribute('d', suelto || 'M0 0');
    e.juntos.setAttribute('d', junto || 'M0 0');
    e.vacia.setAttribute('opacity', paso(t, 3.1, .6).toFixed(2));
    e.lineas.setAttribute('opacity', paso(t, 4.1, .8).toFixed(2));
    const g = paso(t, 6.55, .7);
    e.pulso.setAttribute('opacity', g > 0 && g < 1 ? (1 - g).toFixed(2) : 0);
    e.pulso.setAttribute('stroke-width', (2 + 26 * g).toFixed(1));
    e.decide.forEach((d, i) => {
      const [x1, y1, x2, y2] = d.hilo, u = suave(paso(t, 6.8 + i * .55, .7)), n = e.alto ? 5 : 8;
      let s = '';
      for (let j = 0; j <= n; j++) {
        const w = j / n; if (w > u || !u) break;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        s += e.alto ? `M${curva(x1, x1, x2, x2, w).toFixed(1)} ${curva(y1, my, my, y2, w).toFixed(1)}h0` : `M${curva(x1, mx, mx, x2, w).toFixed(1)} ${curva(y1, y1, y2, y2, w).toFixed(1)}h0`;
      }
      d.via.setAttribute('d', s || 'M0 0');
      const z = paso(t, 7.3 + i * .55, .5), k = .8 + .2 * salta(z), [ox, oy] = num(d.g.dataset.fin);
      d.g.setAttribute('transform', `translate(${ox} ${oy}) scale(${k.toFixed(3)})`);
      d.g.setAttribute('opacity', tope(z * 2).toFixed(2));
    });
  };

  let t = 0, antes = 0, cuadro = 0, quiere = true, visible = false;
  const cara = () => {
    const c = t >= FIN ? 'repetir' : quiere ? 'pausar' : 'seguir';
    boton.dataset.e = c; rotulo.textContent = boton.dataset[c];
  };
  const corre = h => {
    t = Math.min(FIN, t + Math.min(.1, (h - antes) / 1000)); antes = h;
    dibuja(t);
    if (t < FIN) cuadro = requestAnimationFrame(corre); else { cuadro = 0; cara(); }
  };
  const ajusta = () => {
    cancelAnimationFrame(cuadro); cuadro = 0; cara();
    if (quiere && visible && t < FIN) { antes = performance.now(); cuadro = requestAnimationFrame(corre); }
  };
  boton.addEventListener('click', () => {
    if (t >= FIN) { t = 0; quiere = true; } else quiere = !quiere;
    ajusta();
  });
  // Arranca al entrar en pantalla y espera si la persona sigue de largo.
  new IntersectionObserver(es => {
    const e = es[es.length - 1], r = e.intersectionRatio;
    // En pantallas bajas el tablero no cabe: basta con que llene la mitad de la pantalla.
    visible = visible ? r > .05 : r >= .45 || e.intersectionRect.height > innerHeight * .5;
    ajusta();
  }, { threshold: [0, .05, .15, .25, .35, .45] }).observe(fig.querySelector('.tablero'));
  matchMedia('(max-width:900px)').addEventListener('change', () => dibuja(t));
  dibuja(0); cara();
  // Para grabar el video o revisar un instante: document.querySelector('.anima').ir(segundos)
  fig.ir = s => { quiere = false; t = s; ajusta(); dibuja(s); };
})();
