'use strict';
// Lichttunnel: Ein weicher Schimmer wandert über das Bauteil. Ohne WebGL bleiben die beiden Standbilder stehen.
{
const root = document.documentElement, box = document.querySelector('#car'), cv = document.querySelector('#gl');
const word = document.querySelector('.word'), hero = document.querySelector('#hero'), knob = document.querySelector('#light');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, sys = matchMedia('(prefers-color-scheme: dark)');
const isDay = () => root.dataset.theme ? root.dataset.theme !== 'dark' : !sys.matches;
let paint = () => {}, wave = null, want = '', day = isDay(), pos = .62, aim = null, seen = true, clock = 0, last = 0;

function theme() {
  day = isDay();
  root.classList.toggle('day-on', day); root.classList.toggle('night-on', !day);
  knob.setAttribute('aria-checked', String(day));
  paint();
}
new MutationObserver(theme).observe(root, {attributes: true, attributeFilter: ['data-theme']});
sys.addEventListener('change', theme);
knob.addEventListener('click', () => {
  const next = (wave ? want === 'light' : day) ? 'dark' : 'light';
  want = next;
  const flip = () => { root.dataset.theme = next; theme(); };
  try { localStorage.setItem('jw.light', next); } catch {}
  if (wave) wave.skipTransition();
  if (!document.startViewTransition || still) { flip(); return; }
  // Solange die Lichtwelle läuft, steht das Bild still. Das hält den Wechsel flüssig.
  const mine = wave = document.startViewTransition(flip);
  mine.ready.catch(() => {});
  mine.finished.finally(() => { if (wave === mine) wave = null; });
});

// Bereich, in dem die Zeichnung ins fertige Bild übergeht, von links nach rechts
const edge = root.dataset.fassung === 'auto' ? ['.31', '.45', '.35', '.44'] : ['.21', '.30', '.22', '.29'];
const FRAG = `precision mediump float;varying vec2 v;uniform sampler2D N,D,M;uniform float L,day;
void main(){
  vec4 n=texture2D(N,v),d=texture2D(D,v);
  float solid=smoothstep(.93,1.,n.a)*smoothstep(.93,1.,d.a);
  vec4 m=texture2D(M,v);                            // r: Umriss des Bauteils, g: weiche Helligkeit
  float lum=m.g,k=smoothstep(${edge[0]},${edge[1]},v.x);          // k: Übergang von der Zeichnung zum Metall
  float front=m.r*(1.-k), body=solid*smoothstep(${edge[2]},${edge[3]},v.x); solid*=k;
  float u=v.x+(v.y-.5)*.3+(mix(.62,lum,k)-.5)*.24-L;           // helle Flächen krümmen die Spiegelung
  float glow=exp(-u*u/.009), wide=exp(-u*u/.05);     // ein weicher Schimmer: heller Kern, breiter Auslauf
  float gloss=smoothstep(.10,.50,lum);               // Schrauben und Schatten bleiben dunkel
  // Dunkel: der Lack leuchtet auf, die Zeichnung glimmt
  vec3 nc=n.rgb+solid*mix(.35,1.,gloss)*d.rgb*(glow*.55+wide*.38);
  float w=1.+(1.-solid)*wide*.8, na=min(1.,n.a*w); nc*=w;
  float ga=front*(glow*.20+wide*.10); nc=nc*(1.-ga*.3)+vec3(.36,.62,1.)*ga; na=na+ga*(1.-na);
  // Hell: der Lack ist etwas satter und hellt im Schimmer auf; bei der Zeichnung liegt das Licht hinter den Linien
  vec3 dc=d.rgb*(1.-solid*.23*(1.-glow)*mix(.4,1.,gloss)); dc+=body*(vec3(1.)-dc)*dc*glow*gloss*1.7;
  float sh=front*wide*(1.-glow)*.26, wt=front*glow*.9, ve=sh+wt*(1.-sh), da=d.a+ve*(1.-d.a);
  dc+=(vec3(.42,.60,.95)*sh*(1.-wt)+vec3(1.)*wt)*(1.-d.a);
  vec4 o=mix(vec4(nc,na),vec4(dc,da),day);
  gl_FragColor=vec4(min(o.rgb,vec3(o.a)),o.a);
}`;
function start(imgs) {
  const gl = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true});
  if (!gl) return false;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  imgs.forEach((im, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.uniform1i(gl.getUniformLocation(prog, 'NDM'[i]), i);
  });
  const uL = gl.getUniformLocation(prog, 'L'), uDay = gl.getUniformLocation(prog, 'day');
  paint = () => { gl.uniform1f(uL, pos); gl.uniform1f(uDay, day ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const size = new ResizeObserver(() => {
    const r = Math.min(devicePixelRatio || 1, 2), w = Math.min(1920, Math.round(cv.clientWidth * r));
    cv.width = w; cv.height = Math.round(w * 800 / 1536); gl.viewport(0, 0, cv.width, cv.height); paint();
  });
  size.observe(cv);
  cv.addEventListener('webglcontextlost', () => { paint = () => {}; box.classList.remove('live'); });
  box.classList.add('live');
  return true;
}
function tick(now) {
  if (!seen) return;
  const dt = Math.min(50, now - last); last = now;
  if (wave) { requestAnimationFrame(tick); return; }
  if (aim === null) { clock = (clock + dt / 6500) % 1; const to = -.35 + clock * 1.75; pos += Math.abs(to - pos) > .5 ? to - pos : (to - pos) * .12; }
  else pos += (aim - pos) * .12;
  paint();
  requestAnimationFrame(tick);
}
const form = new Image(); form.src = new URL(document.documentElement.dataset.fassung === 'auto' ? 'automotive/car-form.webp' : 'linie-form.webp', document.currentScript.src);
const imgs = [...box.querySelectorAll('img'), form];
Promise.all(imgs.map(i => i.decode())).then(() => {
  if (!start(imgs) || still) return;
  clock = .5;
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const b = box.getBoundingClientRect(); aim = (e.clientX - b.left) / b.width; } });
  hero.addEventListener('pointerleave', () => { clock = Math.max(0, Math.min(.99, (pos + .35) / 1.75)); aim = null; });
  const eye = new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); requestAnimationFrame(tick); } });
  eye.observe(box);
  last = performance.now(); requestAnimationFrame(tick);
}).catch(() => {});
// Beim Scrollen sinkt der Schriftzug hinter das Bauteil
if (!still) addEventListener('scroll', () => { word.style.transform = `translateY(${Math.min(scrollY * .3, box.clientHeight * .3)}px)`; }, {passive: true});
theme();
}
