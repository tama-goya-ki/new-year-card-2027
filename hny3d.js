// ×の粒の立体の「HAPPY NEW YEAR」。作り方は num3d.js の数字と同じ / 3D “HAPPY NEW YEAR”, made the same way as the digits
//   HNY3D(canvas) → { go()：1文字ずつ、くるっと回って出る, stop() }。WebGL2 が使えないときは null
window.HNY3D = (cv) => {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const COLS = 132, WIDE = 9.7, R = .2, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ---- 字の線（10本までの短い線で1字）。[左, 下, 右, 上] ではなく、[始まりの x, y, 終わりの x, y]。w は、字の幅の半分
  const maru = [...Array(6).keys()].map((i) => { const t = (90 - 36 * i) * Math.PI / 180; return [.04 + .3 * Math.cos(t), .28 + .32 * Math.sin(t)]; }), P = [[-.32, -.6, -.32, .6], [-.32, .6, .04, .6], ...maru.slice(1).map((b, i) => [...maru[i], ...b]), [.04, -.04, -.32, -.04]];
  const JI = {
    H: { w: .34, l: [[-.34, .6, -.34, -.6], [.34, .6, .34, -.6], [-.34, 0, .34, 0]] }, A: { w: .42, l: [[-.42, -.6, 0, .6], [0, .6, .42, -.6], [-.26, -.2, .26, -.2]] }, P: { w: .33, l: P }, Y: { w: .4, l: [[-.4, .6, 0, 0], [.4, .6, 0, 0], [0, 0, 0, -.6]] },
    N: { w: .36, l: [[-.36, -.6, -.36, .6], [-.36, .6, .36, -.6], [.36, -.6, .36, .6]] }, E: { w: .3, l: [[-.3, -.6, -.3, .6], [-.3, .6, .32, .6], [-.3, 0, .24, 0], [-.3, -.6, .32, -.6]] }, W: { w: .56, l: [[-.56, .6, -.28, -.6], [-.28, -.6, 0, .3], [0, .3, .28, -.6], [.28, -.6, .56, .6]] }, R: { w: .35, l: [...P, [0, -.04, .36, -.6]] },
  };
  const K = Object.keys(JI), S = new Float32Array(K.flatMap((k) => [...Array(10).keys()].flatMap((i) => JI[k].l[Math.min(i, JI[k].l.length - 1)]))), L = [];
  const gyo = (s, y) => { let x = 0; const a = L.length; for (const c of s) { if (c === ' ') { x += .42; continue; } const j = JI[c]; x += j.w + R; L.push({ k: K.indexOf(c), x, y }); x += j.w + R + .1; } const m = (x - .1) / 2; for (const c of L.slice(a)) c.x -= m; }; gyo('HAPPY', .9); gyo('NEW YEAR', -.9);
  const N = L.length, V = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  const F1 = `#version 300 es
precision highp float; uniform vec2 G; uniform vec4 S[${K.length * 10}]; uniform vec4 Q[${N}]; uniform int J[${N}]; uniform vec2 V; out vec4 o; const float R=${R};
float seg(vec2 p,vec4 s){vec2 a=p-s.xy,b=s.zw-s.xy;return length(a-b*clamp(dot(a,b)/max(dot(b,b),1e-6),0.,1.));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float map(vec3 p){p.yz=rot(V.y)*p.yz;p.xz=rot(V.x)*p.xz;float d=9.;
 for(int i=0;i<${N};i++){if(Q[i].w<.02)continue;vec3 q=(p-vec3(Q[i].xy,0.))/Q[i].w;float b=length(q)-1.05;if(b>.2){d=min(d,b*Q[i].w);continue;}q.xz=rot(Q[i].z)*q.xz;float g=9.;for(int j=0;j<10;j++)g=min(g,seg(q.xy,S[J[i]*10+j]));d=min(d,(length(vec2(g,q.z))-R)*Q[i].w);}return d;}
void main(){vec2 u=(gl_FragCoord.xy-.5*G)/G.x*${WIDE.toFixed(1)};vec3 ro=vec3(0,0,16),rd=normalize(vec3(u,-16.));float t=13.;bool hit=false;
 for(int i=0;i<40;i++){float d=map(ro+rd*t);if(d<.006){hit=true;break;}t+=d;if(t>19.)break;}
 if(!hit){o=vec4(0);return;}
 vec3 p=ro+rd*t;vec2 e=vec2(.006,-.006);vec3 n=normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
 vec3 L=normalize(vec3(-.5,.75,.65)),r=reflect(rd,n);float k=.6; // 0.3：こい青 0.6：虹色 1：白いつや
 if(n.y<-.42||n.z<.5||n.x>.7)k=.3; if(dot(r,L)>.8)k=1.; o=vec4(k,0,0,1);}`;
  const F2 = `#version 300 es
precision highp float; uniform sampler2D T; uniform float C,Z; uniform vec2 G; out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 g=gl_FragCoord.xy/C,c=floor(g);o=vec4(0);if(c.x>=G.x||c.y>=G.y)return;float k=texelFetch(T,ivec2(c),0).r;if(k<.1)return;
 vec2 l=fract(g)-.5;l=abs(vec2(l.x+l.y,l.x-l.y)*.7071);float a=max(max(l.x,l.y)-.6,min(l.x,l.y)-.19),m=1.-smoothstep(-.5/C,.5/C,a);
 vec3 r=.7+.3*cos(6.2831*(c.x*.0085+c.y*.013-Z*.14+vec3(0.,.35,.68)));float u=pow(.5+.5*sin((c.x*.04+c.y*.03)-Z*1.4),20.),t=step(.95,h(c+floor(Z*3.+h(c)*7.)));
 vec3 x=k>.8?vec3(1):k>.45?mix(vec3(.5,.62,1.),r*r,.85):vec3(.09,.16,.68)+(r-.6)*.16;x=mix(x,vec3(1),k>.45?max(u*.75,t*.9):t*.3);o=vec4(x*m,m);}`;
  const prog = (f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p; };
  let P1, P2; try { P1 = prog(F1); P2 = prog(F2); } catch (e) { console.warn(e); return null; }
  const U = (p, n) => gl.getUniformLocation(p, n), u = { G: U(P1, 'G'), S: U(P1, 'S'), Q: U(P1, 'Q'), J: U(P1, 'J'), V: U(P1, 'V'), C: U(P2, 'C'), Z: U(P2, 'Z'), H: U(P2, 'G') }, Q = new Float32Array(N * 4);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tx = gl.createTexture(), fb = gl.createFramebuffer(); let rows = 0, cell = 1, raf = 0, t0 = 0, on = true;
  const size = () => {
    if (!cv.clientWidth) return; const D = Math.min(devicePixelRatio || 1, 3); cell = Math.max(2, Math.round(cv.clientWidth * D / COLS)); cv.width = cell * COLS; rows = Math.round(cv.clientHeight / cv.clientWidth * COLS); cv.height = cell * rows;
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, COLS, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); if (RM && t0) draw(0);
  };
  function draw(now) {
    if (!on || !rows) return; const t = RM ? 9 : (now - t0) / 1000;
    L.forEach((c, i) => { const q = Math.min(1, Math.max(0, (t - i * .06) / .75)), e = 1 - (1 - q) ** 3, b = 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; Q.set([c.x, c.y + .05 * Math.sin(t * 1.7 - i * .7), .2 * Math.sin(t * 1.2 - i * .5) + (1 - e) * 5.2, q ? Math.max(0, b) : 0], i * 4); });
    gl.useProgram(P1); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, COLS, rows); gl.uniform2f(u.G, COLS, rows); gl.uniform4fv(u.S, S); gl.uniform4fv(u.Q, Q); gl.uniform1iv(u.J, new Int32Array(L.map((c) => c.k))); gl.uniform2f(u.V, .14 * Math.sin(t * .8 + .5), .16 * Math.sin(t * .6 + 1)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(P2); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(u.C, cell); gl.uniform2f(u.H, COLS, rows); gl.uniform1f(u.Z, t); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!RM) raf = requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', size);
  return { go() { if (t0) return; size(); t0 = performance.now(); if (RM) draw(0); else raf = requestAnimationFrame(draw); }, stop() { on = false; cancelAnimationFrame(raf); removeEventListener('resize', size); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
};
