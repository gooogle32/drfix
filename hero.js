(() => {
const c = document.getElementById('chrome'); const g = c.getContext('webgl', { antialias: false, alpha: false });
if (g) {
const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const fs = `precision highp float;uniform vec2 R,M;uniform float T,S;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float H(vec2 p){vec2 q=vec2(fbm(p+T*.06),fbm(p+vec2(5.2,1.3)-T*.05));vec2 m=(M-.5)*vec2(R.x/R.y,1.);float d=length(p*.35-m-vec2(0.,S*.3));q+=.35*exp(-d*d*6.);return fbm(p+2.2*q);}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=vec2(uv.x*R.x/R.y,uv.y)*2.6+vec2(0.,S*.8);
float e=2./R.y;float f=H(p),fx=H(p+vec2(e,0.)),fy=H(p+vec2(0.,e));
vec3 N=normalize(vec3((f-fx)/e*.06,(f-fy)/e*.06,1.));vec3 V=vec3(0,0,1);vec3 r=reflect(-V,N);
float band=.5+.5*sin(r.y*9.+r.x*4.+T*.3);float band2=.5+.5*sin(r.x*14.-r.y*6.);
vec3 col=mix(vec3(.02,.022,.028),vec3(.78,.8,.85),pow(band,12.)*.8);
col+=vec3(.96,.78,.0)*pow(band2,18.)*.9;col+=vec3(.45,.3,1.)*pow(1.-band,10.)*.6;
col+=pow(max(dot(r,normalize(vec3(-.4,.6,.7))),0.),40.)*.9;
float vig=smoothstep(1.25,.25,length(uv-.5));col*=.35+.65*vig;col*=1.-S*.7;
gl_FragColor=vec4(col,1.);}`;
const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; };
const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, vs)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(pr); g.useProgram(pr);
g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
const lp = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(lp); g.vertexAttribPointer(lp, 2, g.FLOAT, false, 0, 0);
const U = k => g.getUniformLocation(pr, k), uR = U('R'), uM = U('M'), uT = U('T'), uS = U('S');
let W = 0, Hh = 0; const m = [.5, .5], tm = [.5, .5]; let vis = true;
new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting)).observe(c);
addEventListener('pointermove', e => { tm[0] = e.clientX / innerWidth; tm[1] = 1 - e.clientY / innerHeight; }, { passive: true });
const t0 = performance.now();
(function f(now) { requestAnimationFrame(f); if (!vis) return; const d = Math.min(devicePixelRatio || 1, 2) * (innerWidth <= 760 ? .5 : .6);
  const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (w !== W || h !== Hh) { W = c.width = w; Hh = c.height = h; g.viewport(0, 0, w, h); }
  m[0] += (tm[0] - m[0]) * .06; m[1] += (tm[1] - m[1]) * .06;
  g.uniform2f(uR, W, Hh); g.uniform2f(uM, m[0], m[1]); g.uniform1f(uT, (now - t0) / 1000); g.uniform1f(uS, Math.min(1, scrollY / innerHeight)); g.drawArrays(g.TRIANGLES, 0, 3); })(t0);
}
/* kinetic rows */
const rows = [...document.querySelectorAll('.krow')], sec = document.getElementById('kin');
let ky = 0;
(function k() { requestAnimationFrame(k); const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const p = (innerHeight - r.top) / (innerHeight + r.height); ky += (p - ky) * .12;
  rows.forEach((el, i) => { const dir = i % 2 ? 1 : -1; el.style.transform = `translate3d(${(dir * (ky - .5) * 60 - (dir > 0 ? 40 : 10))}%,0,0)`; }); })();
})();
