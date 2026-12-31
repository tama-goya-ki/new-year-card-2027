// ×の粒で描く、ぷっくりした立体の数字 / Puffy 3D digits drawn with little x marks
//   形は、まるい管を数字の線にそわせたもので、その場で立体として計算する（レイマーチ）
//   NUM3D(canvas, 2026, 2027) → { next()：最後の数字が、くるっと回って次の年になる, stop() }。WebGL2 が使えないときは null
//   上の3けたは、2つの年で同じにする / The first three digits must be the same in both years
window.NUM3D = (cv, from, to) => {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const COLS = 88, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ---- 数字の線（16本の短い線で1字）。まん中が (0,0)、縦は -.8〜.8
  const arc = (cx, cy, rx, ry, a, b, n) => [...Array(n + 1).keys()].map((i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
  const LINES = {
    2: [...arc(0, .36, .4, .4, 165, -38, 13), [-.4, -.76], [.42, -.76]],
    0: arc(0, 0, .42, .78, 90, 450, 16),
    1: [[-.24, .5], [.06, .78], [.06, -.78]],
    3: [...arc(0, .38, .38, .38, 150, -80, 8), ...arc(0, -.36, .42, .42, 80, -150, 8)],
    4: [[.42, -.3], [-.44, -.3], [.2, .78], [.2, -.78]],
    5: [[.36, .76], [-.32, .76], [-.36, .1], ...arc(0, -.28, .44, .48, 128, -150, 12)],
    8: [...arc(0, .4, .36, .36, -90, 270, 8), ...arc(0, -.38, .42, .42, 90, 450, 8)],
    9: [...arc(0, .36, .4, .4, 0, 360, 9), ...arc(-.16, .3, .56, 1.08, 0, -82, 6)],
    6: [...arc(.16, -.3, .56, 1.08, 82, 172, 6), ...arc(0, -.36, .4, .4, 180, 540, 9)],
    7: [[-.42, .76], [.42, .76], [.2, .32], [.04, -.1], [-.06, -.45], [-.12, -.78]],
  };
  const segs = (p) => { const o = []; for (let i = 0; i < 16; i++) { const a = p[Math.min(i, p.length - 2)], b = p[Math.min(i + 1, p.length - 1)]; o.push(...a, ...b); } return o; };
  const S = new Float32Array([...String(from), String(to)[3]].flatMap((k) => segs(LINES[k])));
  const V = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  const F1 = `#version 300 es
precision highp float; uniform vec2 G; uniform vec4 S[80]; uniform vec4 A; uniform vec2 V; uniform vec4 B; uniform int K; out vec4 o; const float R=.25;
float seg(vec2 p,vec4 s){vec2 a=p-s.xy,b=s.zw-s.xy;return length(a-b*clamp(dot(a,b)/max(dot(b,b),1e-6),0.,1.));}
float glyph(vec2 p,int k){float d=9.;for(int i=0;i<16;i++)d=min(d,seg(p,S[k*16+i]));return d;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float map(vec3 p){p.yz=rot(V.y)*p.yz;p.xz=rot(V.x)*p.xz;float d=9.;
 for(int i=0;i<4;i++){vec3 q=p-vec3((float(i)-1.5)*1.43,B[i],0.);float b=length(q)-1.15;if(b>.25){d=min(d,b);continue;}q.xz=rot(A[i])*q.xz;int k=i<3?i:K;d=min(d,length(vec2(glyph(q.xy,k),q.z))-R);}return d;}
void main(){vec2 u=(gl_FragCoord.xy-.5*G)/G.x*6.3;vec3 ro=vec3(0,0,11),rd=normalize(vec3(u,-11.));float t=8.;bool hit=false;
 for(int i=0;i<44;i++){float d=map(ro+rd*t);if(d<.004){hit=true;break;}t+=d;if(t>14.)break;}
 if(!hit){o=vec4(0);return;}
 vec3 p=ro+rd*t;vec2 e=vec2(.004,-.004);vec3 n=normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
 vec3 L=normalize(vec3(-.5,.75,.65)),r=reflect(rd,n);float sp=dot(r,L),k=.6; // 0.3：こい青 0.6：うすい青 1：白
 if(n.y<-.3||n.z<.34)k=.3; if(r.y>.04&&r.y<.46&&r.x>-.2)k=.3; if(sp>.86)k=1.;
 o=vec4(k,0,0,1);}`;
  const F2 = `#version 300 es
precision highp float; uniform sampler2D T; uniform float C,Z; uniform vec2 G; out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float tex(vec2 c){return texelFetch(T,ivec2(clamp(c,vec2(0),G-1.)),0).r;}
vec4 stars(vec2 g){float s=0.;for(int i=0;i<16;i++){float a=float(i)*7.31,q=Z*.55+h(vec2(a,2.))*9.,n=floor(q),w=q-n;vec2 c=floor(vec2(h(vec2(a,n)),h(vec2(n,a+3.)))*G);if(tex(c)<.1)continue;vec2 v=abs(g-c-.5)/(3.+5.*h(vec2(a+n,5.)));s+=sin(w*3.1416)*(exp(-3.*v.x-26.*v.y)+exp(-26.*v.x-3.*v.y)+exp(-22.*dot(v,v)));}s=min(s,1.);return vec4(vec3(1.,.99,.95)*s,s);}
void main(){vec2 g=gl_FragCoord.xy/C,c=floor(g);o=vec4(0);if(c.x>=G.x||c.y>=G.y)return;vec4 st=stars(g);float k=tex(c);if(k<.1){o=st;return;}
 vec2 l=fract(g)-.5;l=abs(vec2(l.x+l.y,l.x-l.y)*.7071);float a=max(max(l.x,l.y)-.56,min(l.x,l.y)-.15),m=1.-smoothstep(-.5/C,.5/C,a);
 vec3 r=.72+.28*cos(6.2831*(c.x*.012+c.y*.021-Z*.16+vec3(.02,.36,.62)));float u=pow(.5+.5*sin((c.x*.055+c.y*.04)-Z*1.5),18.),t=step(.93,h(c+floor(Z*3.+h(c)*7.)));
 vec3 x=k>.8?vec3(1):k>.45?mix(vec3(.93,.97,1.),r,.42):vec3(.07,.2,.78)+(r-.6)*.12;x=mix(x,vec3(1),k>.45?max(u*.9,t):u*.16+t*.25);o=vec4(x*m,m);o=o*(1.-st.a)+st;}`;
  const prog = (f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p; };
  let P1, P2; try { P1 = prog(F1); P2 = prog(F2); } catch (e) { console.warn(e); return null; }
  const U = (p, n) => gl.getUniformLocation(p, n), u = { G: U(P1, 'G'), S: U(P1, 'S'), A: U(P1, 'A'), V: U(P1, 'V'), B: U(P1, 'B'), K: U(P1, 'K'), C: U(P2, 'C'), Z: U(P2, 'Z'), H: U(P2, 'G') };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tx = gl.createTexture(), fb = gl.createFramebuffer(); let rows = 0, cell = 1, raf = 0, t0 = 0, seven = 0, on = true;
  const size = () => {
    const D = Math.min(devicePixelRatio || 1, 3), w = cv.clientWidth * D; cell = Math.max(2, Math.round(w / COLS)); cv.width = cell * COLS; rows = Math.round(cv.clientHeight / cv.clientWidth * COLS); cv.height = cell * rows;
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, COLS, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); if (RM) draw(0);
  };
  function draw(now) {
    if (!on) return; if (!t0) t0 = now; const t = RM ? .8 : (now - t0) / 1000, q = seven ? Math.min(1, (RM ? 1e4 : now - seven) / 800) : 0, e = q < .5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2, spin = e * Math.PI * 2;
    gl.useProgram(P1); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, COLS, rows); gl.uniform2f(u.G, COLS, rows); gl.uniform4fv(u.S, S); gl.uniform1i(u.K, e > .5 ? 4 : 3);
    gl.uniform4f(u.A, .16 * Math.sin(t * 1.3), .16 * Math.sin(t * 1.3 - .7), .16 * Math.sin(t * 1.3 - 1.4), .16 * Math.sin(t * 1.3 - 2.1) + spin); gl.uniform2f(u.V, .3 * Math.sin(t * .8 + .5), .16 * Math.sin(t * .6 + 1)); const b = (i) => .07 * Math.sin(t * 1.7 - i * .8); gl.uniform4f(u.B, b(0), b(1), b(2), b(3)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(P2); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(u.C, cell); gl.uniform2f(u.H, COLS, rows); gl.uniform1f(u.Z, t); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!RM) raf = requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', size); if (!RM) raf = requestAnimationFrame(draw);
  return { next(ms = 0) { seven = performance.now() - ms || 1; if (RM) draw(0); }, stop() { on = false; cancelAnimationFrame(raf); removeEventListener('resize', size); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
};
