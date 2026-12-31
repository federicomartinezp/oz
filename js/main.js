const { gsap, ScrollTrigger, SplitText, Motion } = window;

const WHATSAPP = '5492215044709';
const ANALYTICS_ID = ''; // Pegar acá el ID de Google Analytics (G-XXXXXXX) para empezar a medir

const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger, SplitText);
$('#anio').textContent = new Date().getFullYear();

if (ANALYTICS_ID) {
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}`; document.head.append(s);
  window.dataLayer = []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', ANALYTICS_ID);
}

/* ---------- Escena 3D y recorrido ---------- */
if (document.fonts) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
let escena = null;
if (!quieto) try { escena = (await import('./escena.js')).crearEscena($('#escena')); } catch (e) { console.warn('Sin 3D, versión simple', e); }
if (escena) recorrido(escena); else raiz.classList.add('simple');

function recorrido({ S, dibujar }) {
  const iris = $('.iris'), caps = $$('.capitulo'), botones = $$('.indice button');
  gsap.ticker.add(() => {
    const r = dibujar();
    if (S.contacto || !S.activo) return;
    const k = gsap.utils.clamp(0, 1, S.q / .22);
    iris.style.clipPath = `circle(${S.q >= .999 ? 9999 : r * k}px at 50% 50%)`;
  });

  // Entrada: las letras se inflan y aparece el título
  const h1 = SplitText.create('.portada h1', { type: 'lines', mask: 'lines', linesClass: 'linea' });
  gsap.timeline({ onComplete: () => h1.revert() })
    .to(S, { a: 1, duration: 1.5, ease: 'elastic.out(1, .5)' }, .1)
    .to(S, { b: 1, duration: 1.5, ease: 'elastic.out(1, .5)' }, .32)
    .from(h1.lines, { yPercent: 110, duration: 1.1, stagger: .12, ease: 'power4.out' }, .7)
    .from('.portada .boton', { autoAlpha: 0, duration: .6 }, 1.2);

  // Un paso por servicio
  const PASO = 1.75, tl = gsap.timeline({ defaults: { ease: 'none' } }), llegada = [0];
  tl.to('.portada', { autoAlpha: 0, yPercent: -12, duration: .35 }, .25);
  tl.fromTo('.indice', { autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, .8);
  caps.forEach((c, i) => {
    const t0 = .25 + i * PASO, palabras = SplitText.create($('h2', c), { type: 'words', mask: 'words' }).words;
    tl.to(S, { p: i + 1, duration: 1, ease: 'power2.inOut' }, t0);
    tl.set(c, { autoAlpha: 1 }, t0 + .5);
    tl.from(palabras, { yPercent: 115, duration: .4, stagger: .07, ease: 'power3.out' }, t0 + .55);
    tl.from($('p', c), { autoAlpha: 0, duration: .3 }, t0 + .75);
    tl.to(c, { autoAlpha: 0, y: -30, duration: .25 }, t0 + PASO);
    llegada.push(t0 + 1.25);
  });
  tl.fromTo(S, { web: 0 }, { web: 1, duration: 1.5 }, .9);
  const fin = .25 + caps.length * PASO;
  tl.to('.indice', { autoAlpha: 0, duration: .25 }, fin);
  tl.to(S, { p: 6, duration: 1, ease: 'power2.inOut' }, fin);
  tl.to(S, { q: 1, duration: 1.7, ease: 'power1.in' }, fin + 1);

  const st = ScrollTrigger.create({
    trigger: '.recorrido', start: 'top top', end: 'bottom bottom', scrub: .6, animation: tl,
  });
  tl.eventCallback('onUpdate', () => {
    const n = Math.round(S.p);
    botones.forEach((b, i) => b.setAttribute('aria-current', n === i + 1));
    raiz.classList.toggle('en-claro', S.q > .45);
  });
  const ir = n => scrollTo({ top: st.start + (st.end - st.start) * llegada[n] / tl.duration(), behavior: 'smooth' });
  $$('[data-ir]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); ir(+b.dataset.ir); }));

  // El 3D descansa mientras no se ve, y vuelve en el contacto
  ScrollTrigger.create({ trigger: '.recorrido', start: 'top bottom', end: 'bottom top', onToggle: s => { S.activo = s.isActive || S.contacto; } });
  ScrollTrigger.create({
    trigger: '.contacto', start: 'top bottom', end: 'bottom bottom',
    onEnter: () => { S.contacto = S.activo = true; S.a = S.b = 1; },
    onLeaveBack: () => { S.contacto = S.activo = false; },
    onUpdate: s => { S.giro = s.progress; },
  });
}

/* ---------- Clientes: cada sitio se abre desde una O ---------- */
if (!quieto) $$('.caso').forEach(c => {
  const v = $('.ventana', c), img = $('img', v);
  gsap.fromTo(v, { clipPath: 'circle(14% at 50% 50%)' }, { clipPath: 'circle(72% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: v, start: 'top 95%', end: 'top 30%', scrub: .5 } });
  gsap.fromTo(img, { y: 0 }, { y: () => Math.min(0, v.clientHeight - img.clientHeight), ease: 'none', scrollTrigger: { trigger: v, start: 'top 25%', end: 'bottom top', scrub: .5, invalidateOnRefresh: true } });
  gsap.fromTo($('.celu', c), { yPercent: 45 }, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: v, start: 'top bottom', end: 'bottom top', scrub: .8 } });
});

// Cabecera oscura sobre las secciones claras
ScrollTrigger.create({ trigger: '.clientes', start: 'top 40', endTrigger: '.packs', end: 'bottom 40', onToggle: s => { raiz.classList.toggle('en-claro', s.isActive || (s.direction < 0 && s.progress === 0 && !!escena && escena.S.q > .45)); raiz.classList.toggle('con-fondo', s.isActive); } });

/* ---------- Motion: respuesta a la persona ---------- */
const { animate, hover, press, spring } = Motion;
const resorte = { type: 'spring', stiffness: 380, damping: 26 };
if (!quieto) {
  hover('.boton', el => { animate(el, { scale: 1.04 }, resorte); return () => animate(el, { scale: 1 }, resorte); });
  press('.boton', el => { animate(el, { scale: .96 }, resorte); return () => animate(el, { scale: 1 }, resorte); });
}

const cursor = $('.cursor');
if (!quieto && matchMedia('(pointer:fine)').matches) {
  const cx = gsap.quickTo(cursor, 'x', { duration: .45, ease: 'power3' }), cy = gsap.quickTo(cursor, 'y', { duration: .45, ease: 'power3' });
  addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); });
  hover('.caso a', () => { cursor.classList.add('visible'); return () => cursor.classList.remove('visible'); });
}

/* ---------- Packs ---------- */
const paneles = $$('.panel'), ancho = matchMedia('(min-width: 900px)');
function abrir(panel, ya) {
  paneles.forEach(p => {
    const si = p === panel;
    p.classList.toggle('abierto', si); $('.panel-abrir', p).setAttribute('aria-expanded', si);
    if (ancho.matches) animate(p, { flexGrow: si ? 3.2 : 1 }, ya || quieto ? { duration: 0 } : { type: 'spring', stiffness: 130, damping: 22 });
    if (!quieto) animate($('.panel-letra', p), { rotate: si ? 0 : -18, scale: si ? 1 : .86 }, { type: 'spring', stiffness: 160, damping: 11 });
  });
}
paneles.forEach(p => {
  $('.panel-abrir', p).addEventListener('click', () => abrir(p));
  p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && ancho.matches) abrir(p); });
  $('.boton', p).addEventListener('click', () => { formulario.pack.value = p.dataset.pack; });
});
abrir(paneles[1], true);
ancho.addEventListener('change', () => abrir(paneles[1], true));

/* ---------- Contacto ---------- */
const formulario = $('#formulario');
formulario.addEventListener('submit', e => {
  e.preventDefault();
  const n = formulario.negocio.value.trim(), pack = formulario.pack.value;
  const msj = `Hola OZ. ${n ? `Tengo ${n} y quiero` : 'Quiero'} ${formulario.necesidad.value}.` + (pack ? ` Me interesa el pack ${pack}.` : ' ¿Qué pack me recomiendan?');
  window.gtag?.('event', 'contacto_whatsapp', { necesidad: formulario.necesidad.value, pack: pack || 'sin elegir' });
  open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msj)}`, '_blank', 'noopener');
});

addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
